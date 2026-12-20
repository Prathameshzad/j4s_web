'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button, Input, Field, Tabs, TabsList, TabsTrigger } from "@/component/ui/CustomUI"
import { Command, ArrowLeft, CheckCircle2, ShieldCheck, Zap, Star } from "lucide-react"
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/component/Navbar';
import Dishu from '@/components/Dishu';

const LoginPage = () => {
    const [loginType, setLoginType] = useState('phone');
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const router = useRouter();

    const handleSendOtp = async (e) => {
        e.preventDefault();

        if (loginType === 'phone' && !/^\d{10}$/.test(identifier)) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/authentication/request-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier }),
            });
            const data = await res.json();

            if (data.success) {
                setStep(2);
                if (data.data && data.data.otp) {
                    // Pre-fill or make it available for development
                    setOtp(data.data.otp);
                    // Optionally alert the user (commented out for smooth experience)
                    // alert(`Development OTP: ${data.data.otp}`);
                }
            } else {
                setError(data.message || 'Verification failed');
            }
        } catch (err) {
            setError('Server connection failed');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/authentication/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, otp }),
            });
            const data = await res.json();

            if (data.success) {
                login(data.data.user, data.data.token);
                router.push('/dashboard');
            } else {
                setError(data.message || 'Invalid OTP');
            }
        } catch (err) {
            setError('Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                {/* Left Side: Login Form */}
                <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-[450px] xl:w-[550px] lg:px-12 overflow-y-auto">
                    <div className="mx-auto w-full max-w-sm lg:w-96">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-8"
                        >
                            <Link href="/" className="flex items-center gap-2">
                                <img src="/justlogo.png" alt="Shiksha Disha" className="h-10 w-10 object-contain" />
                                <span className="text-xl font-bold tracking-tight text-ink">Shiksha Disha</span>
                            </Link>
                            <div className="mt-8 flex items-end gap-3">
                                <Dishu size={96} className="-mb-2" />
                                <div className="mb-6 rounded-2xl rounded-bl-sm border border-line-strong bg-brand-soft px-4 py-2.5 text-sm font-medium text-ink">
                                    {step === 1 ? "Hi, I'm Dishu! Let's get you signed in." : 'Almost there. Enter the code we sent.'}
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {step === 1 ? 'Sign in' : 'Verify it is you'}
                            </h2>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                {step === 1
                                    ? 'Access your school management dashboard'
                                    : `We've sent a 4-digit code to ${identifier}`}
                            </p>
                        </motion.div>

                        <div className="mt-10">
                            <AnimatePresence mode="wait">
                                {step === 1 ? (
                                    <motion.form
                                        key="step1"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        onSubmit={handleSendOtp}
                                        className="space-y-6"
                                    >
                                        <Tabs value={loginType} onValueChange={setLoginType}>
                                            <TabsList className="flex w-full">
                                                <TabsTrigger value="phone" className="flex-1 font-semibold">Mobile</TabsTrigger>
                                                <TabsTrigger value="email" className="flex-1 font-semibold">Email</TabsTrigger>
                                            </TabsList>
                                        </Tabs>

                                        <Field label={loginType === 'phone' ? 'Phone number' : 'Email address'}>
                                            <Input
                                                type={loginType === 'phone' ? 'tel' : 'email'}
                                                placeholder={loginType === 'phone' ? 'e.g. 9876543210' : 'e.g. alex@school.com'}
                                                required
                                                value={identifier}
                                                onChange={(e) => {
                                                    if (loginType === 'phone') {
                                                        const val = e.target.value.replace(/\D/g, '');
                                                        if (val.length <= 10) {
                                                            setIdentifier(val);
                                                        }
                                                    } else {
                                                        setIdentifier(e.target.value);
                                                    }
                                                }}
                                            />
                                        </Field>

                                        {error && (
                                            <motion.p
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-sm font-medium text-red-500"
                                            >
                                                {error}
                                            </motion.p>
                                        )}

                                        <Button
                                            type="submit"
                                            loading={loading}
                                            fullWidth
                                        >
                                            {loading ? 'Sending Code...' : 'Request verification'}
                                        </Button>
                                    </motion.form>
                                ) : (
                                    <motion.form
                                        key="step2"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        onSubmit={handleVerifyOtp}
                                        className="space-y-6"
                                    >
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <label htmlFor="otp-code" className="text-sm font-medium text-ink">
                                                    Verification code
                                                </label>
                                                <Button
                                                    type="button"
                                                    variant="link"
                                                    size="xs"
                                                    onClick={() => setStep(1)}
                                                    leftIcon={<ArrowLeft className="h-3 w-3" />}
                                                    className="text-brand-text"
                                                >
                                                    Change {loginType}
                                                </Button>
                                            </div>
                                            <Input
                                                id="otp-code"
                                                type="text"
                                                maxLength={4}
                                                autoFocus
                                                required
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                                placeholder="123"
                                                className="!h-16 text-center !text-3xl font-bold tracking-[0.5em]"
                                            />
                                            <div className="flex items-center gap-2 rounded-xl bg-orange-50 p-3 dark:bg-orange-950/20">
                                                <Zap className="h-4 w-4 text-orange-500" />
                                                <p className="text-xs font-medium text-orange-900 dark:text-orange-200">
                                                    Check your device for the OTP. {process.env.NODE_ENV !== 'production' && otp && <span className="font-bold">Dev OTP: {otp}</span>}
                                                </p>
                                            </div>
                                        </div>

                                        {error && (
                                            <motion.p
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-sm font-medium text-red-500 text-center"
                                            >
                                                {error}
                                            </motion.p>
                                        )}

                                        <Button
                                            type="submit"
                                            loading={loading}
                                            fullWidth
                                        >
                                            {loading ? 'Verifying...' : 'Log in'}
                                        </Button>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="mt-10 border-t border-slate-100 pt-10 dark:border-slate-800">
                            <div className="flex items-center gap-4">
                                <div className="flex -space-x-3">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 dark:border-slate-950" />
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500">
                                    Join <span className="font-bold text-slate-900 dark:text-white">500+ schools</span> managing education better.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Image & Features */}
                <div className="relative hidden flex-1 lg:block">
                    <Image
                        src="/students_learning_modern.png"
                        alt="Students learning"
                        fill
                        className="object-cover"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/90 via-brand/40 to-transparent" />

                    <div className="absolute bottom-0 left-0 p-12 text-white">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="max-w-xl"
                        >
                            <div className="mb-6 flex gap-1">
                                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="h-5 w-5 fill-white" />)}
                            </div>
                            <h3 className="text-4xl font-bold leading-tight">
                                &ldquo;The smartest way to manage our school&apos;s daily operations.&rdquo;
                            </h3>
                            <p className="mt-4 text-lg font-medium text-orange-50">
                                Empowering students, teachers, and parents with a unified digital experience.
                                India&apos;s most trusted school management platform.
                            </p>

                            <div className="mt-12 grid grid-cols-2 gap-8">
                                <div className="flex items-center gap-3">
                                    <CheckCircle2 className="h-6 w-6 text-orange-200" />
                                    <span className="font-semibold">Real-time updates</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <ShieldCheck className="h-6 w-6 text-orange-200" />
                                    <span className="font-semibold">Secure data</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
