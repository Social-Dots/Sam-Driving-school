import React, { useState, useEffect } from 'react';
import { Student, Lesson, LessonSeries, Invoice, Payment } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Clock, DollarSign, Calendar, User, MapPin, CreditCard, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export default function Step4_Checkout({ onNext, onBack, formData, setFormData }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState(null);

    const calculatePricing = () => {
        if (!formData.lessonType) return null;

        const basePrice = formData.lessonType.price_cad || 85; // Default price
        const hst = basePrice * 0.13; // 13% HST for Ontario
        const totalPerLesson = basePrice + hst;

        if (formData.isRecurring) {
            const totalLessons = formData.recurringSettings?.totalLessons || 5;
            const subtotal = basePrice * totalLessons;
            const totalHst = hst * totalLessons;
            const grandTotal = subtotal + totalHst;
            
            let amountToPay = grandTotal;
            let depositAmount = 0;
            
            if (formData.recurringSettings?.paymentPlan === 'deposit_per_lesson') {
                depositAmount = grandTotal * 0.5; // 50% deposit
                amountToPay = depositAmount;
            } else if (formData.recurringSettings?.paymentPlan === 'pay_per_lesson') {
                amountToPay = totalPerLesson; // Pay for first lesson only
            }

            return {
                basePrice,
                hst,
                totalPerLesson,
                totalLessons,
                subtotal,
                totalHst,
                grandTotal,
                amountToPay,
                depositAmount,
                isRecurring: true
            };
        }

        return {
            basePrice,
            hst,
            totalPerLesson,
            amountToPay: totalPerLesson,
            isRecurring: false
        };
    };

    const handlePayment = async () => {
        setIsProcessing(true);
        setPaymentError(null);

        try {
            const pricing = calculatePricing();
            
            // Create student record
            const studentData = {
                first_name: formData.studentDetails.firstName,
                last_name: formData.studentDetails.lastName,
                email: formData.studentDetails.email,
                phone_primary: formData.studentDetails.phone,
                city: formData.studentDetails.city,
                street_address: formData.studentDetails.pickupAddress,
                license_type: formData.studentDetails.licenseType,
                program_code: 'SINGLE-LESSON', // Default program
                status: 'Active',
                email_consent: formData.studentDetails.emailConsent,
                sms_consent: formData.studentDetails.smsConsent,
                marketing_source: 'Website'
            };

            const student = await Student.create(studentData);

            if (formData.isRecurring) {
                // Create lesson series
                const seriesData = {
                    student_id: student.id,
                    student_name: `${student.first_name} ${student.last_name}`,
                    instructor_id: formData.instructor.id,
                    instructor_name: formData.instructor.name,
                    lesson_type_key: formData.lessonType.key,
                    start_date: format(formData.firstLessonDate, 'yyyy-MM-dd'),
                    start_time: formData.baseStartTime,
                    total_lessons: formData.recurringSettings.totalLessons,
                    pickup_location: formData.studentDetails.pickupAddress,
                    dropoff_location: formData.studentDetails.dropoffAddress,
                    payment_plan: formData.recurringSettings.paymentPlan,
                    total_amount: pricing.grandTotal,
                    deposit_amount: pricing.depositAmount,
                    auto_reschedule: formData.recurringSettings.autoReschedule,
                    skip_holidays: formData.recurringSettings.skipHolidays,
                    created_from_booking: true,
                    status: 'active'
                };

                const series = await LessonSeries.create(seriesData);

                // Create individual lessons
                for (const lessonSlot of formData.selectedRecurringSlots) {
                    const lessonData = {
                        student_id: student.id,
                        student_name: `${student.first_name} ${student.last_name}`,
                        instructor_id: formData.instructor.id,
                        instructor_name: formData.instructor.name,
                        lesson_type_key: formData.lessonType.key,
                        start_datetime: lessonSlot.slot.time.toISOString(),
                        end_datetime: new Date(lessonSlot.slot.time.getTime() + formData.lessonType.duration_min * 60000).toISOString(),
                        pickup_location: formData.studentDetails.pickupAddress,
                        dropoff_location: formData.studentDetails.dropoffAddress,
                        status: 'scheduled',
                        series_id: series.id,
                        logged_hours: formData.lessonType.duration_min / 60
                    };

                    await Lesson.create(lessonData);
                }
            } else {
                // Create single lesson
                const lessonData = {
                    student_id: student.id,
                    student_name: `${student.first_name} ${student.last_name}`,
                    instructor_id: formData.instructor.id,
                    instructor_name: formData.instructor.name,
                    lesson_type_key: formData.lessonType.key,
                    start_datetime: formData.selectedDateTime.toISOString(),
                    end_datetime: new Date(formData.selectedDateTime.getTime() + formData.lessonType.duration_min * 60000).toISOString(),
                    pickup_location: formData.studentDetails.pickupAddress,
                    dropoff_location: formData.studentDetails.dropoffAddress,
                    status: 'scheduled',
                    logged_hours: formData.lessonType.duration_min / 60
                };

                const lesson = await Lesson.create(lessonData);
                setFormData({ ...formData, createdLesson: lesson });
            }

            // Create invoice
            const invoiceData = {
                student_id: student.id,
                student_name: `${student.first_name} ${student.last_name}`,
                program_code: 'SINGLE-LESSON',
                invoice_number: `WEB-${Date.now()}`,
                line_items: [{
                    description: formData.isRecurring 
                        ? `${formData.lessonType.name} - ${pricing.totalLessons} lesson series`
                        : formData.lessonType.name,
                    quantity: formData.isRecurring ? pricing.totalLessons : 1,
                    unit_price: pricing.basePrice,
                    total: formData.isRecurring ? pricing.subtotal : pricing.basePrice
                }],
                subtotal: formData.isRecurring ? pricing.subtotal : pricing.basePrice,
                tax_amount: formData.isRecurring ? pricing.totalHst : pricing.hst,
                total_amount: formData.isRecurring ? pricing.grandTotal : pricing.totalPerLesson,
                due_date: new Date().toISOString().split('T')[0],
                status: 'Paid',
                issued_date: new Date().toISOString().split('T')[0]
            };

            const invoice = await Invoice.create(invoiceData);

            // Create payment record
            const paymentData = {
                student_id: student.id,
                student_name: `${student.first_name} ${student.last_name}`,
                invoice_id: invoice.id,
                invoice_number: invoice.invoice_number,
                payment_method: 'Credit Card',
                amount: pricing.amountToPay,
                paid_at: new Date().toISOString(),
                reference: `WEB-${Date.now()}`,
                status: 'Completed'
            };

            const payment = await Payment.create(paymentData);

            // Update student balance
            const remainingBalance = pricing.isRecurring && pricing.depositAmount > 0 
                ? pricing.grandTotal - pricing.amountToPay 
                : 0;

            await Student.update(student.id, {
                invoices_total: pricing.isRecurring ? pricing.grandTotal : pricing.totalPerLesson,
                payments_total: pricing.amountToPay,
                balance_due: remainingBalance
            });

            // Store booking result
            setFormData({
                ...formData,
                createdStudent: student,
                createdInvoice: invoice,
                createdPayment: payment,
                bookingComplete: true
            });

            // Navigate to success page
            onNext('success');

        } catch (error) {
            console.error('Booking failed:', error);
            setPaymentError('Booking failed. Please try again or contact us for assistance.');
        } finally {
            setIsProcessing(false);
        }
    };

    const pricing = calculatePricing();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Review & Pay</h2>
                <p className="text-slate-600">Confirm your booking details and complete payment</p>
            </div>

            {/* Booking Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Lesson Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            {formData.isRecurring ? 'Lesson Series' : 'Lesson Details'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-slate-500">Lesson Type</p>
                            <p className="font-medium text-slate-900">{formData.lessonType.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {formData.lessonType.duration_min} min
                                </Badge>
                            </div>
                        </div>

                        {formData.isRecurring ? (
                            <div>
                                <p className="text-sm text-slate-500">Series Schedule</p>
                                <p className="font-medium text-slate-900">
                                    {pricing.totalLessons} lessons • Every week
                                </p>
                                <p className="text-sm text-slate-600">
                                    Starting {format(formData.firstLessonDate, 'EEEE, MMM d')} at {formData.baseStartTime}
                                </p>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm text-slate-500">Date & Time</p>
                                <p className="font-medium text-slate-900">
                                    {format(formData.selectedDateTime, 'EEEE, MMM d, yyyy')}
                                </p>
                                <p className="text-slate-600">
                                    {format(formData.selectedDateTime, 'h:mm a')}
                                </p>
                            </div>
                        )}

                        <div>
                            <p className="text-sm text-slate-500">Instructor</p>
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-slate-500" />
                                <p className="font-medium text-slate-900">{formData.instructor.name}</p>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Pickup Location</p>
                            <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                                <p className="text-slate-900">{formData.studentDetails.pickupAddress}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Payment Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="w-5 h-5" />
                            Payment Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {pricing.isRecurring ? (
                            <>
                                <div className="flex justify-between">
                                    <span>Lesson price ({pricing.totalLessons}x)</span>
                                    <span>${pricing.basePrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>${pricing.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>HST (13%)</span>
                                    <span>${pricing.totalHst.toFixed(2)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-semibold">
                                    <span>Series Total</span>
                                    <span>${pricing.grandTotal.toFixed(2)}</span>
                                </div>
                                
                                {pricing.depositAmount > 0 && (
                                    <>
                                        <Separator />
                                        <div className="p-3 bg-blue-50 rounded-lg">
                                            <p className="text-sm font-medium text-blue-900 mb-1">
                                                Payment Plan: {formData.recurringSettings.paymentPlan === 'deposit_per_lesson' ? '50% Deposit' : 'Pay Per Lesson'}
                                            </p>
                                            <div className="flex justify-between text-sm">
                                                <span>Paying now:</span>
                                                <span className="font-semibold">${pricing.amountToPay.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span>Remaining balance:</span>
                                                <span>${(pricing.grandTotal - pricing.amountToPay).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="flex justify-between">
                                    <span>Lesson price</span>
                                    <span>${pricing.basePrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>HST (13%)</span>
                                    <span>${pricing.hst.toFixed(2)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-semibold">
                                    <span>Total</span>
                                    <span>${pricing.totalPerLesson.toFixed(2)}</span>
                                </div>
                            </>
                        )}

                        <div className="pt-4">
                            <div className="flex justify-between text-lg font-bold text-blue-600">
                                <span>Amount to Pay:</span>
                                <span>${pricing.amountToPay.toFixed(2)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Student Details */}
            <Card>
                <CardHeader>
                    <CardTitle>Student Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-slate-500">Name</p>
                            <p className="font-medium text-slate-900">
                                {formData.studentDetails.firstName} {formData.studentDetails.lastName}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Email</p>
                            <p className="font-medium text-slate-900">{formData.studentDetails.email}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Phone</p>
                            <p className="font-medium text-slate-900">{formData.studentDetails.phone}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">License Type</p>
                            <p className="font-medium text-slate-900">{formData.studentDetails.licenseType}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Error Alert */}
            {paymentError && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{paymentError}</AlertDescription>
                </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex justify-between">
                <Button variant="outline" onClick={() => onBack('details')} disabled={isProcessing}>
                    Back to Details
                </Button>
                
                <Button 
                    onClick={handlePayment} 
                    disabled={isProcessing}
                    className="bg-green-600 hover:bg-green-700 px-8"
                >
                    {isProcessing ? (
                        <>Processing...</>
                    ) : (
                        <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Complete Booking (${pricing.amountToPay.toFixed(2)})
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}