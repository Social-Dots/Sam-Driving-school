import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export default function InvoiceForm({ invoice, students, onSave, onCancel, isProcessing }) {
    const [formData, setFormData] = useState({
        student_id: '',
        student_name: '',
        program_code: '',
        invoice_number: `INV-${Date.now()}`,
        line_items: [{ description: '', quantity: 1, unit_price: 0, total: 0 }],
        subtotal: 0,
        tax_amount: 0,
        total_amount: 0,
        issued_date: format(new Date(), 'yyyy-MM-dd'),
        due_date: format(new Date(), 'yyyy-MM-dd'),
        status: 'Draft',
    });

    useEffect(() => {
        if (invoice) {
            setFormData(invoice);
        }
    }, [invoice]);

    const handleStudentChange = (studentId) => {
        const student = students.find(s => s.id === studentId);
        if (student) {
            setFormData(prev => ({
                ...prev,
                student_id: student.id,
                student_name: `${student.first_name} ${student.last_name}`,
                program_code: student.program_code,
            }));
        }
    };

    const handleLineItemChange = (index, field, value) => {
        const newLineItems = [...formData.line_items];
        newLineItems[index][field] = value;
        
        if (field === 'quantity' || field === 'unit_price') {
            const qty = parseFloat(newLineItems[index].quantity) || 0;
            const price = parseFloat(newLineItems[index].unit_price) || 0;
            newLineItems[index].total = qty * price;
        }

        setFormData(prev => ({ ...prev, line_items: newLineItems }));
        calculateTotals(newLineItems);
    };

    const addLineItem = () => {
        setFormData(prev => ({
            ...prev,
            line_items: [...prev.line_items, { description: '', quantity: 1, unit_price: 0, total: 0 }]
        }));
    };

    const removeLineItem = (index) => {
        const newLineItems = formData.line_items.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, line_items: newLineItems }));
        calculateTotals(newLineItems);
    };

    const calculateTotals = (lineItems) => {
        const subtotal = lineItems.reduce((sum, item) => sum + (item.total || 0), 0);
        const taxAmount = subtotal * 0.13; // Assuming 13% HST
        const totalAmount = subtotal + taxAmount;
        setFormData(prev => ({
            ...prev,
            subtotal: parseFloat(subtotal.toFixed(2)),
            tax_amount: parseFloat(taxAmount.toFixed(2)),
            total_amount: parseFloat(totalAmount.toFixed(2)),
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-4 bg-slate-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <Label htmlFor="student_id">Student *</Label>
                    <Select onValueChange={handleStudentChange} value={formData.student_id}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                        <SelectContent>
                            {students.map(s => (
                                <SelectItem key={s.id} value={s.id}>
                                    {s.first_name} {s.last_name} ({s.email})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <Label htmlFor="issued_date">Issued Date</Label>
                        <Input type="date" id="issued_date" value={formData.issued_date} onChange={(e) => setFormData(prev => ({...prev, issued_date: e.target.value}))}/>
                    </div>
                    <div>
                        <Label htmlFor="due_date">Due Date</Label>
                        <Input type="date" id="due_date" value={formData.due_date} onChange={(e) => setFormData(prev => ({...prev, due_date: e.target.value}))}/>
                    </div>
                </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2">
                <Label>Line Items</Label>
                <div className="space-y-2">
                    {formData.line_items.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 border rounded-md bg-white">
                            <Input 
                                placeholder="Description" 
                                value={item.description} 
                                onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                                className="flex-grow"
                            />
                            <Input 
                                type="number" 
                                placeholder="Qty" 
                                value={item.quantity}
                                onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
                                className="w-20"
                            />
                            <Input 
                                type="number" 
                                placeholder="Unit Price"
                                value={item.unit_price}
                                onChange={(e) => handleLineItemChange(index, 'unit_price', e.target.value)}
                                className="w-28"
                            />
                            <div className="w-24 text-right pr-2 font-medium">${(item.total || 0).toFixed(2)}</div>
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeLineItem(index)}>
                                <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                        </div>
                    ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                    <Plus className="w-4 h-4 mr-2" /> Add Item
                </Button>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-2">
                    <div className="flex justify-between">
                        <span className="text-slate-600">Subtotal:</span>
                        <span className="font-medium">${formData.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-600">Tax (13%):</span>
                        <span className="font-medium">${formData.tax_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                        <span>Total:</span>
                        <span>${formData.total_amount.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
                    <X className="w-4 h-4 mr-2" /> Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                    <Save className="w-4 h-4 mr-2" />
                    {isProcessing ? 'Saving...' : 'Save Invoice'}
                </Button>
            </div>
        </form>
    );
}