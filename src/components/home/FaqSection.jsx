
import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const faqData = [
  {
    question: "What's included in the MTO-Approved BDE course?",
    answer: "Our comprehensive Beginner Driver Education (BDE) course includes 30 hours of flexible online learning, 10 hours of one-on-one in-car training (in 60-minute sessions), a mock road test to prepare you, and official MTO e-certification upon completion."
  },
  {
    question: "Do you offer pickup and drop-off for lessons?",
    answer: "Yes, we offer complimentary pickup and drop-off for all in-car lessons within a 10 km radius of our main service areas (Burlington, Milton, Oakville). Please confirm your address is within the radius when booking."
  },
  {
    question: "What is your refund policy?",
    answer: "For our BDE course, no refund is available after the first in-car session has been completed or once the online homework portion has been started, whichever occurs first. Please see our pricing section for full details."
  },
  {
    question: "How do rescheduling and cancellations work?",
    answer: "We understand that plans can change. We require at least 24 hours' notice for cancellations or to reschedule a lesson. Late cancellations or no-shows may be subject to a fee. You can manage your lessons through our student portal or by contacting us directly."
  },
  {
    question: "Do BDE graduates get insurance discounts?",
    answer: "Yes, upon successful completion of our MTO-approved BDE course, you will receive a Driver's Licence History (DLH) printout, which is recognized by the insurance industry. Many insurance providers offer significant discounts to BDE graduates. We recommend checking with your specific provider for details."
  },
  {
    question: "What types of driving lessons do you offer?",
    answer: "We cater to all skill levels with lessons ranging from 60 to 90 minutes. Our primary offerings include Beginner lessons for new drivers (G1), Intermediate training for G2 license holders, and specialized Road Test Preparation to help you pass your exam with confidence."
  },
  {
    question: "How can I pay for my driving course?",
    answer: "We offer flexible payment options. You can choose to pay in full upfront or in two equal installments for our BDE course. We accept all major credit cards (Visa, Mastercard, American Express) and Interac e-Transfer."
  }
];

export default function FaqSection() {
  return (
    <section id="faq" className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <Badge className="mb-4 bg-amber-100 text-amber-800 text-lg px-4 py-2">Got Questions?</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Find answers to common questions about our courses, policies, and what to expect.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <Accordion type="single" collapsible className="w-full">
            {faqData.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-lg text-left font-semibold hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base text-slate-600 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
