import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ChevronLeft } from 'lucide-react';

export default function Step3StudentDetails({ onNext, onBack }) {
  const [details, setDetails] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_primary: '',
    street_address: '',
    city: '',
    license_type: 'G1',
    email_consent: false,
    sms_consent: false,
  });

  const handleChange = (field, value) => {
    setDetails(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext(details);
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" onClick={onBack}><ChevronLeft/></Button>
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Your Information</h2>
            <p className="text-slate-600">Please provide your details to complete the booking.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="first_name">First Name *</Label>
            <Input id="first_name" value={details.first_name} onChange={e => handleChange('first_name', e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="last_name">Last Name *</Label>
            <Input id="last_name" value={details.last_name} onChange={e => handleChange('last_name', e.target.value)} required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" value={details.email} onChange={e => handleChange('email', e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone_primary">Phone Number *</Label>
            <Input id="phone_primary" value={details.phone_primary} onChange={e => handleChange('phone_primary', e.target.value)} required />
          </div>
        </div>
        
        <div className="space-y-2">
            <Label htmlFor="street_address">Pickup Address *</Label>
            <Input id="street_address" value={details.street_address} onChange={e => handleChange('street_address', e.target.value)} required />
        </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" value={details.city} onChange={e => handleChange('city', e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="license_type">Current License Type</Label>
                <Select value={details.license_type} onValueChange={value => handleChange('license_type', value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="G1">G1</SelectItem>
                    <SelectItem value="G2">G2</SelectItem>
                    <SelectItem value="Full G">Full G</SelectItem>
                  </SelectContent>
                </Select>
            </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
             <div className="flex items-center space-x-2">
                <Switch id="email_consent" checked={details.email_consent} onCheckedChange={checked => handleChange('email_consent', checked)} />
                <Label htmlFor="email_consent">I agree to receive booking confirmations and reminders via email.</Label>
            </div>
             <div className="flex items-center space-x-2">
                <Switch id="sms_consent" checked={details.sms_consent} onCheckedChange={checked => handleChange('sms_consent', checked)} />
                <Label htmlFor="sms_consent">I agree to receive booking confirmations and reminders via SMS.</Label>
            </div>
        </div>

        <div className="mt-8 pt-6 border-t flex justify-end">
          <Button type="submit">
            Proceed to Checkout →
          </Button>
        </div>
      </form>
    </div>
  );
}