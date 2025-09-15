
import React, { useState } from 'react';
import { Student, AuditLog } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, Tag, Users, MessageSquare, Download, Save } from "lucide-react";

export default function BulkActionsPanel({ selectedStudentIds, students, programs, onClose, onComplete }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [activeTab, setActiveTab] = useState('tags');
    
    // Form states
    const [newTag, setNewTag] = useState('');
    const [removeTag, setRemoveTag] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [assignInstructor, setAssignInstructor] = useState('');
    const [messageSubject, setMessageSubject] = useState('');
    const [messageBody, setMessageBody] = useState('');

    const handleAddTags = async () => {
        if (!newTag.trim()) return;
        
        setIsProcessing(true);
        try {
            for (const studentId of selectedStudentIds) {
                const student = students.find(s => s.id === studentId);
                if (!student) continue;
                
                const currentTags = student.tags || [];
                if (!currentTags.includes(newTag.trim())) {
                    const updatedTags = [...currentTags, newTag.trim()];
                    await Student.update(studentId, { tags: updatedTags });
                    
                    await AuditLog.create({
                        entity_type: 'Student',
                        entity_id: studentId,
                        action: 'UPDATE',
                        changes: { tags: { added: newTag.trim() } },
                        user_email: 'admin@samsdriving.ca',
                        timestamp: new Date().toISOString()
                    });
                }
            }
            onComplete();
        } catch (error) {
            console.error('Failed to add tags:', error);
        }
        setIsProcessing(false);
    };

    const handleRemoveTags = async () => {
        if (!removeTag) return;
        
        setIsProcessing(true);
        try {
            for (const studentId of selectedStudentIds) {
                const student = students.find(s => s.id === studentId);
                if (!student) continue;
                
                const currentTags = student.tags || [];
                if (currentTags.includes(removeTag)) {
                    const updatedTags = currentTags.filter(tag => tag !== removeTag);
                    await Student.update(studentId, { tags: updatedTags });
                    
                    await AuditLog.create({
                        entity_type: 'Student',
                        entity_id: studentId,
                        action: 'UPDATE',
                        changes: { tags: { removed: removeTag } },
                        user_email: 'admin@samsdriving.ca',
                        timestamp: new Date().toISOString()
                    });
                }
            }
            onComplete();
        } catch (error) {
            console.error('Failed to remove tags:', error);
        }
        setIsProcessing(false);
    };

    const handleStatusChange = async () => {
        if (!newStatus) return;
        
        setIsProcessing(true);
        try {
            for (const studentId of selectedStudentIds) {
                await Student.update(studentId, { status: newStatus });
                
                await AuditLog.create({
                    entity_type: 'Student',
                    entity_id: studentId,
                    action: 'UPDATE',
                    changes: { status: newStatus },
                    user_email: 'admin@samsdriving.ca',
                    timestamp: new Date().toISOString()
                });
            }
            onComplete();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
        setIsProcessing(false);
    };

    const handleSendMessage = async () => {
        if (!messageSubject.trim() || !messageBody.trim()) return;
        
        setIsProcessing(true);
        try {
            // This would integrate with your communications system
            console.log('Sending message to students:', selectedStudentIds);
            console.log('Subject:', messageSubject);
            console.log('Body:', messageBody);
            
            // For now, just log the action
            for (const studentId of selectedStudentIds) {
                await AuditLog.create({
                    entity_type: 'Student',
                    entity_id: studentId,
                    action: 'MESSAGE_SENT',
                    changes: { subject: messageSubject, body: messageBody },
                    user_email: 'admin@samsdriving.ca',
                    timestamp: new Date().toISOString()
                });
            }
            onComplete();
        } catch (error) {
            console.error('Failed to send message:', error);
        }
        setIsProcessing(false);
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Name', 'Email', 'Phone', 'Program', 'Status', 'Balance Due', 'City', 'Tags'];
        const csvData = students.map(student => [
            student.id,
            `${student.first_name} ${student.last_name}`,
            student.email || '',
            student.phone_primary || '',
            student.program_code || '',
            student.status,
            student.balance_due || 0,
            student.city || '',
            (student.tags || []).join(';')
        ]);

        const csvContent = [headers, ...csvData]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `selected-students-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // Get all unique tags from selected students
    const allTags = [...new Set(students.flatMap(s => s.tags || []))];

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Bulk Actions ({selectedStudentIds.length} students selected)
                    </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                    {/* Selected Students Preview */}
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-slate-700 mb-2">Selected Students:</p>
                        <div className="flex flex-wrap gap-2">
                            {students.slice(0, 5).map(student => (
                                <Badge key={student.id} variant="secondary">
                                    {student.first_name} {student.last_name}
                                </Badge>
                            ))}
                            {students.length > 5 && (
                                <Badge variant="outline">+{students.length - 5} more</Badge>
                            )}
                        </div>
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="tags">Tags</TabsTrigger>
                            <TabsTrigger value="status">Status</TabsTrigger>
                            <TabsTrigger value="message">Message</TabsTrigger>
                            <TabsTrigger value="export">Export</TabsTrigger>
                        </TabsList>

                        <TabsContent value="tags" className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Add Tags */}
                                <div className="space-y-2">
                                    <Label>Add Tag</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={newTag}
                                            onChange={(e) => setNewTag(e.target.value)}
                                            placeholder="Enter new tag..."
                                        />
                                        <Button 
                                            onClick={handleAddTags} 
                                            disabled={!newTag.trim() || isProcessing}
                                        >
                                            <Tag className="w-4 h-4 mr-1" />
                                            Add
                                        </Button>
                                    </div>
                                </div>

                                {/* Remove Tags */}
                                <div className="space-y-2">
                                    <Label>Remove Tag</Label>
                                    <div className="flex gap-2">
                                        <Select value={removeTag} onValueChange={setRemoveTag}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select tag to remove" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {allTags.map(tag => (
                                                    <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Button 
                                            variant="destructive"
                                            onClick={handleRemoveTags} 
                                            disabled={!removeTag || isProcessing}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="status" className="space-y-4">
                            <div className="space-y-2">
                                <Label>Change Status</Label>
                                <div className="flex gap-2">
                                    <Select value={newStatus} onValueChange={setNewStatus}>
                                        <SelectTrigger className="flex-1">
                                            <SelectValue placeholder="Select new status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Active">Active</SelectItem>
                                            <SelectItem value="Graduated">Graduated</SelectItem>
                                            <SelectItem value="Inactive">Inactive</SelectItem>
                                            <SelectItem value="On Hold">On Hold</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Button 
                                        onClick={handleStatusChange} 
                                        disabled={!newStatus || isProcessing}
                                    >
                                        <Save className="w-4 h-4 mr-1" />
                                        Update
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="message" className="space-y-4">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Subject</Label>
                                    <Input
                                        value={messageSubject}
                                        onChange={(e) => setMessageSubject(e.target.value)}
                                        placeholder="Message subject..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Message</Label>
                                    <Textarea
                                        value={messageBody}
                                        onChange={(e) => setMessageBody(e.target.value)}
                                        placeholder="Type your message..."
                                        rows={4}
                                    />
                                </div>
                                <Button 
                                    onClick={handleSendMessage} 
                                    disabled={!messageSubject.trim() || !messageBody.trim() || isProcessing}
                                    className="w-full"
                                >
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    Send Message
                                </Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="export" className="space-y-4">
                            <div className="text-center space-y-4">
                                <p className="text-slate-600">
                                    Export the selected {students.length} students to CSV format.
                                </p>
                                <Button onClick={handleExportCSV} className="w-full">
                                    <Download className="w-4 h-4 mr-2" />
                                    Export to CSV
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end gap-2 pt-4 border-t">
                        <Button variant="outline" onClick={onClose}>
                            <X className="w-4 h-4 mr-2" />
                            Close
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
