import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, isAfter, startOfDay } from 'date-fns';

export default function Step2_AvailabilityGrid({ 
  selectedService, 
  availability, 
  onSlotSelect, 
  selectedSlot, 
  isLoading 
}) {
  const [currentWeek, setCurrentWeek] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [weekDates, setWeekDates] = useState([]);

  // Generate week dates
  useEffect(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      dates.push(addDays(currentWeek, i));
    }
    setWeekDates(dates);
  }, [currentWeek]);

  const goToPreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7));
  };

  const handleSlotClick = useCallback((dateKey, slot) => {
    if (slot.available) {
      const slotData = {
        date: dateKey,
        time: slot.time instanceof Date ? slot.time : new Date(slot.time),
        instructorId: slot.instructor_id,
        instructorName: slot.instructor_name,
        price: slot.price || selectedService?.price || 0
      };
      onSlotSelect(slotData);
    }
  }, [onSlotSelect, selectedService]);

  const isSlotSelected = useCallback((dateKey, slot) => {
    if (!selectedSlot) return false;
    
    const slotTime = slot.time instanceof Date ? slot.time : new Date(slot.time);
    const selectedTime = selectedSlot.time instanceof Date ? selectedSlot.time : new Date(selectedSlot.time);
    
    return selectedSlot.date === dateKey && 
           slotTime.getTime() === selectedTime.getTime() &&
           slot.instructor_id === selectedSlot.instructorId;
  }, [selectedSlot]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Available Times
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading available times...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Choose Your Time
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium px-3">
              {format(currentWeek, 'MMM d')} - {format(addDays(currentWeek, 6), 'MMM d, yyyy')}
            </span>
            <Button variant="outline" size="sm" onClick={goToNextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {weekDates.map((date) => {
            const dateKey = format(date, 'yyyy-MM-dd');
            const daySlots = availability[dateKey] || [];
            const today = startOfDay(new Date());
            const isToday = isSameDay(date, today);
            const isPastDate = !isAfter(date, today) && !isToday;

            return (
              <div key={dateKey} className="space-y-2">
                <div className="text-center">
                  <div className="font-semibold text-sm">{format(date, 'EEE')}</div>
                  <div className={`text-lg ${isToday ? 'text-blue-600 font-bold' : isPastDate ? 'text-gray-400' : ''}`}>
                    {format(date, 'd')}
                  </div>
                </div>
                
                <div className="space-y-1">
                  {isPastDate ? (
                    <div className="text-xs text-gray-400 text-center py-2">
                      Past date
                    </div>
                  ) : daySlots.length === 0 ? (
                    <div className="text-xs text-gray-500 text-center py-2">
                      No slots
                    </div>
                  ) : (
                    daySlots.map((slot, index) => {
                      const slotTime = slot.time instanceof Date ? slot.time : new Date(slot.time);
                      const timeString = format(slotTime, 'h:mm a');
                      const isSelected = isSlotSelected(dateKey, slot);
                      
                      return (
                        <Button
                          key={`${dateKey}-${index}-${slot.instructor_id || 'no-instructor'}`}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          className={`w-full text-xs p-1 h-auto ${
                            slot.available 
                              ? 'hover:bg-blue-50 hover:border-blue-300' 
                              : 'opacity-50 cursor-not-allowed'
                          } ${isSelected ? 'bg-blue-600 text-white' : ''}`}
                          onClick={() => handleSlotClick(dateKey, slot)}
                          disabled={!slot.available}
                        >
                          <div className="flex flex-col items-center py-1">
                            <div className="font-medium">{timeString}</div>
                            {slot.instructor_name && (
                              <div className="flex items-center gap-1 text-[10px] opacity-75">
                                <User className="w-2 h-2" />
                                {slot.instructor_name.split(' ')[0]}
                              </div>
                            )}
                            {slot.price && (
                              <div className="text-[10px] opacity-75">
                                ${slot.price}
                              </div>
                            )}
                          </div>
                        </Button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {selectedSlot && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Selected Time:</h4>
            <div className="flex items-center gap-4 text-sm">
              <Badge variant="default" className="bg-blue-600">
                {format(new Date(selectedSlot.date), 'EEEE, MMMM d, yyyy')}
              </Badge>
              <Badge variant="outline">
                {format(selectedSlot.time, 'h:mm a')}
              </Badge>
              {selectedSlot.instructorName && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {selectedSlot.instructorName}
                </Badge>
              )}
              {selectedSlot.price > 0 && (
                <Badge variant="outline">
                  ${selectedSlot.price}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}