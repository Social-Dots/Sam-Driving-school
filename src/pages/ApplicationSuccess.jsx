import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Car } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ApplicationSuccess() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="max-w-md w-full text-center"
      >
        <Card className="border-0 shadow-2xl shadow-green-500/20 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4, type: 'spring', stiffness: 200 }}
              className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto"
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>
          </div>
          <CardContent className="p-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Application Received!</h1>
            <p className="text-slate-600 text-lg mb-6">
              Thank you for choosing Sam's Driving School. We've received your application and will be in touch within the next 24 hours to confirm your spot and discuss the next steps.
            </p>
            <p className="text-sm text-slate-500 mb-8">
              If you have any urgent questions, feel free to call us at <a href="tel:+14165553748" className="font-semibold text-blue-600">(416) 555-DRIVE</a>.
            </p>
            <Link to={createPageUrl("Home")}>
              <Button className="bg-blue-600 hover:bg-blue-700 w-full">
                <Car className="w-4 h-4 mr-2" />
                Return to Home Page
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}