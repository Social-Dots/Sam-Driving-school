import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save } from 'lucide-react';
import { format } from 'date-fns';

export default function PaymentForm({ students, invoices, onSave, onCancel, isProcessing }) {
    const [formData, setFormData] = useState({
        student_id: '',
        student_name: '',
        invoice_id: '',
        invoice_number: '',
        payment_method: 'E-Transfer',
        amount: '',
        paid_at: format(new Date(), 'yyyy-MM-dd'),
        reference: '',
        notes: ''
    });
    
    const [availableInvoices, setAvailableInvoices] = useState([]);
    const [formErrors, setFormErrors] = useState({});

    const handleStudentChange = (studentId) => {
        const student = students.find(s => s.id === studentId);
        if (student) {
            setFormData(prev => ({
                ...prev,
                student_id: student.id,
                student_name: `${student.first_name} ${student.last_name}`,
                invoice_id: '', // Reset invoice selection
                invoice_number: '',
                amount: '' // Reset amount when changing student
            }));
            
            // Filter invoices for this student that are not fully paid
            const studentInvoices = invoices.filter(inv => 
                inv.student_id === studentId && 
                inv.status !== 'Paid' && 
                inv.status !== 'Cancelled'
            );
            setAvailableInvoices(studentInvoices);
        }
    };
    
    const handleInvoiceChange = (invoiceId) => {
        if (invoiceId === 'none') {
            setFormData(prev => ({
                ...prev,
                invoice_id: '',
                invoice_number: '',
                amount: ''
            }));
            return;
        }

        const invoice = availableInvoices.find(inv => inv.id === invoiceId);
        if (invoice) {
            setFormData(prev => ({
                ...prev,
                invoice_id: invoice.id,
                invoice_number: invoice.invoice_number,
                amount: invoice.total_amount.toString() // Pre-fill with full invoice amount
            }));
        }
    };
    
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const validateForm = () => {
        const errors = {};
        
        if (!formData.student_id) {
            errors.student_id = 'Please select a student';
        }
        
        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            errors.amount = 'Please enter a valid amount';
        }
        
        if (!formData.paid_at) {
            errors.paid_at = 'Please select a payment date';
        }
        
        if (!formData.payment_method) {
            errors.payment_method = 'Please select a payment method';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        const dataToSave = {
            ...formData,
            amount: parseFloat(formData.amount) || 0
        };
        onSave(dataToSave);
    };

    const selectedStudent = students.find(s => s.id === formData.student_id);

    return (
        <div className="bg-white min-h-full">
            <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="student_id" className="text-slate-900 font-medium">Student *</Label>
                        <Select 
                            value={formData.student_id} 
                            onValueChange={handleStudentChange}
                        >
                            <SelectTrigger className={`bg-white border-slate-300 text-slate-900 ${formErrors.student_id ? 'border-red-500' : ''}`}>
                                <SelectValue placeholder="Select a student" className="text-slate-500" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-slate-200">
                                {students.map(s => (
                                    <SelectItem key={s.id} value={s.id} className="text-slate-900 hover:bg-slate-50">
                                        {s.first_name} {s.last_name} • {s.email}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {formErrors.student_id && (
                            <p className="text-sm text-red-600">{formErrors.student_id}</p>
                        )}
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="invoice_id" className="text-slate-900 font-medium">Apply to Invoice (Optional)</Label>
                        <Select 
                            value={formData.invoice_id} 
                            onValueChange={handleInvoiceChange} 
                            disabled={!formData.student_id}
                        >
                            <SelectTrigger className="bg-white border-slate-300 text-slate-900">
                                <SelectValue placeholder={
                                    !formData.student_id 
                                        ? "Select a student first" 
                                        : availableInvoices.length === 0 
                                        ? "No outstanding invoices" 
                                        : "Select an outstanding invoice"
                                } className="text-slate-500" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-slate-200">
                                <SelectItem value="none" className="text-slate-900 hover:bg-slate-50">No specific invoice (general payment)</SelectItem>
                                {availableInvoices.map(inv => (
                                    <SelectItem key={inv.id} value={inv.id} className="text-slate-900 hover:bg-slate-50">
                                        {inv.invoice_number} - ${inv.total_amount.toFixed(2)} ({inv.status})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount" className="text-slate-900 font-medium">Amount (CAD) *</Label>
                            <Input 
                                id="amount" 
                                type="number" 
                                step="0.01"
                                min="0.01"
                                value={formData.amount} 
                                onChange={(e) => handleChange('amount', e.target.value)} 
                                className={`bg-white border-slate-300 text-slate-900 ${formErrors.amount ? 'border-red-500' : ''}`}
                                placeholder="0.00"
                            />
                            {formErrors.amount && (
                                <p className="text-sm text-red-600">{formErrors.amount}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="paid_at" className="text-slate-900 font-medium">Payment Date *</Label>
                            <Input 
                                id="paid_at" 
                                type="date" 
                                value={formData.paid_at} 
                                onChange={(e) => handleChange('paid_at', e.target.value)}
                                className={`bg-white border-slate-300 text-slate-900 ${formErrors.paid_at ? 'border-red-500' : ''}`}
                            />
                            {formErrors.paid_at && (
                                <p className="text-sm text-red-600">{formErrors.paid_at}</p>
                            )}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="payment_method" className="text-slate-900 font-medium">Payment Method *</Label>
                        <Select 
                            value={formData.payment_method} 
                            onValueChange={(value) => handleChange('payment_method', value)}
                        >
                            <SelectTrigger className={`bg-white border-slate-300 text-slate-900 ${formErrors.payment_method ? 'border-red-500' : ''}`}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-slate-200">
                                {["E-Transfer", "Credit Card", "Debit Card", "Cash", "Cheque", "Bank Transfer"].map(method => (
                                    <SelectItem key={method} value={method} className="text-slate-900 hover:bg-slate-50">{method}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {formErrors.payment_method && (
                            <p className="text-sm text-red-600">{formErrors.payment_method}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reference" className="text-slate-900 font-medium">Reference / Notes</Label>
                        <Input 
                            id="reference" 
                            value={formData.reference} 
                            onChange={(e) => handleChange('reference', e.target.value)} 
                            placeholder="e.g., Transaction ID, Cheque #"
                            className="bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
                        />
                    </div>

                    {/* Summary section */}
                    {selectedStudent && (
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <h4 className="font-medium mb-2 text-slate-900">Payment Summary</h4>
                            <div className="text-sm space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Student:</span>
                                    <span className="text-slate-900 font-medium">{selectedStudent.first_name} {selectedStudent.last_name}</span>
                                </div>
                                {formData.invoice_number && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Invoice:</span>
                                        <span className="text-slate-900 font-medium">{formData.invoice_number}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Amount:</span>
                                    <span className="text-slate-900 font-bold">${formData.amount ? parseFloat(formData.amount).toFixed(2) : '0.00'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Method:</span>
                                    <span className="text-slate-900 font-medium">{formData.payment_method}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing} className="bg-white text-slate-900 border-slate-300 hover:bg-slate-50">
                        <X className="w-4 h-4 mr-2" /> Cancel
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isProcessing}>
                        <Save className="w-4 h-4 mr-2" />
                        {isProcessing ? 'Saving...' : 'Save Payment'}
                    </Button>
                </div>
            </form>
        </div>
    );
}