import { 
    Instructor, 
    Lesson, 
    LessonType, 
    InstructorSchedule, 
    TimeOff, 
    Blackout, 
    Vehicle, 
    VehicleMaintenance 
} from "@/api/entities";
import { 
    set, 
    getDay, 
    parse, 
    eachMinuteOfInterval, 
    isWithinInterval, 
    addMinutes, 
    format, 
    isAfter, 
    isBefore,
    startOfDay,
    endOfDay,
    parseISO
} from 'date-fns';

/**
 * Checks if a time slot conflicts with existing lessons
 */
const hasLessonConflict = (startTime, endTime, existingLessons, excludeLessonId = null) => {
    return existingLessons.some(lesson => {
        if (excludeLessonId && lesson.id === excludeLessonId) return false;
        
        const lessonStart = new Date(lesson.start_datetime);
        const lessonEnd = new Date(lesson.end_datetime);
        return startTime < lessonEnd && endTime > lessonStart;
    });
};

/**
 * Checks if instructor is available during the time slot
 */
const isInstructorAvailable = async (instructorId, startTime, endTime) => {
    try {
        const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][getDay(startTime)];
        
        // Check regular schedule
        const schedules = await InstructorSchedule.filter({ 
            instructor_id: instructorId, 
            day_of_week: dayOfWeek,
            active: true 
        });
        
        if (schedules.length === 0) return false;
        
        const schedule = schedules[0];
        const dayStart = parse(schedule.start_time, 'HH:mm', startTime);
        const dayEnd = parse(schedule.end_time, 'HH:mm', startTime);
        
        // Check if slot is within working hours
        if (!isWithinInterval(startTime, { start: dayStart, end: dayEnd }) ||
            !isWithinInterval(addMinutes(endTime, -1), { start: dayStart, end: dayEnd })) {
            return false;
        }
        
        // Check break times
        if (schedule.break_start && schedule.break_end) {
            const breakStart = parse(schedule.break_start, 'HH:mm', startTime);
            const breakEnd = parse(schedule.break_end, 'HH:mm', startTime);
            
            if (startTime < breakEnd && endTime > breakStart) {
                return false;
            }
        }
        
        // Check time off
        const dateStr = format(startTime, 'yyyy-MM-dd');
        const timeOffs = await TimeOff.filter({ 
            instructor_id: instructorId,
            approved: true
        });
        
        for (const timeOff of timeOffs) {
            if (dateStr >= timeOff.start_date && dateStr <= timeOff.end_date) {
                if (timeOff.all_day) return false;
                
                if (timeOff.start_time && timeOff.end_time) {
                    const offStart = parse(timeOff.start_time, 'HH:mm', startTime);
                    const offEnd = parse(timeOff.end_time, 'HH:mm', startTime);
                    
                    if (startTime < offEnd && endTime > offStart) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    } catch (error) {
        console.error('Error checking instructor availability:', error);
        return false;
    }
};

/**
 * Checks if a vehicle is available during the time slot
 */
const isVehicleAvailable = async (vehicleId, startTime, endTime) => {
    try {
        const vehicle = await Vehicle.get(vehicleId);
        if (!vehicle || !vehicle.active || vehicle.availability !== 'Available') {
            return false;
        }
        
        // Check maintenance blocks
        const dateStr = format(startTime, 'yyyy-MM-dd');
        const maintenances = await VehicleMaintenance.filter({ 
            vehicle_id: vehicleId,
            completed: false
        });
        
        for (const maintenance of maintenances) {
            if (dateStr >= maintenance.start_date && dateStr <= maintenance.end_date) {
                if (maintenance.all_day) return false;
                
                if (maintenance.start_time && maintenance.end_time) {
                    const maintStart = parse(maintenance.start_time, 'HH:mm', startTime);
                    const maintEnd = parse(maintenance.end_time, 'HH:mm', startTime);
                    
                    if (startTime < maintEnd && endTime > maintStart) {
                        return false;
                    }
                }
            }
        }
        
        // Check existing lessons using this vehicle
        const existingLessons = await Lesson.filter({ 
            vehicle_id: vehicleId,
            status: 'scheduled'
        });
        
        return !hasLessonConflict(startTime, endTime, existingLessons);
    } catch (error) {
        console.error('Error checking vehicle availability:', error);
        return false;
    }
};

/**
 * Checks for school-wide blackout periods
 */
const isBlackoutPeriod = async (startTime, endTime) => {
    try {
        const dateStr = format(startTime, 'yyyy-MM-dd');
        const blackouts = await Blackout.filter({ active: true });
        
        for (const blackout of blackouts) {
            if (dateStr >= blackout.start_date && dateStr <= blackout.end_date) {
                if (blackout.all_day) return true;
                
                if (blackout.start_time && blackout.end_time) {
                    const blackoutStart = parse(blackout.start_time, 'HH:mm', startTime);
                    const blackoutEnd = parse(blackout.end_time, 'HH:mm', startTime);
                    
                    if (startTime < blackoutEnd && endTime > blackoutStart) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    } catch (error) {
        console.error('Error checking blackout periods:', error);
        return false;
    }
};

/**
 * Main availability engine - gets available slots for a given day and lesson type
 */
export const getAvailableSlots = async (day, lessonType, instructorId = null, vehicleId = null) => {
    if (!day || !lessonType) return [];
    
    try {
        // Get all active instructors and vehicles
        const [instructors, vehicles] = await Promise.all([
            instructorId ? [await Instructor.get(instructorId)] : Instructor.filter({ active: true }),
            vehicleId ? [await Vehicle.get(vehicleId)] : Vehicle.filter({ active: true, availability: 'Available' })
        ]);
        
        const availableSlots = [];
        const dayStart = set(day, { hours: 6, minutes: 0, seconds: 0 }); // Start at 6 AM
        const dayEnd = set(day, { hours: 22, minutes: 0, seconds: 0 }); // End at 10 PM
        
        // Generate potential slots every 30 minutes
        const potentialSlots = eachMinuteOfInterval(
            { start: dayStart, end: dayEnd },
            { step: 30 }
        );
        
        for (const slotStart of potentialSlots) {
            const slotEnd = addMinutes(slotStart, lessonType.duration_min);
            const slotEndWithBuffer = addMinutes(slotEnd, lessonType.buffer_min);
            
            // Skip if in blackout period
            if (await isBlackoutPeriod(slotStart, slotEndWithBuffer)) {
                continue;
            }
            
            // Find available instructor-vehicle combinations
            for (const instructor of instructors) {
                if (!(await isInstructorAvailable(instructor.id, slotStart, slotEndWithBuffer))) {
                    continue;
                }
                
                // Check instructor's existing lessons
                const instructorLessons = await Lesson.filter({ 
                    instructor_id: instructor.id,
                    status: 'scheduled'
                });
                
                if (hasLessonConflict(slotStart, slotEndWithBuffer, instructorLessons)) {
                    continue;
                }
                
                for (const vehicle of vehicles) {
                    if (await isVehicleAvailable(vehicle.id, slotStart, slotEndWithBuffer)) {
                        // Check if this time slot is already added (avoid duplicates)
                        if (!availableSlots.some(s => s.time.getTime() === slotStart.getTime())) {
                            availableSlots.push({
                                time: slotStart,
                                endTime: slotEnd,
                                instructor,
                                vehicle,
                                lessonType
                            });
                            break; // Found a vehicle for this instructor, move to next time slot
                        }
                    }
                }
            }
        }
        
        return availableSlots.sort((a, b) => a.time - b.time);
    } catch (error) {
        console.error('Error in availability engine:', error);
        return [];
    }
};

/**
 * Checks if a specific time slot is available for booking
 */
export const isSlotAvailable = async (startTime, lessonType, instructorId, vehicleId, excludeLessonId = null) => {
    const endTime = addMinutes(startTime, lessonType.duration_min);
    const endTimeWithBuffer = addMinutes(endTime, lessonType.buffer_min);
    
    // Check blackout periods
    if (await isBlackoutPeriod(startTime, endTimeWithBuffer)) {
        return { available: false, reason: 'Blackout period' };
    }
    
    // Check instructor availability
    if (!(await isInstructorAvailable(instructorId, startTime, endTimeWithBuffer))) {
        return { available: false, reason: 'Instructor not available' };
    }
    
    // Check vehicle availability
    if (!(await isVehicleAvailable(vehicleId, startTime, endTimeWithBuffer))) {
        return { available: false, reason: 'Vehicle not available' };
    }
    
    // Check for lesson conflicts
    const instructorLessons = await Lesson.filter({ 
        instructor_id: instructorId,
        status: 'scheduled'
    });
    
    if (hasLessonConflict(startTime, endTimeWithBuffer, instructorLessons, excludeLessonId)) {
        return { available: false, reason: 'Time slot already booked' };
    }
    
    return { available: true };
};

/**
 * Gets instructor's weekly schedule template
 */
export const getInstructorSchedule = async (instructorId) => {
    try {
        return await InstructorSchedule.filter({ 
            instructor_id: instructorId,
            active: true
        });
    } catch (error) {
        console.error('Error getting instructor schedule:', error);
        return [];
    }
};

/**
 * Gets available vehicles for a time slot
 */
export const getAvailableVehicles = async (startTime, endTime) => {
    try {
        const vehicles = await Vehicle.filter({ active: true, availability: 'Available' });
        const availableVehicles = [];
        
        for (const vehicle of vehicles) {
            if (await isVehicleAvailable(vehicle.id, startTime, endTime)) {
                availableVehicles.push(vehicle);
            }
        }
        
        return availableVehicles;
    } catch (error) {
        console.error('Error getting available vehicles:', error);
        return [];
    }
};