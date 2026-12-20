'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { getMediaUrl } from '@/utils/media';
import {
  User, Mail, Phone, Briefcase, GraduationCap,
  Users, MapPin, Calendar, Camera, BookOpen, Clock,
  LifeBuoy, Send, ShieldCheck, Star, Sparkles, Building,
  ArrowRight, CreditCard, ClipboardCheck, MessageSquare,
  Shield, Info, ChevronRight
} from 'lucide-react';
import {
  Card, Button, Badge, Avatar, AvatarFallback, AvatarImage, UserAvatar,
  IconTile, LoadingState, Field, Input, Textarea, Select
} from '@/component/ui/CustomUI';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { DishuEmpty } from '@/components/Dishu';

export default function MyProfile() {
  const { token, selectedProfile, loading: authLoading, displayName } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Support Form State
  const [supportData, setSupportData] = useState({
    subject: '',
    message: '',
    category: 'TECHNICAL',
    priority: 'LOW'
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token && selectedProfile) {
      fetchProfile();
    }
  }, [token, selectedProfile]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-selected-user-id': selectedProfile.userId,
          'x-selected-role': selectedProfile.role
        }
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.data);
      } else {
        toast.error(data.message || 'Failed to fetch profile');
      }
    } catch (error) {
      console.error('Failed to fetch profile', error);
      toast.error('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support/ticket`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'x-selected-user-id': selectedProfile.userId,
          'x-selected-role': selectedProfile.role
        },
        body: JSON.stringify(supportData)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Support ticket submitted!');
        setSupportData({ subject: '', message: '', category: 'TECHNICAL', priority: 'LOW' });
      }
    } catch (err) {
      toast.error('Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return <LoadingState message="Loading profile..." className="h-[70vh]" />;
  }

  const isTeacher = profile?.type === 'teacher';
  const isParent = profile?.type === 'parent';
  const isStudent = profile?.type === 'student';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto py-6 px-4 space-y-8 mb-20"
    >
      {/* Profile Header */}
      <div className="relative overflow-hidden rounded-2xl bg-brand p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute right-24 -bottom-20 h-40 w-40 rounded-full bg-brand-deep/30" />

        <div className="relative flex flex-col md:flex-row items-center md:items-end gap-6">
          <div className="relative">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-white p-1.5">
              <Avatar className="w-full h-full rounded-xl border-none">
                <AvatarImage src={getMediaUrl(profile?.basicDetails?.avatarUrl)} />
                <AvatarFallback className="bg-brand-soft text-brand-deep text-4xl font-bold">
                  {profile?.basicDetails?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="absolute -bottom-2 -right-2 p-2 bg-white rounded-xl text-brand border border-line-strong">
              {isTeacher ? <Briefcase size={18} /> : (isStudent ? <GraduationCap size={18} /> : <Users size={18} />)}
            </div>
          </div>

          <div className="text-center md:text-left flex-1 min-w-0">
            <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {profile?.basicDetails?.name}
              </h1>
              <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {selectedProfile?.role}
              </span>
            </div>
            <p className="text-white/85 font-medium flex items-center justify-center md:justify-start gap-2 text-sm">
              <Building size={16} className="text-white" />
              {profile?.basicDetails?.instituteName}
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-4 bg-white/15 p-4 rounded-2xl">
            <div className="text-center px-4 border-r border-white/20">
              <p className="text-xs font-medium text-white/80 mb-1">Status</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span className="text-xs font-bold text-white">Active</span>
              </div>
            </div>
            <div className="text-center px-4">
              <p className="text-xs font-medium text-white/80 mb-1">Member since</p>
              <span className="text-xs font-bold text-white">2024</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Basic Info Column */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-base font-bold text-ink flex items-center gap-2 px-1">
            <Info size={16} className="text-brand" /> Contact details
          </h3>
          <Card className="p-5 space-y-5">
            <InfoItem icon={Mail} label="Email" value={profile?.basicDetails?.email || 'N/A'} color="orange" />
            <InfoItem icon={Phone} label="Phone" value={profile?.basicDetails?.phone || 'N/A'} color="blue" />
            {profile?.basicDetails?.whatsappNo && (
              <InfoItem icon={MessageSquare} label="WhatsApp" value={profile?.basicDetails?.whatsappNo} color="green" />
            )}
            <InfoItem icon={Shield} label="Verification" value="Verified User" color="purple" />
          </Card>

          {isTeacher && (
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Experience" value={`${profile?.basicDetails?.experience || 0} Years`} />
              <StatCard label="Blood group" value={profile?.basicDetails?.bloodGroup || 'N/A'} />
            </div>
          )}

          {isStudent && (
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Roll no" value={profile?.basicDetails?.rollNumber || '---'} />
              <StatCard label="Gender" value={profile?.basicDetails?.gender || 'N/A'} />
            </div>
          )}
        </div>

        {/* Detailed Info Column */}
        <div className="lg:col-span-8 space-y-8">

          {/* TEACHER: Assigned Classes */}
          {isTeacher && (
            <section className="space-y-4">
              <h3 className="text-base font-bold text-ink px-1">My classes</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile?.classes?.length > 0 ? profile.classes.map((c, i) => (
                  <Card key={i} className="p-5 hover:border-line-strong transition-colors group">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="neutral">{c.board || 'CBSE'}</Badge>
                      <span className="text-xs font-bold text-brand-deep">{c.medium || 'English'}</span>
                    </div>
                    <h4 className="text-base font-bold text-ink group-hover:text-brand transition-colors">{c.name}</h4>
                  </Card>
                )) : (
                  <Card className="col-span-full">
                    <DishuEmpty size={72} title="No classes yet" message="Classes assigned to you will show up here." />
                  </Card>
                )}
              </div>
            </section>
          )}

          {/* STUDENT: Academic Profile */}
          {isStudent && (
            <section className="space-y-4">
              <h3 className="text-base font-bold text-ink px-1">Academic profile</h3>
              <Card className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[13px] font-bold text-ink-soft">Current class</p>
                    <p className="text-3xl font-bold text-ink leading-none">{profile?.basicDetails?.className}</p>
                    <div className="flex items-center gap-2 pt-3">
                      <Badge variant="success">Active student</Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-muted-ink mb-1">Roll number</p>
                      <p className="text-sm font-bold text-ink">{profile?.basicDetails?.rollNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-ink mb-1">Blood group</p>
                      <p className="text-sm font-bold text-ink">{profile?.basicDetails?.bloodGroup || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-ink mb-1">D.O.B</p>
                      <p className="text-sm font-bold text-ink">
                        {profile?.basicDetails?.dateOfBirth ? new Date(profile.basicDetails.dateOfBirth).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-ink mb-1">Admission status</p>
                      <p className="text-sm font-bold text-mint">Confirmed</p>
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {/* PARENT: Linked Children */}
          {isParent && (
            <section className="space-y-4">
              <h3 className="text-base font-bold text-ink px-1">Linked children</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile?.children?.length > 0 ? profile.children.map((child, i) => (
                  <Card key={i} className="p-5 hover:border-line-strong transition-colors group">
                    <div className="flex items-center gap-4 mb-5">
                      <UserAvatar name={child.name || ''} size={48} shape="tile" />
                      <div>
                        <p className="text-xs text-muted-ink mb-0.5">Student</p>
                        <h4 className="text-base font-bold text-ink">{child.name}</h4>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 bg-surface-alt rounded-xl">
                        <span className="text-xs text-muted-ink">Class</span>
                        <span className="text-xs font-bold text-ink">{child.className}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-surface-alt rounded-xl">
                        <span className="text-xs text-muted-ink">Roll no</span>
                        <span className="text-xs font-bold text-ink">#{child.rollNumber || '---'}</span>
                      </div>
                    </div>
                  </Card>
                )) : (
                  <Card className="col-span-full">
                    <DishuEmpty size={72} title="No linked children yet" message="Student profiles linked to your account will show up here." />
                  </Card>
                )}
              </div>
            </section>
          )}

          {/* Support Ticket Section */}
          <section className="space-y-4">
            <h3 className="text-base font-bold text-ink px-1">Need assistance?</h3>
            <Card className="p-6">
              <form onSubmit={handleSupportSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field label="Category">
                    <Select
                      value={supportData.category}
                      onValueChange={(val) => setSupportData({ ...supportData, category: val })}
                      options={[
                        { value: 'TECHNICAL', label: 'Technical Issue' },
                        { value: 'ACADEMIC', label: 'Academic Support' },
                        { value: 'FEES', label: 'Fee Related' },
                        { value: 'GENERAL', label: 'General Help' },
                      ]}
                    />
                  </Field>
                  <Field label="Priority">
                    <Select
                      value={supportData.priority}
                      onValueChange={(val) => setSupportData({ ...supportData, priority: val })}
                      options={[
                        { value: 'LOW', label: 'Low' },
                        { value: 'MEDIUM', label: 'Medium' },
                        { value: 'HIGH', label: 'High' },
                        { value: 'URGENT', label: 'Urgent' },
                      ]}
                    />
                  </Field>
                </div>
                <Field label="Subject">
                  <Input
                    placeholder="Short summary of your issue"
                    value={supportData.subject}
                    onChange={(e) => setSupportData({ ...supportData, subject: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Detailed description">
                  <Textarea
                    placeholder="Describe your concern in detail..."
                    value={supportData.message}
                    onChange={(e) => setSupportData({ ...supportData, message: e.target.value })}
                    required
                  />
                </Field>
                <Button type="submit" loading={submitting} size="lg" fullWidth leftIcon={<Send size={16} />}>
                  Send ticket
                </Button>
              </form>
            </Card>
          </section>
        </div>
      </div>
    </motion.div>
  );
}

// Helper Components
function InfoItem({ icon, label, value, color }) {
  const accentMap = {
    orange: 'orange',
    blue: 'sky',
    green: 'mint',
    purple: 'grape'
  };

  return (
    <div className="flex items-center gap-4">
      <IconTile icon={icon} accent={accentMap[color] || 'sky'} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-ink mb-0.5">{label}</p>
        <p className="text-sm font-bold text-ink truncate">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <Card className="p-4 text-center">
      <p className="text-lg font-bold text-ink tracking-tight">{value}</p>
      <p className="text-xs text-muted-ink mt-0.5">{label}</p>
    </Card>
  );
}
