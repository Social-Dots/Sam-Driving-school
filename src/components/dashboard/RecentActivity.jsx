
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecentActivity({ lessons, payments, isLoading }) {
  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const recentActivities = [
    ...lessons.filter(l => isValidDate(l.start_datetime)).slice(0, 3).map(lesson => ({
      type: 'lesson',
      data: lesson,
      date: new Date(lesson.start_datetime)
    })),
    ...payments.filter(p => isValidDate(p.paid_at)).slice(0, 3).map(payment => ({
      type: 'payment',
      data: payment,
      date: new Date(payment.paid_at)
    }))
  ].sort((a, b) => b.date - a.date).slice(0, 5);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <div className="w-2 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-48 mb-2" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))
        ) : (
          recentActivities.map((activity, index) => (
            <div key={index} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors duration-200">
              <div className={`p-2 rounded-xl ${
                activity.type === 'lesson' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'bg-green-100 text-green-600'
              }`}>
                {activity.type === 'lesson' ? (
                  <Calendar className="w-5 h-5" />
                ) : (
                  <CreditCard className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-slate-900 truncate">
                    {activity.type === 'lesson' 
                      ? `Lesson with ${activity.data.student_name}`
                      : `Payment from ${activity.data.student_name}`
                    }
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    {activity.type === 'lesson' ? activity.data.lesson_type : `$${activity.data.amount}`}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500">
                  {format(activity.date, "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
