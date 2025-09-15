import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { X, Save, BookOpen, Trash2 } from "lucide-react";

export default function ProgramForm({ program, onSave, onCancel, isProcessing }) {
  const [formData, setFormData] = useState(program || {
    code: '',
    name: '',
    price_regular_cad: 0,
    price_promo_cad: 0,
    tax_rate: 0.13,
    payment_options: ['pay_in_full', 'two_installments'],
    online_hours: 0,
    in_car_hours: 0,
    in_car_session_minutes: 60,
    pickup_radius_km: 10,
    includes: [],
    refund_policy: '',
    description: '',
    active: true
  });
  const [newInclude, setNewInclude] = useState('');

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handlePaymentOptionChange = (option, checked) => {
    let newOptions = [...formData.payment_options];
    if (checked) {
      if (!newOptions.includes(option)) {
        newOptions.push(option);
      }
    } else {
      newOptions = newOptions.filter(o => o !== option);
    }
    handleChange('payment_options', newOptions);
  };

  const handleAddInclude = () => {
    if (newInclude.trim()) {
      handleChange('includes', [...formData.includes, newInclude.trim()]);
      setNewInclude('');
    }
  };

  const handleRemoveInclude = (itemToRemove) => {
    handleChange('includes', formData.includes.filter(item => item !== itemToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Convert numeric fields from string to number before saving
    const dataToSave = {
        ...formData,
        price_regular_cad: parseFloat(formData.price_regular_cad),
        price_promo_cad: parseFloat(formData.price_promo_cad),
        tax_rate: parseFloat(formData.tax_rate),
        online_hours: parseInt(formData.online_hours, 10),
        in_car_hours: parseInt(formData.in_car_hours, 10),
        in_car_session_minutes: parseInt(formData.in_car_session_minutes, 10),
        pickup_radius_km: parseInt(formData.pickup_radius_km, 10)
    };
    onSave(dataToSave);
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            {program ? 'Edit Program' : 'Add New Program'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Core Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b pb-2">Core Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Program Name *</Label>
                <Input id="name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Program Code *</Label>
                <Input id="code" value={formData.code} onChange={(e) => handleChange('code', e.target.value)} required placeholder="e.g., BDE-PREMIUM" />
              </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => handleChange('description', e.target.value)} />
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b pb-2">Pricing (CAD)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price_regular_cad">Regular Price *</Label>
                <Input id="price_regular_cad" type="number" value={formData.price_regular_cad} onChange={(e) => handleChange('price_regular_cad', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_promo_cad">Promo Price</Label>
                <Input id="price_promo_cad" type="number" value={formData.price_promo_cad} onChange={(e) => handleChange('price_promo_cad', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tax_rate">Tax Rate (HST)</Label>
                <Input id="tax_rate" type="number" value={formData.tax_rate} onChange={(e) => handleChange('tax_rate', e.target.value)} disabled />
              </div>
            </div>
          </div>

          {/* Structure */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b pb-2">Program Structure</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="online_hours">Online Hours</Label>
                    <Input id="online_hours" type="number" value={formData.online_hours} onChange={(e) => handleChange('online_hours', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="in_car_hours">In-Car Hours</Label>
                    <Input id="in_car_hours" type="number" value={formData.in_car_hours} onChange={(e) => handleChange('in_car_hours', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="in_car_session_minutes">Session Length (Mins)</Label>
                    <Input id="in_car_session_minutes" type="number" value={formData.in_car_session_minutes} onChange={(e) => handleChange('in_car_session_minutes', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="pickup_radius_km">Pickup Radius (km)</Label>
                    <Input id="pickup_radius_km" type="number" value={formData.pickup_radius_km} onChange={(e) => handleChange('pickup_radius_km', e.target.value)} />
                </div>
            </div>
          </div>

          {/* Includes & Policies */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b pb-2">Includes & Policies</h3>
            <div className="space-y-2">
                <Label>Payment Options</Label>
                <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-2">
                        <Checkbox id="pay_in_full" checked={formData.payment_options.includes('pay_in_full')} onCheckedChange={(checked) => handlePaymentOptionChange('pay_in_full', checked)} />
                        <Label htmlFor="pay_in_full">Pay in Full</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="two_installments" checked={formData.payment_options.includes('two_installments')} onCheckedChange={(checked) => handlePaymentOptionChange('two_installments', checked)} />
                        <Label htmlFor="two_installments">Two Installments</Label>
                    </div>
                </div>
            </div>
            <div className="space-y-2">
              <Label>What's Included</Label>
              <div className="space-y-2">
                {formData.includes.map((item, index) => (
                  <div key={index} className="flex items-center justify-between bg-slate-50 p-2 rounded-md">
                    <span>{item}</span>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveInclude(item)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add a feature..." value={newInclude} onChange={(e) => setNewInclude(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInclude())}/>
                <Button type="button" onClick={handleAddInclude} variant="outline">Add</Button>
              </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="refund_policy">Refund Policy</Label>
                <Textarea id="refund_policy" value={formData.refund_policy} onChange={(e) => handleChange('refund_policy', e.target.value)} />
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-6 border-t">
            <div className="flex items-center gap-2">
                <Switch id="active" checked={formData.active} onCheckedChange={(checked) => handleChange('active', checked)} />
                <Label htmlFor="active">{formData.active ? 'Active' : 'Inactive'}</Label>
            </div>
            <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                    <Save className="w-4 h-4 mr-2" />
                    {isProcessing ? 'Saving...' : 'Save Program'}
                </Button>
            </div>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}