
import React, { useState } from 'react';
import { Applicant } from '@/api/entities';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Send, Loader2, ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const CITIES = ["Burlington", "Milton", "Oakville", "Hamilton", "Georgetown", "Mississauga", "Other"];

export default function ApplicationForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialPackage = searchParams.get('package') || 'Basic Package';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    pickup_address: '',
    license_type: 'G1',
    lesson_type: 'Beginner',
    preferred_datetime: '',
    notes: '',
    consent: {
      email: false,
      sms: false
    }
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    if (field.startsWith('consent.')) {
      const consentField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        consent: {
          ...prev.consent,
          [consentField]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');
    
    try {
      // Prepare data for Applicant entity
      const applicantData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        city: formData.city,
        pickup_address: formData.pickup_address,
        license_type: formData.license_type,
        lesson_type: formData.lesson_type,
        preferred_datetime: formData.preferred_datetime ? new Date(formData.preferred_datetime).toISOString() : new Date().toISOString(),
        notes: formData.notes || '',
        status: 'New',
        source: 'website',
        route: location.pathname + location.search,
        consent: formData.consent
      };

      await Applicant.create(applicantData);
      
      // Track form submission
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'form_submit', {
          form_name: 'application_form',
          lesson_type: formData.lesson_type,
          license_type: formData.license_type,
          city: formData.city
        });
      }
      
      navigate(createPageUrl('ApplicationSuccess'));
    } catch (err) {
      console.error('Submission failed:', err);
      setError('Something went wrong. Please check your details and try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Personal Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Personal Information</h3>
        
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input 
            id="name" 
            value={formData.name} 
            onChange={(e) => handleChange('name', e.target.value)} 
            placeholder="Enter your full name"
            required 
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input 
              id="email" 
              type="email" 
              value={formData.email} 
              onChange={(e) => handleChange('email', e.target.value)} 
              placeholder="your.email@example.com"
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input 
              id="phone" 
              type="tel" 
              value={formData.phone} 
              onChange={(e) => handleChange('phone', e.target.value)} 
              placeholder="(416) 555-0123"
              required 
            />
          </div>
        </div>
      </div>

      {/* Location Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Location & Pickup</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Select value={formData.city} onValueChange={(value) => handleChange('city', value)} required>
              <SelectTrigger>
                <SelectValue placeholder="Select your city" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="license_type">Current License *</Label>
            <Select value={formData.license_type} onValueChange={(value) => handleChange('license_type', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="G1">G1 License</SelectItem>
                <SelectItem value="G2">G2 License</SelectItem>
                <SelectItem value="G">Full G License</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pickup_address">Pickup Address *</Label>
          <Input 
            id="pickup_address" 
            value={formData.pickup_address} 
            onChange={(e) => handleChange('pickup_address', e.target.value)} 
            placeholder="Enter your full address for lesson pickup"
            required 
          />
          <p className="text-sm text-slate-500">We provide free pickup within 10 km of our service areas.</p>
        </div>
      </div>

      {/* Lesson Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Lesson Preferences</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="lesson_type">Lesson Type *</Label>
            <Select value={formData.lesson_type} onValueChange={(value) => handleChange('lesson_type', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Beginner">Beginner (G1 to G2)</SelectItem>
                <SelectItem value="Intermediate">Intermediate (G2 to G)</SelectItem>
                <SelectItem value="Road Test Prep">Road Test Prep</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="preferred_datetime">Preferred Date & Time</Label>
            <Input 
              id="preferred_datetime" 
              type="datetime-local" 
              value={formData.preferred_datetime} 
              onChange={(e) => handleChange('preferred_datetime', e.target.value)} 
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes or Questions</Label>
          <Textarea 
            id="notes" 
            value={formData.notes} 
            onChange={(e) => handleChange('notes', e.target.value)} 
            placeholder="Any specific requests, questions, or information we should know?"
            rows={3}
          />
        </div>
      </div>

      {/* CASL Consent */}
      <div className="space-y-4">
        <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">Communication Preferences (CASL Compliance)</h3>
        <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <Checkbox 
              id="email-consent" 
              checked={formData.consent.email}
              onCheckedChange={(checked) => handleChange('consent.email', checked)}
            />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="email-consent" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Email Updates
              </Label>
              <p className="text-xs text-slate-500">
                I consent to receive promotional emails about lessons, tips, and special offers.
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Checkbox 
              id="sms-consent" 
              checked={formData.consent.sms}
              onCheckedChange={(checked) => handleChange('consent.sms', checked)}
            />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="sms-consent" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                SMS Updates
              </Label>
              <p className="text-xs text-slate-500">
                I consent to receive text messages about my lessons and reminders.
              </p>
            </div>
          </div>
          
          <p className="text-xs text-slate-500 mt-4">
            By submitting this form, you agree to our <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a> and <a href="#" className="text-blue-600 hover:underline">Terms of Service</a>. You can unsubscribe at any time.
          </p>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {/* Form Actions - Only one back button here */}
      <div className="flex justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(createPageUrl('Home'))}
          className="flex items-center gap-2"
          disabled={isProcessing}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </Button>
        
        <Button
          type="submit"
          size="lg"
          disabled={isProcessing}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 min-h-[56px] text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Submit Application
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
