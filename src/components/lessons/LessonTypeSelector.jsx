import React, { useState, useEffect, useCallback } from 'react';
import { LessonType } from '@/api/entities';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Clock, DollarSign } from "lucide-react";

export default function LessonTypeSelector({ value, onChange, programCode }) {
    const [lessonTypes, setLessonTypes] = useState([]);
    const [selectedType, setSelectedType] = useState(null);

    const loadLessonTypes = useCallback(async () => {
        try {
            const types = await LessonType.filter({ active: true });
            setLessonTypes(types);
            
            // Auto-select default based on program
            if (!value && types.length > 0) {
                let defaultType = types.find(t => t.key === 'beginner');
                if (programCode?.includes('ADVANCED')) {
                    defaultType = types.find(t => t.key === 'intermediate') || defaultType;
                }
                if (defaultType) {
                    onChange(defaultType.key);
                }
            }
        } catch (error) {
            console.error("Failed to load lesson types:", error);
        }
    }, [value, programCode, onChange]);

    useEffect(() => {
        loadLessonTypes();
    }, [loadLessonTypes]);

    useEffect(() => {
        if (value && lessonTypes.length > 0) {
            const type = lessonTypes.find(t => t.key === value);
            setSelectedType(type);
        }
    }, [value, lessonTypes]);

    return (
        <div className="space-y-3">
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger>
                    <SelectValue placeholder="Select lesson type" />
                </SelectTrigger>
                <SelectContent>
                    {lessonTypes.map(type => (
                        <SelectItem key={type.key} value={type.key}>
                            <div className="flex items-center justify-between w-full">
                                <span>{type.name}</span>
                                <div className="flex items-center gap-2 ml-4">
                                    <Badge variant="secondary" className="text-xs">
                                        {type.duration_min}min
                                    </Badge>
                                    {type.price_cad && (
                                        <Badge variant="outline" className="text-xs">
                                            ${type.price_cad}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {selectedType && (
                <div className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{selectedType.duration_min} minutes</span>
                        </div>
                        {selectedType.buffer_min > 0 && (
                            <div className="flex items-center gap-1">
                                <span>+ {selectedType.buffer_min}min buffer</span>
                            </div>
                        )}
                        {selectedType.price_cad && (
                            <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                <span>${selectedType.price_cad} CAD</span>
                            </div>
                        )}
                    </div>
                    {selectedType.description && (
                        <p className="text-sm text-slate-500 mt-2">{selectedType.description}</p>
                    )}
                </div>
            )}
        </div>
    );
}