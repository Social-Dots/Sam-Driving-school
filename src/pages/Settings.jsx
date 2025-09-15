import React, { useState, useEffect } from 'react';
import { SchoolSettings } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Save } from 'lucide-react';

export default function Settings() {
    const [settings, setSettings] = useState(null);
    const [settingsId, setSettingsId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        setIsLoading(true);
        try {
            // First try to get any existing settings
            const existingSettings = await SchoolSettings.list();
            
            if (existingSettings && existingSettings.length > 0) {
                // Use the first (and should be only) settings record
                const settingsRecord = existingSettings[0];
                setSettings(settingsRecord);
                setSettingsId(settingsRecord.id);
            } else {
                // No settings exist, create default ones
                const defaultSettings = {
                    school_name: "Sam's Driving School",
                    province: "Ontario",
                    city: "Toronto",
                    phone: "(416) 555-3748",
                    email: "info@samsdriving.ca",
                    website: "www.samsdriving.ca",
                    tax_rate: 0.13,
                    no_show_fee: 50.00,
                    lesson_reminder_enabled: true,
                    portal_welcome_text: "Welcome to your student portal! Here you can view your schedule, make payments, and track your progress.",
                    cancellation_cutoff_hours: 24,
                    late_cancel_fee_cad: 50.00,
                    reschedule_cutoff_hours: 6,
                    allow_student_cancel: true,
                    allow_student_reschedule: true,
                    address_line1: "",
                    address_line2: "",
                    postal_code: "",
                    hst_number: "",
                    terms_conditions: "",
                    refund_policy: "",
                    privacy_policy: "",
                    payment_reminder_days: 7
                };
                
                const newSettings = await SchoolSettings.create(defaultSettings);
                setSettings(newSettings);
                setSettingsId(newSettings.id);
            }
        } catch (error) {
            console.error("Failed to load or create settings:", error);
            // Set a minimal default state to prevent crashes
            setSettings({
                school_name: "Sam's Driving School",
                province: "Ontario",
                tax_rate: 0.13,
                no_show_fee: 50.00,
                lesson_reminder_enabled: true,
                cancellation_cutoff_hours: 24,
                late_cancel_fee_cad: 50.00,
                reschedule_cutoff_hours: 6,
                allow_student_cancel: true,
                allow_student_reschedule: true
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { id, value, type } = e.target;
        let parsedValue = value;

        if (type === 'number') {
            parsedValue = parseFloat(value);
        }

        // Special handling for tax_rate, as it's stored as decimal but displayed as percentage
        if (id === 'tax_rate') {
            parsedValue = parsedValue / 100;
        }

        setSettings(prev => ({ ...prev, [id]: parsedValue }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (settingsId) {
                // Update existing settings
                await SchoolSettings.update(settingsId, settings);
            } else {
                // Create new settings if somehow we don't have an ID
                const newSettings = await SchoolSettings.create(settings);
                setSettingsId(newSettings.id);
            }
            // Consider showing a success toast/message here
        } catch (error) {
            console.error("Failed to save settings:", error);
            // Consider showing an error toast/message here
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-6 max-w-4xl mx-auto">Loading settings...</div>;
    }

    if (!settings) {
        return <div className="p-6 max-w-4xl mx-auto">Failed to load settings. Please refresh the page.</div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-900 mb-8">School Settings</h1>

            <form onSubmit={handleSave}>
                <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="billing">Billing</TabsTrigger>
                        <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
                        <TabsTrigger value="policies">Policies</TabsTrigger>
                    </TabsList>

                    {/* General Settings */}
                    <TabsContent value="general" className="mt-6">
                        <Card>
                            <CardHeader><CardTitle>General Information</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1"><Label htmlFor="school_name">School Name</Label><Input id="school_name" value={settings.school_name || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="website">Website</Label><Input id="website" value={settings.website || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="phone">Phone Number</Label><Input id="phone" value={settings.phone || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" value={settings.email || ''} onChange={handleChange} /></div>
                                </div>
                                <div className="space-y-1"><Label htmlFor="address_line1">Address</Label><Input id="address_line1" value={settings.address_line1 || ''} onChange={handleChange} /></div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1"><Label htmlFor="city">City</Label><Input id="city" value={settings.city || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="province">Province</Label><Input id="province" value={settings.province || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="postal_code">Postal Code</Label><Input id="postal_code" value={settings.postal_code || ''} onChange={handleChange} /></div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Billing Settings */}
                    <TabsContent value="billing" className="mt-6">
                        <Card>
                            <CardHeader><CardTitle>Financial Settings</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1"><Label htmlFor="hst_number">HST Number</Label><Input id="hst_number" value={settings.hst_number || ''} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="tax_rate">Default Tax Rate (%)</Label><Input id="tax_rate" type="number" value={(settings.tax_rate || 0) * 100} onChange={handleChange} /></div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="lesson_reminder_enabled" checked={settings.lesson_reminder_enabled} onCheckedChange={checked => setSettings(prev => ({ ...prev, lesson_reminder_enabled: checked }))} />
                                    <Label htmlFor="lesson_reminder_enabled">Enable automatic lesson reminders</Label>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Scheduling Settings */}
                    <TabsContent value="scheduling" className="mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Cancellation & Rescheduling</CardTitle>
                                <CardDescription>Configure policies for lesson changes.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="cancellation_cutoff_hours">Cancellation Cutoff (hours)</Label>
                                        <Input
                                            id="cancellation_cutoff_hours"
                                            type="number"
                                            value={settings.cancellation_cutoff_hours || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., 24"
                                        />
                                        <p className="text-sm text-slate-500 mt-1">Hours before a lesson a student can cancel for free.</p>
                                    </div>
                                    <div>
                                        <Label htmlFor="late_cancel_fee_cad">Late Cancellation Fee (CAD)</Label>
                                        <Input
                                            id="late_cancel_fee_cad"
                                            type="number"
                                            value={settings.late_cancel_fee_cad || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., 50"
                                        />
                                        <p className="text-sm text-slate-500 mt-1">Fee for cancelling after the cutoff.</p>
                                    </div>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="reschedule_cutoff_hours">Reschedule Cutoff (hours)</Label>
                                        <Input
                                            id="reschedule_cutoff_hours"
                                            type="number"
                                            value={settings.reschedule_cutoff_hours || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., 6"
                                        />
                                        <p className="text-sm text-slate-500 mt-1">Hours before a lesson a student can reschedule.</p>
                                    </div>
                                     <div>
                                        <Label htmlFor="no_show_fee">No-Show Fee (CAD)</Label>
                                        <Input
                                            id="no_show_fee"
                                            type="number"
                                            value={settings.no_show_fee || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., 50"
                                        />
                                        <p className="text-sm text-slate-500 mt-1">Fee charged for no-shows.</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-x-8 gap-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="allow_student_cancel"
                                            checked={settings.allow_student_cancel || false}
                                            onCheckedChange={(checked) => setSettings(prev => ({...prev, allow_student_cancel: checked }))}
                                        />
                                        <Label htmlFor="allow_student_cancel">Allow students to cancel online</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="allow_student_reschedule"
                                            checked={settings.allow_student_reschedule || false}
                                            onCheckedChange={(checked) => setSettings(prev => ({...prev, allow_student_reschedule: checked }))}
                                        />
                                        <Label htmlFor="allow_student_reschedule">Allow students to reschedule online</Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Policies Settings */}
                    <TabsContent value="policies" className="mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>School Policies</CardTitle>
                                <CardDescription>Set the terms, refund, and privacy policies for your school.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <Label htmlFor="portal_welcome_text">Student Portal Welcome Message</Label>
                                    <Textarea id="portal_welcome_text" value={settings.portal_welcome_text || ''} onChange={handleChange} rows={3} />
                                </div>
                                <div>
                                    <Label htmlFor="terms_conditions">Terms & Conditions</Label>
                                    <Textarea id="terms_conditions" value={settings.terms_conditions || ''} onChange={handleChange} rows={6} />
                                </div>
                                <div>
                                    <Label htmlFor="refund_policy">Refund Policy</Label>
                                    <Textarea id="refund_policy" value={settings.refund_policy || ''} onChange={handleChange} rows={6} />
                                </div>
                                <div>
                                    <Label htmlFor="privacy_policy">Privacy Policy</Label>
                                    <Textarea id="privacy_policy" value={settings.privacy_policy || ''} onChange={handleChange} rows={6} />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <div className="mt-8 flex justify-end">
                    <Button type="submit" disabled={isSaving}>
                        <Save className="w-4 h-4 mr-2" />
                        {isSaving ? 'Saving...' : 'Save All Settings'}
                    </Button>
                </div>
            </form>
        </div>
    );
}