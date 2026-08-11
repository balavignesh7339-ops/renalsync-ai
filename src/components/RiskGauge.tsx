import React from 'react';
import { AssessmentResult, Language } from '../types';
import { Activity, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import { t, translateRiskCategory } from '../utils/i18n';

interface RiskGaugeProps {
  assessment: AssessmentResult;
  lang?: Language;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ assessment, lang = 'en' as Language }) => {
  const { riskScore, riskCategory, kdigoStage, calculatedEGFR, calculatedACRMgG } = assessment;

  // Gauge colors and icons based on category (Natural Tones palette)
  let badgeBg = 'bg-[#8ba888]/20 text-[#5a5a40] border-[#8ba888]/40';
  let scoreColor = 'text-[#5a5a40]';
  let strokeColor = '#8ba888'; // sage green
  let Icon = ShieldCheck;

  if (riskCategory === 'Likely CKD (Very High Risk)') {
    badgeBg = 'bg-[#c87d5e]/20 text-[#c87d5e] border-[#c87d5e]/40';
    scoreColor = 'text-[#c87d5e]';
    strokeColor = '#c87d5e'; // terracotta red
    Icon = AlertOctagon;
  } else if (riskCategory === 'High Risk') {
    badgeBg = 'bg-[#d68c55]/20 text-[#d68c55] border-[#d68c55]/40';
    scoreColor = 'text-[#d68c55]';
    strokeColor = '#d68c55'; // warm orange
    Icon = AlertTriangle;
  } else if (riskCategory === 'Moderate Risk') {
    badgeBg = 'bg-[#e0b15e]/20 text-[#b58933] border-[#e0b15e]/40';
    scoreColor = 'text-[#b58933]';
    strokeColor = '#e0b15e'; // warm gold
    Icon = AlertTriangle;
  }

  // Semicircle SVG calculations for upright arch (180 deg)
  // Center is (150, 135), radius is 95
  const radius = 95;
  const circumference = Math.PI * radius; // 298.45 for semicircle
  const strokeDashoffset = circumference - (riskScore / 100) * circumference;

  // Speedometer needle angle: -90 deg at 0% risk, 0 deg at 50% risk, +90 deg at 100% risk
  const needleAngle = -90 + (riskScore / 100) * 180;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#e5e1d8] flex flex-col justify-between relative overflow-hidden">
      
      {/* Decorative background glow */}
      <div
        className="absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: strokeColor }}
      />

      {/* Header Bar */}
      <div className="w-full flex items-center justify-between mb-2 border-b border-[#e5e1d8] pb-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[#8c8c8c] flex items-center space-x-1.5">
          <Activity className="h-4 w-4 text-[#5a5a40]" />
          <span>{t(lang, 'riskScore')}</span>
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center space-x-1.5 ${badgeBg}`}>
          <Icon className="h-3.5 w-3.5" />
          <span>{translateRiskCategory(riskCategory, lang)}</span>
        </span>
      </div>

      {/* SVG Radial Gauge Chart & Needle */}
      <div className="w-full flex flex-col items-center justify-center my-2">
        <div className="relative w-full max-w-[280px] flex justify-center">
          <svg
            viewBox="0 0 300 160"
            className="w-full h-auto max-h-[160px] overflow-visible select-none"
          >
            {/* Background Multi-Zone Track (Low, Moderate, High, Very High) */}
            {/* Low Risk (0-25%) */}
            <path
              d="M 55 135 A 95 95 0 0 1 82.82 67.82"
              fill="none"
              stroke="#8ba888"
              strokeWidth="14"
              strokeLinecap="round"
              className="opacity-25"
            />
            {/* Moderate Risk (25-50%) */}
            <path
              d="M 82.82 67.82 A 95 95 0 0 1 150 40"
              fill="none"
              stroke="#e0b15e"
              strokeWidth="14"
              className="opacity-25"
            />
            {/* High Risk (50-75%) */}
            <path
              d="M 150 40 A 95 95 0 0 1 217.18 67.82"
              fill="none"
              stroke="#d68c55"
              strokeWidth="14"
              className="opacity-25"
            />
            {/* Very High Risk (75-100%) */}
            <path
              d="M 217.18 67.82 A 95 95 0 0 1 245 135"
              fill="none"
              stroke="#c87d5e"
              strokeWidth="14"
              strokeLinecap="round"
              className="opacity-25"
            />

            {/* Active Colored Progress Arc */}
            <path
              d="M 55 135 A 95 95 0 0 1 245 135"
              fill="none"
              stroke={strokeColor}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
            />

            {/* Scale Tick Marks & Labels around outer arch */}
            <g className="text-[11px] font-bold fill-[#8c8c8c] text-center">
              <text x="35" y="145" textAnchor="middle">0%</text>
              <text x="68" y="58" textAnchor="middle">25%</text>
              <text x="150" y="24" textAnchor="middle">50%</text>
              <text x="232" y="58" textAnchor="middle">75%</text>
              <text x="265" y="145" textAnchor="middle">100%</text>
            </g>

            {/* Speedometer Needle Pointer */}
            <g
              className="transition-transform duration-1000 ease-out"
              style={{
                transform: `rotate(${needleAngle}deg)`,
                transformOrigin: '150px 135px',
              }}
            >
              {/* Tapered needle pointing up to arc */}
              <path
                d="M 145 135 L 148 52 L 150 46 L 152 52 L 155 135 Z"
                fill={strokeColor}
                className="drop-shadow-xs"
              />
            </g>

            {/* Center Pivot Circle */}
            <circle
              cx="150"
              cy="135"
              r="11"
              fill="white"
              stroke={strokeColor}
              strokeWidth="3.5"
              className="drop-shadow-xs"
            />
            <circle
              cx="150"
              cy="135"
              r="4.5"
              fill={strokeColor}
            />
          </svg>
        </div>

        {/* Cleanly Aligned Center Score Text (Below SVG, no overlapping) */}
        <div className="flex flex-col items-center justify-center text-center -mt-3 z-10">
          <span className={`text-4xl sm:text-5xl font-serif font-bold tracking-tight ${scoreColor}`}>
            {riskScore}%
          </span>
          <span className="text-xs font-bold text-[#8c8c8c] uppercase tracking-wider mt-0.5">
            {t(lang, 'estimatedRisk')}
          </span>
        </div>
      </div>

      {/* Quick Clinical Metrics Chips */}
      <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-[#e5e1d8] text-center">
        <div className="bg-[#f9f8f4] rounded-2xl p-2.5 border border-[#e5e1d8]">
          <span className="text-[10px] text-[#8c8c8c] font-bold block uppercase tracking-wider">
            {t(lang, 'egfrLevel')}
          </span>
          <span className="text-sm font-bold text-[#1a1a1a]">
            {calculatedEGFR !== undefined ? `${calculatedEGFR} mL/min` : 'N/A'}
          </span>
        </div>

        <div className="bg-[#f9f8f4] rounded-2xl p-2.5 border border-[#e5e1d8]">
          <span className="text-[10px] text-[#8c8c8c] font-bold block uppercase tracking-wider">
            {t(lang, 'urineACR')}
          </span>
          <span className="text-sm font-bold text-[#1a1a1a]">
            {calculatedACRMgG !== undefined ? `${Math.round(calculatedACRMgG)} mg/g` : 'N/A'}
          </span>
        </div>
      </div>

      {/* KDIGO Stage badge if available */}
      {kdigoStage && (
        <div className="mt-3 w-full bg-[#5a5a40] text-white rounded-2xl py-2.5 px-3 text-center text-xs font-medium flex items-center justify-between shadow-xs">
          <span className="text-[#e5e1d8] text-[11px] uppercase tracking-wider font-bold">
            {t(lang, 'kdigoClassification')}:
          </span>
          <span className="font-bold text-[#8ba888] bg-[#484833] px-2.5 py-0.5 rounded-lg border border-[#8ba888]/30">
            Stage G{kdigoStage.gStage} / A{kdigoStage.aStage}
          </span>
        </div>
      )}

    </div>
  );
};


