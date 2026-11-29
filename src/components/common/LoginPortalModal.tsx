'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  ShieldCheck,
  Building2,
  Lock,
  Mail,
  Phone,
  KeyRound,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Fingerprint,
  Smartphone,
  Eye,
  EyeOff,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { DEMO_PERSONAS } from '@/data/authPersonas';
import { UserRole } from '@/types';
import CivicLensLogo from './CivicLensLogo';

export default function LoginPortalModal() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalInitialRole,
    currentUser,
    loginWithPersona,
    loginWithCredentials,
    loginWithOtp,
    registerCitizen,
  } = useCivic();

  const [activeTab, setActiveTab] = useState<'personas' | 'credentials' | 'otp' | 'register'>('personas');
  const [selectedRole, setSelectedRole] = useState<UserRole>(authModalInitialRole || 'citizen');

  // Credentials State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState('Roads & Infrastructure');
  const [badgeId, setBadgeId] = useState('');

  // OTP State
  const [phone, setPhone] = useState('+91 98450 88214');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regWard, setRegWard] = useState('Ward 114 - Indiranagar, Bengaluru');
  const [regPassword, setRegPassword] = useState('');

  // Status & Error
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sync role if modal opens with specific role requested
  React.useEffect(() => {
    if (authModalInitialRole) {
      setSelectedRole(authModalInitialRole);
    }
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [authModalInitialRole, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handlePersonaSelect = (personaId: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setTimeout(() => {
      loginWithPersona(personaId);
      setIsLoading(false);
    }, 300);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    setTimeout(() => {
      const res = loginWithCredentials({
        email,
        password,
        role: selectedRole,
        department: selectedRole === 'authority' ? department : undefined,
        badgeId: selectedRole === 'authority' ? badgeId : undefined,
      });

      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to authenticate.');
      }
    }, 400);
  };

  const handleSendOtp = () => {
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setErrorMsg(null);
    setOtpSent(true);
    setOtp('123456'); // Auto-populate demo OTP for convenience
    setOtpCountdown(30);
    const timer = setInterval(() => {
      setOtpCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    setTimeout(() => {
      const res = loginWithOtp(phone, otp);
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Invalid OTP code.');
      }
    }, 400);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    setTimeout(() => {
      const res = registerCitizen({
        name: regName,
        email: regEmail,
        phone: regPhone,
        ward: regWard,
        password: regPassword,
      });
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to create profile.');
      }
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="relative w-full max-w-lg bg-[#070B14] border border-cyan-500/30 rounded-3xl shadow-[0_0_50px_rgba(0,240,255,0.15)] overflow-hidden my-auto"
      >
        {/* Futuristic Top Glowing Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-[#FF3B69] to-[#00F5A0]" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CivicLensLogo size="sm" showText={false} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  CivicLens <span className="text-cyan-400">Identity Portal</span>
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-400/30 font-bold uppercase">
                  v2.4 Live
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Role-based access gateway for Citizens & Municipal Command
              </p>
            </div>
          </div>

          <button
            onClick={closeAuthModal}
            className="w-8 h-8 rounded-full bg-slate-900 border border-white/10 hover:border-cyan-400/50 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Active User Status Bar (If logged in) */}
        {currentUser && (
          <div className="mx-6 mt-4 p-2.5 rounded-xl bg-slate-900/60 border border-cyan-400/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300 font-mono text-[11px]">
                Currently active: <strong className="text-white">{currentUser.name}</strong> (
                <span className="text-cyan-300 capitalize">{currentUser.role}</span>)
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono bg-slate-800 px-2 py-0.5 rounded">
              {currentUser.badgeId || 'Verified'}
            </span>
          </div>
        )}

        {/* Sub-Tabs Selector */}
        <div className="px-6 pt-4 flex gap-1.5 border-b border-white/5 overflow-x-auto scrollbar-none">
          <button
            onClick={() => {
              setActiveTab('personas');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'personas'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>⚡ Demo Personas</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('credentials');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'credentials'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Email & Password</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('otp');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'otp'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile OTP</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('register');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'register'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>New Citizen</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* Error Message */}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {/* TAB 1: QUICK DEMO PERSONAS */}
          {activeTab === 'personas' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                Select an pre-configured persona for instant evaluation without typing credentials:
              </div>

              {DEMO_PERSONAS.map((persona) => {
                const isCurrent = currentUser?.id === persona.id;
                const isOfficer = persona.role === 'authority';

                return (
                  <motion.div
                    key={persona.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handlePersonaSelect(persona.id)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-cyan-950/30 border-cyan-400/60 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                        : 'bg-slate-900/50 hover:bg-slate-800/60 border-white/10 hover:border-cyan-400/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={persona.avatarUrl}
                          alt={persona.name}
                          className="w-10 h-10 rounded-xl object-cover border border-white/20"
                        />
                        <div
                          className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#070B14] flex items-center justify-center ${
                            isOfficer ? 'bg-amber-400' : 'bg-cyan-400'
                          }`}
                        >
                          {isOfficer ? (
                            <Building2 className="w-2 h-2 text-slate-950" />
                          ) : (
                            <User className="w-2 h-2 text-slate-950" />
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{persona.name}</span>
                          {persona.badgeId && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 border border-white/10 text-slate-300">
                              {persona.badgeId}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {isOfficer ? persona.department : persona.ward}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                          isOfficer
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}
                      >
                        {isOfficer ? 'Authority' : 'Citizen'}
                      </span>
                      {isCurrent ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* TAB 2: EMAIL & PASSWORD CREDENTIALS */}
          {activeTab === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              {/* Role Toggle Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Authorization Clearance:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('citizen')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      selectedRole === 'citizen'
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Citizen Access</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('authority')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      selectedRole === 'authority'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Municipal Officer</span>
                  </button>
                </div>
              </div>

              {/* Email / Officer ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {selectedRole === 'authority' ? 'Official Gov Email / Officer ID' : 'Citizen Email Address'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedRole === 'authority' ? 'officer.verma@bbmp.gov.in' : 'citizen@example.com'
                    }
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-9 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Municipal Department & Badge ID (if Authority) */}
              {selectedRole === 'authority' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="Roads & Infrastructure">Roads & Infra</option>
                      <option value="Solid Waste Management">Solid Waste</option>
                      <option value="Water & Sewerage (BWSSB)">Water (BWSSB)</option>
                      <option value="Electrical & Streetlights">Streetlights</option>
                      <option value="Public Health">Public Health</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Badge ID (Opt.)</label>
                    <input
                      type="text"
                      value={badgeId}
                      onChange={(e) => setBadgeId(e.target.value)}
                      placeholder="OFF-4092"
                      className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Authorize Session</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 3: MOBILE OTP LOGIN */}
          {activeTab === 'otp' && (
            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Citizen Registered Mobile Number
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 88214"
                      className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpCountdown > 0}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {otpCountdown > 0 ? `${otpCountdown}s` : 'Send OTP'}
                  </button>
                </div>
              </div>

              {otpSent && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3"
                >
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] flex items-center justify-between font-mono">
                    <span>SMS dispatched to {phone}</span>
                    <span className="font-bold underline cursor-pointer" onClick={() => setOtp('123456')}>
                      Demo Code: 123456
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Enter 6-Digit OTP Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-center text-sm font-mono tracking-widest text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,245,160,0.3)] disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verify & Sign In</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </form>
          )}

          {/* TAB 4: NEW CITIZEN REGISTRATION */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Legal Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Vikram Rao"
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="vikram@domain.com"
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98450 11223"
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Ward / Locality</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={regWard}
                    onChange={(e) => setRegWard(e.target.value)}
                    placeholder="Ward 114 - Indiranagar, Bengaluru"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Create Password</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Create & Activate Profile</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Modal Footer Note */}
        <div className="px-6 py-3.5 bg-slate-950/60 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-1.5">
            <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
            <span>Encrypted Session • Role-Based RBAC</span>
          </div>
          <span className="text-[10px] text-slate-500">DG-01 Compliance</span>
        </div>
      </motion.div>
    </div>
  );
}
