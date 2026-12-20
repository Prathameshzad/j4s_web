'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/component/Navbar';
import Footer from '@/components/landing/Footer';
import { DishuEmpty } from '@/components/Dishu';
import { Button, SearchInput } from '@/component/ui/CustomUI';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  UserCheck,
  CreditCard,
  AlertTriangle,
  HelpCircle,
  Terminal,
  ShieldCheck,
  Scale,
  BookOpen,
  Calendar,
  CheckCircle,
  Mail,
  ChevronRight,
  Download,
  Flame
} from 'lucide-react';

const SECTIONS = [
  {
    id: 'agreement',
    title: '1. Agreement & eligibility',
    icon: FileText,
    content: `Welcome to Shiksha Disha. These Terms & Conditions ("Terms", "Agreement") constitute a legally binding agreement between Shiksha Disha ("we," "our," or "us") and you, whether personally or on behalf of the educational institution you represent ("you", "Institution", "User").

By accessing or using our Services, you agree that you have read, understood, and agree to be bound by all of these Terms. If you do not agree with all of these terms, you are explicitly prohibited from using the platform and must discontinue use immediately.

To represent an institution and configure account levels, you must be a legally authorized administrator with the capacity to enter into binding agreements on behalf of your school, college, or university.`
  },
  {
    id: 'accounts',
    title: '2. Registration & account security',
    icon: UserCheck,
    content: `Access to our academic management dashboard requires registration. Educational institutions create a tenant space, under which accounts for Administrators, Teachers, Parents, and Students are provisioned.`,
    rules: [
      {
        title: 'Information accuracy',
        desc: 'You must provide accurate, current, and complete registration details. You agree to update this information immediately to keep it accurate.'
      },
      {
        title: 'Credentials protection',
        desc: 'You are responsible for safeguarding your account username, passwords, and security tokens. Any actions executed through your account are deemed your authorized actions.'
      },
      {
        title: 'Institutional mandate',
        desc: 'Administrators are solely responsible for verifying the identity of staff members and students before issuing invitation tokens or creating logins.'
      },
      {
        title: 'Unauthorized access notification',
        desc: 'You must notify our technical support team immediately at support@shikshadisha.com upon detecting any breach of security or unauthorized access.'
      }
    ]
  },
  {
    id: 'saas-license',
    title: '3. SaaS license & subscriptions',
    icon: ShieldCheck,
    content: `Subject to compliance with these Terms and receipt of due subscription fees, Shiksha Disha grants you a non-exclusive, non-transferable, revocable license to access and use our cloud-based educational management application.`,
    guidelines: [
      'The license is configured strictly for your registered educational institution; sharing credentials with external tutoring networks or affiliated branches without separate subscriptions is prohibited.',
      'You may not copy, reverse-engineer, modify, decompile, or extract the source code of our web or mobile interfaces.',
      'Shiksha Disha retains all proprietary intellectual property rights, database structures, and platform designs.',
      'Subject to active subscription standing, we guarantee standard data storage quotas and cloud accessibility to institutional databases.'
    ]
  },
  {
    id: 'acceptable-use',
    title: '4. Acceptable use policy',
    icon: AlertTriangle,
    content: `To ensure a secure environment for parents, teachers, and students, all users must adhere to strict acceptable conduct guidelines when interacting with our portal.`,
    rules: [
      {
        title: 'Prohibited actions',
        desc: 'Do not upload, publish, or transmit any student data, homework files, or messages that contain malicious code, viruses, or defamatory, harassing, or legally obscene content.'
      },
      {
        title: 'System protection',
        desc: 'Do not attempt to compromise system integrity, execute DDoS actions, perform SQL injections, bypass database role isolation, or scan system vulnerabilities.'
      },
      {
        title: 'No bulk scraping',
        desc: 'You are prohibited from using automated web scrapers, bots, spider tools, or data mining software to systematically extract profiles or educational content.'
      },
      {
        title: 'Accurate representation',
        desc: 'Do not impersonate other teachers, institutional administrators, students, parents, or misrepresent school authorizations.'
      }
    ]
  },
  {
    id: 'ip-rights',
    title: '5. Intellectual property rights',
    icon: BookOpen,
    content: `Our intellectual property structure is designed to fully protect both our proprietary systems and your school's data assets.`,
    details: [
      {
        title: 'Shiksha Disha property',
        desc: 'All source code, platform databases, visual layout systems, brand logos, custom vector graphics, and copywriting text remain the exclusive property of Shiksha Disha, protected by Indian and International trademark and copyright laws.'
      },
      {
        title: 'Your school data ownership',
        desc: 'Your institution retains absolute ownership of all content, grades, attendance reports, student names, fees transactions, and communication logs uploaded to your isolated database tenant. We hold no ownership claims over your proprietary records.'
      },
      {
        title: 'Limited access consent',
        desc: 'You grant us a limited, secure, system-level right to host, store, index, back up, and format your school data solely to deliver the requested Services to your users.'
      }
    ]
  },
  {
    id: 'billing-fees',
    title: '6. Fees, billing & refunds',
    icon: CreditCard,
    content: `Use of the Shiksha Disha academic management platform is subject to the pricing structures defined in your separate subscription invoice order sheet.`,
    guidelines: [
      'Billing Cycles: Subscription fees are billed in advance on a monthly, quarterly, or annual basis depending on your selected billing profile.',
      'Automatic Renewals: Subscriptions will renew automatically under the same pricing terms unless formally terminated in writing at least 30 days prior to the expiration of the current cycle.',
      'Late Payments: We reserve the right to temporarily restrict dashboard database write access or suspend logins if invoice payments remain overdue for more than 15 calendar days.',
      'Taxes: All fee amounts quoted on invoice orders are exclusive of standard Goods and Services Tax (GST) requirements, which will be computed at checkout.',
      'Refund Policy: Due to the high cloud-infrastructure provisioning cost of isolated database systems, all subscription fee payments are non-refundable.'
    ]
  },
  {
    id: 'sla-uptime',
    title: '7. Service levels (SLA) & uptime',
    icon: Terminal,
    content: `We strive to provide a highly reliable, high-speed experience to keep your school operating smoothly.`,
    features: [
      {
        title: 'Uptime target',
        desc: 'We target a 99.9% uptime availability rate for the cloud portal, calculated monthly, excluding scheduled maintenance intervals.'
      },
      {
        title: 'Scheduled maintenance',
        desc: 'Routine database tuning, security patches, and interface updates are scheduled between 12:00 AM and 04:00 AM IST to minimize impact, with 48-hour prior banner warnings.'
      },
      {
        title: 'Emergency downtime',
        desc: 'In extreme security threat conditions (e.g. database intrusion threats), we reserve the right to temporarily suspend access to safeguard institution records.'
      }
    ]
  },
  {
    id: 'termination',
    title: '8. Suspension & termination',
    icon: Flame,
    content: `This agreement remains active while you use the platform or maintain active subscription accounts.`,
    details: [
      {
        title: 'Termination for convenience',
        desc: 'School administrators can request termination at the end of their current billing cycle by emailing support@shikshadisha.com at least 30 days in advance.'
      },
      {
        title: 'Termination for cause',
        desc: 'We reserve the right to terminate or suspend your access immediately, without prior warning, for severe material breaches (e.g. non-payment, database hacking attempts, or uploading illegal content).'
      },
      {
        title: 'Data retrieval grace period',
        desc: 'Upon formal subscription termination, school administrators have a 30-day grace period to export all student details, academic databases, and fee sheets. Following this period, all tenant databases are securely purged.'
      }
    ]
  },
  {
    id: 'disclaimers',
    title: '9. Limitation of liability & disclaimers',
    icon: Scale,
    content: `Please read this section carefully as it limits the legal liabilities of Shiksha Disha.

The Services are provided on an "AS IS" and "AS AVAILABLE" basis. We disclaim all warranties of any kind, whether express or implied, including fitness for a particular academic requirement, uninterrupted operations, or absence of localized network latency.

To the maximum extent permitted by applicable law, in no event shall Shiksha Disha or its parent entity be liable for any indirect, incidental, punitive, or consequential damages, or any loss of profits, records, or educational operational delays.

Our total aggregate liability for all claims arising out of or relating to this Agreement is strictly limited to the actual amount paid by your institution to us during the twelve (12) months preceding the event giving rise to liability.`
  },
  {
    id: 'governing-law',
    title: '10. Governing law & dispute resolution',
    icon: Scale,
    content: `These Terms and Conditions shall be governed by, interpreted, and construed in accordance with the laws of India. 

Any dispute, conflict, or claim arising out of or in connection with these Terms, including validity, breach, or termination, shall be subject to exclusive mediation and arbitration.

The place of arbitration and legal jurisdiction shall be Hyderabad, Telangana, India, and court proceedings shall be heard in the competent courts of Hyderabad.`
  },
  {
    id: 'modifications',
    title: '11. Modifications & support channels',
    icon: HelpCircle,
    content: `We reserve the right to update or modify these Terms & Conditions at any time. Major modifications will be communicated with prominent banners on the administrator dashboard. Continued usage of the portal following updates indicates your acceptance.

For general policy queries, technical assistance, or institutional order modifications, please utilize our formal channels:`,
    contactDetails: {
      email: 'support@shikshadisha.com',
      phone: '+91 7 8989-1-4040',
      address: 'Legal Operations Division, Shiksha Disha, 123 Tech Park, Hitech City, Hyderabad, India'
    }
  }
];

