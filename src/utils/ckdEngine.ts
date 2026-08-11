import {
  PatientFormState,
  AssessmentResult,
  KDIGOStage,
  ContributingFactor,
  RiskCategory,
  SampleTestCase,
  MedicationRecommendation,
} from '../types';

/**
 * Converts Serum Creatinine to mg/dL
 */
export function normalizeCreatinineToMgDl(value: number, unit: 'mg/dL' | 'umol/L'): number {
  if (unit === 'umol/L') {
    return value / 88.4;
  }
  return value;
}

/**
 * Converts Urine ACR to mg/g
 */
export function normalizeACRToMgG(value: number, unit: 'mg/g' | 'mg/mmol'): number {
  if (unit === 'mg/mmol') {
    return value * 8.84;
  }
  return value;
}

/**
 * Calculates Body Mass Index (BMI)
 */
export function calculateBMI(heightCm: number, weightKg: number): number {
  if (!heightCm || !weightKg || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

/**
 * 2021 CKD-EPI Race-Free Equation for eGFR (mL/min/1.73m²)
 * Formula: 142 * min(Scr/kappa, 1)^alpha * max(Scr/kappa, 1)^-1.200 * 0.9938^Age * [1.012 if female]
 */
export function calculateCKDEPIGFR(
  creatinineMgDl: number,
  age: number,
  sex: 'male' | 'female'
): number {
  if (!creatinineMgDl || creatinineMgDl <= 0 || !age || age <= 0) return 0;

  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;
  const sexMultiplier = sex === 'female' ? 1.012 : 1.0;

  const scrOverKappa = creatinineMgDl / kappa;
  const minPart = Math.pow(Math.min(scrOverKappa, 1.0), alpha);
  const maxPart = Math.pow(Math.max(scrOverKappa, 1.0), -1.200);
  const agePart = Math.pow(0.9938, age);

  const egfr = 142 * minPart * maxPart * agePart * sexMultiplier;
  return Math.round(egfr * 10) / 10;
}

/**
 * Maps eGFR and ACR to KDIGO Staging Matrix
 */
export function getKDIGOStage(eGFR: number, acrMgG?: number): KDIGOStage | undefined {
  if (eGFR <= 0) return undefined;

  // Determine G Stage
  let gStage: '1' | '2' | '3a' | '3b' | '4' | '5' = '1';
  let gLabel = 'G1: Normal or High';
  let gRange = '≥ 90 mL/min/1.73m²';

  if (eGFR < 15) {
    gStage = '5';
    gLabel = 'G5: Severe Kidney Failure';
    gRange = '< 15 mL/min/1.73m²';
  } else if (eGFR < 30) {
    gStage = '4';
    gLabel = 'G4: Severely Reduced Filtering';
    gRange = '15–29 mL/min/1.73m²';
  } else if (eGFR < 45) {
    gStage = '3b';
    gLabel = 'G3b: Moderately to Severely Reduced';
    gRange = '30–44 mL/min/1.73m²';
  } else if (eGFR < 60) {
    gStage = '3a';
    gLabel = 'G3a: Mildly to Moderately Reduced';
    gRange = '45–59 mL/min/1.73m²';
  } else if (eGFR < 90) {
    gStage = '2';
    gLabel = 'G2: Mildly Decreased';
    gRange = '60–89 mL/min/1.73m²';
  }

  // Determine A Stage
  let aStage: '1' | '2' | '3' = '1';
  let aLabel = 'A1: Normal Protein Level';
  let aRange = '< 30 mg/g';

  if (acrMgG !== undefined && acrMgG >= 0) {
    if (acrMgG > 300) {
      aStage = '3';
      aLabel = 'A3: High Protein Leak (Macroalbuminuria)';
      aRange = '> 300 mg/g';
    } else if (acrMgG >= 30) {
      aStage = '2';
      aLabel = 'A2: Moderate Protein Leak (Microalbuminuria)';
      aRange = '30–300 mg/g';
    }
  }

  // Map to Grid Color & KDIGO prognosis category
  let gridColor: 'green' | 'yellow' | 'orange' | 'red' | 'darkred' = 'green';
  let riskDescription = 'Low risk of kidney decline.';

  if (gStage === '1' || gStage === '2') {
    if (aStage === '1') {
      gridColor = 'green';
      riskDescription = 'Low Risk (Normal kidney filtering without protein in urine)';
    } else if (aStage === '2') {
      gridColor = 'yellow';
      riskDescription = 'Moderate Risk (Mild protein leak in urine)';
    } else {
      gridColor = 'orange';
      riskDescription = 'High Risk (Significant protein leak in urine)';
    }
  } else if (gStage === '3a') {
    if (aStage === '1') {
      gridColor = 'yellow';
      riskDescription = 'Moderate Risk (Mildly reduced filtering speed)';
    } else if (aStage === '2') {
      gridColor = 'orange';
      riskDescription = 'High Risk (Reduced filtering + protein leak in urine)';
    } else {
      gridColor = 'red';
      riskDescription = 'Very High Risk (Reduced filtering + high protein leak)';
    }
  } else if (gStage === '3b') {
    if (aStage === '1') {
      gridColor = 'orange';
      riskDescription = 'High Risk (Moderately low kidney filtering capacity)';
    } else {
      gridColor = 'red';
      riskDescription = 'Very High Risk (Low filtering capacity + protein leakage)';
    }
  } else if (gStage === '4' || gStage === '5') {
    gridColor = 'darkred';
    riskDescription = 'Very High Risk (Advanced kidney strain; requires specialist care)';
  }

  return {
    gStage,
    gLabel,
    gRange,
    aStage,
    aLabel,
    aRange,
    gridColor,
    riskDescription,
  };
}

/**
 * Generates Evidence-Based Doctor Prescription & Medication Recommendations
 */
export function generateMedications(
  eGFR?: number,
  acr?: number,
  history?: PatientFormState['history'],
  age?: number,
  labs?: PatientFormState['labs']
): MedicationRecommendation[] {
  const meds: MedicationRecommendation[] = [];

  // 1. SGLT2 Inhibitor
  if (eGFR !== undefined && eGFR >= 20) {
    meds.push({
      id: 'med-sglt2',
      drugClass: 'SGLT2 Inhibitor',
      name: 'Dapagliflozin (Farxiga) / Empagliflozin (Jardiance)',
      dosage: '10 mg once daily orally',
      purpose: 'Slows kidney disease progression, reduces protein in urine, and protects heart health.',
      status: 'Recommended',
      notes: 'First-line KDIGO guideline therapy for CKD with or without diabetes.',
    });
  }

  // 2. ACE Inhibitor or ARB
  if ((acr !== undefined && acr >= 30) || history?.hasHypertension) {
    meds.push({
      id: 'med-acei-arb',
      drugClass: 'ACE Inhibitor / ARB',
      name: 'Lisinopril 10–20 mg OD or Losartan 50–100 mg OD',
      dosage: 'Take once daily in the morning',
      purpose: 'Lowers blood pressure inside kidney filters and stops protein leaking into urine.',
      status: 'Recommended',
      notes: 'Monitor serum potassium and creatinine within 2–4 weeks of starting.',
    });
  }

  // 3. Non-steroidal MRA
  if (history?.hasDiabetes && acr !== undefined && acr >= 30) {
    meds.push({
      id: 'med-mra',
      drugClass: 'Non-steroidal MRA',
      name: 'Finerenone (Kerendia)',
      dosage: '10 mg or 20 mg once daily',
      purpose: 'Reduces kidney tissue inflammation and fibrosis in diabetic kidney disease.',
      status: 'Consider',
      notes: 'Recommended for diabetic kidney disease with persistent albuminuria.',
    });
  }

  // 4. Statin / Lipid Lowering
  if ((age && age >= 50) || history?.hasCVD || (eGFR !== undefined && eGFR < 60)) {
    meds.push({
      id: 'med-statin',
      drugClass: 'Statin (Lipid Control)',
      name: 'Atorvastatin 20 mg OD or Rosuvastatin 10 mg OD',
      dosage: '10–20 mg once daily at bedtime',
      purpose: 'Protects blood vessels and lowers cardiovascular risk associated with reduced kidney function.',
      status: 'Recommended',
      notes: 'Essential for primary cardiovascular prevention in CKD.',
    });
  }

  // 5. Calcium / Phosphate / Vitamin D Support for Advanced CKD
  if (eGFR !== undefined && eGFR < 30) {
    meds.push({
      id: 'med-vitd',
      drugClass: 'Active Vitamin D Analog',
      name: 'Calcitriol / Cholecalciferol',
      dosage: '0.25 mcg daily or as directed by Nephrologist',
      purpose: 'Maintains bone health and mineral balance when kidney filtering capacity is low.',
      status: 'Consider',
      notes: 'Monitored under specialist guidance with calcium & phosphate blood tests.',
    });
  }

  // 6. Uric Acid Control (Xanthine Oxidase Inhibitor)
  if (history?.goutOrHyperuricemia || (labs?.serumUricAcid && labs.serumUricAcid > 7.0)) {
    meds.push({
      id: 'med-uric-acid',
      drugClass: 'Xanthine Oxidase Inhibitor',
      name: 'Allopurinol 100 mg OD or Febuxostat 40 mg OD',
      dosage: 'Take once daily after a meal',
      purpose: 'Lowers serum uric acid levels to prevent crystal nephropathy and gout flares.',
      status: 'Recommended',
      notes: 'Adjust dosage carefully based on eGFR level.',
    });
  }

  // 7. Phosphate Binder (if phosphorus elevated)
  if (labs?.serumPhosphorus && labs.serumPhosphorus > 4.5) {
    meds.push({
      id: 'med-phosphate-binder',
      drugClass: 'Phosphate Binder',
      name: 'Sevelamer Carbonate 800 mg or Calcium Acetate 667 mg',
      dosage: 'Take 1–2 tablets with meals',
      purpose: 'Binds dietary phosphate in the gut to protect vascular health and bone mineral density.',
      status: 'Recommended',
      notes: 'Essential for preventing CKD-Mineral & Bone Disorder (CKD-MBD).',
    });
  }

  // 8. Loop Diuretic for Edema
  if (history?.edemaPresence === 'moderate' || history?.edemaPresence === 'severe') {
    meds.push({
      id: 'med-diuretic',
      drugClass: 'Loop Diuretic',
      name: 'Furosemide 20–40 mg OD or Torsemide 10–20 mg OD',
      dosage: 'Take once daily in the morning',
      purpose: 'Reduces fluid retention, peripheral edema, and cardiovascular volume overload.',
      status: 'Consider',
      notes: 'Monitor electrolytes (potassium, sodium) and hydration status regularly.',
    });
  }

  return meds;
}

/**
 * Main Assessment Engine: Computes CKD Risk Score, Factor Weights, Category, and Recommendations
 */
export function evaluateCKDRisk(form: PatientFormState): AssessmentResult {
  const { demographics, history, labs } = form;

  const bmi = calculateBMI(demographics.heightCm, demographics.weightKg);

  let creatinineMgDl: number | undefined = undefined;
  if (labs.creatinine !== undefined && labs.creatinine > 0) {
    creatinineMgDl = normalizeCreatinineToMgDl(labs.creatinine, labs.creatinineUnit);
  }

  let acrMgG: number | undefined = undefined;
  if (labs.acr !== undefined && labs.acr >= 0) {
    acrMgG = normalizeACRToMgG(labs.acr, labs.acrUnit);
  }

  // Calculate eGFR or use manual
  let finalEGFR: number | undefined = undefined;
  if (labs.useManualEGFR && labs.egfrInput !== undefined && labs.egfrInput > 0) {
    finalEGFR = labs.egfrInput;
  } else if (creatinineMgDl) {
    finalEGFR = calculateCKDEPIGFR(creatinineMgDl, demographics.age, demographics.sex);
  }

  // KDIGO Staging if eGFR available
  const kdigoStage = finalEGFR !== undefined ? getKDIGOStage(finalEGFR, acrMgG) : undefined;

  // Calculate Risk Score & Accumulate Factors
  let score = 3; // Baseline minimal risk
  const contributingFactors: ContributingFactor[] = [];

  // Factor 1: eGFR Level (Simplified patient-friendly descriptions)
  if (finalEGFR !== undefined) {
    if (finalEGFR < 15) {
      score += 85;
      contributingFactors.push({
        factor: `Very Low Kidney Filtering Speed (eGFR: ${finalEGFR})`,
        category: 'Labs',
        impactPercentage: 85,
        severity: 'critical',
        description: 'Your kidneys are filtering waste at a very low speed (normal is above 60). Immediate specialist care is recommended to support kidney health.',
      });
    } else if (finalEGFR < 30) {
      score += 70;
      contributingFactors.push({
        factor: `Severely Reduced Kidney Function (eGFR: ${finalEGFR})`,
        category: 'Labs',
        impactPercentage: 70,
        severity: 'critical',
        description: 'Your kidneys are working significantly slower than normal. Close medical supervision and protective medication are important.',
      });
    } else if (finalEGFR < 45) {
      score += 48;
      contributingFactors.push({
        factor: `Moderately Low Kidney Filtering (eGFR: ${finalEGFR})`,
        category: 'Labs',
        impactPercentage: 48,
        severity: 'high',
        description: 'Your kidney filtering speed is working at a reduced level. Regular medical checks help keep your kidneys stable.',
      });
    } else if (finalEGFR < 60) {
      score += 28;
      contributingFactors.push({
        factor: `Mildly Reduced Kidney Filtering (eGFR: ${finalEGFR})`,
        category: 'Labs',
        impactPercentage: 28,
        severity: 'moderate',
        description: 'Your kidneys are filtering slightly slower than normal (eGFR below 60). Blood pressure and diet management protect against further decline.',
      });
    } else if (finalEGFR < 90) {
      score += 10;
      contributingFactors.push({
        factor: `Slightly Lower Filtering Capacity (eGFR: ${finalEGFR})`,
        category: 'Labs',
        impactPercentage: 10,
        severity: 'low',
        description: 'Your kidney filtering speed is slightly below peak level, but generally functioning well.',
      });
    }
  }

  // Factor 2: Albuminuria (ACR)
  if (acrMgG !== undefined && acrMgG > 0) {
    if (acrMgG > 300) {
      score += 35;
      contributingFactors.push({
        factor: `High Protein in Urine (ACR: ${Math.round(acrMgG)} mg/g)`,
        category: 'Labs',
        impactPercentage: 35,
        severity: 'critical',
        description: 'Healthy kidneys keep protein in your blood. Significant protein leakage indicates that kidney filters are strained.',
      });
    } else if (acrMgG >= 30) {
      score += 20;
      contributingFactors.push({
        factor: `Mild Protein Leak in Urine (ACR: ${Math.round(acrMgG)} mg/g)`,
        category: 'Labs',
        impactPercentage: 20,
        severity: 'moderate',
        description: 'Small amounts of protein were detected in your urine. This is an early warning sign of kidney filter stress, often caused by diabetes or high BP.',
      });
    }
  }

  // Factor 3: Diabetes & Glycemic Control
  if (history.hasDiabetes) {
    let dmScore = 15;
    let desc = 'High blood sugar puts extra pressure on the tiny blood vessels inside your kidneys over time.';

    if (history.hba1c && history.hba1c >= 8.0) {
      dmScore += 10;
      desc += ` Higher HbA1c levels (${history.hba1c}%) increase stress on kidney filters.`;
    } else if (history.fastingGlucose && history.fastingGlucose > 180) {
      dmScore += 8;
      desc += ` Elevated blood sugar (${history.fastingGlucose} mg/dL) causes kidneys to work harder.`;
    }

    score += dmScore;
    contributingFactors.push({
      factor: `Diabetes / Blood Sugar Stress${history.hba1c ? ` (HbA1c ${history.hba1c}%)` : ''}`,
      category: 'Comorbidities',
      impactPercentage: dmScore,
      severity: dmScore > 20 ? 'high' : 'moderate',
      description: desc,
    });
  }

  // Factor 4: Hypertension & Blood Pressure Severity
  if (history.hasHypertension) {
    let htScore = 12;
    let desc = 'High blood pressure pushes hard against delicate kidney blood vessels, causing wear and tear over time.';

    const sbp = history.systolicBP || 0;
    const dbp = history.diastolicBP || 0;

    if (sbp >= 160 || dbp >= 100) {
      htScore += 16;
      desc += ` High blood pressure reading (${sbp}/${dbp} mmHg) requires prompt attention to protect kidney vessels.`;
    } else if (sbp >= 140 || dbp >= 90) {
      htScore += 8;
      desc += ` Blood pressure above target (${sbp}/${dbp} mmHg) increases strain on kidney filtering units.`;
    }

    score += htScore;
    contributingFactors.push({
      factor: `High Blood Pressure${sbp ? ` (${sbp}/${dbp} mmHg)` : ''}`,
      category: 'Comorbidities',
      impactPercentage: htScore,
      severity: htScore > 20 ? 'high' : 'moderate',
      description: desc,
    });
  }

  // Factor 5: Cardiovascular Disease History
  if (history.hasCVD) {
    score += 12;
    contributingFactors.push({
      factor: 'History of Heart / Circulation Disease',
      category: 'Comorbidities',
      impactPercentage: 12,
      severity: 'moderate',
      description: 'Heart health and kidney function are closely connected; blood flow to the kidneys can be affected by heart health.',
    });
  }

  // Factor 6: Family History of Kidney Failure
  if (history.familyHistory) {
    score += 10;
    contributingFactors.push({
      factor: 'Family History of Kidney Disease',
      category: 'Demographics',
      impactPercentage: 10,
      severity: 'low',
      description: 'Having family members with kidney conditions means regular kidney checkups are especially beneficial for early detection.',
    });
  }

  // Factor 7: NSAID / Nephrotoxic Painkiller Usage
  if (history.nsaidUse) {
    score += 10;
    contributingFactors.push({
      factor: 'Frequent Use of Painkillers (NSAIDs)',
      category: 'Lifestyle',
      impactPercentage: 10,
      severity: 'moderate',
      description: 'Frequent use of common pain medicines (like ibuprofen) reduces protective blood flow to your kidneys.',
    });
  }

  // Factor 8: Smoking Status
  if (history.smokingStatus === 'current') {
    score += 8;
    contributingFactors.push({
      factor: 'Tobacco Smoking',
      category: 'Lifestyle',
      impactPercentage: 8,
      severity: 'low',
      description: 'Smoking restricts blood vessels throughout your body, reducing oxygen and blood supply to your kidneys.',
    });
  } else if (history.smokingStatus === 'former') {
    score += 3;
  }

  // Factor 9: Age & BMI
  if (demographics.age >= 65) {
    score += 8;
    contributingFactors.push({
      factor: `Age Factor (${demographics.age} years)`,
      category: 'Demographics',
      impactPercentage: 8,
      severity: 'low',
      description: 'As we grow older, natural kidney filtering reserve gradually decreases over time.',
    });
  } else if (demographics.age >= 50) {
    score += 4;
  }

  if (bmi >= 35) {
    score += 8;
    contributingFactors.push({
      factor: `Higher Body Weight (BMI ${bmi} kg/m²)`,
      category: 'Demographics',
      impactPercentage: 8,
      severity: 'moderate',
      description: 'Extra body weight forces the kidneys to work harder to filter blood for a larger body volume.',
    });
  }

  // Factor 10: Additional Lab Anomalies (BUN, Hemoglobin, Potassium)
  if (labs.bun && labs.bun > 22) {
    score += 7;
    contributingFactors.push({
      factor: `Elevated Blood Urea Nitrogen (${labs.bun} mg/dL)`,
      category: 'Labs',
      impactPercentage: 7,
      severity: 'low',
      description: 'Blood Urea Nitrogen measures waste buildup in your blood when filtering is slower.',
    });
  }

  if (labs.hemoglobin && labs.hemoglobin < 11.5) {
    score += 8;
    contributingFactors.push({
      factor: `Low Blood Count / Anemia (Hb ${labs.hemoglobin} g/dL)`,
      category: 'Labs',
      impactPercentage: 8,
      severity: 'moderate',
      description: 'Kidneys help produce red blood cells. Lower blood count can happen when kidneys are under stress.',
    });
  }

  if (labs.serumPotassium && (labs.serumPotassium > 5.2 || labs.serumPotassium < 3.5)) {
    score += 6;
    contributingFactors.push({
      factor: `Potassium Level Imbalance (${labs.serumPotassium} mEq/L)`,
      category: 'Labs',
      impactPercentage: 6,
      severity: 'moderate',
      description: 'Potassium levels reflect how effectively your kidneys balance essential minerals in your blood.',
    });
  }

  // Factor 11: Prior Acute Kidney Injury (AKI) History
  if (history.historyOfAKI) {
    score += 14;
    contributingFactors.push({
      factor: 'History of Acute Kidney Injury (AKI)',
      category: 'Comorbidities',
      impactPercentage: 14,
      severity: 'high',
      description: 'Prior episodes of sudden kidney injury leave scar tissue and significantly increase risk of progressive CKD.',
    });
  }

  // Factor 12: Peripheral Edema
  if (history.edemaPresence && history.edemaPresence !== 'none') {
    const edemaPts = history.edemaPresence === 'severe' ? 16 : history.edemaPresence === 'moderate' ? 10 : 5;
    score += edemaPts;
    contributingFactors.push({
      factor: `Peripheral Edema (${history.edemaPresence})`,
      category: 'Comorbidities',
      impactPercentage: edemaPts,
      severity: history.edemaPresence === 'severe' ? 'high' : 'moderate',
      description: 'Swelling in the ankles or face occurs when kidneys cannot effectively remove excess sodium and fluid.',
    });
  }

  // Factor 13: Kidney Stones or Recurrent UTI
  if (history.kidneyStonesOrUTI) {
    score += 8;
    contributingFactors.push({
      factor: 'Recurrent Kidney Stones / UTI',
      category: 'Comorbidities',
      impactPercentage: 8,
      severity: 'low',
      description: 'Repeated urinary tract infections or kidney stones can obstruct flow and damage renal tissue over time.',
    });
  }

  // Factor 14: Gout / Elevated Serum Uric Acid
  if (history.goutOrHyperuricemia || (labs.serumUricAcid && labs.serumUricAcid > 7.0)) {
    score += 8;
    contributingFactors.push({
      factor: `Elevated Uric Acid / Gout${labs.serumUricAcid ? ` (${labs.serumUricAcid} mg/dL)` : ''}`,
      category: 'Labs',
      impactPercentage: 8,
      severity: 'moderate',
      description: 'High uric acid crystals can deposit in renal tubules and accelerate inflammation in kidney filters.',
    });
  }

  // Factor 15: PPIs or Nephrotoxic Drug Exposure
  if (history.ppiOrNephrotoxicDrugs) {
    score += 9;
    contributingFactors.push({
      factor: 'Nephrotoxic Drug / PPI Exposure',
      category: 'Lifestyle',
      impactPercentage: 9,
      severity: 'moderate',
      description: 'Certain proton-pump inhibitors, antibiotics, or unregulated herbal remedies can cause chronic tubulointerstitial injury.',
    });
  }

  // Factor 16: Sedentary Physical Activity
  if (history.physicalActivity === 'sedentary') {
    score += 5;
    contributingFactors.push({
      factor: 'Sedentary Physical Activity Level',
      category: 'Lifestyle',
      impactPercentage: 5,
      severity: 'low',
      description: 'Regular physical activity helps regulate blood pressure, insulin sensitivity, and kidney perfusion.',
    });
  }

  // Factor 17: Phosphorus / Calcium Mineral Balance
  if (labs.serumPhosphorus && labs.serumPhosphorus > 4.5) {
    score += 8;
    contributingFactors.push({
      factor: `Elevated Serum Phosphorus (${labs.serumPhosphorus} mg/dL)`,
      category: 'Labs',
      impactPercentage: 8,
      severity: 'moderate',
      description: 'When kidneys filter slower, phosphorus builds up in the blood, which can weaken bones and affect blood vessels.',
    });
  }

  // Factor 18: Hypoalbuminemia or Urine Dipstick Proteinuria
  if (labs.serumAlbumin && labs.serumAlbumin < 3.5) {
    score += 10;
    contributingFactors.push({
      factor: `Low Serum Albumin (${labs.serumAlbumin} g/dL)`,
      category: 'Labs',
      impactPercentage: 10,
      severity: 'high',
      description: 'Low serum albumin indicates that protein is either leaking through damaged kidney filters or nutritional status is reduced.',
    });
  }

  if (labs.urineProteinDipstick && ['1+', '2+', '3+', '4+'].includes(labs.urineProteinDipstick)) {
    const dipPts = labs.urineProteinDipstick === '4+' || labs.urineProteinDipstick === '3+' ? 25 : labs.urineProteinDipstick === '2+' ? 18 : 12;
    score += dipPts;
    contributingFactors.push({
      factor: `Urinalysis Dipstick Proteinuria (${labs.urineProteinDipstick})`,
      category: 'Labs',
      impactPercentage: dipPts,
      severity: dipPts >= 18 ? 'high' : 'moderate',
      description: 'Positive protein on urine dipstick indicates leakage across the glomerular filter wall.',
    });
  }

  if (labs.hematuriaPresent) {
    score += 10;
    contributingFactors.push({
      factor: 'Microscopic Hematuria (Blood in Urine)',
      category: 'Labs',
      impactPercentage: 10,
      severity: 'moderate',
      description: 'Red blood cells in the urine can indicate glomerular inflammation or urinary tract irritation.',
    });
  }

  // Clamp Risk Score 3% - 98%
  const finalRiskScore = Math.min(Math.max(score, 3), 98);

  // Classify Risk Category
  let riskCategory: RiskCategory = 'Low Risk';
  if (finalRiskScore >= 70 || (finalEGFR && finalEGFR < 30) || (acrMgG && acrMgG > 300 && finalEGFR && finalEGFR < 60)) {
    riskCategory = 'Likely CKD (Very High Risk)';
  } else if (finalRiskScore >= 40) {
    riskCategory = 'High Risk';
  } else if (finalRiskScore >= 15) {
    riskCategory = 'Moderate Risk';
  }

  // STRICTLY SORT contributing factors by impact percentage DESCENDING (highest % first)
  contributingFactors.sort((a, b) => b.impactPercentage - a.impactPercentage);

  // Generate Evidence-Based Medication Recommendations
  const medications = generateMedications(finalEGFR, acrMgG, history, demographics.age, labs);

  // Generate Personalized Clinical Recommendations
  const followUp: string[] = [];
  const lifestyle: string[] = [];
  const clinicalTests: string[] = [];
  let specialistReferral = false;
  let referralReason: string | undefined = undefined;

  // Category specific logic
  if (riskCategory === 'Likely CKD (Very High Risk)') {
    specialistReferral = true;
    referralReason = 'eGFR < 30 or severe macroalbuminuria / composite risk score > 70% requires formal Nephrology specialist management.';
    followUp.push('Schedule a Nephrology (Kidney Specialist) consultation within 2–4 weeks.');
    followUp.push('Repeat eGFR, Serum Creatinine, and Electrolytes in 1 month to assess baseline trajectory.');
    followUp.push('Maintain blood pressure goal under 120/80 mmHg as advised by your doctor.');
    
    clinicalTests.push('Renal Ultrasound (to check kidney structure and size).');
    clinicalTests.push('24-hour urine protein or quantitative ACR test.');
    clinicalTests.push('Vitamin D, Calcium, Phosphate, and Parathyroid Hormone (iPTH) panel.');
    clinicalTests.push('Serum Iron and Ferritin panel to evaluate blood count support.');

    lifestyle.push('Avoid pain relievers like Ibuprofen or Naproxen without consulting your doctor.');
    lifestyle.push('Follow a low-salt diet (under 2 grams of sodium per day).');
    lifestyle.push('Maintain moderate protein intake recommended by your kidney dietitian.');
    if (history.hasDiabetes) {
      lifestyle.push('Discuss kidney-protective diabetes medications (such as SGLT2 inhibitors) with your physician.');
    }
  } else if (riskCategory === 'High Risk') {
    specialistReferral = (finalEGFR !== undefined && finalEGFR < 45) || (acrMgG !== undefined && acrMgG > 300);
    referralReason = specialistReferral ? 'eGFR < 45 or ACR > 300 warrants kidney specialist consultation.' : undefined;

    followUp.push('Re-evaluate kidney function (eGFR & Creatinine) and urine protein test in 3 months.');
    followUp.push('Check blood pressure weekly; aim for under 130/80 mmHg.');
    
    clinicalTests.push('Urine Albumin-to-Creatinine Ratio (ACR) re-test.');
    clinicalTests.push('Comprehensive Blood & Lipid Panel.');
    clinicalTests.push('HbA1c test every 3 months if managing blood sugar.');

    lifestyle.push('Use safer alternatives for body aches instead of daily painkiller (NSAID) pills.');
    lifestyle.push('Reduce dietary salt intake in meals.');
    if (history.smokingStatus === 'current') {
      lifestyle.push('Explore tobacco cessation support (smoking affects kidney blood vessels).');
    }
    lifestyle.push('Stay comfortably hydrated with 1.5–2 liters of water daily unless advised otherwise.');
  } else if (riskCategory === 'Moderate Risk') {
    followUp.push('Schedule routine annual or semi-annual kidney checkups with your doctor.');
    followUp.push('Monitor blood pressure monthly; maintain below 130/80 mmHg.');

    clinicalTests.push('Annual Urine ACR test.');
    clinicalTests.push('Annual Serum Creatinine and eGFR check.');

    lifestyle.push('Limit painkiller pills to occasional short-term use.');
    lifestyle.push('Enjoy a balanced diet rich in vegetables, fruits, and low sodium.');
    lifestyle.push('Engage in 150 minutes of light-to-moderate exercise per week.');
  } else {
    // Low risk
    followUp.push('Maintain regular annual wellness checkups with your primary care provider.');
    clinicalTests.push('Routine annual blood sugar and blood pressure screening.');
    lifestyle.push('Maintain a healthy body weight and active routine.');
    lifestyle.push('Stay well-hydrated and follow a balanced diet.');
  }

  // Targeted recommendations based on expanded renal & clinical inputs
  if (history.edemaPresence && history.edemaPresence !== 'none') {
    lifestyle.push('Monitor daily morning weight and elevate legs when resting to manage peripheral swelling.');
    followUp.push('Review fluid balance and diuretic response with your physician.');
  }
  if (history.historyOfAKI) {
    followUp.push('Maintain careful renal surveillance after prior AKI episodes; avoid dehydration during illnesses.');
  }
  if (history.kidneyStonesOrUTI) {
    lifestyle.push('Aim for 2.5–3.0 liters of daily fluid intake (unless fluid-restricted) to prevent stone recurrence.');
    clinicalTests.push('Urinalysis and stone composition screening if recurrent episodes occur.');
  }
  if (history.goutOrHyperuricemia || (labs.serumUricAcid && labs.serumUricAcid > 7.0)) {
    lifestyle.push('Reduce intake of high-purine foods (red meat, shellfish, fructose drinks) to help control uric acid.');
  }
  if (labs.serumPhosphorus && labs.serumPhosphorus > 4.5) {
    lifestyle.push('Limit processed foods and dark colas containing inorganic phosphate additives.');
    clinicalTests.push('Periodic serum calcium, phosphorus, and PTH monitoring.');
  }

  return {
    id: `assess-${Date.now()}`,
    timestamp: new Date().toISOString(),
    patientName: demographics.patientName || 'Anonymous Patient',
    demographics,
    history,
    labs,
    calculatedBMI: bmi,
    calculatedCreatinineMgDl: creatinineMgDl,
    calculatedACRMgG: acrMgG,
    calculatedEGFR: finalEGFR,
    riskScore: finalRiskScore,
    riskCategory,
    kdigoStage,
    contributingFactors,
    medications,
    recommendations: {
      followUp,
      lifestyle,
      clinicalTests,
      specialistReferral,
      referralReason,
    },
  };
}

/**
 * Pre-configured clinical test profiles for instant 1-click loading
 */
export const SAMPLE_TEST_CASES: SampleTestCase[] = [
  {
    id: 'case-1',
    title: 'Healthy Young Adult',
    tagline: '28y Female • No comorbidities • Normal labs',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    data: {
      demographics: { patientName: 'Jane Doe', age: 28, sex: 'female' as const, heightCm: 168, weightKg: 62 },
      history: {
        hasDiabetes: false,
        glucoseUnit: 'mg/dL' as const,
        hasHypertension: false,
        systolicBP: 116,
        diastolicBP: 74,
        familyHistory: false,
        hasCVD: false,
        smokingStatus: 'never' as const,
        nsaidUse: false,
        historyOfAKI: false,
        edemaPresence: 'none' as const,
        kidneyStonesOrUTI: false,
        goutOrHyperuricemia: false,
        ppiOrNephrotoxicDrugs: false,
        physicalActivity: 'active' as const,
      },
      labs: {
        creatinine: 0.8,
        creatinineUnit: 'mg/dL' as const,
        useManualEGFR: false,
        acr: 12,
        acrUnit: 'mg/g' as const,
        bun: 14,
        hemoglobin: 13.5,
        serumUricAcid: 4.8,
        serumPhosphorus: 3.4,
        serumCalcium: 9.5,
        serumAlbumin: 4.5,
        urineProteinDipstick: 'negative' as const,
        hematuriaPresent: false,
      },
    },
  },
  {
    id: 'case-2',
    title: 'Moderate Risk Diabetic / HTN',
    tagline: '58y Male • Diabetes & Controlled HTN • Microalbuminuria',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    data: {
      demographics: { patientName: 'Robert Johnson', age: 58, sex: 'male' as const, heightCm: 175, weightKg: 86 },
      history: {
        hasDiabetes: true,
        hba1c: 7.6,
        fastingGlucose: 142,
        glucoseUnit: 'mg/dL' as const,
        hasHypertension: true,
        systolicBP: 138,
        diastolicBP: 86,
        familyHistory: true,
        hasCVD: false,
        smokingStatus: 'former' as const,
        nsaidUse: false,
        historyOfAKI: false,
        edemaPresence: 'mild' as const,
        kidneyStonesOrUTI: false,
        goutOrHyperuricemia: true,
        ppiOrNephrotoxicDrugs: false,
        physicalActivity: 'moderate' as const,
      },
      labs: {
        creatinine: 1.2,
        creatinineUnit: 'mg/dL' as const,
        useManualEGFR: false,
        acr: 120,
        acrUnit: 'mg/g' as const,
        bun: 19,
        hemoglobin: 13.8,
        serumUricAcid: 7.2,
        serumPhosphorus: 3.8,
        serumCalcium: 9.3,
        serumAlbumin: 4.0,
        urineProteinDipstick: 'trace' as const,
        hematuriaPresent: false,
      },
    },
  },
  {
    id: 'case-3',
    title: 'High Risk / Stage 3b CKD',
    tagline: '66y Female • Diabetes, Uncontrolled BP • eGFR 38 • Severe ACR',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-200',
    data: {
      demographics: { patientName: 'Eleanor Vance', age: 66, sex: 'female' as const, heightCm: 162, weightKg: 78 },
      history: {
        hasDiabetes: true,
        hba1c: 8.8,
        glucoseUnit: 'mg/dL' as const,
        hasHypertension: true,
        systolicBP: 154,
        diastolicBP: 94,
        familyHistory: true,
        hasCVD: true,
        smokingStatus: 'never' as const,
        nsaidUse: true,
        historyOfAKI: true,
        edemaPresence: 'moderate' as const,
        kidneyStonesOrUTI: true,
        goutOrHyperuricemia: true,
        ppiOrNephrotoxicDrugs: true,
        physicalActivity: 'sedentary' as const,
      },
      labs: {
        creatinine: 1.8,
        creatinineUnit: 'mg/dL' as const,
        useManualEGFR: false,
        acr: 380,
        acrUnit: 'mg/g' as const,
        bun: 28,
        hemoglobin: 11.2,
        serumUricAcid: 8.1,
        serumPhosphorus: 4.6,
        serumCalcium: 8.9,
        serumAlbumin: 3.4,
        urineProteinDipstick: '2+' as const,
        hematuriaPresent: true,
      },
    },
  },
  {
    id: 'case-4',
    title: 'Advanced CKD Stage 4',
    tagline: '74y Male • eGFR 22 • High BUN • Anemia • NSAID chronic user',
    badgeColor: 'bg-red-100 text-red-800 border-red-200',
    data: {
      demographics: { patientName: 'Arthur Pendelton', age: 74, sex: 'male' as const, heightCm: 172, weightKg: 70 },
      history: {
        hasDiabetes: true,
        hba1c: 7.9,
        glucoseUnit: 'mg/dL' as const,
        hasHypertension: true,
        systolicBP: 162,
        diastolicBP: 96,
        familyHistory: true,
        hasCVD: true,
        smokingStatus: 'current' as const,
        nsaidUse: true,
        historyOfAKI: true,
        edemaPresence: 'severe' as const,
        kidneyStonesOrUTI: false,
        goutOrHyperuricemia: true,
        ppiOrNephrotoxicDrugs: true,
        physicalActivity: 'sedentary' as const,
      },
      labs: {
        creatinine: 3.1,
        creatinineUnit: 'mg/dL' as const,
        useManualEGFR: false,
        acr: 650,
        acrUnit: 'mg/g' as const,
        bun: 42,
        hemoglobin: 10.1,
        serumPotassium: 5.4,
        serumUricAcid: 9.4,
        serumPhosphorus: 5.2,
        serumCalcium: 8.4,
        serumAlbumin: 3.0,
        urineProteinDipstick: '3+' as const,
        hematuriaPresent: true,
      },
    },
  },
];
