import React from 'react';
import { ContributingFactor, Language } from '../types';
import { Layers } from 'lucide-react';
import { t } from '../utils/i18n';

interface FactorsChartProps {
  factors: ContributingFactor[];
  lang?: Language;
}

export const FactorsChart: React.FC<FactorsChartProps> = ({ factors, lang = 'en' }) => {
  const currentLang: Language = (lang as Language) || 'en';
  if (!factors || factors.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#e5e1d8] text-center text-[#8c8c8c] text-xs">
        No significant clinical risk factors identified.
      </div>
    );
  }

  // Strictly sort descending by impact percentage (+35% -> +25% -> +15% -> +8%)
  const sortedFactors = [...factors].sort((a, b) => b.impactPercentage - a.impactPercentage);

  // Max impact for percentage bar relative scaling
  const maxImpact = Math.max(...sortedFactors.map((f) => f.impactPercentage), 1);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#e5e1d8]">
      
      <div className="flex items-center justify-between mb-4 border-b border-[#e5e1d8] pb-3">
        <div className="flex items-center space-x-2">
          <Layers className="h-5 w-5 text-[#5a5a40]" />
          <div>
            <h3 className="text-base font-serif font-bold text-[#1a1a1a]">
              {t(currentLang, 'keyFactorsTitle')}
            </h3>
            <p className="text-xs text-[#8c8c8c]">
              {t(currentLang, 'keyFactorsSub')}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 bg-[#f9f8f4] text-[#5a5a40] border border-[#e5e1d8] rounded-xl">
          {sortedFactors.length} Factors Identified
        </span>
      </div>

      <div className="space-y-4">
        {sortedFactors.map((item, idx) => {
          const barWidthPercent = Math.min(Math.round((item.impactPercentage / maxImpact) * 100), 100);

          let badgeStyle = 'bg-[#8ba888]/20 text-[#5a5a40] border-[#8ba888]/30';
          let barBg = 'bg-[#8ba888]';

          if (item.severity === 'critical' || item.severity === 'high') {
            badgeStyle = 'bg-[#c87d5e]/20 text-[#c87d5e] border-[#c87d5e]/30';
            barBg = 'bg-[#c87d5e]';
          } else if (item.severity === 'moderate') {
            badgeStyle = 'bg-[#d8a070]/20 text-[#2d2d2d] border-[#d8a070]/40';
            barBg = 'bg-[#d8a070]';
          }

          return (
            <div key={idx} className="p-4 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] space-y-2.5">
              
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-[#1a1a1a]">{item.factor}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${badgeStyle}`}>
                    {item.severity}
                  </span>
                </div>
                <span className="font-extrabold text-[#c87d5e]">+{item.impactPercentage}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-[#e5e1d8] rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barBg}`}
                  style={{ width: `${barWidthPercent}%` }}
                />
              </div>

              <p className="text-xs text-[#2d2d2d]/80 leading-relaxed pt-1">
                {item.description}
              </p>

            </div>
          );
        })}
      </div>

    </div>
  );
};

