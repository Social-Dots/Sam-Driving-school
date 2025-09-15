
import React, { useState, useEffect, useCallback } from 'react';
import { StudentSkill, AuditLog } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Circle, ArrowRight, Save } from "lucide-react";

// Pre-defined skill names for display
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

const SKILL_LEVELS = [
    { value: 0, label: 'Not Started', icon: <Circle className="w-4 h-4 text-slate-400" /> },
    { value: 1, label: 'In Progress', icon: <ArrowRight className="w-4 h-4 text-blue-500" /> },
    { value: 2, label: 'Mastered', icon: <CheckCircle className="w-4 h-4 text-green-500" /> },
];

export default function StudentSkills({ studentId, programCode }) {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(0);

    const loadSkills = useCallback(async () => {
        setLoading(true);
        try {
            const skillData = await StudentSkill.filter({ student_id: studentId, program_code: programCode });
            setSkills(skillData.map(s => ({...s, initialNotes: s.notes})));
            
            const masteredCount = skillData.filter(s => s.level === 2).length;
            const totalCount = skillData.length;
            setProgress(totalCount > 0 ? (masteredCount / totalCount) * 100 : 0);

        } catch (error) {
            console.error("Failed to load skills:", error);
        }
        setLoading(false);
    }, [studentId, programCode]);

    useEffect(() => {
        loadSkills();
    }, [studentId, programCode, loadSkills]);

    const handleLevelChange = (skillId, newLevel) => {
        setSkills(skills.map(s => s.id === skillId ? { ...s, level: newLevel } : s));
    };
    
    const handleNotesChange = (skillId, newNotes) => {
        setSkills(skills.map(s => s.id === skillId ? { ...s, notes: newNotes } : s));
    };

    const handleSaveSkill = async (skill) => {
        try {
            await StudentSkill.update(skill.id, { level: skill.level, notes: skill.notes });
            
            await AuditLog.create({
                entity_type: 'StudentSkill',
                entity_id: skill.id,
                action: 'UPDATE',
                changes: { level: skill.level, notes: skill.notes },
                user_email: 'admin@samsdriving.ca', // Placeholder
                timestamp: new Date().toISOString()
            });

            // In a real app, show a success toast
            loadSkills(); // Refresh progress
        } catch (error) {
            console.error("Failed to save skill:", error);
        }
    };


    if (loading) {
        return <p>Loading skills...</p>;
    }
    
    if (skills.length === 0) {
        return <Card><CardContent className="p-4">No skills rubric defined for this program.</CardContent></Card>
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Overall Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    <Progress value={progress} className="w-full" />
                    <p className="text-center mt-2 text-sm text-slate-600">{Math.round(progress)}% Complete</p>
                </CardContent>
            </Card>

            <div className="space-y-4">
                {skills.map(skill => (
                    <Card key={skill.id}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">{SKILL_NAMES[skill.skill_key] || skill.skill_key}</CardTitle>
                            <div className="flex gap-1">
                                {SKILL_LEVELS.map(level => (
                                    <Button
                                        key={level.value}
                                        variant={skill.level === level.value ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => handleLevelChange(skill.id, level.value)}
                                        className="flex items-center gap-2"
                                    >
                                        {level.icon} {level.label}
                                    </Button>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea 
                                placeholder="Add notes for this skill..."
                                value={skill.notes || ''}
                                onChange={(e) => handleNotesChange(skill.id, e.target.value)}
                            />
                            <div className="flex justify-end">
                                <Button 
                                    size="sm" 
                                    onClick={() => handleSaveSkill(skill)}
                                    disabled={skill.level === (skills.find(s => s.id === skill.id)?.level) && skill.notes === skill.initialNotes}
                                >
                                    <Save className="w-4 h-4 mr-2" /> Save Skill
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
