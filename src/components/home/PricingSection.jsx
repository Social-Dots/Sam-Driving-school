import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PricingSection() {
  return (
    <section id="pricing" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <Badge className="mb-4 bg-blue-100 text-blue-800 text-lg px-4 py-2">Transparent Pricing</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Choose Your Path to Success
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Simple, all-inclusive pricing with no hidden fees. Get started today with a plan that fits your needs.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* BDE Course Card */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <Card className="border-2 border-blue-600 shadow-lg hover:shadow-2xl transition-shadow duration-300 h-full flex flex-col">
              <CardHeader className="relative pb-6">
                <Badge className="absolute top-0 right-0 -mt-3 -mr-3">Most Popular</Badge>
                <CardTitle className="text-2xl font-bold text-slate-900">BDE Online + In-Car</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>30h online learning (MTO-Approved)</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>10 × 60-min in-car sessions (1:1)</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Mock road test simulation</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Free pickup & drop-off within 10km</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>MTO e-certification for insurance discount</span>
                  </li>
                </ul>
                
                <div className="mt-auto space-y-6">
                  <div className="bg-slate-50 p-4 rounded-lg text-center">
                    <div className="flex justify-center items-end gap-2">
                      <p className="text-4xl font-bold text-slate-900">$575.00</p>
                      <p className="text-xl font-normal text-slate-400 line-through">$675.00</p>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">+ $74.75 HST 13% (Ontario)</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">Total: $649.75 CAD</p>
                  </div>

                  <Link to={createPageUrl("Application")}>
                    <Button size="lg" className="w-full text-lg bg-blue-600 hover:bg-blue-700">
                      Enroll in BDE Course <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Senior Training Card */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <Card className="border-2 border-slate-200 shadow-lg hover:shadow-2xl transition-shadow duration-300 h-full flex flex-col">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-bold text-slate-900">Senior Driver Training (1h)</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Parking & highway skills refresh</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Ideal for road test preparation</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Build confidence on the road</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-600">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Personalized 1-on-1 instruction</span>
                  </li>
                </ul>
                
                <div className="mt-auto space-y-6">
                  <div className="bg-slate-50 p-4 rounded-lg text-center">
                    <p className="text-4xl font-bold text-slate-900">$50.00</p>
                    <p className="text-sm text-slate-500 mt-1">+ $6.50 HST 13% (Ontario)</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">Total: $56.50 CAD</p>
                  </div>

                  <Link to={createPageUrl("Book")}>
                    <Button size="lg" className="w-full text-lg">
                      Book Senior Training <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="text-center mt-12 text-sm text-slate-500 max-w-2xl mx-auto space-y-2">
          <p>
            <strong>Refund policy (BDE):</strong> No refund after the first in-car session or once online homework has started (whichever comes first).
          </p>
          <p>
            Prices subject to change without notice. All prices are in CAD.
          </p>
        </div>
      </div>
    </section>
  );
}