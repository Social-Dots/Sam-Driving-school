import React, { useState, useEffect, useCallback } from 'react';
import { Student, Invoice, Payment } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, DollarSign, FileText, CreditCard } from 'lucide-react';
import { format } from 'date-fns';

import InvoiceForm from '../billing/InvoiceForm';
import PaymentForm from '../billing/PaymentForm';

export default function StudentBilling({ studentId }) {
    const [student, setStudent] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const [showInvoiceForm, setShowInvoiceForm] = useState(false);
    const [showPaymentForm, setShowPaymentForm] = useState(false);

    const loadBillingData = useCallback(async () => {
        if (!studentId) return;
        
        setLoading(true);
        try {
            const [studentData, invoiceData, paymentData] = await Promise.all([
                Student.get(studentId),
                Invoice.filter({ student_id: studentId }, '-issued_date'),
                Payment.filter({ student_id: studentId }, '-paid_at')
            ]);
            setStudent(studentData);
            setInvoices(invoiceData);
            setPayments(paymentData);
        } catch (error) {
            console.error("Failed to load student billing data:", error);
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        loadBillingData();
    }, [loadBillingData]);

    const handleSaveInvoice = async (invoiceData) => {
        setIsProcessing(true);
        try {
            await Invoice.create(invoiceData);
            // Adjust student balance
            const currentStudent = await Student.get(invoiceData.student_id);
            if (currentStudent) {
                const newBalance = (currentStudent.balance_due || 0) + invoiceData.total_amount;
                const newTotal = (currentStudent.invoices_total || 0) + invoiceData.total_amount;
                await Student.update(currentStudent.id, { balance_due: newBalance, invoices_total: newTotal });
            }
            setShowInvoiceForm(false);
            loadBillingData();
        } catch (error) {
            console.error("Failed to save invoice:", error);
        }
        setIsProcessing(false);
    };
    
    const handleSavePayment = async (paymentData) => {
        setIsProcessing(true);
        try {
            await Payment.create(paymentData);
            // Adjust student balance
            const currentStudent = await Student.get(paymentData.student_id);
            if (currentStudent) {
                const newBalance = (currentStudent.balance_due || 0) - paymentData.amount;
                const newPaymentsTotal = (currentStudent.payments_total || 0) + paymentData.amount;
                await Student.update(currentStudent.id, { balance_due: newBalance, payments_total: newPaymentsTotal });
            }
            // Adjust invoice status
            if (paymentData.invoice_id) {
                const invoice = await Invoice.get(paymentData.invoice_id);
                if (invoice) {
                    const allPaymentsForInvoice = await Payment.filter({ invoice_id: invoice.id });
                    const totalPaid = allPaymentsForInvoice.reduce((sum, p) => sum + p.amount, 0);
                    if (totalPaid >= invoice.total_amount) {
                        await Invoice.update(invoice.id, { status: 'Paid' });
                    } else {
                        await Invoice.update(invoice.id, { status: 'Partial' });
                    }
                }
            }
            setShowPaymentForm(false);
            loadBillingData();
        } catch (error) {
            console.error("Failed to save payment:", error);
        }
        setIsProcessing(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Paid': return 'bg-green-100 text-green-800';
            case 'Partial': return 'bg-yellow-100 text-yellow-800';
            case 'Overdue': return 'bg-red-100 text-red-800';
            case 'Sent': return 'bg-blue-100 text-blue-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };
    
    if (loading || !student) {
        return <div className="p-6 text-center">Loading billing information...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Financial Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader><CardTitle>Total Invoiced</CardTitle></CardHeader>
                    <CardContent className="text-2xl font-bold">${(student.invoices_total || 0).toFixed(2)}</CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle>Total Paid</CardTitle></CardHeader>
                    <CardContent className="text-2xl font-bold text-green-600">${(student.payments_total || 0).toFixed(2)}</CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle>Balance Due</CardTitle></CardHeader>
                    <CardContent className={`text-2xl font-bold ${(student.balance_due || 0) > 0 ? 'text-red-600' : ''}`}>
                        ${(student.balance_due || 0).toFixed(2)}
                    </CardContent>
                </Card>
            </div>

            {/* Invoices List */}
            <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5"/> Invoices</CardTitle>
                    <Dialog open={showInvoiceForm} onOpenChange={setShowInvoiceForm}>
                        <DialogTrigger asChild>
                            <Button size="sm"><Plus className="w-4 h-4 mr-2"/>Create Invoice</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-4xl">
                            <DialogHeader><DialogTitle>New Invoice for {student.first_name}</DialogTitle></DialogHeader>
                            <InvoiceForm students={[student]} onSave={handleSaveInvoice} onCancel={() => setShowInvoiceForm(false)} isProcessing={isProcessing} />
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    {invoices.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            No invoices found
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead><tr className="border-b"><th className="p-2 text-left">Number</th><th className="p-2 text-left">Issued</th><th className="p-2 text-left">Due</th><th className="p-2 text-right">Amount</th><th className="p-2 text-center">Status</th></tr></thead>
                            <tbody>
                                {invoices.map(inv => (
                                    <tr key={inv.id} className="border-b hover:bg-slate-50">
                                        <td className="p-2 font-medium">{inv.invoice_number}</td>
                                        <td className="p-2">{inv.issued_date ? format(new Date(inv.issued_date), 'MMM d, yyyy') : 'N/A'}</td>
                                        <td className="p-2">{inv.due_date ? format(new Date(inv.due_date), 'MMM d, yyyy') : 'N/A'}</td>
                                        <td className="p-2 text-right">${(inv.total_amount || 0).toFixed(2)}</td>
                                        <td className="p-2 text-center"><Badge className={getStatusColor(inv.status)}>{inv.status}</Badge></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </CardContent>
            </Card>
            
            {/* Payments List */}
            <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5"/> Payments</CardTitle>
                     <Dialog open={showPaymentForm} onOpenChange={setShowPaymentForm}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><Plus className="w-4 h-4 mr-2"/>Record Payment</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader><DialogTitle>New Payment for {student.first_name}</DialogTitle></DialogHeader>
                            <PaymentForm students={[student]} invoices={invoices.filter(i => i.status !== 'Paid')} onSave={handleSavePayment} onCancel={() => setShowPaymentForm(false)} isProcessing={isProcessing} />
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                 <CardContent>
                    {payments.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            No payments found
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead><tr className="border-b"><th className="p-2 text-left">Date</th><th className="p-2 text-right">Amount</th><th className="p-2 text-left">Method</th><th className="p-2 text-left">Reference</th></tr></thead>
                            <tbody>
                                {payments.map(pay => (
                                    <tr key={pay.id} className="border-b hover:bg-slate-50">
                                        <td className="p-2">{pay.paid_at ? format(new Date(pay.paid_at), 'MMM d, yyyy') : 'N/A'}</td>
                                        <td className="p-2 text-right font-medium text-green-600">${(pay.amount || 0).toFixed(2)}</td>
                                        <td className="p-2">{pay.payment_method}</td>
                                        <td className="p-2">{pay.reference}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}