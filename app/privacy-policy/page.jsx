'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/component/Navbar';
import Footer from '@/components/landing/Footer';
import { DishuEmpty } from '@/components/Dishu';
import { Button, SearchInput } from '@/component/ui/CustomUI';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Eye,
  Lock,
  Database,
  Users,
  UserCheck,
  Globe,
  BookOpen,
  Calendar,
  CheckCircle,
  Mail,
  ChevronRight,
  Download
} from 'lucide-react';

const SECTIONS = [
  {
    id: 'introduction',
    title: '1. Introduction & scope',
    icon: BookOpen,
    content: `Welcome to Shiksha Disha ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal data. 

This Privacy Policy explains how we collect, use, store, process, and protect your information when you use the Shiksha Disha web application, mobile applications, and academic management services (collectively, the "Services").

This policy applies to all users of our platform, including Institute Administrators, Teachers, Students, Parents, and Website Visitors. By accessing or using our Services, you consent to the collection and use of your data as described in this policy.`
  },
  {
    id: 'info-collect',
    title: '2. Information we collect',
    icon: Database,
    content: `To provide our academic management services, we collect various categories of information. This is divided into information you provide directly, data generated through platform usage, and details provided by your Educational Institute.`,
    details: [
      {
        title: 'Institutional & admin data',
        desc: 'Institute details (name, address, logo, registration number), administrator names, work email addresses, and phone numbers required to set up the school tenant.'
      },
      {
        title: 'Teacher & staff profiles',
        desc: 'Names, employee IDs, email addresses, phone numbers, academic qualifications, subjects taught, and attendance logs managed by the school.'
      },
      {
        title: 'Student & parent information',
        desc: 'Student names, roll numbers, class/section, photos, and parental contact details (name, email, phone number, address) required for academic progress tracking and guardian communication.'
      },
      {
        title: 'Academic & operational records',
        desc: 'Grades, examination results, report cards, class attendance, homework assignments, timetable logs, and fee payment status/history.'
      },
      {
        title: 'Technical & usage data',
        desc: 'IP addresses, browser type, device information, operating system, log data, page response times, and cookies indicating how you navigate and interact with the platform.'
      }
    ]
  },
  {
    id: 'how-we-use',
    title: '3. How we use your data',
    icon: Eye,
    content: `We use the collected information for specific, legitimate business and academic purposes. We never sell your personal data.`,
    uses: [
      'Facilitating core institute operations (grading, attendance, timetable scheduling).',
      'Enabling secure, real-time communications between teachers, students, parents, and admins.',
      'Processing fee payments and generating invoices securely.',
      'Providing technical support, diagnosing platform bugs, and optimizing user interface experience.',
      'Sending essential operational updates, notifications (e.g. attendance alerts, exam schedules), and security warnings.',
      'Complying with statutory reporting requirements and applicable educational guidelines.'
    ]
  },
  {
    id: 'data-security',
    title: '4. Data security & storage',
    icon: Lock,
    content: `The security of your academic and personal information is our absolute priority. We employ industry-standard administrative, physical, and technical safeguards to keep your data secure.`,
    features: [
      {
        title: 'Encryption standards',
        desc: 'All data transmitted between your device and our servers is protected using TLS 1.3 encryption. At-rest data is encrypted using advanced AES-256 standard databases.'
      },
      {
        title: 'Tenant isolation',
        desc: 'Each educational institution operates within a strictly isolated database container, ensuring no cross-contamination or unauthorized access between different schools.'
      },
      {
        title: 'Access control',
        desc: 'Role-based access controls (RBAC) ensure that teachers, parents, and students can only access data relevant to their authorized profiles.'
      },
      {
        title: 'Regular backups',
        desc: 'Automated, encrypted daily backups are securely maintained to prevent data loss due to unforeseen physical hardware or logical system failures.'
      }
    ]
  },
  {
    id: 'data-sharing',
    title: '5. Data sharing & disclosures',
    icon: Users,
    content: `We do not sell or rent your personal information to third parties. We share data only in the following controlled scenarios:`,
    details: [
      {
        title: 'With your institution',
        desc: 'All information provided under an institutional account is fully accessible to the designated school administrators, who manage roles and access rights.'
      },
      {
        title: 'Third-party service providers',
        desc: 'We share necessary metrics with authorized vendors assisting in our operations, including secure cloud hosting (AWS), database backends, payment gateways, and SMS/Email dispatch tools under strict data processing agreements.'
      },
      {
        title: 'Legal compliance',
        desc: 'If required by court order, law enforcement, or statutory government authorities to protect security, comply with legal obligations, or prevent fraud.'
      }
    ]
  },
  {
    id: 'user-rights',
    title: '6. User rights & control',
    icon: UserCheck,
    content: `We believe in providing full transparency and control over your data. Depending on your role, you have rights to manage your personal data:`,
    rights: [
      {
        title: 'Access & rectification',
        desc: 'You can request to view and correct inaccuracies in your personal profile. For student/academic records, corrections are managed directly by your school administrator.'
      },
      {
        title: 'Data portability',
        desc: 'School administrators can export student, staff, and transaction data in structured, machine-readable formats (Excel/CSV) at any time.'
      },
      {
        title: 'Deletion & erasure',
        desc: 'You can request account deletion. Please note that academic records associated with an active enrollment are retained as required by local educational boards.'
      },
      {
        title: 'Notification preferences',
        desc: 'You can manage email, SMS, and push notification preferences inside your account profile dashboard settings.'
      }
    ]
  },
  {
    id: 'children-privacy',
    title: "7. Children's privacy",
    icon: Shield,
    content: `Given that our platform manages student profiles under 18, we adhere strictly to child privacy regulations, including the Digital Personal Data Protection (DPDP) Act in India and COPPA guidelines.

Student accounts are created solely at the direction and with the authorization of the respective educational institution and/or their parents or legal guardians. 

We do not collect personal information from minors independently. Parents and legal guardians retain the right to review their child's information, request corrections, or request deletion by coordinating with the school administration.`
  },
  {
    id: 'cookies',
    title: '8. Cookies & tracking',
    icon: Globe,
    content: `We use cookies, tokens, and local storage technologies to keep you securely logged in, remember dashboard preferences, and understand website performance.`,
    features: [
      {
        title: 'Essential session cookies',
        desc: 'Required for secure authentication and navigating the dashboard without constantly re-entering login credentials.'
      },
      {
        title: 'Performance & analytics',
        desc: 'Anonymized session analysis to identify platform latency, slow-loading assets, and interface interaction rates to refine usability.'
      }
    ]
  },
  {
    id: 'compliance',
    title: '9. Legal & compliance',
    icon: Shield,
    content: `Shiksha Disha is structured to align with global security frameworks and localized Indian rules:`,
    compliancePoints: [
      'Full compliance with Section 43A of the Information Technology Act (India) for reasonable security practices.',
      'Architected in accordance with the Indian Digital Personal Data Protection (DPDP) Act requirements.',
      'Compliant with data residency guidelines, storing all core institutional and student records securely within Indian cloud server zones.'
    ]
  },
  {
    id: 'contact',
    title: '10. Updates & contact information',
    icon: Mail,
    content: `We may revise this Privacy Policy periodically to reflect technological adjustments, legal compliance, or changes in operational workflows. We will notify you of significant changes via email or system-wide dashboard banners.

If you have questions, grievances, or requests regarding this Privacy Policy or your data practices, please reach out to our designated Data Protection Officer:`,
    contactDetails: {
      email: 'support@shikshadisha.com',
      phone: '+91 7 8989-1-4040',
      address: 'Data Protection Officer, Shiksha Disha, 123 Tech Park, Hitech City, Hyderabad, India'
    }
  }
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState('introduction');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedText, setHighlightedText] = useState('');
  const sectionRefs = useRef({});

  // Setup observer to track active section while scrolling
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    };

    const handleIntersect = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);

    SECTIONS.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
        sectionRefs.current[section.id] = element;
      }
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100; // offset for the sticky navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(id);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredSections = SECTIONS.filter(section => {
    const matchesSearch = section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      section.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="flex min-h-screen flex-col bg-surface-alt">
      <Navbar />

      <main className="flex-grow">
        {/* Banner Section */}
        <section className="relative overflow-hidden border-b border-line bg-white py-16 sm:py-20">
          {/* Soft orange wash */}
          <div className="absolute inset-0 bg-gradient-to-b from-brand-soft to-white" />

          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-white px-4 py-1.5 text-xs font-bold text-brand-deep"
            >
              <Shield className="h-3.5 w-3.5 text-brand" />
              <span>Trust &amp; security</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              Privacy policy
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-4 max-w-2xl text-base font-medium text-ink-soft sm:text-lg"
            >
              Learn how we manage, protect, and secure your personal and academic data inside the Shiksha Disha portal.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-muted-ink"
            >
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-brand" />
                Last updated: May 18, 2026
              </span>
              <span className="h-1 w-1 rounded-full bg-line-strong hidden sm:inline" />
              <Button
                variant="link"
                size="xs"
                onClick={handlePrint}
                leftIcon={<Download className="h-4 w-4" />}
                className="!text-sm text-brand-text"
              >
                Print / Save PDF
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Interactive Content Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-4">

            {/* Sidebar Table of Contents */}
            <aside className="lg:col-span-1 lg:sticky lg:top-28 lg:self-start hidden lg:block">
              {/* Search Bar */}
              <SearchInput
                placeholder="Search policy..."
                value={searchQuery}
                onValueChange={setSearchQuery}
                className="mb-6"
              />

              <div className="rounded-2xl border border-line-strong bg-white p-4">
                <h3 className="px-3 pt-1 text-xs font-bold text-faint">
                  Sections
                </h3>

                <ul className="mt-3 space-y-1">
                  {SECTIONS.map((section) => {
                    const Icon = section.icon;
                    const isActive = activeSection === section.id;
                    return (
                      <li key={section.id}>
                        <Button
                          variant="ghost"
                          size="sm"
                          fullWidth
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => scrollToSection(section.id)}
                          className={`group !justify-start !gap-3 !rounded-xl !px-3 text-left ${isActive
                            ? '!bg-brand-soft text-brand-deep'
                            : '!font-medium text-ink-soft hover:text-ink'
                            }`}
                        >
                          <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-brand' : 'text-faint group-hover:text-ink-soft'}`} />
                          <span className="truncate">{section.title.split('. ')[1]}</span>
                          <ChevronRight className={`ml-auto h-4 w-4 shrink-0 transition-transform ${isActive ? 'rotate-90 text-brand' : 'text-line-strong'}`} />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Privacy content Area */}
            <div className="lg:col-span-3">
              {/* Search Result Information */}
              {searchQuery && (
                <div className="mb-6 rounded-xl bg-brand-soft border border-brand-tint p-4 text-sm font-medium text-brand-deep">
                  Showing results for <span className="font-bold">&ldquo;{searchQuery}&rdquo;</span>. ({filteredSections.length} sections found)
                </div>
              )}

              <div className="space-y-6">
                <AnimatePresence>
                  {filteredSections.map((section, idx) => {
                    const Icon = section.icon;
                    return (
                      <motion.section
                        key={section.id}
                        id={section.id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                        className="scroll-mt-28 rounded-2xl border border-line-strong bg-white p-6 sm:p-8"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-line pb-5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                              {section.title}
                            </h2>
                            <p className="text-xs text-muted-ink mt-1 font-medium">Shiksha Disha platform policy</p>
                          </div>
                        </div>

                        <div className="mt-5 text-[15px] leading-relaxed text-ink-soft whitespace-pre-line">
                          {section.content}
                        </div>

                        {/* Custom visual rendering based on section variables */}
                        {section.details && (
                          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                            {section.details.map((detail, dIdx) => (
                              <div
                                key={dIdx}
                                className="rounded-xl border border-line-strong bg-surface-alt p-5"
                              >
                                <h4 className="flex items-center gap-2 text-[15px] font-bold text-ink">
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
                                  {detail.title}
                                </h4>
                                <p className="mt-2 text-sm text-muted-ink leading-relaxed">
                                  {detail.desc}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.uses && (
                          <ul className="mt-6 space-y-3">
                            {section.uses.map((use, uIdx) => (
                              <li key={uIdx} className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-mint shrink-0 mt-0.5" />
                                <span className="text-[15px] text-ink-soft">{use}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {section.features && (
                          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            {section.features.map((feat, fIdx) => (
                              <div key={fIdx} className="flex gap-4 p-2">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-mint">
                                  <CheckCircle className="h-5 w-5" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-ink text-[15px]">
                                    {feat.title}
                                  </h4>
                                  <p className="mt-1 text-sm text-muted-ink leading-relaxed">
                                    {feat.desc}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.rights && (
                          <div className="mt-6 space-y-3">
                            {section.rights.map((right, rIdx) => (
                              <div key={rIdx} className="flex gap-4 rounded-xl border border-line-strong p-5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                                  <span className="font-bold text-sm">{rIdx + 1}</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-ink text-[15px]">
                                    {right.title}
                                  </h4>
                                  <p className="mt-1 text-sm text-muted-ink leading-relaxed">
                                    {right.desc}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.compliancePoints && (
                          <ul className="mt-6 space-y-3">
                            {section.compliancePoints.map((point, cIdx) => (
                              <li key={cIdx} className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-mint shrink-0 mt-0.5" />
                                <span className="text-[15px] text-ink-soft">{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {section.contactDetails && (
                          <div className="mt-6 rounded-xl bg-brand-soft border border-brand-tint p-5 sm:p-6">
                            <h4 className="text-base font-bold text-ink">Data protection officer contacts</h4>
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                              <div>
                                <span className="block text-[13px] font-bold text-ink-soft">Support email</span>
                                <a href={`mailto:${section.contactDetails.email}`} className="mt-1 block text-[15px] font-bold text-brand hover:text-brand-deep hover:underline">
                                  {section.contactDetails.email}
                                </a>
                              </div>
                              <div>
                                <span className="block text-[13px] font-bold text-ink-soft">Escalation hotline</span>
                                <span className="mt-1 block text-[15px] font-bold text-ink">
                                  {section.contactDetails.phone}
                                </span>
                              </div>
                              <div className="sm:col-span-2 mt-2">
                                <span className="block text-[13px] font-bold text-ink-soft">Mailing address</span>
                                <span className="mt-1 block text-ink-soft leading-relaxed">
                                  {section.contactDetails.address}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.section>
                    );
                  })}
                </AnimatePresence>

                {filteredSections.length === 0 && (
                  <div className="rounded-2xl border border-line-strong bg-white">
                    <DishuEmpty
                      title="No sections found"
                      message={`We couldn't find any policy sections matching your search. Try keywords like "data", "encryption" or "cookie".`}
                      action={
                        <Button size="sm" onClick={() => setSearchQuery('')}>
                          Reset search
                        </Button>
                      }
                    />
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
