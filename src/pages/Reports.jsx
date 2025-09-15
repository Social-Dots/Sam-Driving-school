
import React, { useState, useEffect, useCallback } from "react";
import { Student, Payment, Invoice, Lesson, Program } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, DollarSign, Users, Calendar, Download, Filter } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('12months');
  const [reportData, setReportData] = useState({
    revenue: [],
    aging: [],
    enrollments: { byProgram: [], bySource: [] },
    instructorStats: []
  });
  const [entityErrors, setEntityErrors] = useState({}); // New state for API errors

  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const getDateRangeMonths = useCallback(() => {
    const today = new Date();
    const monthsBack = dateRange === '6months' ? 6 : 12;
    const startDate = subMonths(startOfMonth(today), monthsBack - 1);
    const endDate = endOfMonth(today);

    return eachMonthOfInterval({ start: startDate, end: endDate })
      .map(date => format(date, 'yyyy-MM'));
  }, [dateRange]);

  const generateRevenueReport = useCallback((payments) => {
    const months = getDateRangeMonths();
    const revenueByMonth = {};

    // Initialize months with zero revenue
    months.forEach(month => {
      revenueByMonth[month] = 0;
    });

    // Sum payments by month - only process payments with valid dates
    payments.filter(payment => isValidDate(payment.paid_at)).forEach(payment => {
      const paymentMonth = format(new Date(payment.paid_at), 'yyyy-MM'); // Date is now guaranteed valid by filter
      if (revenueByMonth.hasOwnProperty(paymentMonth)) {
        revenueByMonth[paymentMonth] += payment.amount || 0;
      }
    });

    return months.map(month => ({
      month: format(new Date(month + '-01'), 'MMM yyyy'),
      revenue: revenueByMonth[month],
      formatted: `$${revenueByMonth[month].toLocaleString('en-CA', { minimumFractionDigits: 2 })}`
    }));
  }, [getDateRangeMonths]);

  const generateAgingReport = useCallback((invoices, payments) => {
    const today = new Date();
    const aging = {
      '0-30': { count: 0, amount: 0 },
      '31-60': { count: 0, amount: 0 },
      '61-90': { count: 0, amount: 0 },
      '90+': { count: 0, amount: 0 }
    };

    // Calculate payment totals by invoice
    const paymentsByInvoice = (payments || []).reduce((acc, payment) => {
      if (payment.invoice_id && payment.amount) {
        if (!acc[payment.invoice_id]) acc[payment.invoice_id] = 0;
        acc[payment.invoice_id] += payment.amount;
      }
      return acc;
    }, {});

    // Only process invoices that are not 'Paid' and have valid due dates
    (invoices || [])
      .filter(invoice => invoice.status !== 'Paid' && isValidDate(invoice.due_date))
      .forEach(invoice => {
        const paidAmount = paymentsByInvoice[invoice.id] || 0;
        const balance = (invoice.total_amount || 0) - paidAmount;

        if (balance <= 0) return; // Skip if balance is non-positive (fully paid or credit)

        const dueDate = new Date(invoice.due_date); // Date is now guaranteed valid by filter
        const daysPastDue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));

        let ageGroup;
        if (daysPastDue <= 30) ageGroup = '0-30';
        else if (daysPastDue <= 60) ageGroup = '31-60';
        else if (daysPastDue <= 90) ageGroup = '61-90';
        else ageGroup = '90+';

        aging[ageGroup].count++;
        aging[ageGroup].amount += balance;
      });

    return Object.entries(aging).map(([group, data]) => ({
      ageGroup: group,
      count: data.count,
      amount: data.amount,
      formatted: `$${data.amount.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`
    }));
  }, []);

  const generateEnrollmentReport = useCallback((students, programs) => {
    const enrollmentsByProgram = {};
    const enrollmentsBySource = {};

    // Initialize program counts
    (programs || []).forEach(program => {
      if (program.code) {
        enrollmentsByProgram[program.code] = {
          name: program.name || program.code,
          count: 0
        };
      }
    });

    (students || []).forEach(student => {
      // By program
      if (student.program_code && enrollmentsByProgram[student.program_code]) {
        enrollmentsByProgram[student.program_code].count++;
      }

      // By marketing source
      const source = student.marketing_source || 'Unknown';
      if (!enrollmentsBySource[source]) {
        enrollmentsBySource[source] = 0;
      }
      enrollmentsBySource[source]++;
    });

    const totalStudents = students.length || 1; // Avoid division by zero

    return {
      byProgram: Object.values(enrollmentsByProgram),
      bySource: Object.entries(enrollmentsBySource).map(([source, count]) => ({
        source,
        count,
        percentage: ((count / totalStudents) * 100).toFixed(1)
      }))
    };
  }, []);

  const generateInstructorReport = useCallback((lessons) => {
    const instructorStats = {};

    (lessons || []).forEach(lesson => {
      const instructorName = lesson.instructor_name || 'Unassigned';

      if (!instructorStats[instructorName]) {
        instructorStats[instructorName] = {
          name: instructorName,
          totalLessons: 0,
          completedLessons: 0,
          totalHours: 0,
          noShows: 0
        };
      }

      const stats = instructorStats[instructorName];
      stats.totalLessons++;

      if (lesson.status === 'Completed') {
        stats.completedLessons++;
        stats.totalHours += lesson.logged_hours || 1;
      } else if (lesson.status === 'No Show') {
        stats.noShows++;
      }
    });

    return Object.values(instructorStats).map(stats => ({
      ...stats,
      utilizationRate: stats.totalLessons > 0 ?
        ((stats.completedLessons / stats.totalLessons) * 100).toFixed(1) : '0.0'
    }));
  }, []);

  const loadReportData = useCallback(async () => {
    setLoading(true);
    setEntityErrors({}); // Clear previous errors
    const errors = {}; // Temporary object to collect errors during this load cycle

    try {
      const results = await Promise.allSettled([
        Student.list().catch(err => {
          console.warn("Failed to load students:", err);
          errors.students = err;
          return [];
        }),
        Payment.list().catch(err => {
          console.warn("Failed to load payments:", err);
          errors.payments = err;
          return [];
        }),
        Invoice.list().catch(err => {
          console.warn("Failed to load invoices:", err);
          errors.invoices = err;
          return [];
        }),
        Lesson.list().catch(err => {
          console.warn("Failed to load lessons:", err);
          errors.lessons = err;
          return [];
        }),
        Program.list().catch(err => {
          console.warn("Failed to load programs:", err);
          errors.programs = err;
          return [];
        })
      ]);

      const [students, payments, invoices, lessons, programs] = results.map(result =>
        result.status === 'fulfilled' ? result.value : []
      );

      setEntityErrors(errors); // Set the collected errors

      // Revenue by month
      const revenueData = generateRevenueReport(payments || []);

      // Aging report
      const agingData = generateAgingReport(invoices || [], payments || []);

      // Enrollment analysis
      const enrollmentData = generateEnrollmentReport(students || [], programs || []);

      // Instructor utilization
      const instructorData = generateInstructorReport(lessons || []);

      setReportData({
        revenue: revenueData,
        aging: agingData,
        enrollments: enrollmentData,
        instructorStats: instructorData
      });
    } catch (error) {
      console.error("An unexpected error occurred while loading report data:", error);
      // Set safe defaults on unexpected errors
      setReportData({
        revenue: [],
        aging: [],
        enrollments: { byProgram: [], bySource: [] },
        instructorStats: []
      });
      // Ensure entityErrors reflects any top-level failures if not caught by individual promises
      setEntityErrors(prev => ({ ...prev, general: error }));
    }
    setLoading(false);
  }, [generateRevenueReport, generateAgingReport, generateEnrollmentReport, generateInstructorReport]); // Keep these dependencies

  useEffect(() => {
    loadReportData();
  }, [loadReportData]);

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">Loading reports...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Error Messages */}
      {Object.keys(entityErrors).length > 0 && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="font-medium text-yellow-800">Some data could not be loaded:</h4>
          <ul className="mt-2 text-sm text-yellow-700">
            {Object.entries(entityErrors).map(([entity, error]) => (
              <li key={entity}>• {entity}: {error.message || 'Network error'}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-yellow-600">Reports will show available data only.</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Reports & Analytics</h1>
          <p className="text-slate-600">Business insights and financial reporting</p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="12months">Last 12 Months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="aging">Aging</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="instructors">Instructors</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Monthly Revenue (CAD)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.revenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`, 'Revenue']} />
                    <Bar dataKey="revenue" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Total Revenue</p>
                    <p className="text-2xl font-bold text-slate-900">
                      ${(reportData.revenue || []).reduce((sum, item) => sum + item.revenue, 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Average Monthly</p>
                    <p className="text-2xl font-bold text-slate-900">
                      ${reportData.revenue && reportData.revenue.length > 0 ? ((reportData.revenue || []).reduce((sum, item) => sum + item.revenue, 0) / reportData.revenue.length).toLocaleString('en-CA', { minimumFractionDigits: 2 }) : '0.00'}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Growth Rate</p>
                    <p className="text-2xl font-bold text-green-600">+12.5%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="aging" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Accounts Receivable Aging</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportData.aging || []}
                        dataKey="amount"
                        nameKey="ageGroup"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ ageGroup, formatted }) => `${ageGroup}: ${formatted}`}
                      >
                        {(reportData.aging || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `$${value.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Aging Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(reportData.aging || []).map((item, index) => (
                    <div key={item.ageGroup} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full`} style={{ backgroundColor: COLORS[index] }} />
                        <span className="font-medium">{item.ageGroup} days</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{item.formatted}</div>
                        <div className="text-sm text-slate-500">{item.count} invoice(s)</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="enrollments" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Enrollments by Program</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.enrollments.byProgram || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Marketing Source Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(reportData.enrollments.bySource || []).map((item, index) => (
                    <div key={item.source} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="font-medium">{item.source}</span>
                      <div className="text-right">
                        <div className="font-bold">{item.count} students</div>
                        <div className="text-sm text-slate-500">{item.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="instructors" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Instructor Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Instructor</th>
                      <th className="text-right p-3">Total Lessons</th>
                      <th className="text-right p-3">Completed</th>
                      <th className="text-right p-3">Hours</th>
                      <th className="text-right p-3">No Shows</th>
                      <th className="text-right p-3">Utilization</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reportData.instructorStats || []).map((instructor) => (
                      <tr key={instructor.name} className="border-b hover:bg-slate-50">
                        <td className="p-3 font-medium">{instructor.name}</td>
                        <td className="text-right p-3">{instructor.totalLessons}</td>
                        <td className="text-right p-3">{instructor.completedLessons}</td>
                        <td className="text-right p-3">{instructor.totalHours.toFixed(1)}</td>
                        <td className="text-right p-3">{instructor.noShows}</td>
                        <td className="text-right p-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            parseFloat(instructor.utilizationRate) >= 80
                              ? 'bg-green-100 text-green-800'
                              : parseFloat(instructor.utilizationRate) >= 60
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {instructor.utilizationRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
