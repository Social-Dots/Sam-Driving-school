import React, { useState, useEffect } from "react";
import { Applicant } from "@/api/entities";
import { Client } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Phone, Mail, Calendar, Package, Filter, UserPlus, Check, Archive, ArrowRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(null); // track processing by applicant ID
  const [filterStatus, setFilterStatus] = useState("New");

  useEffect(() => {
    loadApplicants();
  }, [filterStatus]);

  const loadApplicants = async () => {
    setIsLoading(true);
    const filter = filterStatus === "all" ? {} : { status: filterStatus };
    const data = await Applicant.filter(filter, "-created_date");
    setApplicants(data);
    setIsLoading(false);
  };

  const handleStatusChange = async (applicantId, newStatus) => {
    await Applicant.update(applicantId, { status: newStatus });
    loadApplicants();
  };

  const convertToClient = async (applicant) => {
    setIsProcessing(applicant.id);
    try {
      // Create a new client from the applicant's data
      await Client.create({
        first_name: applicant.first_name,
        last_name: applicant.last_name,
        email: applicant.email,
        phone: applicant.phone,
        date_of_birth: applicant.date_of_birth,
        course_package: applicant.selected_package,
        // Set some defaults, assuming they will be updated later
        status: 'Active',
        license_class: applicant.license_class === 'None - First Time' ? 'G1' : applicant.license_class,
        total_fee: 0,
        amount_paid: 0,
        balance_remaining: 0
      });
      // Update the applicant's status to 'Enrolled'
      await Applicant.update(applicant.id, { status: "Enrolled" });
      loadApplicants();
    } catch (error) {
      console.error("Failed to convert applicant to client:", error);
    } finally {
      setIsProcessing(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Contacted': return 'bg-yellow-100 text-yellow-800';
      case 'Enrolled': return 'bg-green-100 text-green-800';
      case 'Archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">New Applicants</h1>
          <p className="text-slate-600">Review and manage new student applications.</p>
        </div>
      </div>

      <Card className="mb-6 border-0 shadow-sm">
        <CardContent className="p-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Filter by status:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {['New', 'Contacted', 'Enrolled', 'Archived', 'all'].map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status)}
                className={filterStatus === status ? "bg-blue-600 hover:bg-blue-700" : ""}
              >
                {status === 'all' ? 'All' : status}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {applicants.map((applicant) => (
            <motion.div
              key={applicant.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {applicant.first_name} {applicant.last_name}
                      </CardTitle>
                      <Badge className={getStatusColor(applicant.status)}>{applicant.status}</Badge>
                    </div>
                    <div className="text-xs text-slate-500">
                      {format(new Date(applicant.created_date), "MMM d, yyyy")}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-600"><Mail className="w-4 h-4" /> <a href={`mailto:${applicant.email}`} className="hover:underline">{applicant.email}</a></div>
                  <div className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4" /> <a href={`tel:${applicant.phone}`} className="hover:underline">{applicant.phone}</a></div>
                  <div className="flex items-center gap-2 text-slate-600"><Package className="w-4 h-4" /> <span>{applicant.selected_package}</span></div>
                  {applicant.preferred_start_date && <div className="flex items-center gap-2 text-slate-600"><Calendar className="w-4 h-4" /> Prefers to start {format(new Date(applicant.preferred_start_date), "MMM d, yyyy")}</div>}
                  {applicant.message && <p className="text-slate-500 pt-2 border-t mt-2">"{applicant.message}"</p>}
                </CardContent>
                <div className="p-4 bg-slate-50 border-t flex flex-wrap gap-2 justify-end">
                  {applicant.status !== 'Enrolled' && (
                    <Button onClick={() => convertToClient(applicant)} size="sm" className="bg-green-600 hover:bg-green-700" disabled={isProcessing === applicant.id}>
                      {isProcessing === applicant.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <UserPlus className="w-4 h-4 mr-2" />}
                      {isProcessing === applicant.id ? 'Enrolling...' : 'Enroll as Client'}
                    </Button>
                  )}
                  {applicant.status === 'New' && <Button onClick={() => handleStatusChange(applicant.id, 'Contacted')} size="sm" variant="outline"><Check className="w-4 h-4 mr-2" /> Mark Contacted</Button>}
                  {applicant.status !== 'Archived' && <Button onClick={() => handleStatusChange(applicant.id, 'Archived')} size="sm" variant="ghost" className="text-slate-500"><Archive className="w-4 h-4 mr-2" /> Archive</Button>}
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

       {applicants.length === 0 && !isLoading && (
            <div className="text-center py-12 col-span-full">
              <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No applicants found</h3>
              <p className="text-slate-500">
                {filterStatus === 'all'
                  ? 'There are no applications yet.'
                  : `No applicants with "${filterStatus}" status.`}
              </p>
            </div>
          )}
    </div>
  );
}