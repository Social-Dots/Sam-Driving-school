import React, { useState, useEffect } from 'react';
import { Instructor, InstructorSchedule, TimeOff } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Plus, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  MapPin,
  Edit,
  Trash2,
  UserX
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import InstructorForm from '../components/instructors/InstructorForm';
import InstructorScheduleManager from '../components/instructors/InstructorScheduleManager';
import InstructorTimeOff from '../components/instructors/InstructorTimeOff';

export default function Instructors() {
  const [instructors, setInstructors] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadInstructors();
  }, []);

  const loadInstructors = async () => {
    setIsLoading(true);
    try {
      const data = await Instructor.list('-created_date');
      setInstructors(data);
    } catch (error) {
      console.error('Failed to load instructors:', error);
    }
    setIsLoading(false);
  };

  const handleSave = async (instructorData) => {
    try {
      if (editingInstructor) {
        await Instructor.update(editingInstructor.id, instructorData);
      } else {
        await Instructor.create(instructorData);
      }
      setShowForm(false);
      setEditingInstructor(null);
      loadInstructors();
    } catch (error) {
      console.error('Failed to save instructor:', error);
    }
  };

  const handleEdit = (instructor) => {
    setEditingInstructor(instructor);
    setShowForm(true);
  };

  const handleViewDetails = (instructor) => {
    setSelectedInstructor(instructor);
    setActiveTab('overview');
  };

  const filteredInstructors = instructors.filter(instructor =>
    instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    instructor.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedInstructor) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => setSelectedInstructor(null)}>
            ← Back to Instructors
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{selectedInstructor.name}</h1>
            <p className="text-slate-600">{selectedInstructor.email}</p>
          </div>
          <Badge className={selectedInstructor.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
            {selectedInstructor.active ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="timeoff">Time Off</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-slate-500" />
                    <span>{selectedInstructor.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-slate-500" />
                    <span>{selectedInstructor.email}</span>
                  </div>
                  {selectedInstructor.cities && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-slate-500 mt-1" />
                      <div>
                        <p className="font-medium">Service Areas</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedInstructor.cities.map((city, index) => (
                            <Badge key={index} variant="secondary">{city}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Instructor Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedInstructor.languages && (
                    <div>
                      <p className="font-medium text-slate-900 mb-2">Languages</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedInstructor.languages.map((language, index) => (
                          <Badge key={index} variant="outline">{language}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedInstructor.hourly_rate && (
                    <div>
                      <p className="font-medium text-slate-900">Hourly Rate</p>
                      <p className="text-2xl font-bold text-green-600">${selectedInstructor.hourly_rate}/hour</p>
                    </div>
                  )}
                  {selectedInstructor.license_number && (
                    <div>
                      <p className="font-medium text-slate-900">License Number</p>
                      <p className="text-slate-600">{selectedInstructor.license_number}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {selectedInstructor.notes && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">{selectedInstructor.notes}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="schedule">
            <InstructorScheduleManager instructorId={selectedInstructor.id} />
          </TabsContent>

          <TabsContent value="timeoff">
            <InstructorTimeOff instructorId={selectedInstructor.id} />
          </TabsContent>

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-500">Performance tracking coming soon...</p>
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
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Instructors</h1>
          <p className="text-slate-600">Manage driving instructors and their schedules</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Instructor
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
            <InstructorForm
              instructor={editingInstructor}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingInstructor(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <>
          <Card className="mb-6">
            <CardContent className="p-4">
              <Input
                placeholder="Search instructors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <AnimatePresence>
              {filteredInstructors.map((instructor) => (
                <motion.div
                  key={instructor.id}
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
                            <User className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900 cursor-pointer hover:text-blue-600"
                                onClick={() => handleViewDetails(instructor)}>
                              {instructor.name}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                              <div className="flex items-center gap-1">
                                <Phone className="w-4 h-4" />
                                <span>{instructor.phone}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Mail className="w-4 h-4" />
                                <span>{instructor.email}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {instructor.cities && instructor.cities.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {instructor.cities.slice(0, 3).map((city, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {city}
                                </Badge>
                              ))}
                              {instructor.cities.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{instructor.cities.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                          
                          <Badge className={instructor.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {instructor.active ? 'Active' : 'Inactive'}
                          </Badge>
                          
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(instructor)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(instructor)}>
                              <Calendar className="w-4 h-4" />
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

          {filteredInstructors.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <UserX className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No instructors found</h3>
              <p className="text-slate-500 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first instructor'}
              </p>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Instructor
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}