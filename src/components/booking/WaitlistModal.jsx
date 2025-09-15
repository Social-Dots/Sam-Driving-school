import React, { useState } from 'react';
import { Waitlist, Communication, LessonType } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Clock, Mail, Phone, MapPin, User, Bell, CheckCircle } from "lucide-react";
import { format } from 'date-fns';

export default function WaitlistModal({ 
    isOpen, 
    onClose, 
    slotData, 
    instructors = [],
    onSuccess 
}) {
    const [formData, setFormData] = useState({
        contact_name: '',
        contact_email: '',
        contact_phone: '',
        instructor_preference: 'any',
        pickup_location: '',
        notification_preferences: {
            email: true,
            sms: false
        }
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Create slot key for deduplication
            const slotKey = `${format(slotData.date, 'yyyy-MM-dd')}_${format(slotData.time, 'HH:mm')}_${slotData.lessonType.key}`;
            
            // Create priority score based on timestamp
            const priorityScore = Date.now();

            // Find instructor name
            const preferredInstructor = instructors.find(i => i.id === formData.instructor_preference);

            const waitlistData = {
                contact_name: formData.contact_name,
                contact_email: formData.contact_email,
                contact_phone: formData.contact_phone,
                slot_key: slotKey,
                requested_date: format(slotData.date, 'yyyy-MM-dd'),
                requested_time: format(slotData.time, 'HH:mm'),
                lesson_type_key: slotData.lessonType.key,
                instructor_preference: formData.instructor_preference,
                instructor_name: preferredInstructor?.name || 'Any Instructor',
                pickup_location: formData.pickup_location,
                priority_score: priorityScore,
                notification_preferences: formData.notification_preferences,
                metadata: {
                    original_request: slotData,
                    user_agent: navigator.userAgent,
                    timestamp: new Date().toISOString()
                }
            };

            // Check for existing waitlist entry to prevent duplicates
            const existing = await Waitlist.filter({
                contact_email: formData.contact_email,
                slot_key: slotKey,
                status: 'pending'
            });

            if (existing.length > 0) {
                alert('You are already on the waitlist for this time slot.');
                return;
            }

            await Waitlist.create(waitlistData);

            // Log the waitlist signup
            await Communication.create({
                student_id: null, // No student record yet
                channel: 'system',
                subject: 'Waitlist Registration',
                body: `Joined waitlist for ${slotData.lessonType.name} on ${format(slotData.date, 'MMM d, yyyy')} at ${format(slotData.time, 'h:mm a')}`,
                sent_at: new Date().toISOString(),
                status: 'logged',
                consent_snapshot: {
                    email: formData.notification_preferences.email,
                    sms: formData.notification_preferences.sms
                }
            });

            setIsSuccess(true);
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Failed to join waitlist:', error);
            alert('Failed to join waitlist. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="sm:max-w-md">
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">You're on the waitlist!</h3>
                            <p className="text-slate-600 mt-2">
                                We'll notify you as soon as this time slot becomes available.
                            </p>
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-lg text-sm text-slate-700">
                            <div className="flex items-start gap-2">
                                <Bell className="w-4 h-4 text-blue-600 mt-0.5" />
                                <div className="text-left">
                                    <p className="font-medium text-blue-900">How it works:</p>
                                    <ul className="mt-1 space-y-1 text-blue-800">
                                        <li>• We'll email/text you when a spot opens</li>
                                        <li>• You'll have 15 minutes to secure the booking</li>
                                        <li>• Click the link in our message to book instantly</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <Button onClick={onClose} className="w-full">
                            Got it, thanks!
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-blue-600" />
                        Join Waitlist
                    </DialogTitle>
                </DialogHeader>

                {/* Slot Summary */}
                <div className="bg-slate-50 p-4 rounded-lg mb-4">
                    <h4 className="font-medium text-slate-900 mb-2">Requested Time Slot</h4>
                    <div className="space-y-2 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>
                                {format(slotData.date, 'EEEE, MMM d, yyyy')} at {format(slotData.time, 'h:mm a')}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">{slotData.lessonType.name}</Badge>
                            <Badge variant="outline">{slotData.lessonType.duration_min} minutes</Badge>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Contact Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="contact_name">Full Name *</Label>
                            <Input
                                id="contact_name"
                                value={formData.contact_name}
                                onChange={(e) => setFormData({...formData, contact_name: e.target.value})}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contact_email">Email Address *</Label>
                            <Input
                                id="contact_email"
                                type="email"
                                value={formData.contact_email}
                                onChange={(e) => setFormData({...formData, contact_email: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="contact_phone">Phone Number</Label>
                        <Input
                            id="contact_phone"
                            type="tel"
                            value={formData.contact_phone}
                            onChange={(e) => setFormData({...formData, contact_phone: e.target.value})}
                            placeholder="For SMS notifications (optional)"
                        />
                    </div>

                    {/* Preferences */}
                    <div className="space-y-2">
                        <Label htmlFor="instructor_preference">Instructor Preference</Label>
                        <Select 
                            value={formData.instructor_preference} 
                            onValueChange={(value) => setFormData({...formData, instructor_preference: value})}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="any">Any Available Instructor</SelectItem>
                                {instructors.map(instructor => (
                                    <SelectItem key={instructor.id} value={instructor.id}>
                                        {instructor.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="pickup_location">Pickup Location</Label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                id="pickup_location"
                                value={formData.pickup_location}
                                onChange={(e) => setFormData({...formData, pickup_location: e.target.value})}
                                className="pl-10"
                                placeholder="Enter pickup address"
                            />
                        </div>
                    </div>

                    {/* Notification Preferences */}
                    <div className="space-y-3">
                        <Label>Notification Preferences</Label>
                        <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="email_notifications"
                                    checked={formData.notification_preferences.email}
                                    onCheckedChange={(checked) => 
                                        setFormData({
                                            ...formData,
                                            notification_preferences: {
                                                ...formData.notification_preferences,
                                                email: checked
                                            }
                                        })
                                    }
                                />
                                <Label htmlFor="email_notifications" className="text-sm">
                                    Email notifications
                                </Label>
                            </div>
                            {formData.contact_phone && (
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="sms_notifications"
                                        checked={formData.notification_preferences.sms}
                                        onCheckedChange={(checked) => 
                                            setFormData({
                                                ...formData,
                                                notification_preferences: {
                                                    ...formData.notification_preferences,
                                                    sms: checked
                                                }
                                            })
                                        }
                                    />
                                    <Label htmlFor="sms_notifications" className="text-sm">
                                        SMS notifications
                                    </Label>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Privacy Notice */}
                    <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-800">
                        <p>
                            We'll only use your contact information to notify you about this waitlist. 
                            You can unsubscribe at any time using the link in our messages.
                        </p>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {isSubmitting ? 'Joining...' : 'Join Waitlist'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}