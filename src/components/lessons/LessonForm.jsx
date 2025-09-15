
import React, { useState, useEffect, useCallback } from "react";
import { LessonType, Student, Instructor, Vehicle, Lesson } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Save, X, AlertCircle } from "lucide-react";
import { format, addMinutes } from "date-fns";

import LessonTypeSelector from "./LessonTypeSelector";
import { sendBookingConfirmation } from "./BookingConfirmation";

export default function LessonForm({ lesson, onSave, onCancel, isProcessing }) {
    const [formData, setFormData] = useState(lesson || {
        student_id: '',
        student_name: '',
        instructor_id: '',
        instructor_name: '',
        vehicle_id: '',
        lesson_type_key: '',
        start_datetime: '',
        end_datetime: '',
        pickup_location: '',
        dropoff_location: '',
        status: 'scheduled',
        notes: ''
    });

    const [students, setStudents] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [lessonTypes, setLessonTypes] = useState([]);
    const [selectedLessonType, setSelectedLessonType] = useState(null);
    const [computedEndTime, setComputedEndTime] = useState('');
    const [availabilityCheck, setAvailabilityCheck] = useState(null);

    const loadFormData = useCallback(async () => {
        try {
            const [studentsData, instructorsData, vehiclesData, lessonTypesData] = await Promise.all([
                Student.filter({ status: 'Active' }),
                Instructor.filter({ active: true }),
                Vehicle.filter({ active: true }),
                LessonType.filter({ active: true })
            ]);

            setStudents(studentsData);
            setInstructors(instructorsData);
            setVehicles(vehiclesData);
            setLessonTypes(lessonTypesData);

            // Set selected lesson type if editing
            if (formData.lesson_type_key) {
                const type = lessonTypesData.find(t => t.key === formData.lesson_type_key);
                setSelectedLessonType(type);
            }
        } catch (error) {
            console.error("Failed to load form data:", error);
        }
    }, [formData.lesson_type_key]); // Depend on formData.lesson_type_key to re-run if it changes after initial load

    useEffect(() => {
        loadFormData();
    }, [loadFormData]); // Add loadFormData to dependency array because it's a useCallback memoized function

    useEffect(() => {
        // Update end time when start time or lesson type changes
        if (formData.start_datetime && selectedLessonType) {
            const startTime = new Date(formData.start_datetime);
            const endTime = addMinutes(startTime, selectedLessonType.duration_min);
            const endTimeString = endTime.toISOString().slice(0, 16);
            setComputedEndTime(endTimeString);
            setFormData(prev => ({ ...prev, end_datetime: endTime.toISOString() }));
        }
    }, [formData.start_datetime, selectedLessonType]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Auto-populate student name when student is selected
        if (field === 'student_id') {
            const student = students.find(s => s.id === value);
            if (student) {
                setFormData(prev => ({
                    ...prev,
                    student_name: `${student.first_name} ${student.last_name}`,
                    pickup_location: student.street_address ? 
                        `${student.street_address}, ${student.city}` : ''
                }));
            }
        }

        // Auto-populate instructor name when instructor is selected
        if (field === 'instructor_id') {
            const instructor = instructors.find(i => i.id === value);
            if (instructor) {
                setFormData(prev => ({ ...prev, instructor_name: instructor.name }));
            }
        }
    };

    const handleLessonTypeChange = (lessonTypeKey) => {
        const type = lessonTypes.find(t => t.key === lessonTypeKey);
        setSelectedLessonType(type);
        setFormData(prev => ({ ...prev, lesson_type_key: lessonTypeKey }));
    };

    const checkAvailability = async () => {
        if (!formData.instructor_id || !formData.start_datetime || !selectedLessonType) {
            return;
        }

        try {
            // Get existing lessons for the instructor
            const existingLessons = await Lesson.filter({ 
                instructor_id: formData.instructor_id,
                status: 'scheduled'
            });

            const startTime = new Date(formData.start_datetime);
            const endTime = addMinutes(startTime, selectedLessonType.duration_min);
            const bufferTime = addMinutes(endTime, selectedLessonType.buffer_min);

            // Check for conflicts
            const conflicts = existingLessons.filter(l => {
                if (lesson && l.id === lesson.id) return false; // Exclude current lesson when editing
                
                const lessonStart = new Date(l.start_datetime);
                const lessonEnd = new Date(l.end_datetime);
                
                // Check if there's overlap including buffer
                return (startTime < lessonEnd && endTime > lessonStart) ||
                       (startTime < bufferTime && endTime > lessonStart);
            });

            setAvailabilityCheck({
                available: conflicts.length === 0,
                conflicts: conflicts
            });

        } catch (error) {
            console.error("Failed to check availability:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (availabilityCheck && !availabilityCheck.available) {
            alert("Time slot conflicts with existing lessons. Please choose a different time.");
            return;
        }

        try {
            await onSave(formData);
            
            // Send booking confirmation for new bookings
            if (!lesson && formData.status === 'scheduled') {
                const student = students.find(s => s.id === formData.student_id);
                if (student) {
                    try {
                        await sendBookingConfirmation(formData, student, false);
                    } catch (error) {
                        console.error("Failed to send confirmation:", error);
                        // Don't fail the whole operation if confirmation fails
                    }
                }
            }
        } catch (error) {
            console.error("Failed to save lesson:", error);
        }
    };

    return (
        <Card className="border-0 shadow-xl">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    {lesson ? 'Edit Lesson' : 'Schedule New Lesson'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Student Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="student_id">Student *</Label>
                        <Select value={formData.student_id} onValueChange={(value) => handleChange('student_id', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a student" />
                            </SelectTrigger>
                            <SelectContent>
                                {students.map(student => (
                                    <SelectItem key={student.id} value={student.id}>
                                        {student.first_name} {student.last_name} - {student.program_code}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Lesson Type Selection */}
                    <div className="space-y-2">
                        <Label>Lesson Type *</Label>
                        <LessonTypeSelector 
                            value={formData.lesson_type_key}
                            onChange={handleLessonTypeChange}
                            programCode={students.find(s => s.id === formData.student_id)?.program_code}
                        />
                    </div>

                    {/* Date and Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start_datetime">Start Date & Time *</Label>
                            <Input
                                id="start_datetime"
                                type="datetime-local"
                                value={formData.start_datetime ? formData.start_datetime.slice(0, 16) : ''}
                                onChange={(e) => handleChange('start_datetime', e.target.value)}
                                onBlur={checkAvailability}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="end_datetime">End Time (Auto-computed)</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="end_datetime"
                                    type="datetime-local"
                                    value={computedEndTime}
                                    disabled
                                    className="bg-slate-50"
                                />
                                {selectedLessonType && (
                                    <Badge variant="secondary">
                                        {selectedLessonType.duration_min}min + {selectedLessonType.buffer_min}min buffer
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Availability Check */}
                    {availabilityCheck && (
                        <div className={`p-3 rounded-lg ${
                            availabilityCheck.available 
                                ? 'bg-green-50 border border-green-200' 
                                : 'bg-red-50 border border-red-200'
                        }`}>
                            <div className="flex items-center gap-2">
                                {availabilityCheck.available ? (
                                    <>
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="text-green-700 font-medium">Time slot available</span>
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle className="w-4 h-4 text-red-500" />
                                        <span className="text-red-700 font-medium">
                                            Conflicts with {availabilityCheck.conflicts.length} existing lesson(s)
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Instructor and Vehicle */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="instructor_id">Instructor *</Label>
                            <Select value={formData.instructor_id} onValueChange={(value) => handleChange('instructor_id', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select instructor" />
                                </SelectTrigger>
                                <SelectContent>
                                    {instructors.map(instructor => (
                                        <SelectItem key={instructor.id} value={instructor.id}>
                                            {instructor.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vehicle_id">Vehicle</Label>
                            <Select value={formData.vehicle_id} onValueChange={(value) => handleChange('vehicle_id', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select vehicle" />
                                </SelectTrigger>
                                <SelectContent>
                                    {vehicles.map(vehicle => (
                                        <SelectItem key={vehicle.id} value={vehicle.id}>
                                            {vehicle.make_model} - {vehicle.plate}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Locations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="pickup_location">Pickup Location</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    id="pickup_location"
                                    value={formData.pickup_location}
                                    onChange={(e) => handleChange('pickup_location', e.target.value)}
                                    className="pl-10"
                                    placeholder="Enter pickup address"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dropoff_location">Drop-off Location</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    id="dropoff_location"
                                    value={formData.dropoff_location}
                                    onChange={(e) => handleChange('dropoff_location', e.target.value)}
                                    className="pl-10"
                                    placeholder="Enter drop-off address"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="scheduled">Scheduled</SelectItem>
                                <SelectItem value="unscheduled">Unscheduled</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="canceled">Canceled</SelectItem>
                                <SelectItem value="no_show">No Show</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => handleChange('notes', e.target.value)}
                            rows={3}
                            placeholder="Add any notes about this lesson..."
                        />
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            className="bg-blue-600 hover:bg-blue-700" 
                            disabled={isProcessing || (availabilityCheck && !availabilityCheck.available)}
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isProcessing ? 'Saving...' : (lesson ? 'Update Lesson' : 'Schedule Lesson')}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
