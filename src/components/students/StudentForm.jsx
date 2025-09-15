
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Save, User } from "lucide-react";

export default function StudentForm({ student, programs, onSave, onCancel, isProcessing }) {
  const [formData, setFormData] = useState(student || {
    first_name: '',
    middle_name: '',
    last_name: '',
    gender: '',
    email: '',
    phone_primary: '',
    phone_secondary: '',
    street_address: '',
    city: '',
    province: 'Ontario',
    postal_code: '',
    date_of_birth: '',
    license_number: '',
    license_type: 'None',
    license_expiry: '',
    program_code: '',
    course_date: new Date().toISOString().split('T')[0],
    preferred_time: 'Flexible',
    school: 'Sam\'s Driving School',
    marketing_source: '',
    tags: [],
    notes: '',
    status: 'Active',
    guardian: { name: '', relationship: '', phone: '', email: '', consent: { email: false, sms: false } },
    emergency_contact: { name: '', relationship: '', phone_primary: '', phone_secondary: '' }
  });

  const [isMinor, setIsMinor] = useState(false);

  useEffect(() => {
    if (formData.date_of_birth) {
      const today = new Date();
      const birthDate = new Date(formData.date_of_birth);
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setIsMinor(age < 18);
    } else {
      setIsMinor(false);
    }
  }, [formData.date_of_birth]);
  
  const [newTag, setNewTag] = useState('');

  const handleChange = (field, value) => {
    if (field.startsWith('guardian.consent.')) {
        const keys = field.split('.');
        setFormData(prev => ({
            ...prev,
            guardian: { 
                ...prev.guardian, 
                consent: { ...prev.guardian.consent, [keys[2]]: value }
            }
        }));
    } else if (field.startsWith('guardian.')) {
        const keys = field.split('.');
        setFormData(prev => ({
            ...prev,
            guardian: { ...prev.guardian, [keys[1]]: value }
        }));
    } else if (field.startsWith('emergency_contact.')) {
        const keys = field.split('.');
        setFormData(prev => ({
            ...prev,
            emergency_contact: { ...prev.emergency_contact, [keys[1]]: value }
        }));
    } else {
        setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          {student ? 'Edit Student' : 'Add New Student'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => handleChange('first_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="middle_name">Middle Name</Label>
                <Input
                  id="middle_name"
                  value={formData.middle_name}
                  onChange={(e) => handleChange('middle_name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => handleChange('last_name', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => handleChange('gender', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => handleChange('date_of_birth', e.target.value)}
                />
                {isMinor && <p className="text-sm text-amber-600">Student is a minor. Guardian information is required.</p>}
              </div>
            </div>
          </div>

          {/* Guardian Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Guardian Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guardian_name">Full Name {isMinor && '*'}</Label>
                <Input id="guardian_name" value={formData.guardian?.name || ''} onChange={e => handleChange('guardian.name', e.target.value)} required={isMinor} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guardian_relationship">Relationship {isMinor && '*'}</Label>
                <Input id="guardian_relationship" value={formData.guardian?.relationship || ''} onChange={e => handleChange('guardian.relationship', e.target.value)} required={isMinor} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guardian_phone">Phone {isMinor && '*'}</Label>
                <Input id="guardian_phone" value={formData.guardian?.phone || ''} onChange={e => handleChange('guardian.phone', e.target.value)} required={isMinor} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="guardian_email">Email {isMinor && '*'}</Label>
                    <Input id="guardian_email" type="email" value={formData.guardian?.email || ''} onChange={e => handleChange('guardian.email', e.target.value)} required={isMinor} />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                    <Switch id="guardian_consent_email" checked={formData.guardian?.consent?.email} onCheckedChange={checked => handleChange('guardian.consent.email', checked)} />
                    <Label htmlFor="guardian_consent_email">Email Consent</Label>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                    <Switch id="guardian_consent_sms" checked={formData.guardian?.consent?.sms} onCheckedChange={checked => handleChange('guardian.consent.sms', checked)} />
                    <Label htmlFor="guardian_consent_sms">SMS Consent</Label>
                </div>
            </div>
          </div>
          
          {/* Emergency Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="ec_name">Full Name</Label>
                    <Input id="ec_name" value={formData.emergency_contact?.name || ''} onChange={e => handleChange('emergency_contact.name', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="ec_relationship">Relationship</Label>
                    <Input id="ec_relationship" value={formData.emergency_contact?.relationship || ''} onChange={e => handleChange('emergency_contact.relationship', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="ec_phone_primary">Primary Phone</Label>
                    <Input id="ec_phone_primary" value={formData.emergency_contact?.phone_primary || ''} onChange={e => handleChange('emergency_contact.phone_primary', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="ec_phone_secondary">Secondary Phone</Label>
                    <Input id="ec_phone_secondary" value={formData.emergency_contact?.phone_secondary || ''} onChange={e => handleChange('emergency_contact.phone_secondary', e.target.value)} />
                </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone_primary">Primary Phone *</Label>
                <Input
                  id="phone_primary"
                  value={formData.phone_primary}
                  onChange={(e) => handleChange('phone_primary', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone_secondary">Secondary Phone</Label>
                <Input
                  id="phone_secondary"
                  value={formData.phone_secondary}
                  onChange={(e) => handleChange('phone_secondary', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="street_address">Street Address</Label>
              <Input
                id="street_address"
                value={formData.street_address}
                onChange={(e) => handleChange('street_address', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province</Label>
                <Input
                  id="province"
                  value={formData.province}
                  onChange={(e) => handleChange('province', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => handleChange('postal_code', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* License Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">License Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="license_type">Current License Type</Label>
                <Select value={formData.license_type} onValueChange={(value) => handleChange('license_type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="G1">G1</SelectItem>
                    <SelectItem value="G2">G2</SelectItem>
                    <SelectItem value="Full G">Full G</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="license_number">License Number</Label>
                <Input
                  id="license_number"
                  value={formData.license_number}
                  onChange={(e) => handleChange('license_number', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="license_expiry">License Expiry</Label>
                <Input
                  id="license_expiry"
                  type="date"
                  value={formData.license_expiry}
                  onChange={(e) => handleChange('license_expiry', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Program Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Program Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="program_code">Program *</Label>
                <Select value={formData.program_code} onValueChange={(value) => handleChange('program_code', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a program" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs && programs.map(program => (
                      <SelectItem key={program.code} value={program.code}>
                        {program.name} - ${program.price_regular_cad}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course_date">Enrollment Date</Label>
                <Input
                  id="course_date"
                  type="date"
                  value={formData.course_date}
                  onChange={(e) => handleChange('course_date', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferred_time">Preferred Time</Label>
                <Select value={formData.preferred_time} onValueChange={(value) => handleChange('preferred_time', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning (9-12)">Morning (9-12)</SelectItem>
                    <SelectItem value="Afternoon (12-17)">Afternoon (12-17)</SelectItem>
                    <SelectItem value="Evening (17-21)">Evening (17-21)</SelectItem>
                    <SelectItem value="Weekends">Weekends</SelectItem>
                    <SelectItem value="Flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="marketing_source">How did you hear about us?</Label>
                <Select value={formData.marketing_source} onValueChange={(value) => handleChange('marketing_source', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Google">Google</SelectItem>
                    <SelectItem value="Website">Website</SelectItem>
                    <SelectItem value="Friend">Friend</SelectItem>
                    <SelectItem value="Yellow Pages">Yellow Pages</SelectItem>
                    <SelectItem value="Flyer">Flyer</SelectItem>
                    <SelectItem value="Radio">Radio</SelectItem>
                    <SelectItem value="TV">TV</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Graduated">Graduated</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Tags</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map((tag, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs flex items-center gap-1">
                  {tag}
                  <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:bg-blue-200 rounded-full p-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              />
              <Button type="button" onClick={handleAddTag} variant="outline">Add</Button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
              placeholder="Additional notes about the student..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
              <Save className="w-4 h-4 mr-2" />
              {isProcessing ? 'Saving...' : 'Save Student'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
