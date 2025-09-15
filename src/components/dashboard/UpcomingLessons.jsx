
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, User } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function UpcomingLessons({ lessons, isLoading }) {
  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const upcomingLessons = lessons
    .filter(lesson => isValidDate(lesson.start_datetime) && new Date(lesson.start_datetime) >= new Date() && lesson.status === 'Scheduled')
    .sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime))
    .slice(0, 4);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <div className="w-2 h-6 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
          Upcoming Lessons
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="p-4 border border-slate-200 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-5 w-32" />
              </div>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))
        ) : upcomingLessons.length > 0 ? (
          upcomingLessons.map((lesson) => (
            <div key={lesson.id} className="p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors duration-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{lesson.student_name}</p>
                    <Badge variant="secondary" className="text-xs">
                      {lesson.lesson_type}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(lesson.start_datetime), "EEEE, MMM d, yyyy")}</span>
                </div>
                {isValidDate(lesson.start_datetime) && isValidDate(lesson.end_datetime) && (
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>
                            {format(new Date(lesson.start_datetime), 'h:mm a')} - {format(new Date(lesson.end_datetime), 'h:mm a')}
                        </span>
                    </div>
                )}
                {lesson.pickup_location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{lesson.pickup_location}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No upcoming lessons scheduled</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
