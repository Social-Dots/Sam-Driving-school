import React, { useState, useEffect } from 'react';
import { LessonType, Program } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, DollarSign, Calendar, Repeat } from 'lucide-react';

export default function Step1_ServiceSelection({ onNext, formData, setFormData }) {
    const [lessonTypes, setLessonTypes] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [typesData, programsData] = await Promise.all([
                LessonType.filter({ active: true }),
                Program.filter({ active: true })
            ]);
            setLessonTypes(typesData);
            setPrograms(programsData);
        } catch (error) {
            console.error('Failed to load lesson types:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLessonTypeSelect = (lessonType) => {
        setFormData({
            ...formData,
            lessonType,
            lessonTypeKey: lessonType.key
        });
    };

    const handleRecurringToggle = (enabled) => {
        if (enabled) {
            setFormData({
                ...formData,
                isRecurring: true,
                recurringSettings: {
                    totalLessons: 5,
                    weeklyFrequency: 1,
                    paymentPlan: 'deposit_per_lesson',
                    autoReschedule: true,
                    skipHolidays: true
                }
            });
        } else {
            setFormData({
                ...formData,
                isRecurring: false,
                recurringSettings: null
            });
        }
    };

    const updateRecurringSetting = (key, value) => {
        setFormData({
            ...formData,
            recurringSettings: {
                ...formData.recurringSettings,
                [key]: value
            }
        });
    };

    const getPrice = (lessonType) => {
        if (lessonType.price_cad) {
            return `$${lessonType.price_cad}`;
        }
        return 'Included in program';
    };

    const getTotalPrice = () => {
        if (!formData.lessonType || !formData.isRecurring) return null;
        
        const singlePrice = formData.lessonType.price_cad || 85; // Default price if null
        const totalLessons = formData.recurringSettings?.totalLessons || 1;
        const total = singlePrice * totalLessons;
        
        return total;
    };

    const canProceed = formData.lessonType;

    if (isLoading) {
        return <div className="p-6 text-center">Loading lesson types...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Choose Your Lesson Type</h2>
                <p className="text-slate-600">Select the type of driving lesson that best fits your needs</p>
            </div>

            {/* Lesson Types Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lessonTypes.map((lessonType) => (
                    <Card 
                        key={lessonType.key}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                            formData.lessonType?.key === lessonType.key
                                ? 'ring-2 ring-blue-500 bg-blue-50'
                                : 'hover:bg-slate-50'
                        }`}
                        onClick={() => handleLessonTypeSelect(lessonType)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">{lessonType.name}</CardTitle>
                                <div 
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: lessonType.color }}
                                />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-slate-600">{lessonType.description}</p>
                            
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4 text-slate-500" />
                                    <span>{lessonType.duration_min} min</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <DollarSign className="w-4 h-4 text-slate-500" />
                                    <span className="font-medium">{getPrice(lessonType)}</span>
                                </div>
                            </div>

                            {lessonType.buffer_min > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                    +{lessonType.buffer_min} min buffer
                                </Badge>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recurring Options */}
            {formData.lessonType && (
                <Card className="border-dashed">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Repeat className="w-5 h-5 text-blue-600" />
                                <CardTitle className="text-lg">Weekly Series</CardTitle>
                            </div>
                            <Switch
                                checked={formData.isRecurring || false}
                                onCheckedChange={handleRecurringToggle}
                            />
                        </div>
                    </CardHeader>
                    
                    {formData.isRecurring && (
                        <CardContent className="space-y-4">
                            <p className="text-sm text-slate-600">
                                Book multiple lessons at the same time each week. Perfect for consistent progress!
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="totalLessons">Number of Lessons</Label>
                                    <Select
                                        value={String(formData.recurringSettings?.totalLessons || 5)}
                                        onValueChange={(value) => updateRecurringSetting('totalLessons', parseInt(value))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {[3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                                <SelectItem key={num} value={String(num)}>
                                                    {num} lessons
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="paymentPlan">Payment Option</Label>
                                    <Select
                                        value={formData.recurringSettings?.paymentPlan || 'deposit_per_lesson'}
                                        onValueChange={(value) => updateRecurringSetting('paymentPlan', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="full_upfront">Pay Full Amount Now</SelectItem>
                                            <SelectItem value="deposit_per_lesson">50% Deposit + Pay Per Lesson</SelectItem>
                                            <SelectItem value="pay_per_lesson">Pay Before Each Lesson</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                <span className="text-sm font-medium text-blue-900">
                                    Total for {formData.recurringSettings?.totalLessons || 5} lessons:
                                </span>
                                <span className="text-lg font-bold text-blue-900">
                                    ${getTotalPrice()?.toFixed(2)}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="autoReschedule"
                                        checked={formData.recurringSettings?.autoReschedule || false}
                                        onCheckedChange={(checked) => updateRecurringSetting('autoReschedule', checked)}
                                    />
                                    <Label htmlFor="autoReschedule" className="text-sm">
                                        Auto-reschedule conflicts to next available slot
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="skipHolidays"
                                        checked={formData.recurringSettings?.skipHolidays || false}
                                        onCheckedChange={(checked) => updateRecurringSetting('skipHolidays', checked)}
                                    />
                                    <Label htmlFor="skipHolidays" className="text-sm">
                                        Skip lessons on holidays (will extend series)
                                    </Label>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>
            )}

            {/* Continue Button */}
            <div className="flex justify-center">
                <Button
                    onClick={() => onNext('availability')}
                    disabled={!canProceed}
                    className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg"
                >
                    {formData.isRecurring ? 'Find Weekly Time Slots' : 'Find Available Times'}
                </Button>
            </div>
        </div>
    );
}