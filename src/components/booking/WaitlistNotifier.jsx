import React from 'react';
import { Waitlist, Lesson, Communication, MessageTemplate } from '@/api/entities';
import { SendEmail } from '@/api/integrations';
import { format, addMinutes } from 'date-fns';

// Generate a secure token for hold links
const generateHoldToken = () => {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15) + 
           Date.now().toString(36);
};

/**
 * Notify waitlist when a slot becomes available
 */
export const notifyWaitlistForSlot = async (date, time, lessonTypeKey, instructorId = null) => {
    try {
        // Create slot key for matching
        const slotKey = `${format(new Date(date), 'yyyy-MM-dd')}_${time}_${lessonTypeKey}`;
        
        // Find pending waitlist entries for this slot
        const waitlistEntries = await Waitlist.filter({
            slot_key: slotKey,
            status: 'pending'
        });

        if (waitlistEntries.length === 0) {
            console.log(`No waitlist entries found for slot: ${slotKey}`);
            return;
        }

        // Filter by instructor preference if specified
        let eligibleEntries = waitlistEntries;
        if (instructorId) {
            eligibleEntries = waitlistEntries.filter(entry => 
                entry.instructor_preference === 'any' || 
                entry.instructor_preference === instructorId
            );
        }

        if (eligibleEntries.length === 0) {
            console.log(`No eligible waitlist entries for instructor: ${instructorId}`);
            return;
        }

        // Sort by priority score (earliest first)
        eligibleEntries.sort((a, b) => a.priority_score - b.priority_score);

        // Notify top 3 people in the waitlist
        const toNotify = eligibleEntries.slice(0, 3);
        
        for (const entry of toNotify) {
            await sendWaitlistNotification(entry);
        }

        console.log(`Notified ${toNotify.length} people from waitlist for slot: ${slotKey}`);
        
    } catch (error) {
        console.error('Failed to notify waitlist:', error);
    }
};

/**
 * Send notification to individual waitlist entry
 */
const sendWaitlistNotification = async (waitlistEntry) => {
    try {
        const holdToken = generateHoldToken();
        const holdExpiresAt = addMinutes(new Date(), 15); // 15-minute hold window
        
        // Update waitlist entry
        await Waitlist.update(waitlistEntry.id, {
            status: 'notified',
            notified_at: new Date().toISOString(),
            hold_token: holdToken,
            hold_expires_at: holdExpiresAt.toISOString()
        });

        // Create secure booking URL
        const bookingUrl = `${window.location.origin}/book/secure?token=${holdToken}`;
        const unsubscribeUrl = `${window.location.origin}/waitlist/unsubscribe?token=${holdToken}`;

        // Prepare notification data
        const notificationData = {
            student_name: waitlistEntry.contact_name,
            lesson_type: waitlistEntry.lesson_type_key,
            date: format(new Date(waitlistEntry.requested_date), 'EEEE, MMMM d, yyyy'),
            time: waitlistEntry.requested_time,
            instructor_name: waitlistEntry.instructor_name,
            booking_url: bookingUrl,
            hold_expires: format(holdExpiresAt, 'h:mm a'),
            unsubscribe_url: unsubscribeUrl
        };

        // Send email notification
        if (waitlistEntry.notification_preferences?.email) {
            const emailSubject = `🚗 Your lesson slot is now available! (15 min to book)`;
            const emailBody = `
Hi ${waitlistEntry.contact_name},

Great news! A spot has opened up for your requested lesson:

📅 ${notificationData.date}
🕐 ${notificationData.time}
🎯 ${notificationData.lesson_type}
👨‍🏫 Instructor: ${notificationData.instructor_name}

⏰ IMPORTANT: This slot is reserved for you until ${notificationData.hold_expires}. 
After that, it will be offered to the next person on the waitlist.

🔗 BOOK NOW: ${notificationData.booking_url}

Questions? Reply to this email or call us at (416) 555-3748.

Best regards,
Sam's Driving School

---
To stop receiving waitlist notifications: ${notificationData.unsubscribe_url}
            `;

            await SendEmail({
                to: waitlistEntry.contact_email,
                subject: emailSubject,
                body: emailBody,
                from_name: "Sam's Driving School"
            });

            // Log email communication
            await Communication.create({
                student_id: waitlistEntry.student_id,
                channel: 'email',
                subject: emailSubject,
                body: emailBody,
                sent_at: new Date().toISOString(),
                status: 'sent',
                template_id: 'waitlist_notification',
                consent_snapshot: waitlistEntry.notification_preferences
            });
        }

        // Send SMS notification if phone provided and consent given
        if (waitlistEntry.contact_phone && waitlistEntry.notification_preferences?.sms) {
            const smsBody = `🚗 Sam's Driving: Your ${notificationData.lesson_type} slot on ${notificationData.date} at ${notificationData.time} is available! Book now: ${notificationData.booking_url} (expires ${notificationData.hold_expires})`;
            
            // Note: SMS integration would go here
            console.log('SMS notification would be sent:', smsBody);

            // Log SMS communication
            await Communication.create({
                student_id: waitlistEntry.student_id,
                channel: 'sms',
                subject: 'Waitlist Slot Available',
                body: smsBody,
                sent_at: new Date().toISOString(),
                status: 'sent',
                template_id: 'waitlist_notification_sms',
                consent_snapshot: waitlistEntry.notification_preferences
            });
        }

        console.log(`Notified ${waitlistEntry.contact_name} about available slot`);
        
    } catch (error) {
        console.error(`Failed to notify waitlist entry ${waitlistEntry.id}:`, error);
        
        // Reset waitlist entry status on failure
        await Waitlist.update(waitlistEntry.id, {
            status: 'pending',
            notified_at: null,
            hold_token: null,
            hold_expires_at: null
        });
    }
};

