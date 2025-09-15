import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Student, Lesson, Invoice, Payment, LessonType, Program } from '@/api/entities';
import Step1ServiceSelection from './Step1_ServiceSelection';
import Step2AvailabilityGrid from './Step2_AvailabilityGrid';
import Step3StudentDetails from './Step3_StudentDetails';
import Step4Checkout from './Step4_Checkout';
import { sendBookingConfirmation } from '../lessons/BookingConfirmation';

export default function BookingWidget() {
  const [step, setStep] = useState(1);
  const [selectedLessonType, setSelectedLessonType] = useState(null);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const handleServiceSelection = (lessonType, instructor) => {
    setSelectedLessonType(lessonType);
    setSelectedInstructor(instructor);
    setStep(2);
  };

  const handleSlotSelection = (slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleDetailsSubmission = (details) => {
    setStudentDetails(details);
    setStep(4);
  };

  const processBooking = async () => {
    setIsProcessing(true);
    try {
      // 1. Find or create student
      let student = (await Student.filter({ email: studentDetails.email }))[0];
      if (!student) {
        student = await Student.create({
            ...studentDetails,
            status: 'Active',
            program_code: 'PUBLIC-BOOKING', // A generic program for public single lessons
        });
      }

      // 2. Create lesson
      const lessonData = {
        student_id: student.id,
        student_name: `${student.first_name} ${student.last_name}`,
        instructor_id: selectedSlot.instructor.id,
        instructor_name: selectedSlot.instructor.name,
        lesson_type_key: selectedLessonType.key,
        start_datetime: selectedSlot.time.toISOString(),
        end_datetime: new Date(selectedSlot.time.getTime() + selectedLessonType.duration_min * 60000).toISOString(),
        pickup_location: studentDetails.street_address,
        status: 'scheduled',
      };
      const newLesson = await Lesson.create(lessonData);

      // 3. Create invoice and payment
      const price = selectedLessonType.price_cad || 0;
      if (price > 0) {
        const tax = price * 0.13;
        const total = price + tax;
        const invoice = await Invoice.create({
          student_id: student.id,
          student_name: `${student.first_name} ${student.last_name}`,
          program_code: 'PUBLIC-BOOKING',
          line_items: [{ description: selectedLessonType.name, quantity: 1, unit_price: price, total: price }],
          subtotal: price,
          tax_amount: tax,
          total_amount: total,
          issued_date: new Date().toISOString().split('T')[0],
          due_date: new Date().toISOString().split('T')[0],
          status: 'Paid',
        });
        await Payment.create({
          student_id: student.id,
          invoice_id: invoice.id,
          amount: total,
          payment_method: 'Credit Card', // Simulated
          paid_at: new Date().toISOString(),
          status: 'Completed',
        });
        await Student.update(student.id, { 
            invoices_total: (student.invoices_total || 0) + total,
            payments_total: (student.payments_total || 0) + total,
            balance_due: (student.balance_due || 0), // Should be neutral
        });
      }

      // 4. Send confirmation
      await sendBookingConfirmation(newLesson, student, false);

      // 5. Redirect to success page
      const detailsParam = encodeURIComponent(JSON.stringify(newLesson));
      navigate(`${createPageUrl('BookingSuccess')}?details=${detailsParam}`);

    } catch (error) {
      console.error("Failed to process booking:", error);
      setIsProcessing(false);
      // You could set an error state here to show to the user
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1ServiceSelection onNext={handleServiceSelection} />;
      case 2:
        return <Step2AvailabilityGrid lessonType={selectedLessonType} instructor={selectedInstructor} onNext={handleSlotSelection} onBack={() => setStep(1)} />;
      case 3:
        return <Step3StudentDetails onNext={handleDetailsSubmission} onBack={() => setStep(2)} />;
      case 4:
        return <Step4Checkout booking={{ lessonType: selectedLessonType, slot: selectedSlot, student: studentDetails }} onConfirm={processBooking} onBack={() => setStep(3)} isProcessing={isProcessing} />;
      default:
        return <div>Error: Unknown step</div>;
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border">
      {renderStep()}
    </div>
  );
}