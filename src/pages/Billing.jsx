import React, { useState, useEffect } from "react";
import { Invoice, Payment, Student } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, DollarSign, FileText, CreditCard, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import InvoiceForm from "../components/billing/InvoiceForm";
import PaymentForm from "../components/billing/PaymentForm";

export default function Billing() {
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [invoicesData, paymentsData, studentsData] = await Promise.all([
        Invoice.list("-issued_date").catch(() => []),
        Payment.list("-paid_at").catch(() => []),
        Student.list().catch(() => [])
      ]);
      setInvoices(invoicesData);
      setPayments(paymentsData);
      setStudents(studentsData);
    } catch (err) {
      console.error("Failed to load billing data:", err);
      setError("Could not load billing information. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveInvoice = async (invoiceData) => {
      //... implementation from component/students/StudentBilling.jsx
  };
  
  const handleSavePayment = async (paymentData) => {
      //... implementation from component/students/StudentBilling.jsx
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

  //... Financial stats calculations
  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = students.reduce((sum, s) => sum + (s.balance_due || 0), 0);
  const overdueInvoices = invoices.filter(i => i.status === 'Overdue').length;


  if (isLoading) {
    return <div className="p-6 text-center">Loading...</div>;
  }
  
  if (error) {
    return (
        <div className="p-6 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">An Error Occurred</h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <div className="mt-6">
                <Button onClick={loadData}>
                    Try again
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Billing Center</h1>
              <p className="text-slate-600">Manage all invoices and payments</p>
            </div>
            <div className="flex gap-3">
                 <Dialog open={showInvoiceForm} onOpenChange={setShowInvoiceForm}>
                    <DialogTrigger asChild>
                        <Button><Plus className="w-4 h-4 mr-2"/>Create Invoice</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-4xl">
                        <DialogHeader><DialogTitle>New Invoice</DialogTitle></DialogHeader>
                        <InvoiceForm students={students} onSave={handleSaveInvoice} onCancel={() => setShowInvoiceForm(false)} isProcessing={isProcessing} />
                    </DialogContent>
                </Dialog>
                <Dialog open={showPaymentForm} onOpenChange={setShowPaymentForm}>
                    <DialogTrigger asChild>
                        <Button variant="outline"><Plus className="w-4 h-4 mr-2"/>Record Payment</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-xl">
                        <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
                        <PaymentForm students={students} invoices={invoices} onSave={handleSavePayment} onCancel={() => setShowPaymentForm(false)} isProcessing={isProcessing} />
                    </DialogContent>
                </Dialog>
            </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div></CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">${totalOutstanding.toFixed(2)}</div></CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{overdueInvoices}</div></CardContent>
            </Card>
        </div>
        
        {/* Recent Invoices & Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader><CardTitle>Recent Invoices</CardTitle></CardHeader>
                <CardContent>
                    {invoices.slice(0,5).map(inv => (
                        <div key={inv.id} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded-md">
                            <div>
                                <p className="font-medium">{inv.student_name}</p>
                                <p className="text-sm text-slate-500">{inv.invoice_number}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-mono">${inv.total_amount.toFixed(2)}</p>
                                <Badge className={getStatusColor(inv.status)}>{inv.status}</Badge>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Recent Payments</CardTitle></CardHeader>
                <CardContent>
                     {payments.slice(0,5).map(p => (
                        <div key={p.id} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded-md">
                            <div>
                                <p className="font-medium">{p.student_name}</p>
                                <p className="text-sm text-slate-500">{new Date(p.paid_at).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-mono text-green-600">${p.amount.toFixed(2)}</p>
                                <Badge variant="outline">{p.payment_method}</Badge>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}