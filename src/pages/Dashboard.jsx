
import React, { useState, useEffect } from "react";
import { Student, Lesson, Payment, Invoice } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Car,
  Clock,
  AlertTriangle,
  FileText
} from "lucide-react";
import { motion } from "framer-motion";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isValid } from "date-fns";

import StatsCards from "../components/dashboard/StatsCards";
import RecentActivity from "../components/dashboard/RecentActivity";
import UpcomingLessons from "../components/dashboard/UpcomingLessons";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [studentsData, lessonsData, paymentsData, invoicesData] = await Promise.all([
        Student.list("-created_date").catch(err => { console.error("Failed to load students:", err); return []; }),
        Lesson.list("-start_datetime", 50).catch(err => { console.error("Failed to load lessons:", err); return []; }),
        Payment.list("-paid_at", 50).catch(err => { console.error("Failed to load payments:", err); return []; }),
        Invoice.list("-created_date", 50).catch(err => { console.error("Failed to load invoices:", err); return []; })
      ]);
      
      setStudents(studentsData);
      setLessons(lessonsData);
      setPayments(paymentsData);
      setInvoices(invoicesData);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const isValidDate = (date) => date && isValid(new Date(date));

  // Calculate key metrics
  const activeStudents = students.filter(student => student.status === 'Active').length;
  const totalRevenue = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  
  const now = new Date();
  const thisWeekStart = startOfWeek(now);
  const thisWeekEnd = endOfWeek(now);
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);

  const thisWeekRevenue = payments
    .filter(payment => {
      if (!isValidDate(payment.paid_at)) return false;
      const paymentDate = new Date(payment.paid_at);
      return paymentDate >= thisWeekStart && paymentDate <= thisWeekEnd;
    })
    .reduce((sum, payment) => sum + (payment.amount || 0), 0);

  const thisMonthRevenue = payments
    .filter(payment => {
      if (!isValidDate(payment.paid_at)) return false;
      const paymentDate = new Date(payment.paid_at);
      return paymentDate >= thisMonthStart && paymentDate <= thisMonthEnd;
    })
    .reduce((sum, payment) => sum + (payment.amount || 0), 0);

  const todayLessons = lessons.filter(lesson => {
    if (!isValidDate(lesson.start_datetime)) return false;
    const lessonDate = new Date(lesson.start_datetime);
    const today = new Date();
    return lessonDate.toDateString() === today.toDateString() && 
           lesson.status === 'Scheduled';
  }).length;

  const overdueInvoices = invoices.filter(invoice => {
    if (!isValidDate(invoice.due_date)) return false;
    return invoice.status === 'Overdue' || 
           (invoice.status === 'Sent' && new Date(invoice.due_date) < new Date());
  }).length;

  const totalOutstanding = students.reduce((sum, student) => sum + (student.balance_due || 0), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Sam's Driving School CRM</h1>
          <p className="text-slate-600">Professional driving instruction management - Ontario, Canada</p>
        </div>
        <div className="flex gap-3">
          <Link to={createPageUrl("Calendar")}>
            <Button variant="outline" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              View Calendar
            </Button>
          </Link>
          <Link to={createPageUrl("Students")}>
            <Button className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Student
            </Button>
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCards 
          title="Active Students"
          value={activeStudents}
          icon={Users}
          bgColor="bg-gradient-to-r from-blue-500 to-blue-600"
          textColor="text-white"
          subtitle="Currently enrolled"
        />
        <StatsCards 
          title="Today's Lessons"
          value={todayLessons}
          icon={Car}
          bgColor="bg-gradient-to-r from-amber-500 to-orange-500"
          textColor="text-white"
          subtitle="Scheduled today"
        />
        <StatsCards 
          title="This Month"
          value={`$${thisMonthRevenue.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          bgColor="bg-gradient-to-r from-green-500 to-emerald-500"
          textColor="text-white"
          subtitle="Revenue (CAD)"
        />
        <StatsCards 
          title="Outstanding"
          value={`$${totalOutstanding.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`}
          icon={FileText}
          bgColor="bg-gradient-to-r from-purple-500 to-indigo-500"
          textColor="text-white"
          subtitle="Unpaid invoices"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-red-100">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">{overdueInvoices}</span>
            </div>
            <h3 className="font-semibold text-slate-900">Overdue Invoices</h3>
            <p className="text-sm text-slate-500">Need immediate attention</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-blue-100">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                {lessons.filter(l => l.status === 'Scheduled').length}
              </span>
            </div>
            <h3 className="font-semibold text-slate-900">Upcoming Lessons</h3>
            <p className="text-sm text-slate-500">Next 7 days</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-green-100">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                $${thisWeekRevenue.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <h3 className="font-semibold text-slate-900">This Week</h3>
            <p className="text-sm text-slate-500">Revenue (CAD)</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity 
            lessons={lessons}
            payments={payments}
            isLoading={isLoading}
          />
        </div>
        
        <div>
          <UpcomingLessons 
            lessons={lessons}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
