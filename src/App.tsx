import React, { useState, useEffect } from 'react';
import {
  PatientFormState,
  AssessmentResult,
  Language,
} from './types';
import { evaluateCKDRisk, SAMPLE_TEST_CASES } from './utils/ckdEngine';
import { Header } from './components/Header';
import { MedicalDisclaimerModal } from './components/MedicalDisclaimerModal';
import { StepForm } from './components/StepForm';
import { RiskGauge } from './components/RiskGauge';
import { KDIGOMatrix } from './components/KDIGOMatrix';
import { RecommendationsView } from './components/RecommendationsView';
import { MedicationView } from './components/MedicationView';
import { LabReportUploadModal } from './components/LabReportUploadModal';
import { AISummaryCard } from './components/AISummaryCard';
import { AssessmentHistory } from './components/AssessmentHistory';
import { PrintableReport } from './components/PrintableReport';
import {
  Activity,
  RotateCcw,
  Printer,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  HeartPulse,
  Info,
  Upload,
} from 'lucide-react';

const INITIAL_FORM_STATE: PatientFormState = {
  demographics: {
    patientName: 'Robert Johnson',
    age: 58,
    sex: 'male',
    heightCm: 172,
    weightKg: 78,
  },
  history: {
    hasDiabetes: true,
    hba1c: 7.6,
    glucoseUnit: 'mg/dL',
    hasHypertension: true,
    systolicBP: 138,
    diastolicBP: 86,
    familyHistory: true,
    hasCVD: false,
    smokingStatus: 'never',
    nsaidUse: false,
    historyOfAKI: false,
    edemaPresence: 'none',
    kidneyStonesOrUTI: false,
    goutOrHyperuricemia: false,
    ppiOrNephrotoxicDrugs: false,
    physicalActivity: 'moderate',
  },
  labs: {
    creatinine: 1.3,
    creatinineUnit: 'mg/dL',
    useManualEGFR: false,
    acr: 110,
    acrUnit: 'mg/g',
    bun: 18,
    hemoglobin: 13.5,
    serumUricAcid: 6.8,
    serumPhosphorus: 3.8,
    serumCalcium: 9.4,
    serumAlbumin: 4.1,
    urineProteinDipstick: 'trace',
    hematuriaPresent: false,
  },
};

