import React from 'react';
import { usePreferences } from '../context/PreferencesContext';

interface AffinityRingProps {
  percentage: number;
  size?: number;
  label?: string;
  dark?: boolean;
}

export const AffinityRing: React.FC<AffinityRingProps> = ({
  percentage,
  size = 56,
  label,
  dark = false,
}) => {
  const { language, theme } = usePreferences();
  const isDarkSurface = dark || theme === 'dark';
  const resolvedLabel = label ?? (language === 'ar' ? 'توافق' : 'Match');

  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor = clamped >= 90 ? (isDarkSurface ? '#F59E0B' : '#D97706') : '#0D9488';
  const textColor = isDarkSurface
    ? clamped >= 90
      ? 'text-[#ffb77d]'
      : 'text-[#89f5e7]'
    : clamped >= 90
      ? 'text-[#b45309]'
      : 'text-[#006a61]';
  const trackColor = isDarkSurface ? 'rgba(255, 255, 255, 0.16)' : '#e5e8eb';
  const labelColor = isDarkSurface ? 'text-[#b0c9e8]' : 'text-[#43474d]';

  return (
    <div
      className="inline-flex flex-col items-center shrink-0"
      aria-label={`${resolvedLabel} ${clamped}%`}
    >
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <span className={`absolute text-xs font-bold tabular-nums ${textColor}`}>
          {clamped}%
        </span>
      </div>
      {resolvedLabel && <span className={`text-[11px] mt-1 ${labelColor}`}>{resolvedLabel}</span>}
    </div>
  );
};
