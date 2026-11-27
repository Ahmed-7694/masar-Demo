import React from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { RiasecKey, RiasecScores } from '../types/platform';
import { RIASEC_LABELS } from '../utils/riasec';

interface RiasecRadarChartProps {
  scores: RiasecScores;
  size?: number;
}

const DIMENSIONS: RiasecKey[] = ['I', 'A', 'S', 'E', 'C', 'R'];

export const RiasecRadarChart: React.FC<RiasecRadarChartProps> = ({ scores, size = 310 }) => {
  const { language, theme } = usePreferences();
  const isDark = theme === 'dark';

  const center = size / 2;
  const maxRadius = size * 0.34;
  const levels = [25, 50, 75, 100];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
    const r = (Math.max(10, Math.min(100, value)) / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const dataPoints = DIMENSIONS.map((dim, idx) => getPoint(idx, scores[dim]));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        width={size + 120}
        height={size + 24}
        viewBox={`-60 -12 ${size + 120} ${size + 24}`}
        className="w-full max-w-[430px] h-auto overflow-visible"
        role="img"
        aria-label={
          language === 'ar'
            ? 'مخطط سداسي لمؤشرات هولاند للميول المهنية RIASEC'
            : 'Hexagonal RIASEC Career Inclination Radar Chart'
        }
      >
        {levels.map((lvl) => {
          const pts = DIMENSIONS.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill={lvl === 100 ? (isDark ? '#0b1b2e' : '#f7fafd') : 'none'}
              stroke={isDark ? '#1e3550' : '#dce4ee'}
              strokeWidth={lvl === 100 ? '1.5' : '1'}
            />
          );
        })}

        {DIMENSIONS.map((dim, idx) => {
          const outer = getPoint(idx, 100);
          return (
            <line
              key={dim}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke={isDark ? '#1e3550' : '#dce4ee'}
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill={isDark ? 'rgba(45, 212, 191, 0.22)' : 'rgba(13, 148, 136, 0.18)'}
          stroke={isDark ? '#2DD4BF' : '#0D9488'}
          strokeWidth="2.5"
          className="transition-all duration-300"
        />

        {dataPoints.map((pt, idx) => (
          <circle
            key={DIMENSIONS[idx]}
            cx={pt.x}
            cy={pt.y}
            r="4.5"
            fill={isDark ? '#2DD4BF' : '#0F2942'}
            stroke={isDark ? '#0b1b2e' : '#ffffff'}
            strokeWidth="1.5"
          />
        ))}

        {DIMENSIONS.map((dim, idx) => {
          const angle = (Math.PI * 2 * idx) / DIMENSIONS.length - Math.PI / 2;
          const labelR = maxRadius + 28;
          const lx = center + labelR * Math.cos(angle);
          const ly = center + labelR * Math.sin(angle);
          const shortName =
            language === 'ar' ? RIASEC_LABELS[dim].ar.split(' / ')[0] : RIASEC_LABELS[dim].en;
          return (
            <g key={dim}>
              <text
                x={lx}
                y={ly - 4}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isDark ? '#f1f5f9' : '#001428'}
                fontSize="12"
                fontWeight="700"
              >
                {shortName} ({dim})
              </text>
              <text
                x={lx}
                y={ly + 12}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isDark ? '#5eead4' : '#0D9488'}
                fontSize="11"
                fontWeight="700"
                className="tabular-nums"
              >
                {scores[dim]}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
