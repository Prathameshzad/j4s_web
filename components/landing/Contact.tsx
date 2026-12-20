'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Sparkles } from 'lucide-react';
import { Button, Field, Input, Textarea, IconTile } from '@/component/ui/CustomUI';
import { useState } from 'react';
import toast from 'react-hot-toast';


export default function Contact() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      toast.success('Message sent successfully! We will get back to you soon.');
      (e.target as HTMLFormElement).reset();
    }, 1500);
  };

  return (
    <section id="contact" className="py-24 bg-white overflow-hidden relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">

        <div className="grid grid-cols-1 gap-12 lg:gap-16 lg:grid-cols-12 items-center">

          {/* Info side */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-text"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              <span>Get in touch</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              Let&apos;s scale your <br />
              <span className="text-brand">school together</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-5 text-base font-medium text-ink-soft leading-relaxed sm:text-lg"
            >
              Have questions about pricing, features, onboarding, or want to schedule a custom demo?
              Our team is ready to assist you.
            </motion.p>

            <div className="mt-10 space-y-6">
              {[
                {
                  icon: Mail,
                  title: "Email us",
                  detail: "support@shikshadisha.com",
                },
                {
                  icon: Phone,
                  title: "Call us",
                  detail: "+91  7 8989 1 4040",
                },
                {
                  icon: MapPin,
                  title: "Visit us",
                  detail: "547 Guruwar Peth Near Gauri Ali, Pune, Maharashtra, India",
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-4 group"
                >
                  <IconTile icon={item.icon} accent="orange" size="md" className="shrink-0" />
                  <div>
                    <h4 className="text-xs font-medium text-muted-ink">{item.title}</h4>
                    <p className="text-[15px] font-bold text-ink mt-0.5 group-hover:text-brand transition-colors duration-200">
                      {item.detail}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Form side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 rounded-2xl border border-line-strong bg-white p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Your name">
                  <Input type="text" required placeholder="John Doe" />
                </Field>

                <Field label="School / institute name">
                  <Input type="text" required placeholder="e.g. Modern High School" />
                </Field>
              </div>

              <Field label="Email address">
                <Input type="email" required placeholder="name@school.com" />
              </Field>

              <Field label="Message details">
                <Textarea
                  required
                  rows={4}
                  className="resize-none"
                  placeholder="How can we help your institute?"
                />
              </Field>

              <Button
                type="submit"
                loading={loading}
                fullWidth
                rightIcon={<Send className="h-4 w-4" />}
              >
                {loading ? 'Sending request...' : 'Send message'}
              </Button>
            </form>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
