import React, { useState, useEffect } from 'react';
import { Student } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudentNotes({ studentId }) {
    const [notes, setNotes] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadNotes = async () => {
            if (!studentId) return;
            setIsLoading(true);
            try {
                const student = await Student.get(studentId);
                setNotes(student.notes || '');
            } catch (error) {
                console.error("Failed to load student notes:", error);
                setNotes('Could not load notes.');
            }
            setIsLoading(false);
        };
        loadNotes();
    }, [studentId]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await Student.update(studentId, { notes: notes });
            // In a real app, you might show a toast notification for success
        } catch (error) {
            console.error("Failed to save notes:", error);
            // In a real app, you might show a toast notification for error
        }
        setIsSaving(false);
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Internal Notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-10 w-24" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Internal Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add internal notes about the student here. These are not visible to the student."
                    rows={10}
                    className="bg-slate-50"
                />
                <Button onClick={handleSave} disabled={isSaving}>
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Notes'}
                </Button>
            </CardContent>
        </Card>
    );
}