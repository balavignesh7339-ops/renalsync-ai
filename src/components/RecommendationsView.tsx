import React from 'react';
import { AssessmentResult } from '../types';
import { Stethoscope, Calendar, Activity, AlertOctagon, CheckCircle2 } from 'lucide-react';

interface RecommendationsViewProps {
  assessment: AssessmentResult;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({ assessment }) => {
  const { recommendations } = assessment;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#e5e1d8] space-y-6">
      
      <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-3">
        <div className="flex items-center space-x-2">
          <Stethoscope className="h-5 w-5 text-[#5a5a40]" />
          <div>
            <h3 className="text-base font-serif font-bold text-[#1a1a1a]">Evidence-Based Clinical Recommendations</h3>
            <p className="text-xs text-[#8c8c8c]">
              Personalized KDIGO guideline-aligned interventions and follow-up milestones
            </p>
          </div>
        </div>
      </div>

      {/* Specialist Referral Warning Banner if triggered */}
      {recommendations.specialistReferral && (
        <div className="p-4 rounded-2xl bg-[#c87d5e]/10 border border-[#c87d5e]/30 flex items-start space-x-3 text-[#2d2d2d] animate-fade-in">
          <AlertOctagon className="h-5 w-5 text-[#c87d5e] shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold uppercase tracking-wider block text-[#c87d5e]">
              Nephrology Referral Triggered
            </span>
            <p className="text-xs text-[#2d2d2d] mt-1 leading-relaxed">
              {recommendations.referralReason ||
                'Patient metrics meet KDIGO criteria for formal Nephrologist specialty consultation due to reduced eGFR (< 45 mL/min) or severe macroalbuminuria.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Column 1: Follow-up Timeline */}
        <div className="p-4 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] space-y-3">
          <div className="flex items-center space-x-2 text-[#5a5a40] font-bold text-xs uppercase tracking-wider">
            <Calendar className="h-4 w-4 text-[#8ba888]" />
            <span>1. Follow-up Timeline</span>
          </div>
          <ul className="space-y-2 text-xs text-[#2d2d2d]">
            {recommendations.followUp.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#8ba888] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Diagnostic Testing */}
        <div className="p-4 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] space-y-3">
          <div className="flex items-center space-x-2 text-[#5a5a40] font-bold text-xs uppercase tracking-wider">
            <Activity className="h-4 w-4 text-[#8ba888]" />
            <span>2. Diagnostic & Lab Tests</span>
          </div>
          <ul className="space-y-2 text-xs text-[#2d2d2d]">
            {recommendations.clinicalTests.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#8ba888] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Lifestyle & Medications */}
        <div className="p-4 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] space-y-3">
          <div className="flex items-center space-x-2 text-[#5a5a40] font-bold text-xs uppercase tracking-wider">
            <Stethoscope className="h-4 w-4 text-[#8ba888]" />
            <span>3. Lifestyle & Medication Targets</span>
          </div>
          <ul className="space-y-2 text-xs text-[#2d2d2d]">
            {recommendations.lifestyle.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#8ba888] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

    </div>
  );
};

