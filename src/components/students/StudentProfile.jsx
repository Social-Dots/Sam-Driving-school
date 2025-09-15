
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Phone, Mail, MapPin, Calendar, CreditCard, Edit } from "lucide-react";
import { format } from 'date-fns';

export default function StudentProfile({ student, onEdit }) {
  const maskLicenseNumber = (license) => {
    if (!license || license.length < 4) return license;
    return license.slice(0, -4).replace(/./g, '*') + license.slice(-4);
  };

  const isValidDate = (dateString) => dateString && new Date(dateString).toString() !== 'Invalid Date';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {student.first_name} {student.middle_name && `${student.middle_name} `}{student.last_name}
              </h2>
              <p className="text-slate-600">{student.program_code}</p>
            </div>
          </CardTitle>
          <Button onClick={() => onEdit(student)} variant="outline">
            <Edit className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Contact Information */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="font-medium">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Primary Phone</p>
                  <p className="font-medium">{student.phone_primary}</p>
                </div>
              </div>
              {student.phone_secondary && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Secondary Phone</p>
                    <p className="font-medium">{student.phone_secondary}</p>
                  </div>
                </div>
              )}
              {student.street_address && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Address</p>
                    <p className="font-medium">
                      {student.street_address}<br />
                      {student.city}, {student.province} {student.postal_code}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Personal Information */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {isValidDate(student.date_of_birth) && (
                <div>
                  <p className="text-sm text-slate-500">Date of Birth</p>
                  <p className="font-medium">{format(new Date(student.date_of_birth), 'MMMM d, yyyy')}</p>
                </div>
              )}
              {student.gender && (
                <div>
                  <p className="text-sm text-slate-500">Gender</p>
                  <p className="font-medium">{student.gender}</p>
                </div>
              )}
              {student.marketing_source && (
                <div>
                  <p className="text-sm text-slate-500">How they found us</p>
                  <p className="font-medium">{student.marketing_source}</p>
                </div>
              )}
            </div>
          </div>

          {/* License Information */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">License Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-500">Current License</p>
                <p className="font-medium">{student.license_type || 'None'}</p>
              </div>
              {student.license_number && (
                <div>
                  <p className="text-sm text-slate-500">License Number</p>
                  <p className="font-medium font-mono">{maskLicenseNumber(student.license_number)}</p>
                </div>
              )}
              {isValidDate(student.license_expiry) && (
                <div>
                  <p className="text-sm text-slate-500">License Expiry</p>
                  <p className="font-medium">{format(new Date(student.license_expiry), 'MMM d, yyyy')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Program Information */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">Program Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-500">Enrollment Date</p>
                <p className="font-medium">
                  {isValidDate(student.course_date)
                    ? format(new Date(student.course_date), 'MMM d, yyyy')
                    : 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Preferred Time</p>
                <p className="font-medium">{student.preferred_time || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Status</p>
                <Badge className={
                  student.status === 'Active' ? 'bg-green-100 text-green-800' :
                  student.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                  student.status === 'On Hold' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }>
                  {student.status}
                </Badge>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">Financial Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-500">Total Invoiced</p>
                <p className="font-medium text-lg">
                  ${(student.invoices_total || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Paid</p>
                <p className="font-medium text-lg text-green-600">
                  ${(student.payments_total || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Balance Due</p>
                <p className={`font-medium text-lg ${
                  (student.balance_due || 0) > 0 ? 'text-red-600' : 'text-slate-900'
                }`}>
                  ${(student.balance_due || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {student.tags && student.tags.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {student.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {student.notes && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-4">Notes</h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-slate-700 whitespace-pre-wrap">{student.notes}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
