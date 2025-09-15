import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { X, Save, User, Trash2 } from "lucide-react";

export default function InstructorForm({ instructor, onSave, onCancel, isProcessing }) {
  const [formData, setFormData] = useState(instructor || {
    name: '',
    phone: '',
    email: '',
    cities: [],
    languages: [],
    notes: '',
    active: true,
    hourly_rate: 0,
    license_number: '',
    license_expiry: ''
  });

  const [newCity, setNewCity] = useState('');
  const [newLanguage, setNewLanguage] = useState('');

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleAddItem = (field, value, setValue) => {
    if (value.trim()) {
      handleChange(field, [...formData[field], value.trim()]);
      setValue('');
    }
  };

  const handleRemoveItem = (field, itemToRemove) => {
    handleChange(field, formData[field].filter(item => item !== itemToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSave = {
        ...formData,
        hourly_rate: parseFloat(formData.hourly_rate) || 0,
    };
    onSave(dataToSave);
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          {instructor ? 'Edit Instructor' : 'Add New Instructor'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 border-b pb-2">Primary Information</h3>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input id="phone" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} required />
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch 
                  id="active" 
                  checked={formData.active} 
                  onCheckedChange={(checked) => handleChange('active', checked)}
                />
                <Label htmlFor="active">Instructor is Active</Label>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 border-b pb-2">License & Rate</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="license_number">License Number</Label>
                  <Input id="license_number" value={formData.license_number} onChange={(e) => handleChange('license_number', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_expiry">License Expiry</Label>
                  <Input id="license_expiry" type="date" value={formData.license_expiry} onChange={(e) => handleChange('license_expiry', e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hourly_rate">Hourly Rate (CAD)</Label>
                <Input id="hourly_rate" type="number" value={formData.hourly_rate} onChange={(e) => handleChange('hourly_rate', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Service Areas and Languages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Service Areas</Label>
              <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px]">
                {formData.cities.map((city) => (
                  <span key={city} className="bg-slate-100 text-slate-800 px-2 py-1 rounded-md text-sm flex items-center gap-1">
                    {city}
                    <button type="button" onClick={() => handleRemoveItem('cities', city)} className="hover:bg-slate-200 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add city..." value={newCity} onChange={(e) => setNewCity(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('cities', newCity, setNewCity))} />
                <Button type="button" variant="outline" onClick={() => handleAddItem('cities', newCity, setNewCity)}>Add</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Languages</Label>
              <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px]">
                {formData.languages.map((lang) => (
                  <span key={lang} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm flex items-center gap-1">
                    {lang}
                    <button type="button" onClick={() => handleRemoveItem('languages', lang)} className="hover:bg-blue-200 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add language..." value={newLanguage} onChange={(e) => setNewLanguage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('languages', newLanguage, setNewLanguage))} />
                <Button type="button" variant="outline" onClick={() => handleAddItem('languages', newLanguage, setNewLanguage)}>Add</Button>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
              placeholder="Internal notes about the instructor, availability, etc."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
              <Save className="w-4 h-4 mr-2" />
              {isProcessing ? 'Saving...' : 'Save Instructor'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}