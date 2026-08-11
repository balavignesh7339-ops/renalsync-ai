import React, { useState } from 'react';
import { KDIGOStage } from '../types';
import { 
  Activity, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  Table, 
  Compass, 
  ShieldCheck,
  Droplet,
  HeartPulse,
  CheckCircle2,
  MapPin,
  ArrowDown
} from 'lucide-react';

interface KDIGOMatrixProps {
  currentStage?: KDIGOStage;
}

export const KDIGOMatrix: React.FC<KDIGOMatrixProps> = ({ currentStage }) => {
  const [viewMode, setViewMode] = useState<'simple' | 'matrix'>('simple');

  const gStage = currentStage?.gStage || '2';
  const aStage = currentStage?.aStage || '2';
  const risk = currentStage?.risk || 'Moderate';

  // Determine Overall Risk styling
  const getRiskStyle = (r: string) => {
    switch (r) {
      case 'Low':
        return {
          badgeBg: 'bg-[#8ba888]/20 text-[#3a5837] border-[#8ba888]',
          cardBg: 'bg-[#8ba888]/10 border-[#8ba888]/30',
          iconColor: 'text-[#5a7857]',
          barColor: 'bg-[#8ba888]',
          label: 'Low Risk',
          stepIndex: 1,
          summary: 'Your kidney function is stable with minimal or no protein leakage. Routine annual check-up is recommended.',
          Icon: ShieldCheck,
        };
      case 'Moderate':
        return {
          badgeBg: 'bg-[#d8a070]/20 text-[#7d4e24] border-[#d8a070]',
          cardBg: 'bg-[#d8a070]/10 border-[#d8a070]/30',
          iconColor: 'text-[#9d6e44]',
          barColor: 'bg-[#d8a070]',
          label: 'Moderate Risk',
          stepIndex: 2,
          summary: 'Mild changes detected in kidney filtration or protein leakage. Proactive blood pressure, blood sugar control, and monitoring are advised.',
          Icon: AlertTriangle,
        };
      case 'High':
        return {
          badgeBg: 'bg-[#c87d5e]/20 text-[#7a391e] border-[#c87d5e]',
          cardBg: 'bg-[#c87d5e]/10 border-[#c87d5e]/30',
          iconColor: 'text-[#a85d3e]',
          barColor: 'bg-[#c87d5e]',
          label: 'High Risk',
          stepIndex: 3,
          summary: 'Significant reduction in kidney filtration or elevated protein leakage. Specialist nephrology follow-up and kidney-protective medications are important.',
          Icon: AlertTriangle,
        };
      case 'Very High':
      default:
        return {
          badgeBg: 'bg-[#a85d3e]/20 text-[#5f240b] border-[#a85d3e]',
          cardBg: 'bg-[#a85d3e]/15 border-[#a85d3e]/40',
          iconColor: 'text-[#a85d3e]',
          barColor: 'bg-[#a85d3e]',
          label: 'Very High Risk',
          stepIndex: 4,
          summary: 'Advanced kidney risk requiring close nephrology care, optimized medications, and comprehensive cardiovascular risk management.',
          Icon: AlertOctagon,
        };
    }
  };

  const riskInfo = getRiskStyle(risk);

  // eGFR G-Stage definitions
  const gStagesList = [
    { id: '1', title: 'Stage G1', subtitle: 'Normal/High', range: '≥ 90', fullRange: '≥ 90 mL/min', desc: 'Kidneys filter blood normally.', value: 95, color: '#8ba888' },
    { id: '2', title: 'Stage G2', subtitle: 'Mildly Decreased', range: '60–89', fullRange: '60–89 mL/min', desc: 'Slight decline; kidneys still function well.', value: 75, color: '#8ba888' },
    { id: '3a', title: 'Stage G3a', subtitle: 'Mild-Moderate', range: '45–59', fullRange: '45–59 mL/min', desc: 'Moderate reduction in filtration.', value: 52, color: '#d8a070' },
    { id: '3b', title: 'Stage G3b', subtitle: 'Mod-Severe', range: '30–44', fullRange: '30–44 mL/min', desc: 'Significant reduction in filtration.', value: 37, color: '#c87d5e' },
    { id: '4', title: 'Stage G4', subtitle: 'Severely Decreased', range: '15–29', fullRange: '15–29 mL/min', desc: 'Severe kidney function decline.', value: 22, color: '#a85d3e' },
    { id: '5', title: 'Stage G5', subtitle: 'Kidney Failure', range: '< 15', fullRange: '< 15 mL/min', desc: 'Kidneys require dialysis or transplant support.', value: 10, color: '#8e3820' },
  ];

  // Albuminuria A-Stage definitions
  const aStagesList = [
    { id: '1', title: 'Stage A1', subtitle: 'Normal / Protected', range: '< 30 mg/g', desc: 'No or minimal protein leakage in urine.', color: '#8ba888', bgClass: 'bg-[#8ba888]' },
    { id: '2', title: 'Stage A2', subtitle: 'Moderate Leakage', range: '30–300 mg/g', desc: 'Moderate albuminuria; early sign of filter stress.', color: '#d8a070', bgClass: 'bg-[#d8a070]' },
    { id: '3', title: 'Stage A3', subtitle: 'Severe Leakage', range: '> 300 mg/g', desc: 'Heavy protein leakage; requires protective therapy.', color: '#a85d3e', bgClass: 'bg-[#a85d3e]' },
  ];

  // Matrix table cells helper
  const getMatrixCellStyle = (g: string, a: string) => {
    const isCurrent = g === gStage && a === aStage;

    let bg = 'bg-[#8ba888]/25 text-[#2d442a] border-[#8ba888]';
    let label = 'Low Risk';

    if (
      (g === '1' && a === '2') ||
      (g === '2' && a === '2') ||
      (g === '3a' && a === '1')
    ) {
      bg = 'bg-[#d8a070]/30 text-[#68401c] border-[#d8a070]';
      label = 'Moderate Risk';
    } else if (
      (g === '1' && a === '3') ||
      (g === '2' && a === '3') ||
      (g === '3a' && a === '2') ||
      (g === '3b' && a === '1')
    ) {
      bg = 'bg-[#c87d5e]/35 text-[#632c15] border-[#c87d5e]';
      label = 'High Risk';
    } else if (
      (g === '3a' && a === '3') ||
      (g === '3b' && (a === '2' || a === '3')) ||
      ['4', '5'].includes(g)
    ) {
      bg = 'bg-[#a85d3e]/40 text-[#4c1c0a] border-[#a85d3e]';
      label = 'Very High Risk';
    }

    return {
      style: `${bg} ${isCurrent ? 'ring-4 ring-[#1a1a1a] font-bold scale-105 z-10 shadow-md' : 'opacity-85 hover:opacity-100'}`,
      label,
      isCurrent,
    };
  };

  const activeGStage = gStagesList.find((g) => g.id === gStage) || gStagesList[1];
  const activeAStage = aStagesList.find((a) => a.id === aStage) || aStagesList[1];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#e5e1d8]">
      {/* Header Bar with Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e5e1d8] gap-3">
        <div>
          <h3 className="text-base font-serif font-bold text-[#1a1a1a] flex items-center space-x-2">
            <Activity className="h-5 w-5 text-[#5a5a40]" />
            <span>Kidney Health Visual Guide</span>
          </h3>
          <p className="text-xs text-[#8c8c8c] mt-0.5">
            One simple chart showing where your kidney health stands today
          </p>
        </div>

        {/* View Toggle Button */}
        <div className="inline-flex rounded-xl bg-[#f5f3ee] p-1 border border-[#e5e1d8] self-start sm:self-center">
          <button
            type="button"
            onClick={() => setViewMode('simple')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              viewMode === 'simple'
                ? 'bg-white text-[#1a1a1a] shadow-xs font-bold'
                : 'text-[#6c6c6c] hover:text-[#1a1a1a]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Simple Visual Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              viewMode === 'matrix'
                ? 'bg-white text-[#1a1a1a] shadow-xs font-bold'
                : 'text-[#6c6c6c] hover:text-[#1a1a1a]'
            }`}
          >
            <Table className="h-3.5 w-3.5" />
            <span>Clinical Grid Table</span>
          </button>
        </div>
      </div>

      {/* ONE SINGLE EASY-TO-UNDERSTAND VISUALIZATION (DEFAULT) */}
      {viewMode === 'simple' ? (
        <div className="mt-6 space-y-6">
          
          {/* THE SINGLE UNIFIED ROADMAP CHART */}
          <div className="bg-[#fcfbf9] border border-[#e5e1d8] rounded-3xl p-6 shadow-xs">
            
            {/* Title & Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#6c6c6c] block mb-1">
                  KDIGO 4-Zone Spectrum
                </span>
                <h4 className="text-lg font-serif font-bold text-[#1a1a1a]">
                  Your Current Health Level
                </h4>
              </div>

              <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border ${riskInfo.badgeBg} font-bold text-sm self-start sm:self-auto`}>
                <riskInfo.Icon className="h-4 w-4" />
                <span>{riskInfo.label}</span>
              </div>
            </div>

            {/* THE SINGLE 4-ZONE ROADMAP BAR */}
            <div className="relative pt-8 pb-4">
              
              {/* 4 Color Zones */}
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { name: 'Low Risk', color: 'bg-[#8ba888]', border: 'border-[#6c8869]', step: 1, desc: 'Stable Function' },
                  { name: 'Moderate Risk', color: 'bg-[#d8a070]', border: 'border-[#b88050]', step: 2, desc: 'Mild Caution' },
                  { name: 'High Risk', color: 'bg-[#c87d5e]', border: 'border-[#a85d3e]', step: 3, desc: 'Active Care' },
                  { name: 'Very High Risk', color: 'bg-[#a85d3e]', border: 'border-[#8e3820]', step: 4, desc: 'Specialist Priority' },
                ].map((zone) => {
                  const isUserHere = riskInfo.stepIndex === zone.step;
                  return (
                    <div key={zone.name} className="relative flex flex-col items-center">
                      
                      {/* USER POINTER BADGE */}
                      {isUserHere && (
                        <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
                          <div className="bg-[#1a1a1a] text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow-lg flex items-center space-x-1.5 whitespace-nowrap">
                            <MapPin className="h-3.5 w-3.5 text-[#d8a070]" />
                            <span>YOU ARE HERE (Stage G{gStage}/A{aStage})</span>
                          </div>
                          <ArrowDown className="h-4 w-4 text-[#1a1a1a] -mt-1" />
                        </div>
                      )}

                      {/* Bar block */}
                      <div
                        className={`w-full h-8 rounded-xl border transition-all duration-300 ${zone.color} ${zone.border} ${
                          isUserHere
                            ? 'ring-4 ring-[#1a1a1a] ring-offset-2 scale-105 shadow-md opacity-100 z-10'
                            : 'opacity-40 hover:opacity-75'
                        }`}
                      />

                      {/* Zone Label */}
                      <span
                        className={`text-xs font-bold block text-center mt-3 ${
                          isUserHere ? 'text-[#1a1a1a] scale-105' : 'text-[#6c6c6c]'
                        }`}
                      >
                        {zone.name}
                      </span>
                      <span className="text-[10px] text-[#8c8c8c] block text-center mt-0.5">
                        {zone.desc}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Plain English Summary Banner inside Chart */}
            <div className={`mt-6 p-4 rounded-2xl border ${riskInfo.cardBg} flex items-start space-x-3`}>
              <Info className={`h-5 w-5 shrink-0 mt-0.5 ${riskInfo.iconColor}`} />
              <div>
                <span className="text-xs font-bold text-[#1a1a1a] block mb-0.5">
                  What does this level mean for you?
                </span>
                <p className="text-xs text-[#3a3a3a] leading-relaxed">
                  {riskInfo.summary}
                </p>
              </div>
            </div>
          </div>

          {/* TWO SIMPLE EXPLANATION BOXES (The 2 Numbers Behind Your Score) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Box 1: Filtration Speed */}
            <div className="bg-white border border-[#e5e1d8] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6c6c6c] flex items-center space-x-1.5">
                    <HeartPulse className="h-4 w-4 text-[#5a5a40]" />
                    <span>1. Kidney Filter Speed (eGFR)</span>
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#f2f7f1] text-[#3a5837] border border-[#8ba888]/40">
                    Stage G{gStage}
                  </span>
                </div>

                <div className="my-3">
                  <span className="text-xl font-serif font-bold text-[#1a1a1a] block">
                    {activeGStage.subtitle}
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#6c6c6c]">
                    Filtration Rate: {activeGStage.fullRange}
                  </span>
                </div>

                <p className="text-xs text-[#4a4a4a] leading-relaxed">
                  {activeGStage.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e5e1d8] flex items-center space-x-2 text-[11px] text-[#6c6c6c]">
                <CheckCircle2 className="h-4 w-4 text-[#8ba888] shrink-0" />
                <span>eGFR measures how efficiently kidneys filter waste from your blood.</span>
              </div>
            </div>

            {/* Box 2: Urine Protein Protection */}
            <div className="bg-white border border-[#e5e1d8] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6c6c6c] flex items-center space-x-1.5">
                    <Droplet className="h-4 w-4 text-[#c87d5e]" />
                    <span>2. Urine Protein Level (ACR)</span>
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#fcf8f2] text-[#7d4e24] border border-[#d8a070]/40">
                    Stage A{aStage}
                  </span>
                </div>

                <div className="my-3">
                  <span className="text-xl font-serif font-bold text-[#1a1a1a] block">
                    {activeAStage.subtitle}
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#6c6c6c]">
                    Albumin-to-Creatinine Ratio: {activeAStage.range}
                  </span>
                </div>

                <p className="text-xs text-[#4a4a4a] leading-relaxed">
                  {activeAStage.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e5e1d8] flex items-center space-x-2 text-[11px] text-[#6c6c6c]">
                <CheckCircle2 className="h-4 w-4 text-[#d8a070] shrink-0" />
                <span>Lower urine protein numbers represent stronger filter protection.</span>
              </div>
            </div>
          </div>

          {/* Reassuring Patient Note */}
          <div className="bg-[#f9f8f4] border border-[#e5e1d8] rounded-2xl p-4 flex items-center justify-between text-xs text-[#3a3a3a]">
            <span>
              <strong>Tip for kidney health:</strong> Maintaining healthy blood pressure, blood sugar control, and taking prescribed kidney-protective medications can help protect your current level.
            </span>
          </div>

        </div>
      ) : (
        /* Clinical Matrix Table View (For Clinicians & Advanced Reference) */
        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Table Header */}
            <div className="grid grid-cols-4 gap-2 mb-2">
              <div className="p-3 bg-[#f5f3ee] rounded-xl font-bold text-xs text-[#3a3a3a] flex flex-col justify-center">
                <span>eGFR (mL/min) \ ACR</span>
              </div>
              <div className="p-3 bg-[#8ba888]/15 rounded-xl border border-[#8ba888]/40 text-center">
                <span className="font-bold text-xs text-[#2a4428] block">A1: Normal / Mild</span>
                <span className="text-[11px] text-[#4a6848] font-mono">&lt; 30 mg/g</span>
              </div>
              <div className="p-3 bg-[#d8a070]/15 rounded-xl border border-[#d8a070]/40 text-center">
                <span className="font-bold text-xs text-[#6e4620] block">A2: Moderate</span>
                <span className="text-[11px] text-[#8a5d33] font-mono">30–300 mg/g</span>
              </div>
              <div className="p-3 bg-[#c87d5e]/15 rounded-xl border border-[#c87d5e]/40 text-center">
                <span className="font-bold text-xs text-[#6e351c] block">A3: Severe</span>
                <span className="text-[11px] text-[#8c4b2e] font-mono">&gt; 300 mg/g</span>
              </div>
            </div>

            {/* Matrix Rows */}
            <div className="space-y-2">
              {gStagesList.map((g) => (
                <div key={g.id} className="grid grid-cols-4 gap-2">
                  {/* Row Header */}
                  <div className="p-3 bg-[#f9f8f4] rounded-xl border border-[#e5e1d8] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-xs text-[#1a1a1a]">{g.title}</span>
                      <span className="text-[11px] text-[#6c6c6c] block">{g.subtitle}</span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[#5a5a40]">{g.range}</span>
                  </div>

                  {/* Columns A1, A2, A3 */}
                  {(['1', '2', '3'] as const).map((a) => {
                    const cell = getMatrixCellStyle(g.id, a);
                    return (
                      <div
                        key={a}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center relative transition-all ${cell.style}`}
                      >
                        {cell.isCurrent && (
                          <span className="absolute -top-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1a1a1a] text-white shadow-xs">
                            Current
                          </span>
                        )}
                        <span className="font-bold text-xs">G{g.id} / A{a}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider mt-0.5">
                          {cell.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer legend */}
            <div className="mt-4 p-3.5 bg-[#f9f8f4] rounded-2xl border border-[#e5e1d8] flex items-center space-x-2 text-xs text-[#5a5a40]">
              <Info className="h-4 w-4 text-[#5a5a40] shrink-0" />
              <span>
                <strong>KDIGO 2021 Clinical Practice Guidelines:</strong> Color intensity indicates risk of CKD progression, cardiovascular events, and acute kidney injury.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

