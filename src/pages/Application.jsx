import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import ApplicationForm from '../components/application/ApplicationForm';
import { Car, GraduationCap, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';

export default function Application() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-20">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="flex justify-center items-center gap-3 mb-4">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Car className="w-7 h-7 text-white" />
              </div>
            </Link>
            <div>
                <h1 className="text-4xl font-bold tracking-tight text-slate-900">
                    Student Application
                </h1>
                <p className="mt-2 text-lg text-slate-600">
                    Take the first step towards getting your license.
                </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-0 shadow-2xl shadow-blue-500/10">
            <CardHeader className="bg-slate-100 p-6 border-b">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <CardTitle className="text-2xl text-slate-900">Enrollment Form</CardTitle>
                    <CardDescription className="text-slate-600 mt-1">
                        Please fill out your details below. We'll contact you within 24 hours to confirm.
                    </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <ApplicationForm />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}