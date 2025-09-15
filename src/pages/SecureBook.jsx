import React, { useState, useEffect } from 'react';
import { Waitlist } from '@/api/entities';
import { convertWaitlistToBooking } from '../components/booking/WaitlistNotifier';
import BookingWidget from '../components/booking/BookingWidget';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { format, differenceInMinutes } from 'date-fns';

export default function SecureBook() {
    const [waitlistEntry, setWaitlistEntry] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isExpired, setIsExpired] = useState(false);
    const [bookingCompleted, setBookingCompleted] = useState(false);

    useEffect(() => {
        // Get token from URL params
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        
        if (!token) {
            setIsLoading(false);
            return;
        }

        loadWaitlistEntry(token);
    }, []);

    useEffect(() => {
        if (!waitlistEntry || isExpired) return;

        const updateTimer = () => {
            const now = new Date();
            const expires = new Date(waitlistEntry.hold_expires_at);
            const minutes = differenceInMinutes(expires, now);
            
            if (minutes <= 0) {
                setIsExpired(true);
                setTimeRemaining(0);
            } else {
                setTimeRemaining(minutes);
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [waitlistEntry, isExpired]);

    const loadWaitlistEntry = async (token) => {
        setIsLoading(true);
        try {
            const entries = await Waitlist.filter({
                hold_token: token,
                status: 'notified'
            });

            if (entries.length === 0) {
                setIsExpired(true);
            } else {
                const entry = entries[0];
                const now = new Date();
                const expires = new Date(entry.hold_expires_at);
                
                if (now >= expires) {
                    setIsExpired(true);
                } else {
                    setWaitlistEntry(entry);
                }
            }
        } catch (error) {
            console.error('Failed to load waitlist entry:', error);
            setIsExpired(true);
        }
        setIsLoading(false);
    };

    const handleBookingSuccess = () => {
        setBookingCompleted(true);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your reserved slot...</p>
                </div>
            </div>
        );
    }

    if (bookingCompleted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Card className="max-w-md mx-4">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
                        <p className="text-slate-600 mb-6">
                            Your lesson has been successfully booked. You'll receive a confirmation email shortly.
                        </p>
                        <Button onClick={() => window.location.href = '/'}>
                            Return to Homepage
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (isExpired || !waitlistEntry) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Card className="max-w-md mx-4">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle className="w-8 h-8 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Link Expired</h2>
                        <p className="text-slate-600 mb-6">
                            Sorry, this booking link has expired or is no longer valid. 
                            The time slot may have been offered to someone else.
                        </p>
                        <div className="space-y-3">
                            <Button onClick={() => window.location.href = '/book'} className="w-full">
                                Book a New Lesson
                            </Button>
                            <Button variant="outline" onClick={() => window.location.href = '/'} className="w-full">
                                Return to Homepage
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Timer Bar */}
            <div className="bg-orange-100 border-b border-orange-200 p-4">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <Clock className="w-5 h-5 text-orange-600" />
                        <span className="font-semibold text-orange-900">
                            Time Remaining: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                        </span>
                    </div>
                    <p className="text-sm text-orange-700">
                        Your reserved slot expires at {format(new Date(waitlistEntry.hold_expires_at), 'h:mm a')}
                    </p>
                </div>
            </div>

            {/* Reserved Slot Info */}
            <div className="max-w-4xl mx-auto p-6">
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <div className="text-center mb-4">
                            <h1 className="text-2xl font-bold text-slate-900 mb-2">
                                🎉 Your Slot is Reserved!
                            </h1>
                            <p className="text-slate-600">
                                Complete your booking below to secure this time slot.
                            </p>
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h3 className="font-semibold text-blue-900 mb-2">Reserved Slot Details:</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
                                <div>
                                    <strong>Date:</strong><br />
                                    {format(new Date(waitlistEntry.requested_date), 'EEEE, MMM d, yyyy')}
                                </div>
                                <div>
                                    <strong>Time:</strong><br />
                                    {waitlistEntry.requested_time}
                                </div>
                                <div>
                                    <strong>Lesson Type:</strong><br />
                                    {waitlistEntry.lesson_type_key}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pre-filled Booking Widget */}
                <BookingWidget 
                    prefillData={{
                        lessonTypeKey: waitlistEntry.lesson_type_key,
                        selectedDate: new Date(waitlistEntry.requested_date),
                        selectedTime: waitlistEntry.requested_time,
                        instructorPreference: waitlistEntry.instructor_preference,
                        pickupLocation: waitlistEntry.pickup_location,
                        contactName: waitlistEntry.contact_name,
                        contactEmail: waitlistEntry.contact_email,
                        contactPhone: waitlistEntry.contact_phone,
                        isWaitlistBooking: true,
                        holdToken: waitlistEntry.hold_token
                    }}
                    onSuccess={handleBookingSuccess}
                />
            </div>
        </div>
    );
}