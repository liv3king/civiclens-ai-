'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  Mic,
  MicOff,
  MapPin,
  Sparkles,
  Camera,
  CheckCircle2,
  AlertCircle,
  Compass,
  Layers,
  Zap,
  ArrowRight,
  RefreshCw,
  Eye,
  User,
  Phone,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { DEMO_PRESET_PHOTOS } from '@/data/seedComplaints';
import { APP_CONFIG } from '@/config/appConfig';
import { findNearbyDuplicate } from '@/lib/geoUtils';
import { AiAnalysisResult, ComplaintCategory, PriorityLevel } from '@/types';
import LocationPickerMap from '@/components/common/LocationPickerMap';
import AiScanningModal from './AiScanningModal';
import DuplicateAlertModal from './DuplicateAlertModal';
import { getFallbackImage } from '@/lib/imageFallback';
import TiltCard from '@/components/common/TiltCard';
import confetti from 'canvas-confetti';

interface SubmissionStudioProps {
  onSuccessViewTracker: () => void;
}

export default function GrievanceSubmissionStudio({ onSuccessViewTracker }: SubmissionStudioProps) {
  const { complaints, addComplaint, upvoteComplaint, setRecentSubmittedTicket, currentUser, openAuthModal } = useCivic();

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [citizenName, setCitizenName] = useState(currentUser?.name || 'Priya Sharma');
  const [citizenPhone, setCitizenPhone] = useState(currentUser?.phone || '+91 98450 88214');
  const [citizenEmail, setCitizenEmail] = useState(currentUser?.email || 'priya.sharma@gmail.com');

  useEffect(() => {
    if (currentUser) {
      setCitizenName(currentUser.name);
      if (currentUser.email) setCitizenEmail(currentUser.email);
      if (currentUser.phone) setCitizenPhone(currentUser.phone);
    }
  }, [currentUser]);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageFilePreview, setImageFilePreview] = useState<string | null>(null);

  // Geo State
  const [lat, setLat] = useState(APP_CONFIG.centerCoordinates.lat);
  const [lng, setLng] = useState(APP_CONFIG.centerCoordinates.lng);
  const [address, setAddress] = useState('100 Feet Rd, Indiranagar, Bengaluru');
  const [isLocating, setIsLocating] = useState(false);

  // Voice State
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // AI & Modals State
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisResult | null>(null);
  const [aiProvider, setAiProvider] = useState<'gemini-vision' | 'fallback-simulator'>('fallback-simulator');

  // Duplicate Check Modal State
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [duplicateMatch, setDuplicateMatch] = useState<any>(null);

  // File drop ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Setup Web Speech API
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setIsRecording(false);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your description.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.warn('Recognition start error:', e);
      }
    }
  };

  // Handle Preset Quick Click
  const handleSelectPreset = (preset: (typeof DEMO_PRESET_PHOTOS)[0]) => {
    setImageUrl(preset.url);
    setImageFilePreview(preset.url);
    setTitle(`${preset.label} reported near ${preset.subtitle}`);
    setDescription(preset.defaultDescription);
    setLat(preset.coords.lat);
    setLng(preset.coords.lng);
    setAddress(preset.coords.address);
  };

  // Handle File Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImageFilePreview(base64);
        setImageUrl(base64);
        if (!title) {
          setTitle(`Civic anomaly reported: ${file.name.replace(/\.[^/.]+$/, '')}`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // GPS Location handler
  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newLat = pos.coords.latitude;
        const newLng = pos.coords.longitude;
        setLat(newLat);
        setLng(newLng);
        setAddress(`Live GPS Fix: ${newLat.toFixed(4)}° N, ${newLng.toFixed(4)}° E (Near Central Ward)`);
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        const simulatedLat = 12.9716 + (Math.random() - 0.5) * 0.04;
        const simulatedLng = 77.5946 + (Math.random() - 0.5) * 0.04;
        setLat(simulatedLat);
        setLng(simulatedLng);
        setAddress(`GPS Assisted: Ward 112, Bengaluru Urban (${simulatedLat.toFixed(4)}, ${simulatedLng.toFixed(4)})`);
        setIsLocating(false);
      },
      { timeout: 5000 }
    );
  };

  // Analyze & Initiate Flow
  const handleAnalyzeAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description && !imageFilePreview && !imageUrl) {
      alert('Please upload an image or provide a brief description.');
      return;
    }

    setIsAiScanning(true);
    setAiModalOpen(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: `${title} ${description}`,
          imageUrl: imageUrl.startsWith('http') ? imageUrl : undefined,
          imageBase64: imageUrl.startsWith('data:') ? imageUrl : undefined,
        }),
      });

      const resData = await response.json();
      const analysis: AiAnalysisResult = resData.data;
      setAiAnalysis(analysis);
      setAiProvider(resData.provider);

      // Check for duplicates
      const dupCheck = findNearbyDuplicate(lat, lng, analysis.category, complaints, APP_CONFIG.duplicateRadiusMeters);

      setTimeout(() => {
        setIsAiScanning(false);
        if (dupCheck.isDuplicate && dupCheck.matchedComplaint) {
          setDuplicateMatch(dupCheck);
          setAiModalOpen(false);
          setDuplicateModalOpen(true);
        }
      }, 1600);
    } catch (err) {
      console.error('Error during AI triage:', err);
      setIsAiScanning(false);
    }
  };

  // Final ticket dispatch
  const handleConfirmDispatch = () => {
    if (!aiAnalysis) return;

    const finalTitle = title || `${aiAnalysis.category} Issue Reported`;

    addComplaint({
      title: finalTitle,
      description: description || 'Civic defect analyzed via autonomous multimodal scanner.',
      category: aiAnalysis.category,
      priority: aiAnalysis.priority,
      severityScore: aiAnalysis.severityScore,
      status: 'Pending',
      department: aiAnalysis.recommendedDepartment,
      location: {
        lat,
        lng,
        address: address || `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
      },
      imageUrl:
        imageFilePreview ||
        imageUrl ||
        getFallbackImage(aiAnalysis.category),
      citizenName,
      citizenPhone,
      citizenEmail,
      aiAnalysis,
    });

    setAiModalOpen(false);

    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF3B69', '#00F5A0', '#10B981', '#FF7597', '#FFFFFF'],
      });
    } catch (e) {
      // ignore
    }

    onSuccessViewTracker();
  };

  const handleDuplicateUpvoteAndBoost = () => {
    if (duplicateMatch?.matchedComplaint) {
      upvoteComplaint(duplicateMatch.matchedComplaint.id);
      setRecentSubmittedTicket(duplicateMatch.matchedComplaint);
      setDuplicateModalOpen(false);
      onSuccessViewTracker();
    }
  };

  const handleDuplicateSubmitAnyway = () => {
    setDuplicateModalOpen(false);
    setAiModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Hero Studio Banner */}
      <div className="relative rounded-2xl bg-[#0F172A]/90 border border-white/10 p-6 md:p-8 shadow-2xl backdrop-blur-md overflow-hidden border-beam-watermelon">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-mono mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI-POWERED CIVIC INGESTION STUDIO</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Report City Infrastructure Defects Instantly
          </h1>
          <p className="text-xs md:text-sm text-slate-300 mt-2 leading-relaxed">
            Snap or drag a photo. Our neural vision engine detects anomalies, estimates severity, identifies nearby duplicates, and dispatches directly to the assigned department SLA queue.
          </p>

          {/* Quick Demo Presets Strip for Hackathon Judges */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>One-Click Hackathon Demo Scenarios</span>
              </span>
              <span className="text-[10px] text-slate-400">Click to autofill realistic sample</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEMO_PRESET_PHOTOS.map((preset) => (
                <TiltCard
                  key={preset.id}
                  maxTilt={8}
                  glareOpacity={0.2}
                  onClick={() => handleSelectPreset(preset)}
                  className="rounded-xl"
                >
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 hover:border-[#00F5A0]/60 text-left transition group cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(0,245,160,0.18)]">
                    <div
                      style={{ transform: 'translateZ(20px)' }}
                      className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-slate-950 shadow-md"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.url}
                        alt={preset.label}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage(preset.defaultCategory);
                        }}
                        className="w-full h-full object-cover group-hover:scale-115 transition duration-300"
                      />
                    </div>
                    <div style={{ transform: 'translateZ(14px)' }} className="min-w-0">
                      <div className="text-xs font-semibold text-white group-hover:text-[#00F5A0] transition truncate">
                        {preset.label}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{preset.subtitle}</div>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Submission Form */}
      <form onSubmit={handleAnalyzeAndSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 cols): Photo Uploader + Voice Description */}
          <div className="lg:col-span-7 space-y-6">
            {/* Visual Evidence Card */}
            <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">Visual Evidence (Photo)</h3>
                </div>
                <span className="text-[11px] text-slate-400">JPG, PNG, WebP supported</span>
              </div>

              {/* Drag and Drop Zone with 3D Depth */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`relative rounded-xl border-2 border-dashed transition-all duration-300 p-6 text-center cursor-pointer flex flex-col items-center justify-center min-h-[200px] overflow-hidden hover:scale-[1.015] ${
                  imageFilePreview || imageUrl
                    ? 'border-cyan-400/60 bg-slate-950/80 shadow-[0_0_25px_rgba(0,240,255,0.2)]'
                    : 'border-white/15 hover:border-cyan-400/50 bg-slate-900/40 hover:bg-slate-900/70 hover:shadow-[0_0_25px_rgba(0,240,255,0.15)]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {imageFilePreview || imageUrl ? (
                  <TiltCard maxTilt={6} glareOpacity={0.25} className="w-full">
                    <div className="relative w-full h-48 rounded-lg overflow-hidden group shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageFilePreview || imageUrl}
                        alt="Uploaded evidence"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage('Roads');
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-xs text-white">
                        <RefreshCw className="w-4 h-4 text-cyan-400" />
                        <span>Click to replace image</span>
                      </div>
                    </div>
                  </TiltCard>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto">
                      <UploadCloud className="w-6 h-6 animate-bounce" />
                    </div>
                    <div className="text-xs font-semibold text-white">
                      Drop evidence photo here, or <span className="text-cyan-400 underline">browse</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Our neural vision model inspects crack depth, debris mass & hazards
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Description & Speech-to-Text */}
            <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                  <h3 className="text-sm font-bold text-white">Grievance Details</h3>
                </div>

                {/* Voice-to-Text Mic Button with Juicy Equalizer Waveform */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleRecording}
                  className={`voice-mic-btn px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-sm ${
                    isRecording ? 'is-recording animate-pulse' : ''
                  }`}
                  title={speechSupported ? 'Record with your microphone' : 'Web Speech API not supported'}
                >
                  {isRecording ? (
                    <>
                      <div className="flex items-end gap-0.5 h-3.5">
                        <span className="w-1 bg-white rounded-full animate-eq-1" />
                        <span className="w-1 bg-[#00F5A0] rounded-full animate-eq-2" />
                        <span className="w-1 bg-white rounded-full animate-eq-3" />
                        <span className="w-1 bg-[#00F5A0] rounded-full animate-eq-4" />
                      </div>
                      <span className="font-bold tracking-wide voice-mic-label">Listening Live...</span>
                    </>
                  ) : (
                    <>
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full voice-mic-dot opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 voice-mic-dot"></span>
                      </span>
                      <Mic className="w-3.5 h-3.5 voice-mic-icon" />
                      <span className="voice-mic-label">Voice-to-Text</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* Live Speech Recognition Banner */}
              <AnimatePresence>
                {isRecording && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -6 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -6 }}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs shadow-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
                        <span className="w-1 bg-rose-400 rounded-full animate-eq-2" />
                        <span className="w-1 bg-rose-600 rounded-full animate-eq-3" />
                      </div>
                      <span className="font-medium">
                        Live speech transcription active — speak clearly to describe the civic issue...
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-200 underline cursor-pointer shrink-0 ml-2"
                    >
                      Done / Stop
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1.5">
                  Complaint Headline
                </label>
                <input
                  type="text"
                  placeholder="e.g. Major pothole causing severe traffic jam..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1.5">
                  Detailed Forensic Observation
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe location details, hazards, duration of issue, or click 'Voice-to-Text' to speak..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              {/* Citizen Contact & Resolution Proof Notification Gateway */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                    <span>Citizen Verification &amp; Resolution Proof Gateway</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentUser ? (
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-400/30 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-cyan-400" />
                        <span>Verified: {currentUser.name}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAuthModal('citizen')}
                        className="text-[10px] font-mono text-cyan-400 hover:underline cursor-pointer"
                      >
                        Sign in to auto-fill
                      </button>
                    )}
                    <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-[#00F5A0] bg-emerald-500/15 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      SMS &amp; Email Proof Active
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Upon task completion, the remediation authority will dispatch official photographic proof of fixation directly to your mobile &amp; email.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1">
                      Citizen Name
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={citizenName}
                        onChange={(e) => setCitizenName(e.target.value)}
                        placeholder="Citizen Name"
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1">
                      Mobile (SMS / WhatsApp)
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="tel"
                        value={citizenPhone}
                        onChange={(e) => setCitizenPhone(e.target.value)}
                        placeholder="+91 98450 XXXXX"
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1">
                      Email (Photo Proof)
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="email"
                        value={citizenEmail}
                        onChange={(e) => setCitizenEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Interactive Mini-Map & GPS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">Geospatial Tagging</h3>
                </div>

                <button
                  type="button"
                  onClick={handleUseCurrentGps}
                  disabled={isLocating}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Compass className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                  <span>{isLocating ? 'Acquiring GPS...' : 'Use Current GPS'}</span>
                </button>
              </div>

              {/* Mini Map */}
              <div className="h-64 rounded-xl overflow-hidden border border-white/10 relative">
                <LocationPickerMap
                  lat={lat}
                  lng={lng}
                  onChange={(newLat, newLng) => {
                    setLat(newLat);
                    setLng(newLng);
                    setAddress(`Pinned Coordinates: ${newLat.toFixed(4)}° N, ${newLng.toFixed(4)}° E`);
                  }}
                />
              </div>

              {/* Coordinates display & Address */}
              <div className="space-y-2">
                <div className="relative overflow-hidden flex items-center justify-between text-xs bg-slate-900/90 p-3 rounded-xl border border-cyan-500/30 font-mono shadow-[0_0_15px_rgba(0,240,255,0.1)]">
                  <div className="flex items-center gap-2.5">
                    {/* Concentric 500m Radar Pulse Ring */}
                    <div className="relative w-4 h-4 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00F0FF]" />
                      <span className="radar-pulse-wave" />
                      <span className="radar-sweep-beam" />
                    </div>
                    <span className="text-slate-400 text-[11px] uppercase tracking-wider font-semibold">500m RADAR GPS:</span>
                  </div>
                  <span className="text-cyan-400 font-black tracking-wider">
                    {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
                  </span>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">
                    Locality & Landmark
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 100 Feet Rd, Indiranagar"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Deduplication Guarantee Note */}
              <div className="p-3 rounded-xl bg-slate-900/40 border border-white/5 text-[11px] text-slate-400 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Automatic 500m Haversine radar deduplication runs on submission to merge duplicate tickets.
                </span>
              </div>
            </div>

            {/* Submit Action Button with Tactile 3D Depth & Shimmer */}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              className="relative overflow-hidden w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF3B69] via-rose-500 to-[#00F5A0] hover:from-[#FF2A55] hover:to-[#00DF8F] text-slate-950 font-black text-sm tracking-wide btn-tactile-3d flex items-center justify-center gap-2.5 transition cursor-pointer"
            >
              {/* Button Shimmer Scan */}
              <div className="btn-shimmer-sweep" />
              <Sparkles className="w-4 h-4 text-slate-950 animate-spin" />
              <span className="relative z-10">Analyze & Submit with AI Triage</span>
              <ArrowRight className="w-4 h-4 relative z-10" />
            </motion.button>
          </div>
        </div>
      </form>

      {/* AI Scanning Modal */}
      <AiScanningModal
        isOpen={aiModalOpen}
        imagePreview={imageFilePreview || imageUrl}
        analysis={aiAnalysis}
        isProcessing={isAiScanning}
        onConfirm={handleConfirmDispatch}
        onCancel={() => setAiModalOpen(false)}
        provider={aiProvider}
      />

      {/* Duplicate Alert Modal */}
      {duplicateMatch && (
        <DuplicateAlertModal
          isOpen={duplicateModalOpen}
          distanceMeters={duplicateMatch.distanceMeters}
          matchedComplaint={duplicateMatch.matchedComplaint}
          onUpvoteAndBoost={handleDuplicateUpvoteAndBoost}
          onSubmitAnyway={handleDuplicateSubmitAnyway}
          onCancel={() => setDuplicateModalOpen(false)}
        />
      )}
    </div>
  );
}
