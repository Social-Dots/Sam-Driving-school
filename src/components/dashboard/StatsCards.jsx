import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function StatsCards({ title, value, icon: Icon, bgColor, textColor, trend, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
        <CardContent className="p-0">
          <div className={`${bgColor} p-6 relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-24 h-24 transform translate-x-8 -translate-y-8 bg-white/10 rounded-full" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-white/20 backdrop-blur-sm`}>
                  <Icon className={`w-6 h-6 ${textColor}`} />
                </div>
                {trend && (
                  <span className={`text-sm font-medium ${textColor} opacity-90`}>
                    {trend}
                  </span>
                )}
              </div>
              <div className={`${textColor}`}>
                <p className="text-sm font-medium opacity-90 mb-1">{title}</p>
                <p className="text-3xl font-bold mb-1">{value}</p>
                {subtitle && (
                  <p className="text-sm opacity-75">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}