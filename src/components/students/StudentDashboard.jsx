
import React, { useState, useEffect, useCallback } from 'react';
import { Student, Lesson, StudentSkill, Invoice, Payment, Document } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  User, Calendar, DollarSign, BookOpen, Clock, MapPin, 
  CheckCircle2, Circle, ArrowRight, Edit, AlertTriangle,
  Phone, Mail, FileText, Upload, MessageSquare
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

const SKILL_NAMES = {
    'parking.parallel': 'Parallel Parking',
    'parking.reverse': 'Reverse Parking',
    'three_point_turn': 'Three-Point Turn',
    'lane_change': 'Lane Changes',
    'defensive_driving': 'Defensive Driving',
    'observation_mirrors': 'Observation & Mirrors',
    'right_of_way': 'Right of Way',
    'speed_management': 'Speed Management',
    'highway.merge_exit': 'Highway Merging & Exiting',
    'mock_road_test': 'Mock Road Test'
};

export default function StudentDashboard({ student, programs, instructors, onEdit, onRefresh }) {
    const [dashboardData, setDashboardData] = useState({
        skills: [],
        lessons: [],
        invoices: [],
        payments: [],
        documents: [],
        progress: 0
    });
    const [loading, setLoading] = useState(true);
    const [showStatusEdit, setShowStatusEdit] = useState(false);

    const loadDashboardData = useCallback(async () => {
        if (!student?.id) return;
        
        setLoading(true);
        try {
            const [skills, lessons, invoices, payments, documents] = await Promise.all([
                StudentSkill.filter({ student_id: student.id }),
                Lesson.filter({ student_id: student.id }, '-start_datetime', 10),
                Invoice.filter({ student_id: student.id }, '-issued_date'),
                Payment.filter({ student_id: student.id }, '-paid_at'),
                Document.filter({ student_id: student.id })
            ]);

            const progress = skills.length > 0 ? (skills.filter(s => s.level === 2).length / skills.length) * 100 : 0;

            setDashboardData({
                skills,
                lessons,
                invoices,
                payments,
                documents,
                progress
            });
        } catch (error) {
            console.error("Failed to load dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }, [student?.id]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    const handleStatusChange = async (newStatus) => {
        try {
            await Student.update(student.id, { status: newStatus });
            setShowStatusEdit(false);
            onRefresh();
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const handleSkillLevelUpdate = async (skillId, newLevel) => {
        try {
            await StudentSkill.update(skillId, { level: newLevel });
            loadDashboardData();
        } catch (error) {
            console.error("Failed to update skill:", error);
        }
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

    const getSkillIcon = (level) => {
        switch (level) {
            case 0: return <Circle className="w-4 h-4 text-slate-400" />;
            case 1: return <ArrowRight className="w-4 h-4 text-amber-500" />;
            case 2: return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            default: return <Circle className="w-4 h-4 text-slate-400" />;
        }
    };

    const nextLesson = dashboardData.lessons.find(l => 
        l.start_datetime && new Date(l.start_datetime) > new Date() && l.status === 'Scheduled'
    );

    const expiringDocs = dashboardData.documents.filter(doc => {
        if (!doc.expires_at) return false;
        const daysUntilExpiry = differenceInDays(new Date(doc.expires_at), new Date());
        return daysUntilExpiry <= 30;
    });

    if (loading) {
        return <div className="p-6 text-center">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header Strip */}
            <Card>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        {/* Status */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 mb-1">Status</p>
                                <Dialog open={showStatusEdit} onOpenChange={setShowStatusEdit}>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" className="h-auto p-0">
                                            <Badge className={`${getStatusColor(student.status)} cursor-pointer hover:opacity-80`}>
                                                {student.status}
                                                <Edit className="w-3 h-3 ml-1" />
                                            </Badge>
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Update Student Status</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                            <Select onValueChange={handleStatusChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select new status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Active">Active</SelectItem>
                                                    <SelectItem value="Graduated">Graduated</SelectItem>
                                                    <SelectItem value="Inactive">Inactive</SelectItem>
                                                    <SelectItem value="On Hold">On Hold</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>

                        {/* Balance Due */}
                        <div>
                            <p className="text-sm text-slate-500 mb-1">Balance Due</p>
                            <p className={`text-2xl font-bold ${(student.balance_due || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                ${(student.balance_due || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                            </p>
                        </div>

                        {/* Program */}
                        <div>
                            <p className="text-sm text-slate-500 mb-1">Program</p>
                            <p className="text-lg font-medium text-slate-900">{student.program_code || 'Not Assigned'}</p>
                        </div>

                        {/* Next Lesson */}
                        <div>
                            <p className="text-sm text-slate-500 mb-1">Next Lesson</p>
                            {nextLesson ? (
                                <div>
                                    <p className="font-medium text-slate-900">
                                        {format(new Date(nextLesson.start_datetime), 'MMM d, h:mm a')}
                                    </p>
                                    <p className="text-sm text-slate-500">{nextLesson.instructor_name}</p>
                                </div>
                            ) : (
                                <p className="text-slate-500">No upcoming lessons</p>
                            )}
                        </div>

                        {/* Pickup Note */}
                        <div>
                            <p className="text-sm text-slate-500 mb-1">Pickup Location</p>
                            <p className="text-sm text-slate-900">
                                {student.street_address ? `${student.street_address}, ${student.city}` : 'To be confirmed'}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Progress and Skills */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Progress Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Skills Progress
                            </span>
                            <span className="text-2xl font-bold text-blue-600">
                                {Math.round(dashboardData.progress)}%
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Progress value={dashboardData.progress} className="w-full h-2" />
                        
                        <div className="grid grid-cols-2 gap-2">
                            {dashboardData.skills.slice(0, 6).map((skill) => (
                                <div key={skill.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                                    <span className="text-sm font-medium truncate">
                                        {SKILL_NAMES[skill.skill_key] || skill.skill_key}
                                    </span>
                                    <div className="flex gap-1">
                                        {[0, 1, 2].map(level => (
                                            <button
                                                key={level}
                                                onClick={() => handleSkillLevelUpdate(skill.id, level)}
                                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                                                    skill.level >= level
                                                        ? level === 0 ? 'bg-slate-200 border-slate-300 text-slate-600'
                                                        : level === 1 ? 'bg-amber-200 border-amber-300 text-amber-700'
                                                        : 'bg-green-200 border-green-300 text-green-700'
                                                        : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                                                }`}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {dashboardData.skills.length > 6 && (
                            <p className="text-sm text-slate-500 text-center">
                                +{dashboardData.skills.length - 6} more skills
                            </p>
                        )}

                        <Button className="w-full" variant="outline">
                            Mark All Mastered
                        </Button>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            Recent Lessons
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {dashboardData.lessons.length === 0 ? (
                            <div className="text-center py-8 text-slate-500">
                                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                <p>No lessons scheduled yet</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {dashboardData.lessons.slice(0, 5).map((lesson) => (
                                    <div key={lesson.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-slate-900">{lesson.lesson_type}</p>
                                            <p className="text-sm text-slate-500">
                                                {lesson.start_datetime ? format(new Date(lesson.start_datetime), 'MMM d, h:mm a') : 'Unscheduled'}
                                                {lesson.instructor_name && ` • ${lesson.instructor_name}`}
                                            </p>
                                        </div>
                                        <Badge variant={lesson.status === 'Completed' ? 'default' : 'secondary'}>
                                            {lesson.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Alerts and Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Alerts */}
                {expiringDocs.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-amber-600">
                                <AlertTriangle className="w-5 h-5" />
                                Document Alerts
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {expiringDocs.map((doc) => (
                                    <div key={doc.id} className="flex items-center justify-between p-2 bg-amber-50 rounded-lg">
                                        <span className="text-sm font-medium">{doc.file_name}</span>
                                        <Badge variant="destructive" className="text-xs">
                                            Expires {differenceInDays(new Date(doc.expires_at), new Date())} days
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5" />
                            Quick Actions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <Button variant="outline" className="w-full justify-start" onClick={onEdit}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Profile
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <Calendar className="w-4 h-4 mr-2" />
                                Schedule Lesson
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Send Message
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <Upload className="w-4 h-4 mr-2" />
                                Upload Document
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Primary Contact</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-slate-500" />
                            <span>{student.phone_primary}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-500" />
                            <span>{student.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-slate-500" />
                            <span>{student.street_address ? `${student.street_address}, ${student.city}` : 'Address not provided'}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Guardian/Emergency Contact */}
                <Card>
                    <CardHeader>
                        <CardTitle>Emergency Contact</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.emergency_contact?.name ? (
                            <div className="space-y-2">
                                <p className="font-medium">{student.emergency_contact.name}</p>
                                <p className="text-sm text-slate-600">{student.emergency_contact.relationship}</p>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-slate-500" />
                                    <span className="text-sm">{student.emergency_contact.phone_primary}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4 text-slate-500">
                                <p>No emergency contact provided</p>
                                <Button variant="outline" size="sm" className="mt-2" onClick={onEdit}>
                                    Add Contact
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
