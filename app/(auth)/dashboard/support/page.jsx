'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { LifeBuoy, Send, Phone, Mail, MessageSquareText, ChevronDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  Button, Input, Textarea, Field, Card, CardHeader, CardTitle,
  CardDescription, CardContent, Badge, Select, IconTile, Skeleton
} from '@/component/ui/CustomUI';
import { useAuth } from '@/app/context/AuthContext';
import axiosClient from '@/lib/axiosClient';
import { DishuEmpty } from '@/components/Dishu';

const SUPPORT_PHONE = '+917898914040';
const SUPPORT_PHONE_LABEL = '+91 78989 14040';
const SUPPORT_EMAIL = 'support@shikshadisha.com';

const SUBJECT_MAX = 150;
const MESSAGE_MAX = 5000;

const CATEGORY = {
  TECHNICAL: 'App & technical',
  ACADEMIC: 'Classes & study',
  FEES: 'Fees & payments',
  ADMISSION: 'Admission',
  GENERAL: 'General feedback',
  OTHER: 'Something else',
};

const PRIORITY = {
  LOW: 'Take your time',
  MEDIUM: 'Standard',
  HIGH: 'Important',
  URGENT: 'Needs action now',
};

const STATUS = {
  OPEN: { label: 'Open', variant: 'sun' },
  IN_PROGRESS: { label: 'In progress', variant: 'sky' },
  RESOLVED: { label: 'Resolved', variant: 'mint' },
  CLOSED: { label: 'Closed', variant: 'neutral' },
};

const EMPTY_FORM = { subject: '', message: '', category: 'TECHNICAL', priority: 'LOW' };

function TicketCard({ ticket }) {
  const [open, setOpen] = useState(false);
  const status = STATUS[ticket.status] || { label: ticket.status, variant: 'neutral' };
  const replies = ticket.responses || [];
  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={status.variant}>{status.label}</Badge>
              <span className="text-xs text-muted-ink">{CATEGORY[ticket.category] || ticket.category}</span>
            </div>
            <h4 className="mt-3 text-base font-bold text-ink leading-snug">{ticket.subject}</h4>
            <p className={`mt-1 text-sm text-ink-soft leading-relaxed whitespace-pre-wrap break-words ${open ? '' : 'line-clamp-2'}`}>{ticket.message}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs font-medium text-muted-ink">#{ticket.id.substring(0, 8).toUpperCase()}</p>
            <p className="mt-1 text-xs text-muted-ink">
              {new Date(ticket.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>

        {(replies.length > 0 || ticket.message.length > 160) && (
          <Button
            variant="link"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            rightIcon={<ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />}
            className="mt-3 !font-medium"
          >
            {open ? 'Show less' : replies.length > 0 ? `Show ${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}` : 'Read more'}
          </Button>
        )}

        {open && replies.length > 0 && (
          <ul className="mt-4 space-y-3 border-t border-line pt-4">
            {replies.map((r) => (
              <li key={r.id} className="rounded-xl bg-surface-alt px-4 py-3">
                <p className="text-xs font-bold text-ink">
                  {r.user?.name || 'Support'}
                  <span className="ml-2 font-normal text-muted-ink">{new Date(r.createdAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                </p>
                <p className="mt-1 text-sm text-ink-soft whitespace-pre-wrap break-words">{r.message}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default function SupportPage() {
  const { selectedProfile } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const fetchMyTickets = useCallback(async () => {
    try {
      const res = await axiosClient.get('/support/my-tickets');
      if (res.data.success) setTickets(res.data.data);
    } catch (err) {
      console.error('Failed to fetch tickets', err);
      toast.error('Could not load your tickets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchMyTickets, 0);
    return () => clearTimeout(t);
  }, [selectedProfile, fetchMyTickets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const subject = formData.subject.trim();
    const message = formData.message.trim();
    if (!subject || !message) {
      toast.error('Add a short summary and describe the problem');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosClient.post('/support/ticket', { ...formData, subject, message });
      if (!res.data.success) throw new Error(res.data.message);
      setTickets((list) => [res.data.data, ...list]);
      setFormData(EMPTY_FORM);
      toast.success('Ticket sent. Our team will get back to you.');
    } catch (err) {
      console.error('Failed to submit ticket', err);
      toast.error(err?.response?.data?.message || err?.message || 'Could not send your ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const openCount = tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <IconTile icon={LifeBuoy} accent="sky" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-ink leading-tight">Help &amp; support</h1>
          <p className="text-[15px] text-muted-ink">Tell us what went wrong and we&apos;ll get back to you.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle>Raise a ticket</CardTitle>
              <CardDescription>Your ticket goes straight to the Shiksha Disha support team.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field label="What's this about?">
                    <Select
                      value={formData.category}
                      onValueChange={(val) => setFormData({ ...formData, category: val })}
                      placeholder="Select topic"
                      options={Object.entries(CATEGORY).map(([value, label]) => ({ value, label }))}
                    />
                  </Field>
                  <Field label="How urgent is it?">
                    <Select
                      value={formData.priority}
                      onValueChange={(val) => setFormData({ ...formData, priority: val })}
                      placeholder="Select priority"
                      options={Object.entries(PRIORITY).map(([value, label]) => ({ value, label }))}
                    />
                  </Field>
                </div>

                <Field label="Short summary" required hint={`${formData.subject.length}/${SUBJECT_MAX}`}>
                  <Input
                    placeholder="e.g. I can't see my timetable"
                    value={formData.subject}
                    maxLength={SUBJECT_MAX}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                  />
                </Field>

                <Field label="What happened?" required>
                  <Textarea
                    placeholder="Tell us what you were doing and what went wrong."
                    value={formData.message}
                    maxLength={MESSAGE_MAX}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    className="min-h-[160px]"
                  />
                </Field>

                <Button type="submit" loading={submitting} leftIcon={<Send size={18} />} className="w-full sm:w-auto px-6">
                  Send ticket
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <MessageSquareText size={18} className="text-sky" />
                Your tickets
              </h2>
              {tickets.length > 0 && (
                <Badge variant="neutral">{openCount > 0 ? `${openCount} open` : `${tickets.length} total`}</Badge>
              )}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
              </div>
            ) : tickets.length === 0 ? (
              <Card>
                <DishuEmpty title="No tickets yet" message="Tickets you raise will show up here with their status." />
              </Card>
            ) : (
              <div className="space-y-4">
                {tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Need it sorted now?</CardTitle>
              <CardDescription>Call or email us directly.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <a href={`tel:${SUPPORT_PHONE}`} className="flex items-center gap-4 rounded-xl p-2 -mx-2 hover:bg-surface-alt transition-colors">
                <IconTile icon={Phone} accent="sky" size="md" />
                <span className="min-w-0">
                  <span className="block text-xs text-muted-ink">Call support</span>
                  <span className="block text-[15px] font-bold text-ink">{SUPPORT_PHONE_LABEL}</span>
                </span>
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="flex items-center gap-4 rounded-xl p-2 -mx-2 hover:bg-surface-alt transition-colors">
                <IconTile icon={Mail} accent="sky" size="md" />
                <span className="min-w-0">
                  <span className="block text-xs text-muted-ink">Email us</span>
                  <span className="block text-[15px] font-bold text-ink break-all">{SUPPORT_EMAIL}</span>
                </span>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
