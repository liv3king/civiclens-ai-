'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CivicLensLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export default function CivicLensLogo({
  size = 'md',
  showText = true,
  className = '',
}: CivicLensLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const pixelDimensions = {
    sm: 28,
    md: 36,
    lg: 48,
  };

  const dim = pixelDimensions[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Aesthetic Futuristic Aperture Lens Icon */}
      <div 
        className={`relative ${iconSizes[size]} flex items-center justify-center shrink-0 group`}
        style={{ width: `${dim}px`, height: `${dim}px`, minWidth: `${dim}px`, minHeight: `${dim}px` }}
      >
        {/* Outer ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 via-blue-500 to-indigo-500 rounded-xl blur-md opacity-60 group-hover:opacity-90 transition duration-500 animate-pulse"></div>

        {/* Outer squircle container */}
        <div 
          className="relative w-full h-full bg-[#070B14] rounded-xl border border-cyan-400/40 p-1.5 flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,240,255,0.25)]"
          style={{ width: `${dim}px`, height: `${dim}px`, minWidth: `${dim}px`, minHeight: `${dim}px` }}
        >
          {/* Cyberpunk Optical Iris SVG */}
          <svg
            viewBox="0 0 100 100"
            width={dim}
            height={dim}
            className="w-full h-full overflow-visible"
            style={{ maxWidth: `${dim}px`, maxHeight: `${dim}px` }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer Reticle Ring */}
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#00F0FF"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              className="opacity-70"
            />

            {/* Inner Scanning Radar Ring */}
            <circle
              cx="50"
              cy="50"
              r="34"
              stroke="url(#lensGrad)"
              strokeWidth="3"
            />

            {/* Aperture Shutter Blades / Neural Rays */}
            <g stroke="#00F0FF" strokeWidth="2.2" strokeLinecap="round" className="opacity-90">
              {/* Blade 1 */}
              <line x1="50" y1="16" x2="32" y2="38" />
              {/* Blade 2 */}
              <line x1="84" y1="50" x2="62" y2="32" />
              {/* Blade 3 */}
              <line x1="50" y1="84" x2="68" y2="62" />
              {/* Blade 4 */}
              <line x1="16" y1="50" x2="38" y2="68" />
            </g>

            {/* Optical Core Pupil */}
            <circle
              cx="50"
              cy="50"
              r="14"
              fill="url(#coreGrad)"
              stroke="#00F0FF"
              strokeWidth="2"
              className="shadow-[0_0_10px_#00F0FF]"
            />

            {/* Laser Focal Point */}
            <circle cx="50" cy="50" r="4.5" fill="#FFFFFF" />

            {/* Corner Alignment Crosshairs */}
            <path d="M50 4 L50 11 M50 89 L50 96 M4 50 L11 50 M89 50 L96 50" stroke="#00F0FF" strokeWidth="2.5" strokeLinecap="round" />

            <defs>
              <linearGradient id="lensGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00F0FF" />
                <stop offset="0.5" stopColor="#3B82F6" />
                <stop offset="1" stopColor="#8B5CF6" />
              </linearGradient>
              <radialGradient id="coreGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(50 50) scale(14)">
                <stop stopColor="#00F0FF" />
                <stop offset="0.8" stopColor="#0F172A" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Typography with clean alignment */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--foreground)' }} className="text-base font-extrabold tracking-tight leading-none">
              Civic<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400">Lens</span>
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-400 dark:text-cyan-300 border border-cyan-400/30 font-bold uppercase tracking-wider leading-none">
              AI
            </span>
          </div>
          <span style={{ color: 'var(--foreground)', opacity: 0.6 }} className="text-[10px] tracking-wide font-medium mt-0.5 hidden sm:block">
            Vision Intelligence & Resolution Command
          </span>
        </div>
      )}
    </div>
  );
}
