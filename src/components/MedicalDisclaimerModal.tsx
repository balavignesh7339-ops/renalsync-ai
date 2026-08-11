import React, { useEffect } from 'react';
import { ShieldAlert, CheckCircle2, Lock, X } from 'lucide-react';

interface MedicalDisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MedicalDisclaimerModal: React.FC<MedicalDisclaimerModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d2d2d]/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#e5e1d8] relative text-[#2d2d2d]"
      >
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#8c8c8c] hover:text-[#1a1a1a] hover:bg-[#f9f8f4] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center space-x-3 text-[#c87d5e] mb-4">
          <div className="p-3 bg-[#c87d5e]/15 rounded-2xl border border-[#c87d5e]/30">
            <ShieldAlert className="h-7 w-7 text-[#c87d5e]" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-[#1a1a1a]">Clinical Safety & Medical Disclaimer</h2>
            <p className="text-xs text-[#8c8c8c]">Important regulatory & safety notice for users</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-[#2d2d2d]">
          
          <div className="p-4 bg-[#c87d5e]/10 rounded-2xl border border-[#c87d5e]/30 text-[#2d2d2d] text-xs font-medium leading-relaxed">
            <strong className="text-[#c87d5e]">Mandatory Notice:</strong> This KidneyRisk application provides an educational risk estimate based on clinical guidelines (KDIGO 2021 & 2021 CKD-EPI equation) and is strictly <strong>NOT a medical diagnosis or substitute for professional clinical judgment</strong>.
          </div>

          <ul className="space-y-2.5 text-xs text-[#2d2d2d]">
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="h-4 w-4 text-[#8ba888] shrink-0 mt-0.5" />
              <span><strong>Risk Estimate Only:</strong> Results reflect statistical probability and clinical screening risk scores, not a definitive diagnosis.</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="h-4 w-4 text-[#8ba888] shrink-0 mt-0.5" />
              <span><strong>Consult Healthcare Professional:</strong> Always present these results to a licensed physician or nephrologist for comprehensive diagnostic evaluation (e.g. renal ultrasound, persistent protein re-testing).</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="h-4 w-4 text-[#8ba888] shrink-0 mt-0.5" />
              <span><strong>Emergency Symptoms:</strong> If experiencing acute fluid retention, severe shortness of breath, confusion, or sudden urinary cessation, seek emergency medical attention immediately.</span>
            </li>
          </ul>

          <div className="pt-3 border-t border-[#e5e1d8] flex items-start space-x-2 text-xs text-[#8c8c8c]">
            <Lock className="h-4 w-4 text-[#8c8c8c] shrink-0 mt-0.5" />
            <span>
              <strong>Privacy & Data Consent:</strong> All entered health metrics are processed strictly locally in your browser. No personally identifiable health data (PHI) is permanently stored on external servers without explicit action.
            </span>
          </div>

        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
          >
            I Understand & Accept Terms
          </button>
        </div>

      </div>
    </div>
  );
};

