
import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Car,
  UserCheck,
  Award,
  CalendarCheck,
  BookOpen,
  Gauge,
  Zap,
  Route,
  Phone,
  Mail,
  MapPin,
  Star,
  Shield,
  Clock,
  Users,
  ArrowRight,
  CheckCircle,
  GraduationCap,
  ClipboardList,
  Target,
  Heart
} from "lucide-react";
import { motion } from "framer-motion";
import PricingSection from '../components/home/PricingSection';
import FaqSection from '../components/home/FaqSection';

export default function Home() {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: "easeOut" }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  // GA4 Event Functions
  const trackEvent = (eventName, parameters = {}) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, parameters);
    }
  };

  const handleBookNowClick = (location) => {
    trackEvent('book_now_click', {
      location: location,
      page_title: document.title
    });

    // Smooth scroll to book section - this will no longer be needed if navigating to a new page,
    // but the function is kept for tracking purposes and in case it's used elsewhere for scrolling.
    const bookSection = document.getElementById('book');
    if (bookSection) {
      bookSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCallClick = () => {
    trackEvent('call_click', {
      phone_number: '+14165553748'
    });
  };

  const handleMapDirectionsClick = () => {
    trackEvent('map_directions_click', {
      destination: '1 King Street West, Burlington, ON'
    });
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Sam’s Driving School",
    "image": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop",
    "url": "https://www.samsdriving.ca",
    "telephone": "+14165553748",
    "email": "info@samsdriving.ca",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "1 King Street West",
      "addressLocality": "Burlington",
      "addressRegion": "ON",
      "postalCode": "M5H 1A1",
      "addressCountry": "CA"
    },
    "areaServed": [
      {
        "@type": "City",
        "name": "Burlington"
      },
      {
        "@type": "City",
        "name": "Milton"
      },
      {
        "@type": "City",
        "name": "Oakville"
      }
    ],
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      "opens": "08:00",
      "closes": "20:00"
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      {/* Skip to Content Link - Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-md z-50 focus:z-50"
      >
        Skip to main content
      </a>

      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Car className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-xl">Sam's Driving School</h2>
                <p className="text-xs text-slate-500 font-medium">MTO Approved • Burlington • Milton • Oakville</p>
              </div>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <a href="#courses" className="text-slate-700 hover:text-blue-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">Courses</a>
              <a href="#pricing" className="text-slate-700 hover:text-blue-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">Pricing</a>
              <a href="#about-us" className="text-slate-700 hover:text-blue-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">About</a>
              <a href="#faq" className="text-slate-700 hover:text-blue-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">FAQ</a>
              <a href="#map" className="text-slate-700 hover:text-blue-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">Map</a>
              <Link to={createPageUrl("Dashboard")}>
                <Button variant="outline" className="text-slate-700 hover:text-blue-600 focus:ring-2 focus:ring-blue-500">
                  Staff Dashboard
                </Button>
              </Link>
              <Button
                onClick={() => handleBookNowClick('header')}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Phone className="w-4 h-4 mr-2" />
                Book Now
              </Button>
            </div>
            <div className="flex items-center gap-2 md:hidden">
              <Link to={createPageUrl("Dashboard")}>
                <Button variant="ghost" size="sm" className="text-slate-500 min-h-[44px] min-w-[44px] focus:ring-2 focus:ring-blue-500">Staff</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689953f0491c2384f65e30c9/7de9b4132_image.png')",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 to-slate-900/60"></div>
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-6 text-center text-white">
            <motion.div {...fadeInUp}>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                Driving School in Burlington & Milton
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent"> for Confident Drivers</span>
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-4xl mx-auto leading-relaxed">
                Professional driving instruction in Burlington, Milton, and Oakville. From G1 to Full G, we offer BDE online + in-car lessons with a 95% pass rate and free 10 km pickup.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button
                  size="lg"
                  onClick={() => handleBookNowClick('hero')}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-lg px-10 py-6 shadow-xl text-white font-semibold min-h-[48px] focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  Book Your Lesson
                </Button>
                <a href="#courses">
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-lg px-10 py-6 shadow-xl font-semibold min-h-[48px] focus:ring-2 focus:ring-amber-500 focus:ring-offset-2">
                    <ClipboardList className="w-5 h-5 mr-2" />
                    Book Your Lesson
                  </Button>
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 max-w-4xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">95%</div>
                  <div className="text-white/80">Pass Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">15+</div>
                  <div className="text-white/80">Years Experience</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">5000+</div>
                  <div className="text-white/80">Students Trained</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            style={{
              animationPlayState: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'paused' : 'running'
            }}
          >
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/70 rounded-full mt-2"></div>
            </div>
          </motion.div>
        </section>

      {/* Why Choose Us Section */}
      <section id="about" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-4 bg-blue-100 text-blue-800 text-lg px-4 py-2">Why Choose Sam's</Badge>
            <h2 className="text-4xl md::text-5xl font-bold text-slate-900 mb-6">
              Your Success is Our Mission
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              We don't just teach driving - we build confident, safe drivers who pass their road tests and enjoy a lifetime of safe driving.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                icon: GraduationCap,
                title: "MTO Certified Instructors",
                description: "Learn from patient, experienced professionals who understand how to teach safe driving skills effectively.",
                color: "from-blue-500 to-blue-600",
                stat: "15+ Years Experience"
              },
              {
                icon: Target,
                title: "95% Pass Rate",
                description: "Our proven teaching methods help students pass their G1, G2, and Full G road tests on their first attempt.",
                color: "from-emerald-500 to-emerald-600",
                stat: "Industry Leading"
              },
              {
                icon: CalendarCheck,
                title: "Flexible Scheduling",
                description: "Book lessons that fit your schedule - evenings, weekends, and weekdays available across the GTA.",
                color: "from-amber-500 to-orange-500",
                stat: "7 Days a Week"
              },
              {
                icon: Heart,
                title: "Personalized Approach",
                description: "Every student learns differently. We adapt our teaching style to match your learning pace and comfort level.",
                color: "from-purple-500 to-purple-600",
                stat: "Individual Focus"
              }
            ].map((feature, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full group">
                  <CardContent className="p-8 text-center">
                    <div className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                    <p className="text-slate-600 leading-relaxed mb-4">{feature.description}</p>
                    <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-700">
                      {feature.stat}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-4 bg-amber-100 text-amber-800 text-lg px-4 py-2">Our Programs</Badge>
            <h2 className="text-4xl md::text-5xl font-bold text-slate-900 mb-6">
              MTO-Approved Driver Training for Burlington & Milton
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Our comprehensive BDE course is fully certified, qualifying you for insurance discounts and an early road test.
            </p>
          </motion.div>

          <motion.div
            className="grid lg:grid-cols-2 gap-8 mb-8"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeInUp}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full bg-gradient-to-br from-blue-600 to-blue-800 text-white overflow-hidden">
                <div className="p-8">
                    <Badge className="bg-white text-blue-700 mb-4">Most Popular</Badge>
                    <h3 className="text-3xl font-bold mb-2">Complete BDE Course Package</h3>
                    <p className="text-blue-200 text-lg mb-6">Everything you need to become a confident, licensed driver.</p>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 flex-shrink-0 bg-white/20 rounded-lg flex items-center justify-center"><ClipboardList className="w-5 h-5 text-amber-300"/></div>
                                <div>
                                    <h4 className="font-semibold">30 Hours Online Learning</h4>
                                    <p className="text-blue-200 text-sm">Flexible, self-paced MTO curriculum to complete from home.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 flex-shrink-0 bg-white/20 rounded-lg flex items-center justify-center"><Car className="w-5 h-5 text-amber-300"/></div>
                                <div>
                                    <h4 className="font-semibold">10 Hours In-Car Training</h4>
                                    <p className="text-blue-200 text-sm">One-on-one sessions (60 mins each) with a certified instructor.</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 flex-shrink-0 bg-white/20 rounded-lg flex items-center justify-center"><GraduationCap className="w-5 h-5 text-amber-300"/></div>
                                <div>
                                    <h4 className="font-semibold">MTO Certification</h4>
                                    <p className="text-blue-200 text-sm">Qualify for insurance discounts and an earlier G2 road test.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 flex-shrink-0 bg-white/20 rounded-lg flex items-center justify-center"><MapPin className="w-5 h-5 text-amber-300"/></div>
                                <div>
                                    <h4 className="font-semibold">Free Local Pick-up/Drop-off</h4>
                                    <p className="text-blue-200 text-sm">For in-car lessons within our 10km service radius.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-black/20 p-6 flex flex-col md:flex-row justify-between items-center">
                    <div>
                        <p className="text-blue-200">Starting From</p>
                        <p className="text-4xl font-bold text-white">$650<span className="text-lg font-normal text-blue-200"> + HST</span></p>
                    </div>
                    <Link to={createPageUrl("Application?package=Basic Package")}>
                        <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 mt-4 md:mt-0 shadow-lg">
                            Apply Now <ArrowRight className="w-5 h-5 ml-2"/>
                        </Button>
                    </Link>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full">
                  <CardContent className="p-8 flex items-center gap-4 h-full">
                      <div className="w-12 h-12 flex-shrink-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center"><Route className="w-6 h-6 text-white"/></div>
                      <div className="flex-1">
                          <h4 className="font-bold text-slate-900 text-lg mb-2">Road Test Special</h4>
                          <p className="text-slate-600 text-sm mb-4">Last-minute prep and car rental for your G2 or G road test.</p>
                           <Link to={createPageUrl("Application?package=Road Test Special")}>
                            <Button variant="outline" size="sm">Book Road Test Prep</Button>
                          </Link>
                      </div>
                  </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {/* Additional Programs Row */}
          <motion.div
            className="grid md:grid-cols-2 gap-6"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeInUp}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-12 h-12 flex-shrink-0 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center"><Zap className="w-6 h-6 text-white"/></div>
                      <div>
                          <h4 className="font-bold text-slate-900 text-lg">Premium & Standard Packages</h4>
                          <p className="text-slate-600 text-sm mb-3">Add more in-car hours for extra confidence and highway practice.</p>
                          <Link to={createPageUrl("Application?package=Standard Package")}>
                            <Button variant="outline" size="sm">Enroll in Advanced Courses</Button>
                          </Link>
                      </div>
                  </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-12 h-12 flex-shrink-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center"><Award className="w-6 h-6 text-white"/></div>
                      <div>
                          <h4 className="font-bold text-slate-900 text-lg">Senior Driver Refresher</h4>
                          <p className="text-slate-600 text-sm mb-3">Confidence-building sessions for experienced drivers returning to the road.</p>
                          <Link to={createPageUrl("Application?package=Senior Package")}>
                            <Button variant="outline" size="sm">Learn More</Button>
                          </Link>
                      </div>
                  </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <PricingSection />

      {/* About Us Section */}
      <section id="about-us" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <Badge className="mb-4 bg-blue-100 text-blue-800 text-lg px-4 py-2">About Sam's Driving School</Badge>
              <h2 className="text-4xl md::text-5xl font-bold text-slate-900 mb-6">
                15+ Years of Excellence in Driver Education
              </h2>
              <div className="space-y-6 text-lg text-slate-600 leading-relaxed">
                <p>
                  Founded in 2009, Sam's Driving School has been the trusted choice for driver education across Burlington, Milton, and Oakville. We are a Ministry of Transportation (MTO) approved driving school, dedicated to creating safe, confident drivers through personalized instruction and proven teaching methods.
                </p>
                <p>
                  Our team of certified instructors brings decades of combined experience, working with students of all ages and skill levels. From nervous first-time drivers to experienced drivers looking to upgrade their licenses, we tailor our approach to meet each student's unique learning style and pace.
                </p>
                <p>
                  What sets us apart is our commitment to excellence. With a 95% pass rate and over 5,000 successful graduates, we've built our reputation on results. Our comprehensive Beginner Driver Education (BDE) program notically prepares you for your road test but also instills lifelong safe driving habits.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 mt-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2">MTO Certified</h4>
                  <p className="text-slate-600 text-sm">Fully approved by Ontario Ministry of Transportation</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2">Expert Instructors</h4>
                  <p className="text-slate-600 text-sm">Patient, professional, and dedicated to your success</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=2070&auto=format&fit=crop"
                  alt="Professional driving instructor teaching student in Mississauga"
                  className="rounded-2xl shadow-2xl w-full h-[500px] object-cover"
                  loading="lazy"
                  width="2070"
                  height="1380"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent rounded-2xl"></div>

                {/* Floating Stats Cards */}
                <div className="absolute -bottom-8 -left-8 bg-white rounded-xl shadow-xl p-6 border-l-4 border-blue-600">
                  <div className="text-3xl font-bold text-blue-600">5000+</div>
                  <div className="text-slate-600 font-medium">Students Graduated</div>
                </div>

                <div className="absolute -top-8 -right-8 bg-white rounded-xl shadow-xl p-6 border-l-4 border-green-600">
                  <div className="text-3xl font-bold text-green-600">95%</div>
                  <div className="text-slate-600 font-medium">First-Time Pass Rate</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Mission Statement */}
          <motion.div
            className="mt-20 text-center"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h3>
              <p className="text-xl text-slate-600 leading-relaxed">
                To provide exceptional driver education that goes beyond passing tests - we create confident, responsible drivers who prioritize safety on Ontario's roads. Every lesson, every interaction, and every milestone achieved brings us closer to our vision of safer communities through better driver training.
              </p>
            </div>
          </motion.div>

          {/* Service Areas */}
          <motion.div
            className="mt-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Serving the Greater Burlington Area</h3>
                <p className="text-slate-600">Professional driving instruction across multiple cities with flexible scheduling</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
                {['Burlington', 'Milton', 'Oakville', 'Hamilton', 'Georgetown', 'Mississauga'].map((city, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
                    <MapPin className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <div className="font-medium text-slate-900">{city}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-gradient-to-b from-blue-50 via-white to-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
              What Our <span className="text-blue-600">Students Say</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Real stories from drivers who passed with confidence.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-3 gap-8"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                name: "Waleed Akram Baig",
                location: "Google Review",
                text: "Hands down the best driving school I've attended. The instructor was not only patient and supportive but also highly skilled in explaining road rules and test strategies. Thanks to their excellent training, I passed my G test on the first attempt!",
                rating: 5
              },
              {
                name: "Shahroze Sattar",
                location: "Local Guide",
                text: "I highly recommend Sam's Driving School to anyone looking to become a confident and skilled driver. My instructor, Saima, was amazing to work with—patient, clear, and incredibly easy to learn from. She went above and beyond!",
                rating: 5
              },
              {
                name: "HH Family",
                location: "Google Review",
                text: "I had an excellent experience with Sam's Driving School. My instructor, Saima, was professional, friendly, and really thorough. She was consistently patient and gave clear, step-by-step guidance that made me feel comfortable as a first-time learner.",
                rating: 5
              }
            ].map((testimonial, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="border-0 shadow-xl h-full hover:-translate-y-2 transition-transform duration-300 rounded-2xl flex flex-col">
                  <CardContent className="p-8 text-center flex flex-col flex-grow">
                     <div className="flex justify-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-slate-600 mb-6 italic leading-relaxed text-lg flex-grow">
                      "{testimonial.text}"
                    </p>
                    <div className="mt-auto">
                      <h3 className="text-xl font-bold text-slate-900">{testimonial.name}</h3>
                      <p className="text-slate-500">{testimonial.location}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <FaqSection />

      {/* Map Section */}
      <section id="map" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-4 bg-blue-100 text-blue-800 text-lg px-4 py-2">Find Us</Badge>
            <h2 className="text-4xl md::text-5xl font-bold text-slate-900 mb-6">
              Our Location & Service Area
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              We are conveniently located in Burlington, with free pickup available for in-car lessons.
            </p>
          </motion.div>

          <motion.div
            className="rounded-2xl shadow-2xl overflow-hidden border-4 border-white"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <iframe
              src="https://maps.google.com/maps?q=1%20King%20Street%20West%2C%20Burlington%2C%20ON&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Map to Sam's Driving School"
            ></iframe>
          </motion.div>

          <div className="mt-8 text-center">
            <p className="text-lg text-slate-700 font-medium">
              Primary Office: 1 King Street West, Burlington, ON M5H 1A1
            </p>
            <p className="text-md text-slate-500 mt-2">
              Pickup within 10 km for in-car lessons.
            </p>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=1+King+Street+West,+Burlington,+ON+M5H+1A1"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleMapDirectionsClick}
            >
              <Button size="lg" className="mt-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 min-h-[48px] focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <MapPin className="w-5 h-5 mr-2" />
                Get Directions
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section id="book" className="py-20 bg-gradient-to-r from-blue-600 to-blue-700 text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?q=80&w=2070&auto=format&fit=crop')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        ></div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md::text-5xl font-bold mb-6">
              Ready to Start Driving?
            </h2>
            <p className="text-xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Join thousands of confident drivers who learned with Sam's Driving School.
              Book your first lesson today and take the first step toward your license.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Book')}>
                <Button 
                  size="lg" 
                  onClick={() => handleBookNowClick('cta')} 
                  className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-10 py-6 font-semibold min-h-[48px] focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <CalendarCheck className="w-5 h-5 mr-2" />
                  Book Online Now
                </Button>
              </Link>
              <a href="mailto:info@samsdriving.ca">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900 text-lg px-10 py-6 min-h-[48px] focus:ring-2 focus:ring-white focus:ring-offset-2">
                  <Mail className="w-5 h-5 mr-2" />
                  Email Us
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                  <Car className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Sam's Driving School</h3>
                  <p className="text-slate-400 text-sm">MTO Approved</p>
                </div>
              </div>
              <p className="text-slate-400 mb-6">
                Your trusted partner in learning to drive safely and confidently across Burlington, Milton, and Oakville.
              </p>
              <div className="flex gap-4">
                <Badge className="bg-blue-600 text-white">MTO Approved</Badge>
                <Badge className="bg-green-600 text-white">15+ Years</Badge>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-lg">Contact Info</h4>
              <div className="space-y-3 text-slate-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-400" />
                  <a href="tel:+14165553748" className="hover:text-white transition-colors" onClick={handleCallClick}>(416) 555-DRIVE</a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-400" />
                  <a href="mailto:info@samsdriving.ca" className="hover:text-white transition-colors">info@samsdriving.ca</a>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span>Burlington, Milton, Oakville</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span>7 Days a Week, Flexible Hours</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-lg">Our Courses</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#courses" className="hover:text-white transition-colors">Beginner Driver Education</a></li>
                <li><a href="#courses" className="hover:text-white transition-colors">G1 to G2 Training</a></li>
                <li><a href="#courses" className="hover:text-white transition-colors">G2 to Full G</a></li>
                <li><a href="#courses" className="hover:text-white transition-colors">Road Test Preparation</a></li>
                <li><a href="#courses" className="hover:text-white transition-colors">Refresher Lessons</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-lg">Service Areas</h4>
              <ul className="space-y-2 text-slate-400">
                <li>Burlington</li>
                <li>Milton</li>
                <li>Oakville</li>
                <li>Hamilton</li>
                <li>Georgetown</li>
                <li>Mississauga</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400 text-sm mb-4 md:mb-0">
              © 2024 Sam's Driving School. All rights reserved. | MTO Approved Driving School | Ontario, Canada
            </p>
            <div className="flex gap-4">
              <Link to={createPageUrl("Dashboard")} className="text-slate-500 hover:text-white text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded">
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg md:hidden">
        <div className="flex">
          <Link to={createPageUrl('Book')} className="flex-1">
            <Button
              onClick={() => handleBookNowClick('mobile-sticky')}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-6 rounded-none min-h-[56px] focus:ring-2 focus:ring-blue-500"
            >
              <CalendarCheck className="w-5 h-5 mr-2" />
              Book a Lesson
            </Button>
          </Link>
          <a
            href="tel:+14165553748"
            onClick={handleCallClick}
            className="flex-1"
          >
            <Button
              variant="outline"
              className="w-full border-l-0 font-semibold py-4 px-6 rounded-none min-h-[56px] focus:ring-2 focus:ring-green-500 hover:bg-green-50"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call Now
            </Button>
          </a>
        </div>
      </div>

      {/* Add bottom padding on mobile to account for sticky bar */}
      <div className="h-14 md:hidden"></div>

      {/* CASL/Privacy Footer */}
      <div className="bg-slate-800 text-slate-300 py-4 text-sm">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p>
            We respect your privacy. By using this site, you consent to our use of cookies and analytics.
            <Link to={createPageUrl("Privacy")} className="text-blue-400 hover:text-blue-300 ml-2 focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Privacy Policy
            </Link>
            {" | "}
            <Link to={createPageUrl("Terms")} className="text-blue-400 hover:text-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Terms of Service
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
