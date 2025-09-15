import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, addMonths, subMonths, isSameMonth, isToday, isSameDay } from 'date-fns';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Car } from "lucide-react";

export default function LessonCalendar({ lessons, onLessonClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 text-center text-sm font-medium text-slate-500">
        {days.map(day => (
          <div key={day} className="py-2">{day}</div>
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

    return (
      <div className="grid grid-cols-7 grid-rows-5">
        {days.map(day => {
          const lessonsOnDay = lessons.filter(lesson => isSameDay(new Date(lesson.lesson_date), day));
          return (
            <div
              key={day.toString()}
              className={`border border-slate-200 p-2 h-32 flex flex-col ${
                !isSameMonth(day, monthStart) ? 'bg-slate-50 text-slate-400' : 'bg-white'
              }`}
            >
              <div
                className={`flex justify-center items-center w-7 h-7 rounded-full text-sm font-semibold ${
                  isToday(day) ? 'bg-blue-600 text-white' : ''
                }`}
              >
                {format(day, 'd')}
              </div>
              <div className="mt-1 space-y-1 overflow-y-auto">
                {lessonsOnDay.map(lesson => (
                  <div
                    key={lesson.id}
                    onClick={() => onLessonClick(lesson)}
                    className="p-1 bg-blue-100 rounded-md cursor-pointer hover:bg-blue-200"
                  >
                    <Badge variant="secondary" className="w-full text-left truncate text-xs bg-blue-200 text-blue-800">
                      <Car className="w-3 h-3 mr-1 inline-block"/>
                      {lesson.client_name}
                    </Badge>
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
    <div>
      {renderHeader()}
      <div className="border-t border-l border-slate-200">
        {renderDays()}
        {renderCells()}
      </div>
    </div>
  );
}