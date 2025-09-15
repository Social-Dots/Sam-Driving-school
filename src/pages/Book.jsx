
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Applicant } from '@/api/entities';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar, Clock, CheckCircle, AlertTriangle, Phone, Mail, User, MapPin, ArrowLeft, Home } from "lucide-react";
import { format } from "date-fns";
import { createPageUrl } from '@/utils';

const CITIES = ["Burlington", "Milton", "Oakville", "Hamilton", "Georgetown", "Mississauga", "Other"];

export default function BookPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    pickup_address: '',
    license_type: '',
    lesson_type: '',
    preferred_datetime: '',
    notes: '',
    consent: {
      email: false,
      sms: false
    }
  });

  // GA4 Event Tracking
  const trackEvent = (eventName, parameters = {}) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, parameters);
    }
  };

  React.useEffect(() => {
    trackEvent('book_form_view', {
      page_title: 'Book a Lesson'
    });
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\+]?[\d\s\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.city) {
      newErrors.city = 'City is required';
    }

    if (!formData.pickup_address || formData.pickup_address.length < 5) {
      newErrors.pickup_address = 'Please provide a pickup address';
    }

    if (!formData.license_type) {
      newErrors.license_type = 'License type is required';
    }

    if (!formData.lesson_type) {
      newErrors.lesson_type = 'Lesson type is required';
    }

    if (formData.notes && formData.notes.length > 500) {
      newErrors.notes = 'Notes must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      trackEvent('book_form_error', {
        error_type: 'validation_failed'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Get UTM parameters from URL
      const urlParams = new URLSearchParams(window.location.search);
      const utmParams = {
        source: urlParams.get('utm_source') || 'direct',
        medium: urlParams.get('utm_medium') || 'website',
        campaign: urlParams.get('utm_campaign') || null
      };

      // Create lead in CRM using Applicant entity
      const leadData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        city: formData.city,
        pickup_address: formData.pickup_address,
        license_type: formData.license_type,
        lesson_type: formData.lesson_type,
        preferred_datetime: formData.preferred_datetime ? new Date(formData.preferred_datetime).toISOString() : new Date().toISOString(),
        notes: formData.notes || 'Booking request submitted via website',
        status: 'New',
        source: 'website',
        route: '/book',
        consent: formData.consent
      };

      await Applicant.create(leadData);

      // Track successful conversion
      trackEvent('form_submit', {
        form_type: 'booking_request',
        city: formData.city,
        lesson_type: formData.lesson_type,
        license_type: formData.license_type,
        conversion: true
      });

      setShowSuccess(true);
      
    } catch (error) {
      console.error('Booking submission error:', error);
      trackEvent('book_form_error', {
        error_type: 'submission_failed',
        error_message: error.message
      });
      setErrors({ submit: 'Something went wrong. Please try again or call us directly.' });
    }

    setIsSubmitting(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleConsentChange = (type, checked) => {
    setFormData(prev => ({
      ...prev,
      consent: {
        ...prev.consent,
        [type]: checked
      }
    }));
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-20">
        <div className="max-w-2xl mx-auto px-6">
          <Card className="border-0 shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-4">
                Thanks, {formData.name}!
              </h1>
              <p className="text-lg text-slate-600 mb-8">
                We've received your booking request. A coordinator will contact you within 24 hours to confirm your lesson time.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={() => navigate(createPageUrl('Home'))}>
                  <Home className="w-5 h-5 mr-2" />
                  Go to Homepage
                </Button>
                <Button size="lg" onClick={() => navigate(createPageUrl('Calendar'))}>
                  <Calendar className="w-5 h-5 mr-2" />
                  View Calendar
                </Button>
                <a href="tel:+14165553748">
                  <Button size="lg" variant="outline">
                    <Phone className="w-5 h-5 mr-2" />
                    Call Now
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-20">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Book Your Driving Lesson
          </h1>
          <p className="text-xl text-slate-600">
            Professional instruction in Burlington, Milton & Oakville
          </p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-slate-900">Request Your Lesson</CardTitle>
            <CardDescription>
              Fill out the form below and we'll contact you within 24 hours to confirm your booking.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {errors.submit && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {errors.submit}
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-300' : ''}`}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && (
                    <p id="name-error" className="text-sm text-red-600" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Phone Number *
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.phone ? 'border-red-300' : ''}`}
                    placeholder="(416) 555-0123"
                    autoComplete="tel"
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="text-sm text-red-600" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-300' : ''}`}
                  placeholder="your.email@example.com"
                  autoComplete="email"
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="text-sm text-red-600" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-sm font-medium">
                    City *
                  </Label>
                  <Select value={formData.city} onValueChange={(value) => handleInputChange('city', value)}>
                    <SelectTrigger className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.city ? 'border-red-300' : ''}`}>
                      <SelectValue placeholder="Select your city" />
                    </SelectTrigger>
                    <SelectContent>
                      {CITIES.map(city => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.city && (
                    <p className="text-sm text-red-600" role="alert">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="license_type" className="text-sm font-medium">
                    Current License *
                  </Label>
                  <Select value={formData.license_type} onValueChange={(value) => handleInputChange('license_type', value)}>
                    <SelectTrigger className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.license_type ? 'border-red-300' : ''}`}>
                      <SelectValue placeholder="Select license type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="G1">G1 (Beginner's Permit)</SelectItem>
                      <SelectItem value="G2">G2 (Intermediate License)</SelectItem>
                      <SelectItem value="G">Full G License</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.license_type && (
                    <p className="text-sm text-red-600" role="alert">
                      {errors.license_type}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pickup_address" className="text-sm font-medium">
                  Pickup Address *
                </Label>
                <Input
                  id="pickup_address"
                  value={formData.pickup_address}
                  onChange={(e) => handleInputChange('pickup_address', e.target.value)}
                  className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.pickup_address ? 'border-red-300' : ''}`}
                  placeholder="123 Main Street, Unit 4B"
                  autoComplete="street-address"
                  aria-describedby={errors.pickup_address ? "address-error" : undefined}
                />
                {errors.pickup_address && (
                  <p id="address-error" className="text-sm text-red-600" role="alert">
                    {errors.pickup_address}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="lesson_type" className="text-sm font-medium">
                    Lesson Type *
                  </Label>
                  <Select value={formData.lesson_type} onValueChange={(value) => handleInputChange('lesson_type', value)}>
                    <SelectTrigger className={`min-h-[48px] focus:ring-2 focus:ring-blue-500 ${errors.lesson_type ? 'border-red-300' : ''}`}>
                      <SelectValue placeholder="Select lesson type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner (G1 holders)</SelectItem>
                      <SelectItem value="Intermediate">Intermediate (G2 holders)</SelectItem>
                      <SelectItem value="Road Test Prep">Road Test Preparation</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.lesson_type && (
                    <p className="text-sm text-red-600" role="alert">
                      {errors.lesson_type}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preferred_datetime" className="text-sm font-medium">
                    Preferred Date & Time
                  </Label>
                  <Input
                    id="preferred_datetime"
                    type="datetime-local"
                    value={formData.preferred_datetime}
                    onChange={(e) => handleInputChange('preferred_datetime', e.target.value)}
                    className="min-h-[48px] focus:ring-2 focus:ring-blue-500"
                    min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)}
                  />
                  <p className="text-xs text-slate-500">
                    Eastern Time (Toronto). Minimum 24 hours advance notice required.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium">
                  Additional Notes
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className={`min-h-[80px] focus:ring-2 focus:ring-blue-500 ${errors.notes ? 'border-red-300' : ''}`}
                  placeholder="Any specific requirements, questions, or preferences..."
                  maxLength={500}
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{formData.notes.length}/500 characters</span>
                  {errors.notes && (
                    <span className="text-red-600">{errors.notes}</span>
                  )}
                </div>
              </div>

              {/* CASL Compliance - Consent Checkboxes */}
              <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                <h3 className="font-medium text-slate-900">Communication Preferences (CASL Compliance)</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="email-consent"
                      checked={formData.consent.email}
                      onCheckedChange={(checked) => handleConsentChange('email', checked)}
                      className="mt-1 focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <Label htmlFor="email-consent" className="text-sm text-slate-700 cursor-pointer">
                        I consent to receive email updates about my lessons, promotions, and driving tips from Sam's Driving School.
                      </Label>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="sms-consent"
                      checked={formData.consent.sms}
                      onCheckedChange={(checked) => handleConsentChange('sms', checked)}
                      className="mt-1 focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <Label htmlFor="sms-consent" className="text-sm text-slate-700 cursor-pointer">
                        I consent to receive SMS updates about lesson reminders and important notifications.
                      </Label>
                    </div>
                  </div>
                </div>
                
                <p className="text-xs text-slate-500">
                  You can unsubscribe at any time. See our{" "}
                  <a href="#" className="text-blue-600 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded">
                    Privacy Policy
                  </a>
                  {" "}and{" "}
                  <a href="#" className="text-blue-600 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded">
                    Terms of Service
                  </a>.
                </p>
              </div>

              {/* Form Actions - Only one back button here */}
              <div className="flex justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl('Home'))}
                  className="flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Homepage
                </Button>
                
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 min-h-[56px] text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="w-5 h-5 mr-2 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Request My Lesson
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <div className="mt-8 text-center text-slate-600">
          <p className="mb-2">Prefer to call? We're here to help!</p>
          <a
            href="tel:+14165553748"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
          >
            <Phone className="w-5 h-5" />
            (416) 555-3748
          </a>
        </div>
      </div>
    </div>
  );
}
