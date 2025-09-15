

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createPageUrl } from "@/utils";
import { Student, Payment } from "@/api/entities";
import {
  Home, Users, Calendar, DollarSign, FileText, 
  Settings, BarChart3, GraduationCap, Car, Menu, X
} from "lucide-react";

const navigationItems = [
  { name: "Dashboard", icon: Home, path: "Dashboard" },
  { name: "Students", icon: Users, path: "Students" },
  { name: "Calendar", icon: Calendar, path: "Calendar" },
  { name: "Lessons", icon: GraduationCap, path: "Lessons" },
  { name: "Billing", icon: DollarSign, path: "Billing" },
  { name: "Payments", icon: FileText, path: "Payments" },
  { name: "Reports", icon: BarChart3, path: "Reports" },
  { name: "Settings", icon: Settings, path: "Settings" }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  
  // Always call hooks first
  const [activeStudents, setActiveStudents] = useState(0);
  const [weeklyRevenue, setWeeklyRevenue] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check if we're on the home page
  const isHomePage = currentPageName === 'Home' || 
                     location.pathname === '/' || 
                     location.pathname === '/home' ||
                     location.pathname.includes('Application') ||
                     currentPageName === 'Application' ||
                     currentPageName === 'ApplicationSuccess' ||
                     currentPageName === 'Book' ||
                     currentPageName === 'BookingSuccess';

  // Helper function to check if date is valid
  const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  useEffect(() => {
    // Only fetch stats if not on home page
    if (isHomePage) {
      setIsLoadingStats(false);
      return;
    }

    const fetchStats = async () => {
      setIsLoadingStats(true);
      try {
        const studentsData = await Student.filter({ status: 'Active' }).catch(() => {
          console.warn("Failed to load students for layout stats");
          return [];
        });

        let paymentsData = [];
        try {
          paymentsData = await Payment.list();
        } catch (error) {
          console.warn("Failed to load payments for layout stats:", error);
          paymentsData = [];
        }

        setActiveStudents(studentsData.length);

        const thisWeekRevenue = paymentsData
          .filter(payment => {
            // Use isValidDate to ensure payment.paid_at is a valid date string
            if (!isValidDate(payment.paid_at)) return false; 
            
            // The existing try-catch block here is somewhat redundant with isValidDate but kept for robustness
            // in case the Date constructor behaves unexpectedly with some edge cases not caught by isValidDate,
            // or if future changes introduce different date string formats.
            try {
              const paymentDate = new Date(payment.paid_at);
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              return paymentDate >= weekAgo;
            } catch (error) {
              console.warn("Error processing payment date:", payment.paid_at, error);
              return false;
            }
          })
          .reduce((sum, payment) => sum + (payment.amount || 0), 0);
        
        setWeeklyRevenue(thisWeekRevenue);

      } catch (error) {
        console.error("Failed to fetch layout stats:", error);
        // Set safe defaults
        setActiveStudents(0);
        setWeeklyRevenue(0);
      }
      setIsLoadingStats(false);
    };

    fetchStats();
  }, [location.pathname, isHomePage]);

  // If it's the public pages, don't show the CRM layout
  if (isHomePage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 bg-gradient-to-r from-blue-600 to-blue-700">
            <Car className="h-8 w-8 text-white mr-2" />
            <h1 className="text-xl font-bold text-white">Sam's Driving</h1>
          </div>

          {/* Stats */}
          <div className="p-4 border-b bg-slate-50">
            {isLoadingStats ? (
              <div className="text-sm text-slate-500">Loading...</div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Active Students</span>
                  <Badge variant="secondary">{activeStudents}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">This Week</span>
                  <Badge className="bg-green-100 text-green-800">
                    ${weeklyRevenue.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                  </Badge>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigationItems.map((item) => {
              const isActive = currentPageName === item.name;
              return (
                <Link
                  key={item.name}
                  to={createPageUrl(item.path)}
                  className={`
                    flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                    ${isActive
                      ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }
                  `}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t bg-slate-50">
            <p className="text-xs text-slate-500 text-center">
              © 2024 Sam's Driving School
            </p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile menu button */}
        <div className="lg:hidden">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="fixed top-4 left-4 z-50 bg-white shadow-lg"
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {/* Mobile overlay */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}

