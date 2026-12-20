'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { Quote } from 'lucide-react';
import { useRef } from 'react';

export default function QuoteSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  // Connect scroll to section dimensions to trigger subtle parallax shifts
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  const yText = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const scaleQuote = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1.05, 0.95]);

  return (
    <section
      ref={sectionRef}
      className="bg-brand py-20 sm:py-28 relative overflow-hidden flex items-center justify-center"
    >
      {/* Two translucent circles (welcome-card style) */}
      <motion.div
        style={{ scale: scaleQuote }}
        className="pointer-events-none absolute -top-[30%] -left-[10%] w-[45%] aspect-square bg-white/10 rounded-full"
      />
      <motion.div
        style={{ scale: scaleQuote }}
        className="pointer-events-none absolute -bottom-[35%] -right-[10%] w-[50%] aspect-square bg-brand-deep/30 rounded-full"
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-white/15 p-4 rounded-2xl border border-white/20">
            <Quote className="h-8 w-8 text-white" />
          </div>
        </motion.div>

        <motion.blockquote
          style={{ y: yText }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-snug px-2 sm:px-10 select-none"
        >
          &ldquo;Technology is just a tool. In terms of getting the kids working together and motivating them, the teacher is the most important.&rdquo;
        </motion.blockquote>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10"
        >
          <div className="h-1 w-16 bg-white/30 mx-auto rounded-full mb-5" />
          <p className="text-white font-bold text-sm sm:text-base">
            Bill Gates
          </p>
          <p className="text-sm text-white/80 font-medium mt-1">
            Co-founder, Microsoft
          </p>
        </motion.div>
      </div>
    </section>
  );
}
