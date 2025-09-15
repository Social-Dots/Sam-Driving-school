
import React, { useState, useEffect, useCallback } from 'react';
import { TimeOff } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Calendar, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { format } from 'date-fns';

const TIME_OFF_REASONS = [
  'Vacation', 'Sick Leave', 'Personal', 'Training', 'Other'
];

export default function InstructorTimeOff({ instructorId }) {
  const [timeOffs, setTimeOffs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTimeOff, setEditingTimeOff] = useState(null);
  const [formData, setFormData] = useState({
    instructor_id: instructorId,
    start_date: '',
    end_date: '',
    start_time: '',
    end_time: '',
    reason: '',
    notes: '',
    all_day: true,
    approved: true
  });

  // Memoize loadTimeOffs to prevent unnecessary re-creations and fix useEffect dependency warnings
  const loadTimeOffs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await TimeOff.filter({ instructor_id: instructorId }, '-start_date');
      setTimeOffs(data);
    } catch (error) {
      console.error('Failed to load time offs:', error);
    }
    setIsLoading(false);
  }, [instructorId]); // instructorId is a dependency because it's used in the filter query

  // Use loadTimeOffs as a dependency for useEffect
  useEffect(() => {
    loadTimeOffs();
  }, [loadTimeOffs]); // loadTimeOffs is stable due to useCallback

  const resetForm = useCallback(() => { // Memoize resetForm if it's used as a dependency elsewhere or passed to children
    setFormData({
      instructor_id: instructorId,
      start_date: '',
      end_date: '',
      start_time: '',
      end_time: '',
      reason: '',
      notes: '',
      all_day: true,
      approved: true
    });
  }, [instructorId]); // instructorId is a dependency for resetForm

  const handleSave = async () => {
    try {
      if (editingTimeOff) {
        await TimeOff.update(editingTimeOff.id, formData);
      } else {
        await TimeOff.create(formData);
      }
      
      setShowForm(false);
      setEditingTimeOff(null);
      resetForm(); // Calling the memoized resetForm
      loadTimeOffs(); // Calling the memoized loadTimeOffs
    } catch (error) {
      console.error('Failed to save time off:', error);
    }
  };

  const handleEdit = (timeOff) => {
    setEditingTimeOff(timeOff);
    setFormData(timeOff);
    setShowForm(true);
  };

  const handleDelete = async (timeOffId) => {
    if (confirm('Are you sure you want to delete this time off request?')) {
      try {
        await TimeOff.delete(timeOffId);
        loadTimeOffs(); // Calling the memoized loadTimeOffs
      } catch (error) {
        console.error('Failed to delete time off:', error);
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTimeOff(null);
    resetForm(); // Calling the memoized resetForm
  };

  const getStatusColor = (approved) => {
    return approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getReasonColor = (reason) => {
    switch (reason) {
      case 'Vacation': return 'bg-blue-100 text-blue-800';
      case 'Sick Leave': return 'bg-red-100 text-red-800';
      case 'Personal': return 'bg-purple-100 text-purple-800';
      case 'Training': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return <div className="p-6 text-center">Loading time off requests...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Time Off Requests
          </CardTitle>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Time Off
          </Button>
        </CardHeader>
        <CardContent>
          {showForm && (
            <div className="mb-6 p-4 border border-slate-200 rounded-lg bg-slate-50">
              <h4 className="font-medium text-slate-900 mb-4">
                {editingTimeOff ? 'Edit Time Off' : 'New Time Off Request'}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="all_day"
                    checked={formData.all_day}
                    onCheckedChange={(checked) => setFormData({...formData, all_day: checked})}
                  />
                  <Label htmlFor="all_day">All Day</Label>
                </div>
              </div>

              {!formData.all_day && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label htmlFor="start_time">Start Time</Label>
                    <Input
                      id="start_time"
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end_time">End Time</Label>
                    <Input
                      id="end_time"
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                    />
                  </div>
                </div>
              )}

              <div className="mb-4">
                <Label htmlFor="reason">Reason</Label>
                <Select value={formData.reason} onValueChange={(value) => setFormData({...formData, reason: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_OFF_REASONS.map(reason => (
                      <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="mb-4">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Additional details..."
                />
              </div>

              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="approved"
                  checked={formData.approved}
                  onCheckedChange={(checked) => setFormData({...formData, approved: checked})}
                />
                <Label htmlFor="approved">Approved</Label>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {timeOffs.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p>No time off requests</p>
              </div>
            ) : (
              timeOffs.map((timeOff) => (
                <div key={timeOff.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getReasonColor(timeOff.reason)}>
                          {timeOff.reason}
                        </Badge>
                        <Badge className={getStatusColor(timeOff.approved)}>
                          {timeOff.approved ? 'Approved' : 'Pending'}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500">Duration:</span>
                          <p className="font-medium">
                            {format(new Date(timeOff.start_date), 'MMM d, yyyy')} - {format(new Date(timeOff.end_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        
                        {!timeOff.all_day && timeOff.start_time && (
                          <div>
                            <span className="text-slate-500">Time:</span>
                            <p className="font-medium">{timeOff.start_time} - {timeOff.end_time}</p>
                          </div>
                        )}
                      </div>
                      
                      {timeOff.notes && (
                        <div className="mt-3">
                          <span className="text-slate-500 text-sm">Notes:</span>
                          <p className="text-slate-700 text-sm mt-1">{timeOff.notes}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(timeOff)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(timeOff.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