export default function App() {
  const [formState, setFormState] = useState<PatientFormState>(INITIAL_FORM_STATE);
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [history, setHistory] = useState<AssessmentResult[]>([]);
  const [currentLang, setCurrentLang] = useState<Language>('en');

  // Modals
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPrintableOpen, setIsPrintableOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('kidneyrisk_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newAssessment: AssessmentResult) => {
    const updated = [newAssessment, ...history.filter((h) => h.id !== newAssessment.id)].slice(0, 20);
    setHistory(updated);
    try {
      localStorage.setItem('kidneyrisk_history', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save history', e);
    }
  };

  const handleEvaluate = () => {
    const result = evaluateCKDRisk(formState);
    setAssessment(result);
    saveToHistory(result);

    // Smooth scroll down to assessment results
    setTimeout(() => {
      const resultsEl = document.getElementById('assessment-results');
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleLoadTestCase = (testData: PatientFormState) => {
    setFormState(testData);
    const result = evaluateCKDRisk(testData);
    setAssessment(result);
    saveToHistory(result);
  };

  const handleApplyUploadedLabData = (extractedData: Partial<PatientFormState>) => {
    const newFormState: PatientFormState = {
      demographics: {
        ...formState.demographics,
        ...extractedData.demographics,
      },
      history: {
        ...formState.history,
        ...extractedData.history,
      },
      labs: {
        ...formState.labs,
        ...extractedData.labs,
      },
    };
    setFormState(newFormState);

    // Automatically run evaluation for instant result update
    const result = evaluateCKDRisk(newFormState);
    setAssessment(result);
    saveToHistory(result);

    setTimeout(() => {
      const resultsEl = document.getElementById('assessment-results');
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleUpdateDoctorNotes = (notes: string) => {
    if (assessment) {
      const updated = {
        ...assessment,
        doctorPrescriptionNotes: notes,
      };
      setAssessment(updated);
      saveToHistory(updated);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('kidneyrisk_history');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8] text-[#2d2d2d] font-sans flex flex-col selection:bg-[#8ba888] selection:text-white">
      
      {/* Header */}
      <Header
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
        historyCount={history.length}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Top Hero Section */}
        <div className="bg-white text-[#2d2d2d] rounded-3xl p-6 sm:p-10 shadow-xs relative overflow-hidden border border-[#e5e1d8]">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#8ba888]/15 text-[#5a5a40] text-xs font-bold border border-[#8ba888]/30">
              <ShieldCheck className="h-3.5 w-3.5 text-[#5a5a40]" />
              <span>Evidence-Based Clinical Decision Support</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#1a1a1a] leading-tight">
              RenalSync <br />
              <span className="text-[#c87d5e]">
                Risk Prediction & Clinical Assessment
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#8c8c8c] leading-relaxed">
              Enter patient demographics, cardiovascular risk factors, and renal lab values to calculate 2021 CKD-EPI eGFR, KDIGO prognosis staging (G1–G5, A1–A3), and actionable evidence-based clinical recommendations.
            </p>
          </div>
        </div>

        {/* Input Form Section */}
        <section>
          <StepForm
            formState={formState}
            onChange={setFormState}
            onSubmit={handleEvaluate}
            onLoadTestCase={handleLoadTestCase}
            lang={currentLang}
          />
        </section>

        {/* Results Dashboard Section */}
        {assessment && (
          <section id="assessment-results" className="space-y-8 pt-4 animate-fade-in">
            
            {/* Dashboard Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#e5e1d8] shadow-xs">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs font-bold text-[#c87d5e] uppercase tracking-widest block">
                    Evaluation Report
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#f9f8f4] text-[#5a5a40] border border-[#e5e1d8]">
                    Patient: {assessment.patientName || assessment.demographics.patientName || 'Anonymous Patient'}
                  </span>
                </div>
                <h2 className="text-xl font-serif font-bold text-[#1a1a1a]">
                  Patient Risk & Clinical Dashboard
                </h2>
                <p className="text-xs text-[#8c8c8c]">
                  Generated {new Date(assessment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsPrintableOpen(true)}
                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                >
                  <Printer className="h-4 w-4 text-[#8ba888]" />
                  <span>Export Report PDF</span>
                </button>

                <button
                  onClick={() => {
                    const el = document.querySelector('input');
                    if (el) el.focus();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center space-x-1.5 px-3 py-2.5 bg-[#f9f8f4] hover:bg-[#e5e1d8]/50 text-[#5a5a40] text-xs font-bold rounded-xl border border-[#e5e1d8] transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Adjust Metrics</span>
                </button>
              </div>
            </div>

            {/* Top Grid: Gauge + KDIGO Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              <div className="lg:col-span-5">
                <RiskGauge assessment={assessment} lang={currentLang} />
              </div>

              <div className="lg:col-span-7">
                <KDIGOMatrix currentStage={assessment.kdigoStage} />
              </div>

            </div>

            {/* AI Summary Assistant */}
            <div>
              <AISummaryCard
                assessment={assessment}
                onUpdateAssessment={setAssessment}
              />
            </div>

            {/* Doctor Prescription & Medication Recommendations */}
            <MedicationView
              medications={assessment.medications}
              doctorNotes={assessment.doctorPrescriptionNotes || ''}
              onUpdateDoctorNotes={handleUpdateDoctorNotes}
              lang={currentLang}
            />

            {/* Recommendations */}
            <RecommendationsView assessment={assessment} />

          </section>
        )}

      </main>

      {/* Safety Disclaimer Banner Footer */}
      <footer className="bg-[#2d2d2d] text-[#e5e1d8] text-xs border-t border-[#1a1a1a] py-6 px-4 sm:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-[#8ba888]" />
            <span className="font-bold text-white">KidneyRisk AI Clinical Assessment Tool</span>
          </div>
          <p className="max-w-xl text-[11px] text-[#e5e1d8]/80 leading-normal">
            <strong>Disclaimer:</strong> Educational risk estimate tool based on 2021 CKD-EPI equation and KDIGO 2021 clinical practice guidelines. Not a diagnostic tool. Consult a licensed physician for medical advice.
          </p>
          <button
            onClick={() => setIsDisclaimerOpen(true)}
            className="text-xs text-[#c87d5e] hover:underline font-semibold"
          >
            Terms & Safety Disclaimers
          </button>
        </div>
      </footer>

      {/* Modals */}
      <MedicalDisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />

      <LabReportUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onApplyData={handleApplyUploadedLabData}
        lang={currentLang}
      />

      <AssessmentHistory
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectAssessment={(record) => {
          setFormState({
            demographics: record.demographics,
            history: record.history,
            labs: record.labs,
          });
          setAssessment(record);
        }}
        onClearHistory={handleClearHistory}
      />

      {isPrintableOpen && assessment && (
        <PrintableReport
          assessment={assessment}
          onClose={() => setIsPrintableOpen(false)}
        />
      )}

    </div>
  );
}
