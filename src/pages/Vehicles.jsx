import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleMaintenance } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Car, 
  Wrench, 
  Calendar,
  Edit,
  Search,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import VehicleForm from '../components/vehicles/VehicleForm';
import VehicleMaintenanceManager from '../components/vehicles/VehicleMaintenanceManager';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    setIsLoading(true);
    try {
      const data = await Vehicle.list('-created_date');
      setVehicles(data);
    } catch (error) {
      console.error('Failed to load vehicles:', error);
    }
    setIsLoading(false);
  };

  const handleSave = async (vehicleData) => {
    try {
      if (editingVehicle) {
        await Vehicle.update(editingVehicle.id, vehicleData);
      } else {
        await Vehicle.create(vehicleData);
      }
      setShowForm(false);
      setEditingVehicle(null);
      loadVehicles();
    } catch (error) {
      console.error('Failed to save vehicle:', error);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setShowForm(true);
  };

  const handleViewDetails = (vehicle) => {
    setSelectedVehicle(vehicle);
    setActiveTab('overview');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'In Use': return 'bg-blue-100 text-blue-800';
      case 'Maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'Retired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.make_model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedVehicle) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => setSelectedVehicle(null)}>
            ← Back to Vehicles
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{selectedVehicle.make_model}</h1>
            <p className="text-slate-600">Plate: {selectedVehicle.plate}</p>
          </div>
          <Badge className={getStatusColor(selectedVehicle.availability)}>
            {selectedVehicle.availability}
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Vehicle Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-medium text-slate-900">Make & Model</p>
                    <p className="text-slate-600">{selectedVehicle.make_model}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Year</p>
                    <p className="text-slate-600">{selectedVehicle.year || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">License Plate</p>
                    <p className="text-slate-600">{selectedVehicle.plate}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Transmission</p>
                    <Badge variant="outline">{selectedVehicle.transmission}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Registration & Insurance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedVehicle.insurance_expiry && (
                    <div>
                      <p className="font-medium text-slate-900">Insurance Expiry</p>
                      <p className="text-slate-600">{selectedVehicle.insurance_expiry}</p>
                    </div>
                  )}
                  {selectedVehicle.registration_expiry && (
                    <div>
                      <p className="font-medium text-slate-900">Registration Expiry</p>
                      <p className="text-slate-600">{selectedVehicle.registration_expiry}</p>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-slate-900">Status</p>
                    <Badge className={getStatusColor(selectedVehicle.availability)}>
                      {selectedVehicle.availability}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {selectedVehicle.notes && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">{selectedVehicle.notes}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="maintenance">
            <VehicleMaintenanceManager vehicleId={selectedVehicle.id} />
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Usage History</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-500">Usage tracking coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Vehicles</h1>
          <p className="text-slate-600">Manage driving school vehicles and maintenance</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Vehicle
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <VehicleForm
              vehicle={editingVehicle}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingVehicle(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <>
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search vehicles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 max-w-sm"
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <AnimatePresence>
              {filteredVehicles.map((vehicle) => (
                <motion.div
                  key={vehicle.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Car className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900 cursor-pointer hover:text-blue-600"
                                onClick={() => handleViewDetails(vehicle)}>
                              {vehicle.make_model}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                              <span>Plate: {vehicle.plate}</span>
                              <span>•</span>
                              <span>{vehicle.year || 'Unknown Year'}</span>
                              <span>•</span>
                              <Badge variant="secondary" className="text-xs">
                                {vehicle.transmission}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(vehicle.availability)}>
                            {vehicle.availability}
                          </Badge>
                          
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(vehicle)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(vehicle)}>
                              <Wrench className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredVehicles.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Car className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No vehicles found</h3>
              <p className="text-slate-500 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first vehicle'}
              </p>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Vehicle
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}