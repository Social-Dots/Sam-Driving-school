
import React, { useState, useEffect, useCallback } from 'react';
import { InstructorSchedule } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Clock, Plus, Edit, Trash2, Save } from 'lucide-react';

const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function InstructorScheduleManager({ instructorId }) {
  const [schedules, setSchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingDay, setEditingDay] = useState(null);
  const [formData, setFormData] = useState({});

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await InstructorSchedule.filter({ instructor_id: instructorId });
      setSchedules(data);
    } catch (error) {
      console.error('Failed to load schedules:', error);
    }
    setIsLoading(false);
  }, [instructorId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  const handleEdit = (day) => {
    const existing = schedules.find(s => s.day_of_week === day);
    setEditingDay(day);
    setFormData(existing || {
      instructor_id: instructorId,
      day_of_week: day,
      start_time: '09:00',
      end_time: '17:00',
      break_start: '12:00',
      break_end: '13:00',
      active: true
    });
  };

  const handleSave = async () => {
    try {
      const existing = schedules.find(s => s.day_of_week === editingDay);
      
      if (existing) {
        await InstructorSchedule.update(existing.id, formData);
      } else {
        await InstructorSchedule.create(formData);
      }
      
      setEditingDay(null);
      loadSchedules();
    } catch (error) {
      console.error('Failed to save schedule:', error);
    }
  };

  const handleDelete = async (scheduleId) => {
    try {
      await InstructorSchedule.delete(scheduleId);
      loadSchedules();
    } catch (error) {
      console.error('Failed to delete schedule:', error);
    }
  };

  const getScheduleForDay = (day) => {
    return schedules.find(s => s.day_of_week === day && s.active);
  };

  if (isLoading) {
    return <div className="p-6 text-center">Loading schedule...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Weekly Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {DAYS_OF_WEEK.map(day => {
              const daySchedule = getScheduleForDay(day);
              const isEditing = editingDay === day;

              return (
                <div key={day} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-slate-900">{day}</h4>
                    <div className="flex items-center gap-2">
                      {daySchedule ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="secondary">No Schedule</Badge>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(day)}
                      >
                        {daySchedule ? <Edit className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </Button>
                      {daySchedule && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(daySchedule.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                      <div>
                        <Label htmlFor="break_start">Break Start</Label>
                        <Input
                          id="break_start"
                          type="time"
                          value={formData.break_start}
                          onChange={(e) => setFormData({...formData, break_start: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="break_end">Break End</Label>
                        <Input
                          id="break_end"
                          type="time"
                          value={formData.break_end}
                          onChange={(e) => setFormData({...formData, break_end: e.target.value})}
                        />
                      </div>
                      <div className="col-span-full flex gap-2">
                        <Button onClick={handleSave} size="sm">
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </Button>
                        <Button variant="outline" onClick={() => setEditingDay(null)} size="sm">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : daySchedule ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">Working Hours:</span>
                        <p className="font-medium">{daySchedule.start_time} - {daySchedule.end_time}</p>
                      </div>
                      {daySchedule.break_start && daySchedule.break_end && (
                        <div>
                          <span className="text-slate-500">Break:</span>
                          <p className="font-medium">{daySchedule.break_start} - {daySchedule.break_end}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm">No schedule set for this day</p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
