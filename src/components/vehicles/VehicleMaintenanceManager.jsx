
import React, { useState, useEffect, useCallback } from 'react';
import { VehicleMaintenance } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Wrench, Plus, Edit, Trash2, Save, X, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

const MAINTENANCE_TYPES = [
  'Scheduled Maintenance', 'Repair', 'Inspection', 'Emergency', 'Other'
];

export default function VehicleMaintenanceManager({ vehicleId }) {
  const [maintenances, setMaintenances] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState(null);
  const [formData, setFormData] = useState({
    vehicle_id: vehicleId,
    start_date: '',
    end_date: '',
    start_time: '',
    end_time: '',
    type: '',
    description: '',
    cost: '',
    service_provider: '',
    all_day: true,
    completed: false
  });

  const loadMaintenances = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await VehicleMaintenance.filter({ vehicle_id: vehicleId }, '-start_date');
      setMaintenances(data);
    } catch (error) {
      console.error('Failed to load maintenances:', error);
    }
    setIsLoading(false);
  }, [vehicleId]); // vehicleId is a dependency for loadMaintenances

  useEffect(() => {
    loadMaintenances();
  }, [loadMaintenances]); // loadMaintenances is a dependency for useEffect

  const resetForm = () => {
    setFormData({
      vehicle_id: vehicleId,
      start_date: '',
      end_date: '',
      start_time: '',
      end_time: '',
      type: '',
      description: '',
      cost: '',
      service_provider: '',
      all_day: true,
      completed: false
    });
  };

  const handleSave = async () => {
    try {
      const dataToSave = {
        ...formData,
        cost: formData.cost ? parseFloat(formData.cost) : null
      };
      
      if (editingMaintenance) {
        await VehicleMaintenance.update(editingMaintenance.id, dataToSave);
      } else {
        await VehicleMaintenance.create(dataToSave);
      }
      
      setShowForm(false);
      setEditingMaintenance(null);
      resetForm();
      loadMaintenances();
    } catch (error) {
      console.error('Failed to save maintenance:', error);
    }
  };

  const handleEdit = (maintenance) => {
    setEditingMaintenance(maintenance);
    setFormData(maintenance);
    setShowForm(true);
  };

  const handleDelete = async (maintenanceId) => {
    if (confirm('Are you sure you want to delete this maintenance record?')) {
      try {
        await VehicleMaintenance.delete(maintenanceId);
        loadMaintenances();
      } catch (error) {
        console.error('Failed to delete maintenance:', error);
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingMaintenance(null);
    resetForm();
  };

  const getStatusColor = (completed) => {
    return completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Scheduled Maintenance': return 'bg-blue-100 text-blue-800';
      case 'Repair': return 'bg-red-100 text-red-800';
      case 'Inspection': return 'bg-purple-100 text-purple-800';
      case 'Emergency': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return <div className="p-6 text-center">Loading maintenance records...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5" />
            Maintenance Records
          </CardTitle>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Maintenance
          </Button>
        </CardHeader>
        <CardContent>
          {showForm && (
            <div className="mb-6 p-4 border border-slate-200 rounded-lg bg-slate-50">
              <h4 className="font-medium text-slate-900 mb-4">
                {editingMaintenance ? 'Edit Maintenance' : 'New Maintenance Record'}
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="type">Maintenance Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {MAINTENANCE_TYPES.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="cost">Cost (CAD)</Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="mb-4">
                <Label htmlFor="service_provider">Service Provider</Label>
                <Input
                  id="service_provider"
                  value={formData.service_provider}
                  onChange={(e) => setFormData({...formData, service_provider: e.target.value})}
                  placeholder="Mechanic or service center name"
                />
              </div>

              <div className="mb-4">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe the maintenance work..."
                />
              </div>

              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="completed"
                  checked={formData.completed}
                  onCheckedChange={(checked) => setFormData({...formData, completed: checked})}
                />
                <Label htmlFor="completed">Completed</Label>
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
            {maintenances.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Wrench className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p>No maintenance records</p>
              </div>
            ) : (
              maintenances.map((maintenance) => (
                <div key={maintenance.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getTypeColor(maintenance.type)}>
                          {maintenance.type}
                        </Badge>
                        <Badge className={getStatusColor(maintenance.completed)}>
                          {maintenance.completed ? 'Completed' : 'In Progress'}
                        </Badge>
                        {maintenance.cost && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            {maintenance.cost.toFixed(2)}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500">Duration:</span>
                          <p className="font-medium">
                            {format(new Date(maintenance.start_date), 'MMM d, yyyy')} - {format(new Date(maintenance.end_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        
                        {!maintenance.all_day && maintenance.start_time && (
                          <div>
                            <span className="text-slate-500">Time:</span>
                            <p className="font-medium">{maintenance.start_time} - {maintenance.end_time}</p>
                          </div>
                        )}

                        {maintenance.service_provider && (
                          <div>
                            <span className="text-slate-500">Provider:</span>
                            <p className="font-medium">{maintenance.service_provider}</p>
                          </div>
                        )}
                      </div>
                      
                      {maintenance.description && (
                        <div className="mt-3">
                          <span className="text-slate-500 text-sm">Description:</span>
                          <p className="text-slate-700 text-sm mt-1">{maintenance.description}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(maintenance)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(maintenance.id)}>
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
