import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from '@/components/ui/textarea';
import { Save, X } from 'lucide-react';

export default function VehicleForm({ vehicle, onSave, onCancel }) {
    const [formData, setFormData] = useState(vehicle || {
        plate: '',
        make_model: '',
        year: new Date().getFullYear(),
        transmission: 'Automatic',
        availability: 'Available',
        notes: '',
        insurance_expiry: '',
        registration_expiry: '',
        active: true
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const dataToSave = {
            ...formData,
            year: parseInt(formData.year, 10),
        };
        onSave(dataToSave);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-xl">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                {vehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label htmlFor="plate" className="text-slate-900 font-medium">License Plate *</Label>
                        <Input id="plate" value={formData.plate} onChange={e => handleChange('plate', e.target.value)} required className="bg-white border-slate-300 text-slate-900" />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="make_model" className="text-slate-900 font-medium">Make & Model *</Label>
                        <Input id="make_model" value={formData.make_model} onChange={e => handleChange('make_model', e.target.value)} required className="bg-white border-slate-300 text-slate-900" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1">
                        <Label htmlFor="year" className="text-slate-900 font-medium">Year</Label>
                        <Input id="year" type="number" value={formData.year} onChange={e => handleChange('year', e.target.value)} className="bg-white border-slate-300 text-slate-900" />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="transmission" className="text-slate-900 font-medium">Transmission</Label>
                        <Select value={formData.transmission} onValueChange={value => handleChange('transmission', value)}>
                            <SelectTrigger className="bg-white border-slate-300 text-slate-900"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-white border-slate-200">
                                <SelectItem value="Automatic" className="text-slate-900 hover:bg-slate-50">Automatic</SelectItem>
                                <SelectItem value="Manual" className="text-slate-900 hover:bg-slate-50">Manual</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label htmlFor="insurance_expiry" className="text-slate-900 font-medium">Insurance Expiry</Label>
                        <Input id="insurance_expiry" type="date" value={formData.insurance_expiry} onChange={e => handleChange('insurance_expiry', e.target.value)} className="bg-white border-slate-300 text-slate-900" />
                    </div>
                     <div className="space-y-1">
                        <Label htmlFor="registration_expiry" className="text-slate-900 font-medium">Registration Expiry</Label>
                        <Input id="registration_expiry" type="date" value={formData.registration_expiry} onChange={e => handleChange('registration_expiry', e.target.value)} className="bg-white border-slate-300 text-slate-900" />
                    </div>
                </div>
                <div className="space-y-1">
                    <Label htmlFor="notes" className="text-slate-900 font-medium">Notes</Label>
                    <Textarea id="notes" value={formData.notes} onChange={e => handleChange('notes', e.target.value)} className="bg-white border-slate-300 text-slate-900" />
                </div>
                <div className="flex items-center space-x-2">
                    <Switch id="active" checked={formData.active} onCheckedChange={checked => handleChange('active', checked)} />
                    <Label htmlFor="active" className="text-slate-900 font-medium">Vehicle is Active</Label>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                        <Save className="w-4 h-4 mr-2" />
                        Save Vehicle
                    </Button>
                </div>
            </form>
        </div>
    );
}