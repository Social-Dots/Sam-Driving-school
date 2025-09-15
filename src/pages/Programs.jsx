import React, { useState, useEffect } from "react";
import { Program } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, BookOpen, Clock, Car, DollarSign } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

import ProgramForm from "../components/programs/ProgramForm";

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    setIsLoading(true);
    try {
      const programsData = await Program.list();
      setPrograms(programsData);
    } catch (error) {
      console.error("Failed to load programs:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (programData) => {
    setIsProcessing(true);
    try {
      if (editingProgram) {
        await Program.update(editingProgram.id, programData);
      } else {
        await Program.create(programData);
      }
      setShowForm(false);
      setEditingProgram(null);
      loadPrograms();
    } catch (error) {
      console.error('Error saving program:', error);
    }
    setIsProcessing(false);
  };

  const handleEdit = (program) => {
    setEditingProgram(program);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProgram(null);
  };

  const renderProgramCards = () => {
    if (isLoading) {
      return Array(3).fill(0).map((_, index) => (
        <Card key={index} className="border-0 shadow-lg">
            <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            </CardContent>
        </Card>
      ));
    }

    return programs.map((program) => (
      <motion.div
        key={program.id}
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 h-full flex flex-col">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-slate-900">{program.name}</CardTitle>
              <p className="text-sm text-slate-500 font-mono">{program.code}</p>
            </div>
            <Badge className={program.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
              {program.active ? 'Active' : 'Inactive'}
            </Badge>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            <p className="text-slate-600 text-sm">{program.description}</p>
            <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-slate-100">
                <div className="flex flex-col items-center">
                    <Clock className="w-5 h-5 text-blue-500 mb-1" />
                    <p className="font-bold text-lg">{program.online_hours || 0}</p>
                    <p className="text-xs text-slate-500">Online Hrs</p>
                </div>
                <div className="flex flex-col items-center">
                    <Car className="w-5 h-5 text-blue-500 mb-1" />
                    <p className="font-bold text-lg">{program.in_car_hours || 0}</p>
                    <p className="text-xs text-slate-500">In-Car Hrs</p>
                </div>
                <div className="flex flex-col items-center">
                    <DollarSign className="w-5 h-5 text-green-600 mb-1" />
                    <p className="font-bold text-lg">
                      ${(program.price_promo_cad || program.price_regular_cad).toFixed(2)}
                    </p>
                    <p className="text-xs text-slate-500">Price</p>
                </div>
            </div>
          </CardContent>
          <div className="p-4 bg-slate-50 border-t">
             <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(program)}
                className="w-full"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Program
              </Button>
          </div>
        </Card>
      </motion.div>
    ));
  };


  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Programs</h1>
          <p className="text-slate-600">Manage driving course packages and pricing.</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Program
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
            <ProgramForm
              program={editingProgram}
              onSave={handleSave}
              onCancel={handleCancel}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showForm && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {renderProgramCards()}
        </div>
      )}
    </div>
  );
}