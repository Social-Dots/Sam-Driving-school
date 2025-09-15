import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save, User } from "lucide-react";

const coursePackages = {
  "Basic Package": { lessons: 10, price: 650 },
  "Standard Package": { lessons: 15, price: 900 },
  "Premium Package": { lessons: 20, price: 1150 },
  "Refresher Course": { lessons: 5, price: 350 },
  "Road Test Package": { lessons: 3, price: 250 }
};

export default function ClientForm({ client, onSave, onCancel, isProcessing }) {
  const [formData, setFormData] = useState(client || {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    license_class: 'G1',
    course_package: '',
    total_fee: 0,
    amount_paid: 0,
    balance_remaining: 0,
    lessons_completed: 0,
    total_lessons: 0,
    status: 'Active',
    notes: '',
    emergency_contact_name: '',
    emergency_contact_phone: ''
  });

  const handleChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto-calculate fees and lessons when package changes
      if (field === 'course_package' && coursePackages[value]) {
        updated.total_fee = coursePackages[value].price;
        updated.total_lessons = coursePackages[value].lessons;
        updated.balance_remaining = updated.total_fee - (updated.amount_paid || 0);
      }
      
      // Auto-calculate balance when amount paid changes
      if (field === 'amount_paid') {
        updated.balance_remaining = (updated.total_fee || 0) - (value || 0);
      }
      
      return updated;
    });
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
          {client ? 'Edit Client' : 'Add New Client'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => handleChange('last_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => handleChange('date_of_birth', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="license_class">Current License Class</Label>
                <Select value={formData.license_class} onValueChange={(value) => handleChange('license_class', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="G1">G1</SelectItem>
                    <SelectItem value="G2">G2</SelectItem>
                    <SelectItem value="Full G">Full G</SelectItem>
                    <SelectItem value="M1">M1</SelectItem>
                    <SelectItem value="M2">M2</SelectItem>
                    <SelectItem value="Full M">Full M</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Course Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Course Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course_package">Course Package *</Label>
                <Select value={formData.course_package} onValueChange={(value) => handleChange('course_package', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a package" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(coursePackages).map(pkg => (
                      <SelectItem key={pkg} value={pkg}>
                        {pkg} - {coursePackages[pkg].lessons} lessons (${coursePackages[pkg].price})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="total_fee">Total Fee</Label>
                <Input
                  id="total_fee"
                  type="number"
                  step="0.01"
                  value={formData.total_fee}
                  onChange={(e) => handleChange('total_fee', parseFloat(e.target.value) || 0)}
                  readOnly={formData.course_package}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount_paid">Amount Paid</Label>
                <Input
                  id="amount_paid"
                  type="number"
                  step="0.01"
                  value={formData.amount_paid}
                  onChange={(e) => handleChange('amount_paid', parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="balance_remaining">Balance Remaining</Label>
                <Input
                  id="balance_remaining"
                  type="number"
                  step="0.01"
                  value={formData.balance_remaining}
                  readOnly
                  className="bg-slate-50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lessons_completed">Lessons Completed</Label>
                <Input
                  id="lessons_completed"
                  type="number"
                  value={formData.lessons_completed}
                  onChange={(e) => handleChange('lessons_completed', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
                <Input
                  id="emergency_contact_name"
                  value={formData.emergency_contact_name}
                  onChange={(e) => handleChange('emergency_contact_name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
                <Input
                  id="emergency_contact_phone"
                  value={formData.emergency_contact_phone}
                  onChange={(e) => handleChange('emergency_contact_phone', e.target.value)}
                />
              </div>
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
              placeholder="Additional notes about the client..."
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
              {isProcessing ? 'Saving...' : 'Save Client'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}