import React from 'react';

interface LottieAnimationProps {
  type?: 'processing' | 'brain' | 'success' | 'network';
  size?: number;
}

export default function LottieAnimation({ type = 'processing', size = 120 }: LottieAnimationProps) {
  if (type === 'processing') {
    return (
      <div className="flex flex-col items-center justify-center gap-4">
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="animate-[spin_10s_linear_infinite]"
        >
          {/* Outer Ring with gap */}
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="url(#indigoGrad)"
            strokeWidth="2"
            strokeDasharray="180 50"
            className="origin-center"
          />

          {/* Inner pulsating ring */}
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.5"
            strokeDasharray="10 30"
            className="origin-center animate-[ping_2s_ease-in-out_infinite]"
            style={{ opacity: 0.5 }}
          />

          {/* Core rotating gears */}
          <g className="origin-center animate-[spin_4s_linear_infinite_reverse]">
            <path
              d="M50 38 L54 44 L60 44 L56 48 L58 54 L50 50 L42 54 L44 48 L40 44 L46 44 Z"
              fill="url(#emeraldGrad)"
              className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            />
          </g>

          {/* Rotating orbital nodes */}
          <circle cx="50" cy="6" r="3" fill="#6366f1" />
          <circle cx="50" cy="94" r="3" fill="#10b981" />
          <circle cx="6" cy="50" r="3" fill="#ec4899" />
          <circle cx="94" cy="50" r="3" fill="#f59e0b" />

          {/* Glow gradients */}
          <defs>
            <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-[10px] font-mono tracking-widest text-indigo-500 uppercase animate-pulse">
          Quantum Vector State Syncing...
        </span>
      </div>
    );
  }

  if (type === 'brain') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="text-indigo-500"
      >
        {/* Core brain icon network */}
        <g className="translate-x-[15px] translate-y-[15px] scale-[0.7]">
          {/* Synapses lines */}
          <path
            d="M20 50 Q35 30 50 50 T80 50"
            fill="none"
            stroke="rgba(99, 102, 241, 0.25)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M50 20 Q50 45 50 80"
            fill="none"
            stroke="rgba(99, 102, 241, 0.25)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Animated node points */}
          <circle cx="50" cy="50" r="8" fill="#6366f1" className="animate-pulse" />
          <circle cx="35" cy="35" r="5" fill="#10b981" />
          <circle cx="65" cy="35" r="5" fill="#ec4899" />
          <circle cx="35" cy="65" r="5" fill="#f59e0b" />
          <circle cx="65" cy="65" r="5" fill="#0ea5e9" />

          {/* Orbit paths */}
          <circle
            cx="50"
            cy="50"
            r="28"
            fill="none"
            stroke="#6366f1"
            strokeWidth="1"
            strokeDasharray="5 15"
            className="animate-[spin_6s_linear_infinite]"
          />
        </g>
      </svg>
    );
  }

  if (type === 'network') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="text-emerald-500">
        <g className="translate-x-[25px] translate-y-[25px] scale-[0.5]">
          {/* Hexagonal shape with pulsating dots */}
          <polygon
            points="50,10 90,30 90,70 50,90 10,70 10,30"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="animate-pulse"
          />
          <circle cx="50" cy="10" r="6" fill="#10b981" />
          <circle cx="90" cy="30" r="6" fill="#6366f1" />
          <circle cx="90" cy="70" r="6" fill="#ec4899" />
          <circle cx="50" cy="90" r="6" fill="#f59e0b" />
          <circle cx="10" cy="70" r="6" fill="#0ea5e9" />
          <circle cx="10" cy="30" r="6" fill="#8b5cf6" />
        </g>
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="text-indigo-500">
      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M35 50 L45 60 L65 40" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
