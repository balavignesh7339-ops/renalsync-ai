import React from 'react';
import { MedicationRecommendation, Language } from '../types';
import { t } from '../utils/i18n';
import { Pill, Stethoscope, FileText, CheckCircle2, AlertCircle, Info, Edit3 } from 'lucide-react';

interface MedicationViewProps {
  medications?: MedicationRecommendation[];
  doctorNotes?: string;
  onUpdateDoctorNotes?: (notes: string) => void;
  lang?: Language;
}

export const MedicationView: React.FC<MedicationViewProps> = ({
  medications = [],
  doctorNotes = '',
  onUpdateDoctorNotes,
  lang = 'en',
}) => {
  const currentLang: Language = (lang as Language) || 'en';

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-[#e5e1d8] space-y-6">
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#8ba888]/15 text-[#5a5a40] rounded-2xl border border-[#8ba888]/30">
            <Pill className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-[#1a1a1a]">
              {t(currentLang, 'medicationsTitle')}
            </h3>
            <p className="text-xs text-[#8c8c8c]">
              {t(currentLang, 'medicationsSub')}
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 bg-[#f9f8f4] text-[#5a5a40] border border-[#e5e1d8] rounded-xl">
          <Stethoscope className="h-4 w-4" />
          <span>KDIGO 2021 Clinical Guidelines</span>
        </span>
      </div>

      {/* Recommended Medications List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-[#5a5a40] uppercase tracking-wider flex items-center space-x-1.5">
          <Pill className="h-3.5 w-3.5" />
          <span>Recommended Pharmacological Therapies</span>
        </h4>

        {medications.length === 0 ? (
          <div className="p-4 bg-[#f9f8f4] rounded-2xl border border-[#e5e1d8] text-xs text-[#8c8c8c] text-center">
            No specific organ-protective prescription drugs automatically indicated based on current normal labs.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {medications.map((med) => {
              let badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
              if (med.status === 'Consider') {
                badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
              } else if (med.status === 'Caution') {
                badgeColor = 'bg-orange-100 text-orange-800 border-orange-300';
              }

              return (
                <div
                  key={med.id}
                  className="p-4 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] space-y-2 flex flex-col justify-between hover:border-[#5a5a40] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between space-x-2">
                      <div>
                        <span className="text-[10px] font-bold text-[#5a5a40] uppercase tracking-wider block">
                          {med.drugClass}
                        </span>
                        <h5 className="text-sm font-bold text-[#1a1a1a] leading-snug">
                          {med.name}
                        </h5>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
                        {med.status}
                      </span>
                    </div>

                    <div className="mt-2 text-xs font-semibold text-[#c87d5e] flex items-center space-x-1">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Dosage: {med.dosage}</span>
                    </div>

                    <p className="text-xs text-[#2d2d2d]/80 mt-1.5 leading-relaxed">
                      {med.purpose}
                    </p>
                  </div>

                  {med.notes && (
                    <div className="pt-2 border-t border-[#e5e1d8] text-[11px] text-[#8c8c8c] flex items-center space-x-1">
                      <Info className="h-3 w-3 shrink-0 text-[#5a5a40]" />
                      <span className="italic">{med.notes}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Doctor's Custom Prescription & Notes Editor */}
      <div className="pt-4 border-t border-[#e5e1d8] space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#1a1a1a] flex items-center space-x-2">
            <FileText className="h-4 w-4 text-[#c87d5e]" />
            <span>{t(currentLang, 'doctorNotesTitle')}</span>
          </label>
          <span className="text-[10px] text-[#8c8c8c] flex items-center space-x-1">
            <Edit3 className="h-3 w-3 text-[#5a5a40]" />
            <span>Editable Clinician Field</span>
          </span>
        </div>

        <textarea
          rows={3}
          value={doctorNotes}
          onChange={(e) => onUpdateDoctorNotes?.(e.target.value)}
          placeholder={t(currentLang, 'doctorNotesPlaceholder')}
          className="w-full p-3.5 rounded-2xl border border-[#e5e1d8] focus:border-[#5a5a40] focus:ring-1 focus:ring-[#5a5a40] bg-[#f9f8f4] text-xs text-[#1a1a1a] placeholder-[#8c8c8c] leading-relaxed resize-y font-sans transition-all"
        />

        <div className="flex flex-wrap items-center justify-between text-[11px] text-[#8c8c8c] pt-1 px-1">
          <span>Note: Custom prescriptions typed here will automatically display on the printed & downloadable PDF report.</span>
          <span className="font-semibold text-[#5a5a40]">Rx Signed & Verified</span>
        </div>
      </div>

    </div>
  );
};
