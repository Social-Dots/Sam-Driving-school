
import React, { useState, useEffect } from "react";
import { Payment, Client } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditCard, Calendar, User, Plus, Filter, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

import PaymentForm from "../components/payments/PaymentForm";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filterMethod, setFilterMethod] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [paymentsData, clientsData] = await Promise.all([
        Payment.list("-payment_date"),
        Client.list()
      ]);
      setPayments(paymentsData);
      setClients(clientsData);
    } catch (error) {
      console.error("Failed to load data:", error);
      // Optionally show an error message to the user
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (paymentData) => {
    setIsProcessing(true);
    try {
      // Assuming no editing for payments for simplicity, only creation.
      await Payment.create(paymentData);

      // Update client's balance
      const client = await Client.get(paymentData.client_id);
      if (client) {
        const newAmountPaid = (client.amount_paid || 0) + paymentData.amount;
        const newBalance = (client.total_fee || 0) - newAmountPaid;
        await Client.update(client.id, {
          amount_paid: newAmountPaid,
          balance_remaining: newBalance,
        });
      }

      setShowForm(false);
      loadData(); // Reload data to reflect new payment and client balance
    } catch (error) {
      console.error('Error saving payment:', error);
      // Optionally show an error message to the user
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const filteredPayments = filterMethod === "all" 
    ? payments 
    : payments.filter(payment => payment.payment_method === filterMethod);

  const totalRevenue = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  const thisMonthRevenue = payments
    .filter(payment => {
      if (!isValidDate(payment.payment_date)) return false;
      const paymentDate = new Date(payment.payment_date);
      const now = new Date();
      return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, payment) => sum + (payment.amount || 0), 0);

  const getMethodColor = (method) => {
    switch (method) {
      case 'Cash': return 'bg-green-100 text-green-800';
      case 'Credit Card': return 'bg-blue-100 text-blue-800';
      case 'Debit Card': return 'bg-purple-100 text-purple-800';
      case 'E-Transfer': return 'bg-cyan-100 text-cyan-800';
      case 'Cheque': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Course Fee': return 'bg-emerald-100 text-emerald-800';
      case 'Additional Lesson': return 'bg-amber-100 text-amber-800';
      case 'Late Fee': return 'bg-red-100 text-red-800';
      case 'Refund': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Payment Management</h1>
          <p className="text-slate-600">Track payments and revenue</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Record Payment
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <PaymentForm
              clients={clients}
              onSave={handleSave}
              onCancel={() => setShowForm(false)}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <>
          {/* Revenue Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-90 mb-1">Total Revenue</p>
                    <p className="text-3xl font-bold">${totalRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <Calendar className="w-6 h-6" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-90 mb-1">This Month</p>
                    <p className="text-3xl font-bold">${thisMonthRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-6 text-white">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <CreditCard className="w-6 h-6" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-90 mb-1">Total Payments</p>
                    <p className="text-3xl font-bold">{payments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter */}
          <Card className="mb-6 border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">Filter by payment method:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {['all', 'Cash', 'Credit Card', 'Debit Card', 'E-Transfer', 'Cheque'].map((method) => (
                  <Button
                    key={method}
                    variant={filterMethod === method ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterMethod(method)}
                    className={filterMethod === method ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    {method === 'all' ? 'All Methods' : method}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payments List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnimatePresence>
              {filteredPayments.map((payment) => (
                <motion.div
                  key={payment.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg font-bold text-slate-900 mb-2">
                            {payment.client_name}
                          </CardTitle>
                          <div className="flex gap-2">
                            <Badge className={getMethodColor(payment.payment_method)}>
                              {payment.payment_method}
                            </Badge>
                            <Badge className={getTypeColor(payment.payment_type)}>
                              {payment.payment_type}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-slate-900">
                            ${payment.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {isValidDate(payment.payment_date) 
                              ? format(new Date(payment.payment_date), "MMM d, yyyy")
                              : 'Invalid date'}
                          </span>
                        </div>
                        {payment.processed_by && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <User className="w-4 h-4" />
                            <span>{payment.processed_by}</span>
                          </div>
                        )}
                      </div>

                      {payment.reference_number && (
                        <div className="pt-3 border-t border-slate-100">
                          <p className="text-sm text-slate-500">Reference Number</p>
                          <p className="font-medium text-slate-900">{payment.reference_number}</p>
                        </div>
                      )}

                      {payment.notes && (
                        <div className="pt-3 border-t border-slate-100">
                          <p className="text-sm text-slate-500 mb-1">Notes</p>
                          <p className="text-sm text-slate-700">{payment.notes}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredPayments.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No payments found</h3>
              <p className="text-slate-500 mb-4">
                {filterMethod === 'all' 
                  ? 'No payments have been recorded yet' 
                  : `No payments using ${filterMethod} method`}
              </p>
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Record First Payment
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
