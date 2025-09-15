import React, { useState, useEffect } from 'react';
import { Lesson, Instructor } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, User } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';

export default function CalendarPage() {
  const [lessons, setLessons] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedInstructor, setSelectedInstructor] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const fetchData = async () => {
    const [lessonData, instructorData] = await Promise.all([
      Lesson.list(),
      Instructor.list()
    ]);
    setLessons(lessonData);
    setInstructors(instructorData);
  };

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-slate-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div>
          <Select value={selectedInstructor} onValueChange={setSelectedInstructor}>
            <SelectTrigger className="w-[200px]">
              <User className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by instructor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Instructors</SelectItem>
              {instructors.map(inst => (
                <SelectItem key={inst.id} value={inst.name}>{inst.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  };
  
  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 text-center font-semibold text-slate-600">
        {days.map(day => (
          <div key={day} className="py-2 border-b-2">{day}</div>
        ))}
      </div>
    );
  };
  
  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    
    const filteredLessons = lessons.filter(lesson =>
      selectedInstructor === 'all' || lesson.instructor_name === selectedInstructor
    );

    return (
      <div className="grid grid-cols-7 grid-rows-5">
        {days.map(day => {
          const dayLessons = filteredLessons.filter(lesson => 
            isValidDate(lesson.start_datetime) && isSameDay(new Date(lesson.start_datetime), day)
          );
          return (
            <div
              key={day.toString()}
              className="border border-slate-200 p-2 min-h-[120px]"
            >
              <span className={`p-1 ${!isSameMonth(day, monthStart) ? 'text-slate-400' : ''}`}>
                {format(day, 'd')}
              </span>
              <div className="mt-1">
                {dayLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-2 rounded-lg text-sm mb-1 cursor-pointer hover:bg-blue-200"
                  >
                    <p className="font-semibold truncate">{lesson.student_name}</p>
                    <p className="text-xs">
                      {isValidDate(lesson.start_datetime) 
                        ? format(new Date(lesson.start_datetime), 'h:mm a')
                        : 'TBD'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-600" />
            Lesson Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </CardContent>
      </Card>
    </div>
  );
}