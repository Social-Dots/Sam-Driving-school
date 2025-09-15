
import React, { useState, useEffect } from "react";
import { Lesson, Client } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, MapPin, Plus, Filter, Edit, List, Calendar as CalendarViewIcon } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import LessonForm from "../components/lessons/LessonForm";
import LessonCalendar from "../components/lessons/LessonCalendar";

export default function Lessons() {
  const [lessons, setLessons] = useState([]);
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState("list");
  const [selectedLesson, setSelectedLesson] = useState(null);

  // Mock lesson types for display
  const lessonTypes = [
    { key: 'in_car', name: 'In-Car Lesson' },
    { key: 'classroom_theory', name: 'Classroom Theory' },
    { key: 'road_test_prep', name: 'Road Test Prep' },
    { key: 'highway_driving', name: 'Highway Driving' },
    { key: 'parking_practice', name: 'Parking Practice' },
    { key: 'mock_registration', name: 'Mock Registration' }, // Added for new functionality
  ];

  useEffect(() => {
    loadData();
  }, []);

  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const loadData = async () => {
    setIsLoading(true);
    const [lessonsData, clientsData] = await Promise.all([
      Lesson.list("-created_date"), // Changed from -lesson_date
      Client.list()
    ]);
    setLessons(lessonsData);
    setClients(clientsData);
    setIsLoading(false);
  };

  const handleSave = async (lessonData) => {
    setIsProcessing(true);
    try {
      let originalStatus;
      if (editingLesson) {
        originalStatus = editingLesson.status;
        await Lesson.update(editingLesson.id, lessonData);
      } else {
        await Lesson.create(lessonData);
      }

      // If lesson is newly marked as completed, update client's lesson count
      if (lessonData.status === 'Completed' && originalStatus !== 'Completed') {
        const client = await Client.get(lessonData.client_id);
        if (client) {
          const lessonsCompleted = (client.lessons_completed || 0) + 1;
          await Client.update(client.id, { lessons_completed: lessonsCompleted });
        }
      }

      setShowForm(false);
      setEditingLesson(null);
      loadData();
    } catch (error) {
      console.error('Error saving lesson:', error);
    }
    setIsProcessing(false);
  };

  const handleEdit = (lesson) => {
    setEditingLesson(lesson);
    setShowForm(true);
  };

  const handleLessonClick = (lesson) => {
    setSelectedLesson(lesson);
  };

  const filteredLessons = filterStatus === "all"
    ? lessons
    : lessons.filter(lesson => lesson.status === filterStatus);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled': return 'bg-blue-100 text-blue-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      case 'No Show': return 'bg-gray-100 text-gray-800';
      case 'unscheduled': return 'bg-yellow-100 text-yellow-800'; // Added for unscheduled lessons
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (typeKey) => {
    const type = lessonTypes.find(lt => lt.key === typeKey);
    switch (type ? type.name : '') { // Use type.name for switch
      case 'In-Car Lesson': return 'bg-emerald-100 text-emerald-800';
      case 'Classroom Theory': return 'bg-purple-100 text-purple-800';
      case 'Road Test Prep': return 'bg-amber-100 text-amber-800';
      case 'Highway Driving': return 'bg-orange-100 text-orange-800';
      case 'Parking Practice': return 'bg-cyan-100 text-cyan-800';
      case 'Mock Registration': return 'bg-pink-100 text-pink-800'; // Added for new type
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderListView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <AnimatePresence>
        {filteredLessons.map((lesson) => (
          <motion.div
            key={lesson.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900 mb-2">
                      {lesson.student_name}
                    </CardTitle>
                    <div className="flex gap-2">
                      <Badge className={getStatusColor(lesson.status)}>
                        {lesson.status}
                      </Badge>
                      <Badge className={getTypeColor(lesson.lesson_type_key)}>
                        {lessonTypes.find(lt => lt.key === lesson.lesson_type_key)?.name || lesson.lesson_type_key}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(lesson)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {lesson.status === 'unscheduled' ? (
                    <div className="col-span-2 flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="w-4 h-4" />
                        <span>Not yet scheduled</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {isValidDate(lesson.start_datetime)
                            ? format(new Date(lesson.start_datetime), "MMM d, yyyy")
                            : 'Invalid date'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-4 h-4" />
                        <span>
                          {isValidDate(lesson.start_datetime) && isValidDate(lesson.end_datetime)
                            ? `${format(new Date(lesson.start_datetime), 'h:mm a')} - ${format(new Date(lesson.end_datetime), 'h:mm a')}`
                            : 'TBD - TBD'}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {lesson.pickup_location && (
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <span>{lesson.pickup_location}</span>
                  </div>
                )}

                {lesson.instructor_name && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-sm text-slate-500">Instructor</p>
                    <p className="font-medium text-slate-900">{lesson.instructor_name}</p>
                  </div>
                )}

                {lesson.lesson_notes && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-sm text-slate-500 mb-1">Notes</p>
                    <p className="text-sm text-slate-700">{lesson.lesson_notes}</p>
                  </div>
                )}

                {lesson.skills_practiced && lesson.skills_practiced.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-sm text-slate-500 mb-2">Skills Practiced</p>
                    <div className="flex flex-wrap gap-1">
                      {lesson.skills_practiced.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {lesson.rating && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">Performance Rating</p>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`text-sm ${
                              star <= lesson.rating ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Lesson Management</h1>
          <p className="text-slate-600">Schedule and track driving lessons</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
            className="flex items-center gap-2"
          >
            {viewMode === 'list' ? <CalendarViewIcon className="w-4 h-4" /> : <List className="w-4 h-4" />}
            {viewMode === 'list' ? 'Calendar View' : 'List View'}
          </Button>
          <Button
            onClick={() => { setEditingLesson(null); setShowForm(true); }}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Schedule Lesson
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <LessonForm
              lesson={editingLesson}
              clients={clients}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingLesson(null);
              }}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <>
          {/* Filter Tabs */}
          <Card className="mb-6 border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">Filter by status:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {['all', 'Scheduled', 'Completed', 'Cancelled', 'No Show', 'unscheduled'].map((status) => (
                  <Button
                    key={status}
                    variant={filterStatus === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus(status)}
                    className={filterStatus === status ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    {status === 'all' ? 'All Lessons' : status === 'unscheduled' ? 'Unscheduled' : status}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {viewMode === 'list' ? <>{renderListView()}</> : <LessonCalendar lessons={filteredLessons} onLessonClick={handleLessonClick} />}

          {filteredLessons.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No lessons found</h3>
              <p className="text-slate-500 mb-4">
                {filterStatus === 'all'
                  ? 'Get started by scheduling your first lesson'
                  : `No lessons with ${filterStatus} status`}
              </p>
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Schedule First Lesson
              </Button>
            </div>
          )}
        </>
      )}

      {selectedLesson && (
        <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Lesson with {selectedLesson.student_name}</DialogTitle>
              <DialogDescription>
                {isValidDate(selectedLesson.start_datetime)
                  ? format(new Date(selectedLesson.start_datetime), "EEEE, MMM d, yyyy")
                  : 'Unscheduled Lesson'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-4">
              <p><strong>Time:</strong> {isValidDate(selectedLesson.start_datetime) && isValidDate(selectedLesson.end_datetime) ? `${format(new Date(selectedLesson.start_datetime), 'h:mm a')} - ${format(new Date(selectedLesson.end_datetime), 'h:mm a')}`: 'TBD'}</p>
              <p><strong>Type:</strong> {lessonTypes.find(lt => lt.key === selectedLesson.lesson_type_key)?.name || selectedLesson.lesson_type_key}</p>
              <p><strong>Instructor:</strong> {selectedLesson.instructor_name || 'TBD'}</p>
              <p><strong>Pickup:</strong> {selectedLesson.pickup_location || 'Not specified'}</p>
              <p><strong>Status:</strong> <Badge className={getStatusColor(selectedLesson.status)}>{selectedLesson.status}</Badge></p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