export default function TermsAndConditions() {
  const [activeSection, setActiveSection] = useState('agreement');
  const [searchQuery, setSearchQuery] = useState('');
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
              <FileText className="h-3.5 w-3.5 text-brand" />
              <span>Service legal agreement</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              Terms &amp; conditions
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-4 max-w-2xl text-base font-medium text-ink-soft sm:text-lg"
            >
              Please read these terms and conditions carefully before creating user accounts or using the academic dashboard.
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
                placeholder="Search terms..."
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

            {/* Terms content Area */}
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
                            <p className="text-xs text-muted-ink mt-1 font-medium">Shiksha Disha platform terms</p>
                          </div>
                        </div>

                        <div className="mt-5 text-[15px] leading-relaxed text-ink-soft whitespace-pre-line">
                          {section.content}
                        </div>

                        {/* Custom visual rendering based on section variables */}
                        {section.rules && (
                          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                            {section.rules.map((rule, rIdx) => (
                              <div
                                key={rIdx}
                                className="rounded-xl border border-line-strong bg-surface-alt p-5"
                              >
                                <h4 className="flex items-center gap-2 text-[15px] font-bold text-ink">
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
                                  {rule.title}
                                </h4>
                                <p className="mt-2 text-sm text-muted-ink leading-relaxed">
                                  {rule.desc}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.guidelines && (
                          <ul className="mt-6 space-y-3">
                            {section.guidelines.map((guideline, gIdx) => (
                              <li key={gIdx} className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-mint shrink-0 mt-0.5" />
                                <span className="text-[15px] text-ink-soft">{guideline}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {section.details && (
                          <div className="mt-6 space-y-3">
                            {section.details.map((detail, dIdx) => (
                              <div key={dIdx} className="flex gap-4 rounded-xl border border-line-strong p-5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                                  <span className="font-bold text-sm">{dIdx + 1}</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-ink text-[15px]">
                                    {detail.title}
                                  </h4>
                                  <p className="mt-1 text-sm text-muted-ink leading-relaxed">
                                    {detail.desc}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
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

                        {section.contactDetails && (
                          <div className="mt-6 rounded-xl bg-brand-soft border border-brand-tint p-5 sm:p-6">
                            <h4 className="text-base font-bold text-ink">Legal &amp; compliance contacts</h4>
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                              <div>
                                <span className="block text-[13px] font-bold text-ink-soft">Support desk</span>
                                <a href={`mailto:${section.contactDetails.email}`} className="mt-1 block text-[15px] font-bold text-brand hover:text-brand-deep hover:underline">
                                  {section.contactDetails.email}
                                </a>
                              </div>
                              <div>
                                <span className="block text-[13px] font-bold text-ink-soft">Corporate phone</span>
                                <span className="mt-1 block text-[15px] font-bold text-ink">
                                  {section.contactDetails.phone}
                                </span>
                              </div>
                              <div className="sm:col-span-2 mt-2">
                                <span className="block text-[13px] font-bold text-ink-soft">Postal headquarters</span>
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
                      message={`We couldn't find any terms sections matching your search. Try keywords like "billing", "arbitration" or "suspension".`}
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
