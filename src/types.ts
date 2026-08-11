export type Sex = 'male' | 'female';

export type CreatinineUnit = 'mg/dL' | 'umol/L';
export type ACRUnit = 'mg/g' | 'mg/mmol';
export type GlucoseUnit = 'mg/dL' | 'mmol/L';

export interface Demographics {
  patientName?: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  bmi?: number;
}

export interface ClinicalHistory {
  hasDiabetes: boolean;
  hba1c?: number; // %
  fastingGlucose?: number;
  glucoseUnit: GlucoseUnit;
  
  hasHypertension: boolean;
  systolicBP?: number; // mmHg
  diastolicBP?: number; // mmHg

  familyHistory: boolean;
  hasCVD: boolean; // Cardiovascular disease
  smokingStatus: 'never' | 'former' | 'current';
  nsaidUse: boolean; // Frequent NSAIDs / painkillers

  // Additional CKD & Nephrology Clinical Parameters
  historyOfAKI?: boolean; // Prior Acute Kidney Injury episodes
  edemaPresence?: 'none' | 'mild' | 'moderate' | 'severe'; // Peripheral ankle or facial swelling
  kidneyStonesOrUTI?: boolean; // Recurrent nephrolithiasis or urinary tract infections
  goutOrHyperuricemia?: boolean; // Gout / elevated uric acid history
  ppiOrNephrotoxicDrugs?: boolean; // Proton pump inhibitors, aminoglycosides, herbal supplements
  physicalActivity?: 'sedentary' | 'moderate' | 'active';
}

export interface LabValues {
  creatinine?: number;
  creatinineUnit: CreatinineUnit;
  
  egfrInput?: number; // Manual eGFR if provided directly
  useManualEGFR: boolean;

  acr?: number; // Albumin-to-Creatinine Ratio
  acrUnit: ACRUnit;

  bun?: number; // Blood Urea Nitrogen (mg/dL)
  hemoglobin?: number; // g/dL
  serumSodium?: number; // mEq/L or mmol/L
  serumPotassium?: number; // mEq/L or mmol/L

  // Expanded Renal Metabolic & Electrolyte Panel
  serumUricAcid?: number; // mg/dL (Normal: 3.5 - 7.2)
  serumPhosphorus?: number; // mg/dL (Normal: 2.5 - 4.5)
  serumCalcium?: number; // mg/dL (Normal: 8.5 - 10.5)
  serumAlbumin?: number; // g/dL (Normal: 3.5 - 5.5)
  urineProteinDipstick?: 'negative' | 'trace' | '1+' | '2+' | '3+' | '4+'; // Semi-quantitative screening
  hematuriaPresent?: boolean; // Blood in urine on urinalysis
}

export interface PatientFormState {
  demographics: Demographics;
  history: ClinicalHistory;
  labs: LabValues;
}

export type RiskCategory = 'Low Risk' | 'Moderate Risk' | 'High Risk' | 'Likely CKD (Very High Risk)';

export interface KDIGOStage {
  gStage: '1' | '2' | '3a' | '3b' | '4' | '5';
  gLabel: string;
  gRange: string;
  aStage: '1' | '2' | '3';
  aLabel: string;
  aRange: string;
  gridColor: 'green' | 'yellow' | 'orange' | 'red' | 'darkred';
  riskDescription: string;
}

export interface ContributingFactor {
  factor: string;
  category: 'Labs' | 'Comorbidities' | 'Demographics' | 'Lifestyle';
  impactPercentage: number; // e.g. 25 (%)
  severity: 'low' | 'moderate' | 'high' | 'critical';
  description: string;
}

export type Language = 'en' | 'ta' | 'hi';

export interface MedicationRecommendation {
  id: string;
  drugClass: string;
  name: string;
  dosage: string;
  purpose: string;
  status: 'Recommended' | 'Consider' | 'Caution' | 'Contraindicated';
  notes?: string;
}

export interface AssessmentResult {
  id: string;
  timestamp: string;
  patientName?: string;
  
  demographics: Demographics;
  history: ClinicalHistory;
  labs: LabValues;

  calculatedBMI: number;
  calculatedCreatinineMgDl?: number;
  calculatedACRMgG?: number;
  calculatedEGFR?: number;

  riskScore: number; // 0 - 100%
  riskCategory: RiskCategory;
  kdigoStage?: KDIGOStage;

  contributingFactors: ContributingFactor[];
  medications?: MedicationRecommendation[];
  doctorPrescriptionNotes?: string;
  
  recommendations: {
    followUp: string[];
    lifestyle: string[];
    clinicalTests: string[];
    specialistReferral: boolean;
    referralReason?: string;
  };

  aiSummaryHtml?: string;
}

export interface SampleTestCase {
  id: string;
  title: string;
  tagline: string;
  badgeColor: string;
  data: PatientFormState;
}
