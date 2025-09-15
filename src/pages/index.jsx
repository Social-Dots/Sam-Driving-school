import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Clients from "./Clients";

import Lessons from "./Lessons";

import Payments from "./Payments";

import Home from "./Home";

import Application from "./Application";

import ApplicationSuccess from "./ApplicationSuccess";

import Applicants from "./Applicants";

import Students from "./Students";

import Reports from "./Reports";

import Calendar from "./Calendar";

import Programs from "./Programs";

import Instructors from "./Instructors";

import Billing from "./Billing";

import Settings from "./Settings";

import Book from "./Book";

import BookingSuccess from "./BookingSuccess";

import Vehicles from "./Vehicles";

import SecureBook from "./SecureBook";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Clients: Clients,
    
    Lessons: Lessons,
    
    Payments: Payments,
    
    Home: Home,
    
    Application: Application,
    
    ApplicationSuccess: ApplicationSuccess,
    
    Applicants: Applicants,
    
    Students: Students,
    
    Reports: Reports,
    
    Calendar: Calendar,
    
    Programs: Programs,
    
    Instructors: Instructors,
    
    Billing: Billing,
    
    Settings: Settings,
    
    Book: Book,
    
    BookingSuccess: BookingSuccess,
    
    Vehicles: Vehicles,
    
    SecureBook: SecureBook,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Clients" element={<Clients />} />
                
                <Route path="/Lessons" element={<Lessons />} />
                
                <Route path="/Payments" element={<Payments />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Application" element={<Application />} />
                
                <Route path="/ApplicationSuccess" element={<ApplicationSuccess />} />
                
                <Route path="/Applicants" element={<Applicants />} />
                
                <Route path="/Students" element={<Students />} />
                
                <Route path="/Reports" element={<Reports />} />
                
                <Route path="/Calendar" element={<Calendar />} />
                
                <Route path="/Programs" element={<Programs />} />
                
                <Route path="/Instructors" element={<Instructors />} />
                
                <Route path="/Billing" element={<Billing />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Book" element={<Book />} />
                
                <Route path="/BookingSuccess" element={<BookingSuccess />} />
                
                <Route path="/Vehicles" element={<Vehicles />} />
                
                <Route path="/SecureBook" element={<SecureBook />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}