'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, ArrowRight, ShieldCheck, DollarSign, Activity, Headphones, Sparkles } from 'lucide-react';
import { Button } from '@/component/ui/CustomUI';
import Link from 'next/link';

export default function PricingContact() {
  return (
    <section id="pricing" className="py-24 bg-surface-alt relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-white px-4 py-1.5 text-xs font-bold text-brand-deep"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>Pricing</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
          >
            Flexible &amp; scalable plans <br />
            <span className="text-brand">without hidden surprise fees</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-base font-medium text-ink-soft sm:text-lg"
          >
            Education needs are unique. We avoid rigid tables and offer custom structures
            tailored strictly to your institute size.
          </motion.p>
        </div>

        {/* Pricing layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Card 1: commitments */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 rounded-2xl border border-line-strong bg-white p-7 lg:p-10 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-2xl font-bold tracking-tight text-ink">
                Our pricing commitments
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-ink max-w-xl">
                We believe top-tier management portals should not break your budget. Our models ensure
                you scale without facing heavy monthly subscriptions.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  {
                    icon: DollarSign,
                    title: "Affordable pricing",
                    text: "The most economical enterprise-grade educational suite in India.",
                    chip: "bg-mint-soft text-mint"
                  },
                  {
                    icon: ShieldCheck,
                    title: "No hidden charges",
                    text: "Absolutely zero onboarding, setup, or annual maintenance surprise fees.",
                    chip: "bg-sky-soft text-sky"
                  },
                  {
                    icon: Activity,
                    title: "Scalable model",
                    text: "Pay dynamically based on the features you adopt and active student count.",
                    chip: "bg-grape-soft text-grape"
                  },
                  {
                    icon: Headphones,
                    title: "24/7 dedicated support",
                    text: "Full priority chat and call assistance for admins and teaching staff.",
                    chip: "bg-brand-soft text-brand"
                  }
                ].map((item, index) => (
                  <div key={index} className="flex gap-4">
                    <div className={`flex-shrink-0 h-10 w-10 rounded-xl flex items-center justify-center ${item.chip}`}>
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-[15px] font-bold text-ink">{item.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted-ink">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 p-5 rounded-2xl bg-brand-soft border border-brand-tint flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm font-medium text-brand-deep leading-normal max-w-md">
                Starting a new coaching center or high school? Contact us directly to claim your
                exclusive newly-established institute discount.
              </p>
              <Link href="#contact" className="shrink-0 text-sm font-bold text-brand flex items-center gap-1 hover:text-brand-deep transition-colors">
                Claim offer <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Card 2: orange CTA card */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-brand p-7 lg:p-10 flex flex-col justify-between"
          >
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -left-10 -bottom-20 h-48 w-48 rounded-full bg-brand-deep/30" />

            <div className="relative">
              <h3 className="text-2xl font-bold tracking-tight text-white mb-2">
                Let&apos;s discuss!
              </h3>
              <p className="text-sm leading-relaxed text-white/85">
                Request a quick features walk-through demo or ask for a customized pricing proposal.
              </p>

              <div className="mt-8 space-y-3">
                <div className="p-4 rounded-xl bg-white/15 border border-white/20 hover:bg-white/20 transition-colors flex items-center gap-4 cursor-pointer">
                  <div className="h-10 w-10 rounded-xl bg-white text-brand flex items-center justify-center">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white/80">Write to us</p>
                    <p className="text-[15px] font-bold text-white">support@shikshadisha.com</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/15 border border-white/20 hover:bg-white/20 transition-colors flex items-center gap-4 cursor-pointer">
                  <div className="h-10 w-10 rounded-xl bg-white text-brand flex items-center justify-center">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white/80">Call sales team</p>
                    <p className="text-[15px] font-bold text-white">+91 7 8989-1-4040</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative mt-10 space-y-3">
              <Button
                render={<Link href="#contact" />}
                className="w-full h-12 bg-white hover:bg-brand-soft text-brand-deep rounded-xl font-bold text-[15px] flex items-center justify-center gap-2"
              >
                Request a free demo
                <ArrowRight className="w-4 h-4" />
              </Button>

              <p className="text-center text-xs font-medium text-white/80 block">
                Typically responds in under 2 hours
              </p>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
