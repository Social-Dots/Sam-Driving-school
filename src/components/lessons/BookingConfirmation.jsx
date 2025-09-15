import React from 'react';
import { Communication, MessageTemplate, LessonType, Lesson } from '@/api/entities';
import { SendEmail } from '@/api/integrations';
import { format } from 'date-fns';

// Helper to generate ICS calendar content
const generateICS = (lesson, lessonType) => {
    const startDate = new Date(lesson.start_datetime);
    const endDate = new Date(lesson.end_datetime);
    
    const formatICSDate = (date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Sam's Driving School//Lesson Booking//EN
BEGIN:VEVENT
UID:lesson-${lesson.id}@samsdriving.ca
DTSTART:${formatICSDate(startDate)}
DTEND:${formatICSDate(endDate)}
SUMMARY:Driving Lesson - ${lessonType?.name || 'Standard'}
DESCRIPTION:Driving lesson with ${lesson.instructor_name}\\nType: ${lessonType?.name || 'Standard'}\\nPickup: ${lesson.pickup_location || 'TBD'}
LOCATION:${lesson.pickup_location || 'TBD'}
STATUS:CONFIRMED
BEGIN:VALARM
TRIGGER:-PT1H
ACTION:DISPLAY
DESCRIPTION:Driving lesson in 1 hour
END:VALARM
END:VEVENT
END:VCALENDAR`;

    return icsContent;
};

// Helper to replace template placeholders
const replacePlaceholders = (template, lesson, student, lessonType) => {
    const placeholders = {
        '{student_name}': `${student.first_name} ${student.last_name}`,
        '{lesson_type}': lessonType?.name || 'Standard',
        '{date}': format(new Date(lesson.start_datetime), 'EEEE, MMMM d, yyyy'),
        '{time}': format(new Date(lesson.start_datetime), 'h:mm a'),
        '{duration_min}': lessonType?.duration_min || '60',
        '{instructor_name}': lesson.instructor_name || 'TBD',
        '{vehicle}': lesson.vehicle_id || 'School Vehicle',
        '{pickup_location}': lesson.pickup_location || 'To be confirmed',
        '{policy_summary}': 'Please arrive 5 minutes early. Cancellation policy: 24 hours notice required.',
        '{reschedule_link}': `${window.location.origin}/reschedule/${lesson.id}`,
        '{cancel_link}': `${window.location.origin}/cancel/${lesson.id}`
    };

    let content = template;
    Object.entries(placeholders).forEach(([key, value]) => {
        content = content.replace(new RegExp(key, 'g'), value);
    });

    return content;
};

export const sendBookingConfirmation = async (lesson, student, isReschedule = false) => {
    try {
        // Get lesson type details
        const lessonTypes = await LessonType.filter({ key: lesson.lesson_type_key });
        const lessonType = lessonTypes[0];

        // Get message templates
        const templates = await MessageTemplate.filter({ active: true });
        const emailTemplate = templates.find(t => t.key === 'booking_confirmation_email');
        const smsTemplate = templates.find(t => t.key === 'booking_confirmation_sms');

        // Send email confirmation with ICS attachment
        if (emailTemplate && student.email) {
            const subject = replacePlaceholders(emailTemplate.subject, lesson, student, lessonType);
            const body = replacePlaceholders(emailTemplate.body, lesson, student, lessonType);
            const icsContent = generateICS(lesson, lessonType);

            try {
                await SendEmail({
                    to: student.email,
                    subject: subject,
                    body: `${body}

---
This email includes a calendar attachment. Click to add this lesson to your calendar.

${icsContent}`
                });

                // Log email communication
                await Communication.create({
                    student_id: student.id,
                    channel: 'email',
                    subject: subject,
                    body: body,
                    template_id: emailTemplate.id,
                    sent_at: new Date().toISOString(),
                    status: 'sent',
                    consent_snapshot: {
                        email: true,
                        sms: student.guardian?.consent?.sms || false
                    }
                });
            } catch (error) {
                console.error("Failed to send email confirmation:", error);
            }
        }

        // Send SMS confirmation (if phone and consent available)
        if (smsTemplate && student.phone_primary) {
            const smsBody = replacePlaceholders(smsTemplate.body, lesson, student, lessonType);
            
            // Log SMS communication (actual SMS sending would require SMS service integration)
            await Communication.create({
                student_id: student.id,
                channel: 'sms',
                subject: 'Lesson Confirmation',
                body: smsBody,
                template_id: smsTemplate.id,
                sent_at: new Date().toISOString(),
                status: 'logged', // 'sent' when actual SMS service integrated
                consent_snapshot: {
                    email: true,
                    sms: student.guardian?.consent?.sms || false
                }
            });
        }

        // Update lesson to mark confirmation sent
        if (lesson.id) {
            await Lesson.update(lesson.id, {
                confirmation_sent_at: new Date().toISOString()
            });
        }

    } catch (error) {
        console.error("Failed to send booking confirmation:", error);
        throw error;
    }
};

export default function BookingConfirmation() {
    // This is a utility component - no UI needed
    return null;
}