import React, { useState } from 'react';
import {
  PatientFormState,
  CreatinineUnit,
  ACRUnit,
  GlucoseUnit,
  Sex,
} from '../types';
import {
  calculateBMI,
  calculateCKDEPIGFR,
  normalizeCreatinineToMgDl,
  SAMPLE_TEST_CASES,
} from '../utils/ckdEngine';
import {
  User,
  HeartPulse,
  FlaskConical,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Info,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface StepFormProps {
  formState: PatientFormState;
  onChange: (updated: PatientFormState) => void;
  onSubmit: () => void;
  onLoadTestCase: (caseData: PatientFormState) => void;
}

export const StepForm: React.FC<StepFormProps> = ({
  formState,
  onChange,
  onSubmit,
  onLoadTestCase,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { demographics, history, labs } = formState;

  // Calculate live preview metrics
  const bmi = calculateBMI(demographics.heightCm, demographics.weightKg);

  const creatinineMgDl =
    labs.creatinine && labs.creatinine > 0
      ? normalizeCreatinineToMgDl(labs.creatinine, labs.creatinineUnit)
      : undefined;

  const liveEGFR =
    labs.useManualEGFR && labs.egfrInput
      ? labs.egfrInput
      : creatinineMgDl && demographics.age && demographics.sex
      ? calculateCKDEPIGFR(creatinineMgDl, demographics.age, demographics.sex)
      : undefined;

  // Helper state updates
  const updateDemographics = (fields: Partial<typeof demographics>) => {
    onChange({
      ...formState,
      demographics: { ...demographics, ...fields },
    });
  };

  const updateHistory = (fields: Partial<typeof history>) => {
    onChange({
      ...formState,
      history: { ...history, ...fields },
    });
  };

  const updateLabs = (fields: Partial<typeof labs>) => {
    onChange({
      ...formState,
      labs: { ...labs, ...fields },
    });
  };

  // Step Validation
  const validateStep = (step: number): boolean => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (!demographics.age || demographics.age < 18 || demographics.age > 120) {
        errs.age = 'Age must be between 18 and 120 years.';
      }
      if (!demographics.sex) {
        errs.sex = 'Please select biological sex for CKD-EPI equation.';
      }
      if (demographics.heightCm && (demographics.heightCm < 100 || demographics.heightCm > 250)) {
        errs.height = 'Height must be between 100 and 250 cm.';
      }
      if (demographics.weightKg && (demographics.weightKg < 30 || demographics.weightKg > 300)) {
        errs.weight = 'Weight must be between 30 and 300 kg.';
      }
    }

    if (step === 2) {
      if (history.hasHypertension) {
        if (history.systolicBP && (history.systolicBP < 70 || history.systolicBP > 260)) {
          errs.systolicBP = 'Systolic BP range: 70–260 mmHg.';
        }
        if (history.diastolicBP && (history.diastolicBP < 40 || history.diastolicBP > 160)) {
          errs.diastolicBP = 'Diastolic BP range: 40–160 mmHg.';
        }
      }
      if (history.hasDiabetes && history.hba1c) {
        if (history.hba1c < 4.0 || history.hba1c > 18.0) {
          errs.hba1c = 'HbA1c range: 4.0–18.0%.';
        }
      }
    }

    if (step === 3) {
      if (labs.creatinine && (labs.creatinine <= 0 || labs.creatinine > 25)) {
        errs.creatinine = 'Serum creatinine must be a realistic positive value (e.g. 0.3–20 mg/dL).';
      }
      if (labs.useManualEGFR && labs.egfrInput && (labs.egfrInput < 1 || labs.egfrInput > 200)) {
        errs.egfrInput = 'eGFR value must be between 1 and 200 mL/min/1.73m².';
      }
      if (labs.acr && (labs.acr < 0 || labs.acr > 10000)) {
        errs.acr = 'Urine ACR must be positive (0–10,000 mg/g).';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1);
      } else {
        onSubmit();
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-[#e5e1d8] overflow-hidden transition-all">
      
      {/* Sample Profiles Bar */}
      <div className="bg-[#f9f8f4] text-[#1a1a1a] px-6 py-3.5 border-b border-[#e5e1d8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-[#5a5a40] font-bold uppercase tracking-wider">
          <Sparkles className="h-4 w-4 text-[#8ba888]" />
          <span>Quick Preset Test Cases:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_TEST_CASES.map((tc) => (
            <button
              key={tc.id}
              onClick={() => {
                onLoadTestCase(tc.data);
                setErrors({});
              }}
              className="px-3 py-1 text-[11px] font-bold rounded-xl border border-[#e5e1d8] bg-white hover:bg-[#5a5a40] hover:text-white transition-all shadow-2xs text-[#2d2d2d]"
              title={tc.tagline}
            >
              {tc.title}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Steps Header */}
      <div className="p-6 border-b border-[#e5e1d8] bg-[#fdfcf8]">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          
          {/* Step 1 Tab */}
          <button
            onClick={() => {
              if (validateStep(currentStep)) setCurrentStep(1);
            }}
            className={`flex items-center space-x-2 text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${
              currentStep === 1
                ? 'bg-[#5a5a40] text-white shadow-sm'
                : 'text-[#8c8c8c] hover:bg-[#e5e1d8]/40'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === 1 ? 'bg-[#8ba888] text-white' : 'bg-[#e5e1d8] text-[#5a5a40]'
            }`}>
              1
            </div>
            <User className="h-4 w-4" />
            <span className="hidden md:inline">Demographics</span>
          </button>

          <div className="h-0.5 w-8 bg-[#e5e1d8]" />

          {/* Step 2 Tab */}
          <button
            onClick={() => {
              if (validateStep(currentStep)) setCurrentStep(2);
            }}
            className={`flex items-center space-x-2 text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${
              currentStep === 2
                ? 'bg-[#5a5a40] text-white shadow-sm'
                : 'text-[#8c8c8c] hover:bg-[#e5e1d8]/40'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === 2 ? 'bg-[#8ba888] text-white' : 'bg-[#e5e1d8] text-[#5a5a40]'
            }`}>
              2
            </div>
            <HeartPulse className="h-4 w-4" />
            <span className="hidden md:inline">Clinical History</span>
          </button>

          <div className="h-0.5 w-8 bg-[#e5e1d8]" />

          {/* Step 3 Tab */}
          <button
            onClick={() => {
              if (validateStep(currentStep)) setCurrentStep(3);
            }}
            className={`flex items-center space-x-2 text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${
              currentStep === 3
                ? 'bg-[#5a5a40] text-white shadow-sm'
                : 'text-[#8c8c8c] hover:bg-[#e5e1d8]/40'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === 3 ? 'bg-[#8ba888] text-white' : 'bg-[#e5e1d8] text-[#5a5a40]'
            }`}>
              3
            </div>
            <FlaskConical className="h-4 w-4" />
            <span className="hidden md:inline">Lab Biomarkers</span>
          </button>

        </div>
      </div>

      {/* Form Content */}
      <div className="p-6 sm:p-8">
        
        {/* Live eGFR Banner if available */}
        {liveEGFR !== undefined && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-teal-600 text-white rounded-lg">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-teal-800 uppercase tracking-wider">
                  Live CKD-EPI 2021 eGFR Calculation:
                </span>
                <p className="text-lg font-bold text-slate-900">
                  {liveEGFR} <span className="text-xs font-normal text-slate-600">mL/min/1.73m²</span>
                </p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 font-medium">
              {liveEGFR >= 90
                ? 'G1 Normal'
                : liveEGFR >= 60
                ? 'G2 Mild'
                : liveEGFR >= 45
                ? 'G3a Mild-Mod'
                : liveEGFR >= 30
                ? 'G3b Mod-Sev'
                : liveEGFR >= 15
                ? 'G4 Severe'
                : 'G5 Kidney Failure'}
            </span>
          </div>
        )}

        {/* STEP 1: DEMOGRAPHICS */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <User className="h-5 w-5 text-teal-600" />
                <span>Section 1: Patient Demographics & Anthropometrics</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Age and biological sex are necessary for the race-free 2021 CKD-EPI GFR calculation formula.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Patient Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Name / Identifier <span className="text-slate-400 font-normal">(Optional, printed on report)</span>
                </label>
                <input
                  type="text"
                  value={demographics.patientName || ''}
                  onChange={(e) => updateDemographics({ patientName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm font-medium text-slate-900"
                  placeholder="e.g. John Doe / Patient #1042"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Age (years) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="18"
                  max="120"
                  value={demographics.age || ''}
                  onChange={(e) => updateDemographics({ age: parseInt(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm font-medium text-slate-900"
                  placeholder="e.g. 58"
                />
                {errors.age && (
                  <p className="text-xs text-red-600 font-medium mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.age}</span>
                  </p>
                )}
              </div>

              {/* Sex */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Biological Sex <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateDemographics({ sex: 'female' })}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      demographics.sex === 'female'
                        ? 'bg-teal-50 border-teal-500 text-teal-800 ring-2 ring-teal-500/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Female
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDemographics({ sex: 'male' })}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      demographics.sex === 'male'
                        ? 'bg-teal-50 border-teal-500 text-teal-800 ring-2 ring-teal-500/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Male
                  </button>
                </div>
                {errors.sex && (
                  <p className="text-xs text-red-600 font-medium mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.sex}</span>
                  </p>
                )}
              </div>

              {/* Height */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min="100"
                  max="250"
                  value={demographics.heightCm || ''}
                  onChange={(e) => updateDemographics({ heightCm: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm font-medium text-slate-900"
                  placeholder="e.g. 175"
                />
                {errors.height && <p className="text-xs text-red-600 mt-1">{errors.height}</p>}
              </div>

              {/* Weight */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min="30"
                  max="300"
                  value={demographics.weightKg || ''}
                  onChange={(e) => updateDemographics({ weightKg: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm font-medium text-slate-900"
                  placeholder="e.g. 78"
                />
                {errors.weight && <p className="text-xs text-red-600 mt-1">{errors.weight}</p>}
              </div>

            </div>

            {/* BMI Display */}
            {bmi > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Calculated Body Mass Index (BMI):</span>
                <span className="font-bold text-slate-900">
                  {bmi} kg/m²{' '}
                  <span className="text-slate-500 font-normal">
                    ({bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'})
                  </span>
                </span>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CLINICAL HISTORY */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <HeartPulse className="h-5 w-5 text-teal-600" />
                <span>Section 2: Clinical Comorbidities & Lifestyle Factors</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Diabetes and Hypertension are responsible for over 70% of end-stage renal disease cases.
              </p>
            </div>

            {/* Diabetes Section */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-slate-900">History of Diabetes Mellitus</span>
                  <p className="text-xs text-slate-500">Type 1 or Type 2 Diabetes diagnosis</p>
                </div>
                <button
                  type="button"
                  onClick={() => updateHistory({ hasDiabetes: !history.hasDiabetes })}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                    history.hasDiabetes ? 'bg-teal-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      history.hasDiabetes ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {history.hasDiabetes && (
                <div className="pt-3 border-t border-slate-200/60 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      HbA1c (%) <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="4"
                      max="18"
                      value={history.hba1c || ''}
                      onChange={(e) => updateHistory({ hba1c: parseFloat(e.target.value) || undefined })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900"
                      placeholder="e.g. 7.5"
                    />
                    {errors.hba1c && <p className="text-xs text-red-600 mt-1">{errors.hba1c}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Fasting Blood Glucose (mg/dL)
                    </label>
                    <input
                      type="number"
                      min="50"
                      max="500"
                      value={history.fastingGlucose || ''}
                      onChange={(e) => updateHistory({ fastingGlucose: parseFloat(e.target.value) || undefined })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900"
                      placeholder="e.g. 140"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Hypertension Section */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-slate-900">History of Hypertension (High BP)</span>
                  <p className="text-xs text-slate-500">Elevated systemic blood pressure</p>
                </div>
                <button
                  type="button"
                  onClick={() => updateHistory({ hasHypertension: !history.hasHypertension })}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                    history.hasHypertension ? 'bg-teal-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      history.hasHypertension ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {history.hasHypertension && (
                <div className="pt-3 border-t border-slate-200/60 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Systolic BP (mmHg)
                    </label>
                    <input
                      type="number"
                      min="70"
                      max="260"
                      value={history.systolicBP || ''}
                      onChange={(e) => updateHistory({ systolicBP: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900"
                      placeholder="e.g. 138"
                    />
                    {errors.systolicBP && <p className="text-xs text-red-600 mt-1">{errors.systolicBP}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Diastolic BP (mmHg)
                    </label>
                    <input
                      type="number"
                      min="40"
                      max="160"
                      value={history.diastolicBP || ''}
                      onChange={(e) => updateHistory({ diastolicBP: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900"
                      placeholder="e.g. 88"
                    />
                    {errors.diastolicBP && <p className="text-xs text-red-600 mt-1">{errors.diastolicBP}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Checkboxes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Family History */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={history.familyHistory}
                  onChange={(e) => updateHistory({ familyHistory: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Family History of Kidney Disease</span>
                  <span className="text-[11px] text-slate-500">First-degree relative with dialysis/transplant</span>
                </div>
              </label>

              {/* Cardiovascular Disease */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={history.hasCVD}
                  onChange={(e) => updateHistory({ hasCVD: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Cardiovascular Disease (CVD)</span>
                  <span className="text-[11px] text-slate-500">Prior Heart Attack, Stroke, or PAD</span>
                </div>
              </label>

              {/* Long term NSAID Use */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={history.nsaidUse}
                  onChange={(e) => updateHistory({ nsaidUse: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Frequent NSAID / Painkiller Use</span>
                  <span className="text-[11px] text-slate-500">Ibuprofen, Naproxen, Celebrex chronic use</span>
                </div>
              </label>

              {/* Prior AKI History */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={!!history.historyOfAKI}
                  onChange={(e) => updateHistory({ historyOfAKI: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Prior Acute Kidney Injury (AKI) History</span>
                  <span className="text-[11px] text-slate-500">Prior sudden kidney function drop / hospitalization</span>
                </div>
              </label>

              {/* Kidney Stones or recurrent UTI */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={!!history.kidneyStonesOrUTI}
                  onChange={(e) => updateHistory({ kidneyStonesOrUTI: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Recurrent Kidney Stones or UTI</span>
                  <span className="text-[11px] text-slate-500">Nephrolithiasis or repeated urinary tract infections</span>
                </div>
              </label>

              {/* Gout or Hyperuricemia */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={!!history.goutOrHyperuricemia}
                  onChange={(e) => updateHistory({ goutOrHyperuricemia: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">History of Gout / Elevated Uric Acid</span>
                  <span className="text-[11px] text-slate-500">Uric acid crystal deposition / gout flares</span>
                </div>
              </label>

              {/* PPI or Nephrotoxic drugs */}
              <label className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center space-x-3 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={!!history.ppiOrNephrotoxicDrugs}
                  onChange={(e) => updateHistory({ ppiOrNephrotoxicDrugs: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Regular PPIs / Herbal / Nephrotoxic Drugs</span>
                  <span className="text-[11px] text-slate-500">Proton-pump inhibitors, aminoglycosides, or unverified herbal supplements</span>
                </div>
              </label>

            </div>

            {/* Lifestyle & Clinical Symptoms Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Smoking Status */}
              <div className="p-3.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-900 block mb-1.5">Smoking Status</label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  {(['never', 'former', 'current'] as const).map((status) => (
                    <button
                      type="button"
                      key={status}
                      onClick={() => updateHistory({ smokingStatus: status })}
                      className={`py-1.5 px-2 rounded-lg font-semibold border capitalize transition-colors ${
                        history.smokingStatus === status
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Peripheral Edema */}
              <div className="p-3.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-900 block mb-1.5">Peripheral Edema (Ankle/Facial Swelling)</label>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {(['none', 'mild', 'moderate', 'severe'] as const).map((level) => (
                    <button
                      type="button"
                      key={level}
                      onClick={() => updateHistory({ edemaPresence: level })}
                      className={`py-1.5 px-2 rounded-lg font-semibold border capitalize transition-colors ${
                        (history.edemaPresence || 'none') === level
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Physical Activity */}
              <div className="p-3.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-900 block mb-1.5">Physical Activity Level</label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  {(['sedentary', 'moderate', 'active'] as const).map((act) => (
                    <button
                      type="button"
                      key={act}
                      onClick={() => updateHistory({ physicalActivity: act })}
                      className={`py-1.5 px-2 rounded-lg font-semibold border capitalize transition-colors ${
                        (history.physicalActivity || 'moderate') === act
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* STEP 3: LAB VALUES */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <FlaskConical className="h-5 w-5 text-teal-600" />
                <span>Section 3: Laboratory Biomarkers & Renal Panel</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Serum Creatinine and Urine ACR provide the most accurate quantitative KDIGO staging.
              </p>
            </div>

            {/* Creatinine / eGFR Mode Toggle */}
            <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-slate-900">Serum Creatinine</span>
                  <p className="text-xs text-slate-500">Key filtration biomarker for 2021 CKD-EPI eGFR calculation</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-medium text-slate-600">Unit:</span>
                  <select
                    value={labs.creatinineUnit}
                    onChange={(e) => updateLabs({ creatinineUnit: e.target.value as CreatinineUnit })}
                    className="text-xs font-bold bg-white border border-slate-300 rounded-lg px-2 py-1"
                  >
                    <option value="mg/dL">mg/dL</option>
                    <option value="umol/L">µmol/L</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="25"
                    value={labs.creatinine || ''}
                    onChange={(e) => updateLabs({ creatinine: parseFloat(e.target.value) || undefined })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                    placeholder={labs.creatinineUnit === 'mg/dL' ? 'e.g. 1.2 mg/dL' : 'e.g. 106 µmol/L'}
                  />
                  {errors.creatinine && <p className="text-xs text-red-600 mt-1">{errors.creatinine}</p>}
                </div>

                <div className="flex items-center">
                  <label className="text-xs text-slate-600 flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={labs.useManualEGFR}
                      onChange={(e) => updateLabs({ useManualEGFR: e.target.checked })}
                      className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                    />
                    <span>I already have a direct eGFR value from lab report</span>
                  </label>
                </div>
              </div>

              {labs.useManualEGFR && (
                <div className="pt-3 border-t border-teal-200/60 animate-fade-in">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Direct eGFR (mL/min/1.73m²)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    value={labs.egfrInput || ''}
                    onChange={(e) => updateLabs({ egfrInput: parseFloat(e.target.value) || undefined })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                    placeholder="e.g. 45"
                  />
                  {errors.egfrInput && <p className="text-xs text-red-600 mt-1">{errors.egfrInput}</p>}
                </div>
              )}
            </div>

            {/* Urine ACR */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-slate-900">Urine Albumin-to-Creatinine Ratio (ACR)</span>
                  <p className="text-xs text-slate-500">Detects microalbuminuria / kidney protein leakage</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-medium text-slate-600">Unit:</span>
                  <select
                    value={labs.acrUnit}
                    onChange={(e) => updateLabs({ acrUnit: e.target.value as ACRUnit })}
                    className="text-xs font-bold bg-white border border-slate-300 rounded-lg px-2 py-1"
                  >
                    <option value="mg/g">mg/g</option>
                    <option value="mg/mmol">mg/mmol</option>
                  </select>
                </div>
              </div>

              <input
                type="number"
                min="0"
                max="10000"
                value={labs.acr !== undefined ? labs.acr : ''}
                onChange={(e) => updateLabs({ acr: parseFloat(e.target.value) || undefined })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white"
                placeholder="e.g. 150 mg/g (Normal < 30, Micro 30-300, Macro > 300)"
              />
              {errors.acr && <p className="text-xs text-red-600 mt-1">{errors.acr}</p>}
            </div>

            {/* Secondary Lab Values Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* BUN */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Blood Urea Nitrogen (BUN) <span className="text-slate-400 font-normal">(mg/dL)</span>
                </label>
                <input
                  type="number"
                  min="3"
                  max="150"
                  value={labs.bun || ''}
                  onChange={(e) => updateLabs({ bun: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 18"
                />
              </div>

              {/* Hemoglobin */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hemoglobin <span className="text-slate-400 font-normal">(g/dL)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="4"
                  max="20"
                  value={labs.hemoglobin || ''}
                  onChange={(e) => updateLabs({ hemoglobin: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 13.5"
                />
              </div>

              {/* Potassium */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Potassium <span className="text-slate-400 font-normal">(mEq/L)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="2.0"
                  max="8.0"
                  value={labs.serumPotassium || ''}
                  onChange={(e) => updateLabs({ serumPotassium: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 4.5"
                />
              </div>

              {/* Sodium */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Sodium <span className="text-slate-400 font-normal">(mEq/L)</span>
                </label>
                <input
                  type="number"
                  min="110"
                  max="160"
                  value={labs.serumSodium || ''}
                  onChange={(e) => updateLabs({ serumSodium: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 140"
                />
              </div>

              {/* Serum Uric Acid */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Uric Acid <span className="text-slate-400 font-normal">(mg/dL)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="20.0"
                  value={labs.serumUricAcid || ''}
                  onChange={(e) => updateLabs({ serumUricAcid: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 6.8"
                />
              </div>

              {/* Serum Phosphorus */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Phosphorus <span className="text-slate-400 font-normal">(mg/dL)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="15.0"
                  value={labs.serumPhosphorus || ''}
                  onChange={(e) => updateLabs({ serumPhosphorus: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 3.8"
                />
              </div>

              {/* Serum Calcium */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Calcium <span className="text-slate-400 font-normal">(mg/dL)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="4.0"
                  max="16.0"
                  value={labs.serumCalcium || ''}
                  onChange={(e) => updateLabs({ serumCalcium: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 9.4"
                />
              </div>

              {/* Serum Albumin */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Serum Albumin <span className="text-slate-400 font-normal">(g/dL)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="7.0"
                  value={labs.serumAlbumin || ''}
                  onChange={(e) => updateLabs({ serumAlbumin: parseFloat(e.target.value) || undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  placeholder="e.g. 4.1"
                />
              </div>

            </div>

            {/* Dipstick & Microscopy Row */}
            <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Urine Protein Dipstick */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Urinalysis Dipstick Protein Screen
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(['negative', 'trace', '1+', '2+', '3+', '4+'] as const).map((level) => (
                    <button
                      type="button"
                      key={level}
                      onClick={() => updateLabs({ urineProteinDipstick: level })}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                        (labs.urineProteinDipstick || 'negative') === level
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hematuria */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hematuria (Blood in Urine on Microscopy)
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => updateLabs({ hematuriaPresent: false })}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      !labs.hematuriaPresent
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    Negative / Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLabs({ hematuriaPresent: true })}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      labs.hematuriaPresent
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    Positive (RBC present)
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Form Navigation Actions */}
      <div className="p-6 bg-[#f9f8f4] border-t border-[#e5e1d8] flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 1}
          className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentStep === 1
              ? 'opacity-40 cursor-not-allowed text-[#8c8c8c]'
              : 'bg-white border border-[#e5e1d8] text-[#2d2d2d] hover:bg-[#e5e1d8]/50 shadow-2xs'
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous Step</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="flex items-center space-x-2 px-6 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white text-xs font-bold rounded-xl shadow-sm transition-all transform active:scale-95"
        >
          <span>{currentStep === 3 ? 'Evaluate CKD Risk Profile' : 'Next Step'}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
};