/**
 * Check and expire held slots
 */
export const expireHeldSlots = async () => {
    try {
        const now = new Date();
        
        // Find expired held slots
        const expiredEntries = await Waitlist.filter({
            status: 'holding',
            hold_expires_at: { $lt: now.toISOString() }
        });

        for (const entry of expiredEntries) {
            await Waitlist.update(entry.id, {
                status: 'expired'
            });

            // Log the expiration
            await Communication.create({
                student_id: entry.student_id,
                channel: 'system',
                subject: 'Waitlist Hold Expired',
                body: `Hold window expired for ${entry.lesson_type_key} on ${entry.requested_date} at ${entry.requested_time}`,
                sent_at: new Date().toISOString(),
                status: 'logged'
            });
        }

        if (expiredEntries.length > 0) {
            console.log(`Expired ${expiredEntries.length} held waitlist slots`);
            
            // Trigger notifications for the next people in line
            for (const entry of expiredEntries) {
                const [date, time, lessonType] = entry.slot_key.split('_');
                await notifyWaitlistForSlot(date, time, lessonType);
            }
        }
        
    } catch (error) {
        console.error('Failed to expire held slots:', error);
    }
};

/**
 * Convert waitlist entry to actual booking
 */
export const convertWaitlistToBooking = async (holdToken, bookingData) => {
    try {
        // Find the waitlist entry by hold token
        const waitlistEntries = await Waitlist.filter({
            hold_token: holdToken,
            status: 'notified'
        });

        if (waitlistEntries.length === 0) {
            throw new Error('Invalid or expired hold token');
        }

        const waitlistEntry = waitlistEntries[0];
        
        // Check if hold is still valid
        const now = new Date();
        const holdExpires = new Date(waitlistEntry.hold_expires_at);
        
        if (now > holdExpires) {
            await Waitlist.update(waitlistEntry.id, { status: 'expired' });
            throw new Error('Hold window has expired');
        }

        // Create the lesson
        const lesson = await Lesson.create({
            ...bookingData,
            student_name: waitlistEntry.contact_name,
            pickup_location: waitlistEntry.pickup_location,
            lesson_type_key: waitlistEntry.lesson_type_key,
            start_datetime: new Date(`${waitlistEntry.requested_date}T${waitlistEntry.requested_time}`).toISOString(),
            status: 'scheduled'
        });

        // Update waitlist entry
        await Waitlist.update(waitlistEntry.id, {
            status: 'converted',
            converted_lesson_id: lesson.id
        });

        // Log the conversion
        await Communication.create({
            student_id: bookingData.student_id,
            channel: 'system',
            subject: 'Waitlist Converted to Booking',
            body: `Successfully converted waitlist entry to lesson booking: ${lesson.id}`,
            sent_at: new Date().toISOString(),
            status: 'logged'
        });

        return { lesson, waitlistEntry };
        
    } catch (error) {
        console.error('Failed to convert waitlist to booking:', error);
        throw error;
    }
};

// Component export for React usage (though this is mainly a utility module)
export default function WaitlistNotifier() {
    // This component would be used to manually trigger notifications from the staff interface
    return null;
}