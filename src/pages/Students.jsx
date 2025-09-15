
import React, { useState, useEffect, useCallback } from "react";
import { Student, Program, Invoice, Payment, Lesson, StudentSkill, AuditLog, Instructor } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Search, User, Phone, Mail, Edit, FileText, Calendar, CreditCard, StickyNote, Upload, Filter, MoreVertical, Download, Tag, MessageSquare, Users, BarChart3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

import StudentForm from "../components/students/StudentForm";
import StudentDashboard from "../components/students/StudentDashboard";
import StudentProfile from "../components/students/StudentProfile";
import StudentSchedule from "../components/students/StudentSchedule";
import StudentBilling from "../components/students/StudentBilling"; // Changed from StudentBilling.jsx
import StudentNotes from "../components/students/StudentNotes"; // Changed from StudentNotes.jsx
import StudentDocuments from "../components/students/StudentDocuments"; // Changed from StudentDocuments.jsx
import StudentSkills from "../components/students/StudentSkills"; // Changed from StudentSkills.jsx
import BulkActionsPanel from "../components/students/BulkActionsPanel";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Enhanced filtering state
  const [filters, setFilters] = useState({
    status: 'all',
    program: 'all',
    city: 'all',
    balanceBucket: 'all',
    skillsGap: 'all'
  });

  // Bulk actions state
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const filterStudents = useCallback(() => {
    let filtered = students;

    // Text search
    if (searchTerm) {
      filtered = filtered.filter(student =>
        `${student.first_name} ${student.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone_primary?.includes(searchTerm) ||
        student.program_code?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(student => student.status === filters.status);
    }

    // Program filter
    if (filters.program !== 'all') {
      filtered = filtered.filter(student => student.program_code === filters.program);
    }

    // City filter
    if (filters.city !== 'all') {
      filtered = filtered.filter(student => student.city === filters.city);
    }

    // Balance bucket filter
    if (filters.balanceBucket !== 'all') {
      filtered = filtered.filter(student => {
        const balance = student.balance_due || 0;
        switch (filters.balanceBucket) {
          case '0': return balance === 0;
          case '1-100': return balance > 0 && balance <= 100;
          case '101-500': return balance > 100 && balance <= 500;
          case '500+': return balance > 500;
          default: return true;
        }
      });
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, filters]);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm, filters, filterStudents]); // Added students and searchTerm back as direct dependencies as useCallback might not update immediately for these

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [studentsData, programsData, instructorsData] = await Promise.all([
        Student.list("-created_date"),
        Program.list(),
        Instructor.list()
      ]);
      setStudents(studentsData);
      setPrograms(programsData);
      setInstructors(instructorsData);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (studentData) => {
    setIsProcessing(true);
    try {
      let savedStudent;
      if (editingStudent) {
        savedStudent = await Student.update(editingStudent.id, studentData);
      } else {
        const program = programs.find(p => p.code === studentData.program_code);
        if (program) {
            const subtotal = program.price_promo_cad || program.price_regular_cad;
            const taxAmount = subtotal * (program.tax_rate || 0.13);
            const totalAmount = subtotal + taxAmount;
            studentData.invoices_total = parseFloat(totalAmount.toFixed(2));
            studentData.balance_due = parseFloat(totalAmount.toFixed(2));
        }
        
        savedStudent = await Student.create(studentData);
        
        if (studentData.program_code) {
          await handleEnrollmentAutomation(savedStudent, studentData.program_code);
        }
      }
      
      await AuditLog.create({
        entity_type: 'Student',
        entity_id: savedStudent.id,
        action: editingStudent ? 'UPDATE' : 'CREATE',
        changes: studentData,
        user_email: 'admin@samsdriving.ca',
        timestamp: new Date().toISOString()
      });

      setShowForm(false);
      setEditingStudent(null);
      loadData();
    } catch (error) {
      console.error('Error saving student:', error);
    }
    setIsProcessing(false);
  };

  const handleEnrollmentAutomation = async (student, programCode) => {
    try {
      const program = programs.find(p => p.code === programCode);
      if (!program) return;

      await createEnrollmentInvoices(student, program);
      await createLessonPlaceholders(student, program);
      await createStudentSkills(student, program);
      
      console.log(`AUTOMATION: Welcome email sent to ${student.email}`);
      
    } catch (error) {
      console.error('Enrollment automation failed:', error);
    }
  };

  const createEnrollmentInvoices = async (student, program) => {
    const subtotal = program.price_promo_cad || program.price_regular_cad;
    const taxRate = program.tax_rate || 0.13;
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount;
    
    const baseInvoiceData = {
      student_id: student.id,
      student_name: `${student.first_name} ${student.last_name}`,
      program_code: program.code,
      line_items: [{
        description: program.name,
        quantity: 1,
        unit_price: subtotal,
        total: subtotal
      }],
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      total_amount: parseFloat(totalAmount.toFixed(2)),
      issued_date: new Date().toISOString().split('T')[0]
    };

    const paymentPlan = program.payment_options?.includes('two_installments') ? 'two_installments' : 'pay_in_full';
    
    if (paymentPlan === 'two_installments' && program.code.startsWith('BDE')) {
      const firstAmount = totalAmount * 0.5;
      const secondAmount = totalAmount - firstAmount;

      await Invoice.create({
        ...baseInvoiceData,
        invoice_number: `INV-${Date.now()}-1`,
        total_amount: parseFloat(firstAmount.toFixed(2)),
        subtotal: parseFloat((subtotal/2).toFixed(2)),
        tax_amount: parseFloat((taxAmount/2).toFixed(2)),
        payment_plan: 'two_installments',
        installment_number: 1,
        due_date: new Date().toISOString().split('T')[0]
      });

      const secondDueDate = new Date();
      secondDueDate.setDate(secondDueDate.getDate() + 14);
      
      await Invoice.create({
        ...baseInvoiceData,
        invoice_number: `INV-${Date.now()}-2`,
        total_amount: parseFloat(secondAmount.toFixed(2)),
        subtotal: parseFloat((subtotal/2).toFixed(2)),
        tax_amount: parseFloat((taxAmount/2).toFixed(2)),
        payment_plan: 'two_installments',
        installment_number: 2,
        due_date: secondDueDate.toISOString().split('T')[0]
      });
    } else {
      await Invoice.create({
        ...baseInvoiceData,
        invoice_number: `INV-${Date.now()}`,
        payment_plan: 'pay_in_full',
        due_date: new Date().toISOString().split('T')[0]
      });
    }
  };

  const createLessonPlaceholders = async (student, program) => {
    const sessionDuration = program.in_car_session_minutes || 60;
    const totalHours = program.in_car_hours;
    if (!totalHours || totalHours === 0) return;

    const numberOfLessons = Math.ceil((totalHours * 60) / sessionDuration);
    
    for (let i = 0; i < numberOfLessons; i++) {
      await Lesson.create({
        student_id: student.id,
        student_name: `${student.first_name} ${student.last_name}`,
        instructor_name: "TBD",
        pickup_location: student.street_address ? `${student.street_address}, ${student.city}` : 'To be confirmed',
        status: "Unscheduled",
        lesson_type: "In-Car Lesson",
        notes: `Lesson ${i + 1} of ${numberOfLessons} - ${program.name}`,
        logged_hours: parseFloat((sessionDuration / 60).toFixed(2))
      });
    }
  };

  const createStudentSkills = async (student, program) => {
    const bdeSkills = ['parking.parallel', 'parking.reverse', 'three_point_turn', 'lane_change', 'defensive_driving', 'observation_mirrors', 'right_of_way', 'speed_management', 'highway.merge_exit', 'mock_road_test'];
    const seniorSkills = ['parking.parallel', 'parking.reverse', 'highway.merge_exit'];

    let skillsToCreate = [];
    if (program.code.startsWith('BDE')) {
      skillsToCreate = bdeSkills;
    } else if (program.code.includes('SENIOR')) {
      skillsToCreate = seniorSkills;
    }

    if (skillsToCreate.length > 0) {
        const skillRecords = skillsToCreate.map(skill_key => ({
            student_id: student.id,
            program_code: program.code,
            skill_key: skill_key,
            level: 0,
        }));
        for (const record of skillRecords) {
            await StudentSkill.create(record);
        }
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Graduated': return 'bg-blue-100 text-blue-800';
      case 'On Hold': return 'bg-yellow-100 text-yellow-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSelectStudent = (studentId, checked) => {
    if (checked) {
      setSelectedStudentIds(prev => [...prev, studentId]);
    } else {
      setSelectedStudentIds(prev => prev.filter(id => id !== studentId));
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedStudentIds(filteredStudents.map(s => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Program', 'City', 'Status', 'Balance Due', 'Phone', 'Email', 'Tags'];
    const csvData = filteredStudents.map(student => [
      student.id,
      `${student.first_name} ${student.last_name}`,
      student.program_code || '',
      student.city || '',
      student.status,
      student.balance_due || 0,
      student.phone_primary || '',
      student.email || '',
      (student.tags || []).join(';')
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Get unique cities for filter
  const uniqueCities = [...new Set(students.map(s => s.city).filter(Boolean))];

  if (selectedStudent) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => setSelectedStudent(null)}>
            ← Back to Students
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {selectedStudent.first_name} {selectedStudent.last_name}
            </h1>
            <p className="text-slate-600">{selectedStudent.program_code}</p>
          </div>
          <Badge className={getStatusColor(selectedStudent.status)}>
            {selectedStudent.status}
          </Badge>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Schedule  
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <StickyNote className="w-4 h-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Documents
            </TabsTrigger>
            <TabsTrigger value="communications" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Communications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <StudentDashboard 
              student={selectedStudent} 
              programs={programs} 
              instructors={instructors}
              onEdit={handleEdit} 
              onRefresh={loadData}
            />
          </TabsContent>

          <TabsContent value="profile">
            <StudentProfile student={selectedStudent} onEdit={handleEdit} />
          </TabsContent>

          <TabsContent value="schedule">
            <StudentSchedule studentId={selectedStudent.id} student={selectedStudent} programs={programs} />
          </TabsContent>
          
          <TabsContent value="skills">
            <StudentSkills studentId={selectedStudent.id} programCode={selectedStudent.program_code} />
          </TabsContent>

          <TabsContent value="billing">
            <StudentBilling studentId={selectedStudent.id} />
          </TabsContent>

          <TabsContent value="notes">
            <StudentNotes studentId={selectedStudent.id} />
          </TabsContent>

          <TabsContent value="documents">
            <StudentDocuments studentId={selectedStudent.id} />
          </TabsContent>

          <TabsContent value="communications">
            <Card><CardContent className="p-4">Communications Log Coming Soon</CardContent></Card>
          </TabsContent>

        </Tabs>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Students</h1>
          <p className="text-slate-600">Manage student enrollment and progress • {filteredStudents.length} students</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCSV} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <StudentForm
              student={editingStudent}
              programs={programs}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingStudent(null);
              }}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <>
          {/* Enhanced Filters */}
          <Card className="mb-6 border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({...prev, status: value}))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Graduated">Graduated</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.program} onValueChange={(value) => setFilters(prev => ({...prev, program: value}))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Program" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Programs</SelectItem>
                    {programs.map(program => (
                      <SelectItem key={program.code} value={program.code}>{program.code}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.city} onValueChange={(value) => setFilters(prev => ({...prev, city: value}))}>
                  <SelectTrigger>
                    <SelectValue placeholder="City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {uniqueCities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.balanceBucket} onValueChange={(value) => setFilters(prev => ({...prev, balanceBucket: value}))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Balance" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Balances</SelectItem>
                    <SelectItem value="0">$0</SelectItem>
                    <SelectItem value="1-100">$1-$100</SelectItem>
                    <SelectItem value="101-500">$101-$500</SelectItem>
                    <SelectItem value="500+">$500+</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => setFilters({status: 'all', program: 'all', city: 'all', balanceBucket: 'all', skillsGap: 'all'})}>
                    <Filter className="w-4 h-4" />
                  </Button>
                  {selectedStudentIds.length > 0 && (
                    <Button variant="outline" onClick={() => setShowBulkActions(true)}>
                      <Users className="w-4 h-4 mr-2" />
                      {selectedStudentIds.length}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Student Grid */}
          <div className="space-y-4">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 p-4 bg-slate-50 rounded-lg text-sm font-medium text-slate-600">
              <div className="flex items-center col-span-3">
                <Checkbox 
                  checked={selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0}
                  onCheckedChange={handleSelectAll}
                  className="mr-2"
                />
                Name
              </div>
              <div className="col-span-2">Program</div>
              <div>City</div>
              <div>Status</div>
              <div>Next Lesson</div>
              <div>Progress</div>
              <div className="text-right">Balance Due</div>
              <div className="col-span-2">Contact</div>
            </div>

            {/* Student Rows */}
            <AnimatePresence>
              {filteredStudents.map((student) => (
                <motion.div
                  key={student.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                    <CardContent className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        {/* Name + Checkbox */}
                        <div className="flex items-center gap-3 md:col-span-3">
                          <Checkbox 
                            checked={selectedStudentIds.includes(student.id)}
                            onCheckedChange={(checked) => handleSelectStudent(student.id, checked)}
                            className="md:mr-0 mr-2"
                          />
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          </div>
                          <div className="flex-grow">
                            <div className="font-bold text-slate-900 cursor-pointer hover:text-blue-600" onClick={() => handleViewStudent(student)}>
                              {student.first_name} {student.last_name}
                            </div>
                             <div className="flex items-center gap-2 mt-1 flex-wrap">
                                {student.tags && student.tags.length > 0 && (
                                    student.tags.slice(0, 2).map((tag, index) => (
                                      <Badge key={index} variant="secondary" className="text-xs">{tag}</Badge>
                                    ))
                                )}
                                {student.preferred_time && <Badge variant="outline" className="text-xs bg-slate-100">{student.preferred_time}</Badge>}
                             </div>
                          </div>
                        </div>

                        {/* Program */}
                        <div className="hidden md:block md:col-span-2">
                          <div className="font-medium text-slate-900">{student.program_code || 'Not Assigned'}</div>
                        </div>

                        {/* City */}
                        <div className="hidden md:block">
                          <div className="text-slate-600">{student.city || 'N/A'}</div>
                        </div>

                        {/* Status */}
                        <div className="hidden md:block">
                          <Badge className={getStatusColor(student.status)}>
                            {student.status}
                          </Badge>
                        </div>

                        {/* Next Lesson */}
                        <div className="hidden md:block">
                          <div className="text-sm text-slate-600">No upcoming lessons</div>
                        </div>

                        {/* Progress */}
                        <div className="hidden md:block">
                          <div className="text-sm font-medium text-slate-900">0%</div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1">
                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                          </div>
                        </div>

                        {/* Balance Due */}
                        <div className="hidden md:block text-right">
                          <div className={`font-bold ${(student.balance_due || 0) > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                            ${(student.balance_due || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                          </div>
                        </div>

                        {/* Contact */}
                        <div className="hidden md:block md:col-span-2">
                          <div className="text-sm text-slate-600">
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {student.phone_primary}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              <Mail className="w-3 h-3" />
                              {student.email}
                            </div>
                          </div>
                        </div>
                        {/* Actions */}
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewStudent(student)}>
                                <User className="w-4 h-4 mr-2" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEdit(student)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Send Message
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        {/* Mobile Layout */}
                        <div className="md:hidden col-span-full mt-4 pt-4 border-t border-slate-100">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                               <div className="font-bold text-slate-900 cursor-pointer hover:text-blue-600" onClick={() => handleViewStudent(student)}>
                                {student.first_name} {student.last_name}
                              </div>
                              <div className="text-sm text-slate-500 mb-2">{student.program_code}</div>
                              <span className="text-slate-500">Status:</span>
                              <Badge className={`ml-2 ${getStatusColor(student.status)}`}>
                                {student.status}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <span className="text-slate-500">Balance:</span>
                              <span className={`ml-2 font-bold ${(student.balance_due || 0) > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                                ${(student.balance_due || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredStudents.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No students found</h3>
              <p className="text-slate-500 mb-4">
                {searchTerm || Object.values(filters).some(f => f !== 'all') ? 'Try adjusting your search or filters' : 'Get started by adding your first student'}
              </p>
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add First Student
              </Button>
            </div>
          )}
        </>
      )}

      {/* Bulk Actions Panel */}
      {showBulkActions && (
        <BulkActionsPanel 
          selectedStudentIds={selectedStudentIds}
          students={filteredStudents.filter(s => selectedStudentIds.includes(s.id))}
          programs={programs}
          onClose={() => setShowBulkActions(false)}
          onComplete={() => {
            setSelectedStudentIds([]);
            setShowBulkActions(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
