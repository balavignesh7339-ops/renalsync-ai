import { Language, RiskCategory } from '../types';

export const TRANSLATIONS = {
  en: {
    appTitle: 'RenalSync',
    appSubTitle: 'Clinical CKD Risk Assessment & Staging Engine',
    
    // Header & Controls
    newAssessment: 'New Assessment',
    history: 'Saved Records',
    uploadReport: 'Upload Lab Report',
    selectLanguage: 'Language',

    // Steps
    step1Title: '1. Patient Demographics',
    step2Title: '2. Clinical History & Vitals',
    step3Title: '3. Lab Biomarkers',

    // Form Labels
    patientName: 'Patient Name / ID',
    patientNamePlaceholder: 'e.g. Robert Johnson / #1042',
    age: 'Age (years)',
    sex: 'Sex at birth',
    male: 'Male',
    female: 'Female',
    height: 'Height (cm)',
    weight: 'Weight (kg)',
    
    hasDiabetes: 'Type 1 or Type 2 Diabetes',
    hba1c: 'HbA1c (%)',
    fastingGlucose: 'Fasting Glucose (mg/dL)',
    hasHypertension: 'Hypertension (High Blood Pressure)',
    systolicBP: 'Systolic BP (mmHg)',
    diastolicBP: 'Diastolic BP (mmHg)',
    familyHistory: 'Family History of Kidney Disease',
    hasCVD: 'Cardiovascular Disease History',
    smokingStatus: 'Smoking Status',
    never: 'Never Smoked',
    former: 'Former Smoker',
    current: 'Current Smoker',
    nsaidUse: 'Frequent Painkiller (NSAID) Use',
    historyOfAKI: 'Prior Acute Kidney Injury (AKI) History',
    edemaPresence: 'Peripheral Edema (Ankle/Facial Swelling)',
    edemaNone: 'None (No visible swelling)',
    edemaMild: 'Mild (+1 Pitting / Ankle puffiness)',
    edemaModerate: 'Moderate (+2 to +3 Lower Leg Swelling)',
    edemaSevere: 'Severe (Anasarca / Marked Generalized Swelling)',
    kidneyStonesOrUTI: 'Recurrent Kidney Stones or UTI',
    goutOrHyperuricemia: 'History of Gout / Elevated Uric Acid',
    ppiOrNephrotoxicDrugs: 'Regular PPIs / Herbal / Nephrotoxic Drugs',
    physicalActivity: 'Physical Activity Level',
    activitySedentary: 'Sedentary (Little or no exercise)',
    activityModerate: 'Moderate (150 mins/week light activity)',
    activityActive: 'Active (Daily structured aerobic/strength)',

    serumCreatinine: 'Serum Creatinine (mg/dL)',
    egfr: 'Calculated / Direct eGFR (mL/min/1.73m²)',
    useManualEGFR: 'I have a direct eGFR value from lab',
    uacr: 'Urine Albumin-to-Creatinine Ratio (UACR) (mg/g)',
    bun: 'Blood Urea Nitrogen (BUN) (mg/dL)',
    hemoglobin: 'Hemoglobin (g/dL)',
    potassium: 'Serum Potassium (mEq/L)',
    serumUricAcid: 'Serum Uric Acid (mg/dL)',
    serumPhosphorus: 'Serum Phosphorus (mg/dL)',
    serumCalcium: 'Serum Calcium (mg/dL)',
    serumAlbumin: 'Serum Albumin (g/dL)',
    urineProteinDipstick: 'Urinalysis Dipstick Protein Screen',
    hematuriaPresent: 'Hematuria (Blood in Urine on Microscopy)',

    // Buttons
    nextStep: 'Continue to Next Step',
    prevStep: 'Back',
    evaluateRisk: 'Evaluate CKD Risk & Generate Report',
    samplePatients: 'Or test with sample patient scenarios:',

    // Report Dashboard
    evaluationReport: 'Evaluation Report',
    patientRiskDashboard: 'Patient Risk & Clinical Dashboard',
    downloadPdf: 'Download PDF Report',
    printReport: 'Print Report',
    riskScore: 'Composite CKD Risk Score',
    estimatedRisk: 'Estimated Risk',
    egfrLevel: 'eGFR Level',
    urineACR: 'Urine ACR',
    riskCategory: 'Evaluated Risk Category',
    kdigoClassification: 'KDIGO 2021 Staging',
    keyFactorsTitle: 'Key Contributing Risk Factors',
    keyFactorsSub: 'Ordered by highest numerical impact on kidney risk (+%)',
    medicationsTitle: 'Prescription & Medication Recommendations',
    medicationsSub: 'Evidence-based pharmacological therapies according to KDIGO guidelines',
    doctorNotesTitle: 'Doctor\'s Custom Prescription & Clinical Notes',
    doctorNotesPlaceholder: 'Write custom clinician recommendations, specific drug dosages, or follow-up instructions here...',
    clinicalRecsTitle: 'Clinical Management Recommendations',

    // Risk Categories
    'Low Risk': 'Low Risk',
    'Moderate Risk': 'Moderate Risk',
    'High Risk': 'High Risk',
    'Likely CKD (Very High Risk)': 'Likely CKD (Very High Risk)',

    // Upload Modal
    uploadModalTitle: 'Upload Patient Lab Report',
    uploadModalSub: 'Upload blood test images, PDFs, or medical notes to auto-extract laboratory values',
    dragDropText: 'Drag & drop lab report image/PDF here, or click to browse',
    sampleReports: 'Or click a sample lab report to test automatic parsing:',
    extractedData: 'Extracted Biomarkers from Report',
    applyExtracted: 'Apply Extracted Values to Assessment Form',
  },

  ta: {
    appTitle: 'ரினல்சின்க்',
    appSubTitle: 'சிறுநீரக நோய் (CKD) ஆபத்து மதிப்பீட்டு அமைப்பு',
    
    // Header & Controls
    newAssessment: 'புதிய பரிசோதனை',
    history: 'சேமிக்கப்பட்ட பதிவுகள்',
    uploadReport: 'ஆய்வக அறிக்கையைப் பதிவேற்று',
    selectLanguage: 'மொழி',

    // Steps
    step1Title: '1. நோயாளி விவரங்கள்',
    step2Title: '2. மருத்துவ வரலாறு & இரத்த அழுத்தம்',
    step3Title: '3. இரத்த/சிறுநீரக பரிசோதனை அளவுகள்',

    // Form Labels
    patientName: 'நோயாளி பெயர் / அடையாள எண்',
    patientNamePlaceholder: 'எ.கா. திரு. குமார் / #1042',
    age: 'வயது (ஆண்டுகள்)',
    sex: 'பாலினம்',
    male: 'ஆண்',
    female: 'பெண்',
    height: 'உயரம் (செ.மீ)',
    weight: 'எடை (கி.கி)',
    
    hasDiabetes: 'நீரிழிவு நோய் (சர்க்கரை நோய்)',
    hba1c: 'HbA1c அளவு (%)',
    fastingGlucose: 'வெறும் வயிற்று சர்க்கரை (mg/dL)',
    hasHypertension: 'உயர் இரத்த அழுத்தம்',
    systolicBP: 'சிஸ்டோலிக் BP (mmHg)',
    diastolicBP: 'டயஸ்டோலிக் BP (mmHg)',
    familyHistory: 'குடும்பத்தில் சிறுநீரக நோய் வரலாறு',
    hasCVD: 'இதய நோய் வரலாறு',
    smokingStatus: 'புகைபிடிக்கும் பழக்கம்',
    never: 'புகைபிடிப்பதில்லை',
    former: 'முன்பு புகைபிடித்தவர்',
    current: 'தற்போது புகைபிடிப்பவர்',
    nsaidUse: 'அடிக்கடி வலி நிவாரணி மாத்திரைகள் பயன்படுத்துபவர்',
    historyOfAKI: 'முன்பு ஏற்பட்ட திடீர் சிறுநீரக பாதிப்பு (AKI) வரலாறு',
    edemaPresence: 'கால்களில் வீக்கம் (Edema / நீர்க்கட்டு)',
    edemaNone: 'இல்லை (வீக்கம் இல்லை)',
    edemaMild: 'லேசான வீக்கம் (கணுக்கால் பகுதி)',
    edemaModerate: 'மிதமான வீக்கம் (கால் முழுவதும்)',
    edemaSevere: 'கடுமையான உடல் வீக்கம் (Anasarca)',
    kidneyStonesOrUTI: 'அடிக்கடி சிறுநீரகக் கல் அல்லது சிறுநீர் தொற்று',
    goutOrHyperuricemia: 'கவுட் (Gout) அல்லது அதிக யூரிக் ஆசிட் வரலாறு',
    ppiOrNephrotoxicDrugs: 'தொடர்ச்சியான PPI மாத்திரைகள் / மூலிகை மருந்துகள்',
    physicalActivity: 'உடல் உழைப்பு / உடற்பயிற்சி அளவு',
    activitySedentary: 'குறைந்த உழைப்பு (உட்கார்ந்த நிலை)',
    activityModerate: 'மிதமான உழைப்பு (வாரம் 150 நிமிடம்)',
    activityActive: 'சுறுசுறுப்பான உடற்பயிற்சி',

    serumCreatinine: 'சீரம் கிரியேட்டினின் (mg/dL)',
    egfr: 'கணக்கிடப்பட்ட eGFR (mL/min/1.73m²)',
    useManualEGFR: 'என்னிடம் நேரடி eGFR ஆய்வக மதிப்பு உள்ளது',
    uacr: 'சிறுநீரில் புரதக் கசிவு (UACR) (mg/g)',
    bun: 'இரத்த யூரியா நைட்ரஜன் (BUN) (mg/dL)',
    hemoglobin: 'ஹீமோகுளோபின் (g/dL)',
    potassium: 'சீரம் பொட்டாசியம் (mEq/L)',
    serumUricAcid: 'சீரம் யூரிக் ஆசிட் (mg/dL)',
    serumPhosphorus: 'சீரம் பாஸ்பரஸ் (mg/dL)',
    serumCalcium: 'சீரம் கால்சியம் (mg/dL)',
    serumAlbumin: 'சீரம் அல்புமின் (g/dL)',
    urineProteinDipstick: 'சிறுநீர் புரத பரிசோதனை (Dipstick Protein)',
    hematuriaPresent: 'சிறுநீரில் இரத்தம் வருதல் (Hematuria)',

    // Buttons
    nextStep: 'அடுத்த கட்டத்திற்குச் செல்',
    prevStep: 'பின்னால்',
    evaluateRisk: 'சிறுநீரக ஆபத்தைக் கணக்கிட்டு அறிக்கை உருவாக்கு',
    samplePatients: 'அல்லது மாதிரி நோயாளி தரவுகளுடன் சோதிக்கவும்:',

    // Report Dashboard
    evaluationReport: 'மதிப்பீட்டு அறிக்கை',
    patientRiskDashboard: 'நோயாளி ஆபத்து & மருத்துவ டாஷ்போர்டு',
    downloadPdf: 'PDF அறிக்கையைப் பதிவிறக்கு',
    printReport: 'அறிக்கையை அச்சிடு',
    riskScore: 'மொத்த சிறுநீரக ஆபத்து சதவீதம்',
    estimatedRisk: 'கணிக்கப்பட்ட ஆபத்து அளவு',
    egfrLevel: 'eGFR அளவு',
    urineACR: 'சிறுநீர் ACR',
    riskCategory: 'ஆபத்து நிலை வகை',
    kdigoClassification: 'KDIGO 2021 சர்வதேச நிலைப்பாடு',
    keyFactorsTitle: 'முக்கிய சிறுநீரக ஆபத்து காரணிகள்',
    keyFactorsSub: 'அதிகபட்ச ஆபத்தை ஏற்படுத்தும் காரணிகளின் வரிசை (+%)',
    medicationsTitle: 'மருத்துவர் பரிந்துரை மற்றும் மருந்து பரிந்துரைகள்',
    medicationsSub: 'KDIGO வழிகாட்டுதல்களின்படி சான்றளிக்கப்பட்ட மருந்துகள்',
    doctorNotesTitle: 'மருத்துவரின் தனிப்பட்ட மருந்துச் சீட்டு & குறிப்புகள்',
    doctorNotesPlaceholder: 'மருத்துவர் தங்கள் பிரத்யேக மருந்து விவரங்கள் மற்றும் அறிவுரைகளை இங்கு எழுதலாம்...',
    clinicalRecsTitle: 'மருத்துவப் பராமரிப்புப் பரிந்துரைகள்',

    // Risk Categories
    'Low Risk': 'குறைந்த ஆபத்து',
    'Moderate Risk': 'மிதமான ஆபத்து',
    'High Risk': 'அதிக ஆபத்து',
    'Likely CKD (Very High Risk)': 'சிறுநீரக நோய் சாத்தியம் (மிக அதிக ஆபத்து)',

    // Upload Modal
    uploadModalTitle: 'நோயாளி ஆய்வக அறிக்கையைப் பதிவேற்றவும்',
    uploadModalSub: 'இரத்த/சிறுநீரக பரிசோதனை படங்கள் அல்லது PDF பதிவேற்றினால் தரவுகள் தானாகவே பெறப்படும்',
    dragDropText: 'ஆய்வக அறிக்கையை இங்கே இழுத்து விடவும், அல்லது கிளிக் செய்யவும்',
    sampleReports: 'தானியங்கி சோதனையை சரிபார்க்க மாதிரி அறிக்கையைக் கிளிக் செய்க:',
    extractedData: 'அறிக்கையிலிருந்து பெறப்பட்ட பரிசோதனை அளவுகள்',
    applyExtracted: 'இந்த அளவுகளைப் படிவத்தில் சேர்க்கவும்',
  },

  hi: {
    appTitle: 'रीनलसिंक',
    appSubTitle: 'क्रॉनिक किडनी डिजीज (CKD) जोखिम मूल्यांकन प्रणाली',
    
    // Header & Controls
    newAssessment: 'नया मूल्यांकन',
    history: 'सहेजे गए रिकॉर्ड',
    uploadReport: 'लैब रिपोर्ट अपलोड करें',
    selectLanguage: 'भाषा',

    // Steps
    step1Title: '1. रोगी जनसांख्यिकी',
    step2Title: '2. नैदानिक इतिहास और रक्तचाप',
    step3Title: '3. लैब परीक्षण बायोमार्कर',

    // Form Labels
    patientName: 'रोगी का नाम / आईडी',
    patientNamePlaceholder: 'उदा. राजेश शर्मा / #1042',
    age: 'आयु (वर्ष)',
    sex: 'लिंग',
    male: 'पुरुष',
    female: 'महिला',
    height: 'ऊंचाई (सेमी)',
    weight: 'वजन (किग्रा)',
    
    hasDiabetes: 'मधुमेह (डायबिटीज)',
    hba1c: 'HbA1c स्तर (%)',
    fastingGlucose: 'फास्टिंग ब्लड शुगर (mg/dL)',
    hasHypertension: 'उच्च रक्तचाप (हाइपरटेंशन)',
    systolicBP: 'सिस्टोलिक बीपी (mmHg)',
    diastolicBP: 'डायस्टोलिक बीपी (mmHg)',
    familyHistory: 'परिवार में गुर्दे की बीमारी का इतिहास',
    hasCVD: 'हृदय रोग का इतिहास',
    smokingStatus: 'धूम्रपान की स्थिति',
    never: 'कभी धूम्रपान नहीं किया',
    former: 'पूर्व धूम्रपान करने वाला',
    current: 'वर्तमान धूम्रपान करने वाला',
    nsaidUse: 'दर्द निवारक गोलियों (NSAIDs) का बार-बार उपयोग',
    historyOfAKI: 'पूर्व में अचानक किडनी क्षति (AKI) का इतिहास',
    edemaPresence: 'पैरों या चेहरे पर सूजन (Edema)',
    edemaNone: 'कोई सूजन नहीं',
    edemaMild: 'हल्की सूजन (टखने पर)',
    edemaModerate: 'मध्यम सूजन (पैर में)',
    edemaSevere: 'गंभीर सूजन (पूरे शरीर में)',
    kidneyStonesOrUTI: 'बार-बार पथरी या मूत्र संक्रमण (UTI)',
    goutOrHyperuricemia: 'गठिया (Gout) या उच्च यूरिक एसिड का इतिहास',
    ppiOrNephrotoxicDrugs: 'नियमित PPI या किडनी के लिए हानिकारक दवाएं',
    physicalActivity: 'शारीरिक गतिविधि का स्तर',
    activitySedentary: 'निष्क्रिय (बहुत कम व्यायाम)',
    activityModerate: 'मध्यम व्यायाम (150 मिनट/सप्ताह)',
    activityActive: 'सक्रिय व्यायाम',

    serumCreatinine: 'सीरम क्रिएटिनिन (mg/dL)',
    egfr: 'गणना की गई eGFR (mL/min/1.73m²)',
    useManualEGFR: 'मेरे पास लैब से प्रत्यक्ष eGFR मान है',
    uacr: 'यूरिन एल्बुमिन-टू-क्रिएटिनिन अनुपात (UACR) (mg/g)',
    bun: 'ब्लड यूरिया नाइट्रोजन (BUN) (mg/dL)',
    hemoglobin: 'हीमोग्लोबिन (g/dL)',
    potassium: 'सीरम पोटेशियम (mEq/L)',
    serumUricAcid: 'सीरम यूरिक एसिड (mg/dL)',
    serumPhosphorus: 'सीरम फॉस्फोरस (mg/dL)',
    serumCalcium: 'सीरम कैल्शियम (mg/dL)',
    serumAlbumin: 'सीरम एल्बुमिन (g/dL)',
    urineProteinDipstick: 'यूरिन प्रोटीन डिपस्टिक जांच',
    hematuriaPresent: 'मूत्र में रक्त (Hematuria)',

    // Buttons
    nextStep: 'अगले चरण पर बढ़ें',
    prevStep: 'पीछे जाएं',
    evaluateRisk: 'किडनी जोखिम की गणना करें और रिपोर्ट बनाएं',
    samplePatients: 'या नमूना रोगी डेटा के साथ परीक्षण करें:',

    // Report Dashboard
    evaluationReport: 'मूल्यांकन रिपोर्ट',
    patientRiskDashboard: 'रोगी जोखिम और क्लिनिकल डैशबोर्ड',
    downloadPdf: 'PDF रिपोर्ट डाउनलोड करें',
    printReport: 'रिपोर्ट प्रिंट करें',
    riskScore: 'कुल किडनी जोखिम प्रतिशत',
    estimatedRisk: 'अनुमानित जोखिम स्तर',
    egfrLevel: 'eGFR स्तर',
    urineACR: 'यूरिन ACR',
    riskCategory: 'जोखिम श्रेणी',
    kdigoClassification: 'KDIGO 2021 अंतर्राष्ट्रीय वर्गीकरण',
    keyFactorsTitle: 'मुख्य किडनी जोखिम कारक',
    keyFactorsSub: 'उच्चतम प्रभाव प्रतिशत के अनुसार क्रमबद्ध (+%)',
    medicationsTitle: 'डॉक्टर का पर्चा और दवा सिफारिशें',
    medicationsSub: 'KDIGO दिशानिर्देशों के अनुसार साक्ष्य-आधारित दवाएं',
    doctorNotesTitle: 'डॉक्टर का कस्टम पर्चा और क्लिनिकल नोट्स',
    doctorNotesPlaceholder: 'डॉक्टर अपनी विशेष दवाएं और सलाह यहां लिख सकते हैं...',
    clinicalRecsTitle: 'नैदानिक प्रबंधन सिफारिशें',

    // Risk Categories
    'Low Risk': 'कम जोखिम',
    'Moderate Risk': 'मध्यम जोखिम',
    'High Risk': 'उच्च जोखिम',
    'Likely CKD (Very High Risk)': 'संभावित सीकेडी (अत्यधिक जोखिम)',

    // Upload Modal
    uploadModalTitle: 'रोगी लैब रिपोर्ट अपलोड करें',
    uploadModalSub: 'ब्लड/यूरिन रिपोर्ट फोटो या PDF अपलोड करें, मान स्वतः निकाले जाएंगे',
    dragDropText: 'लैब रिपोर्ट की फोटो या PDF यहां खींचें या क्लिक करें',
    sampleReports: 'स्वचालित परीक्षण के लिए नमूना रिपोर्ट पर क्लिक करें:',
    extractedData: 'रिपोर्ट से निकाले गए लैब मान',
    applyExtracted: 'इन मानों को फॉर्म में लागू करें',
  }
};

export function t(lang: Language, key: keyof typeof TRANSLATIONS['en']): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['en'];
  return dict[key] || TRANSLATIONS['en'][key] || key;
}

export function translateRiskCategory(risk: RiskCategory, lang: Language): string {
  if (lang === 'ta') {
    if (risk === 'Low Risk') return 'குறைந்த ஆபத்து';
    if (risk === 'Moderate Risk') return 'மிதமான ஆபத்து';
    if (risk === 'High Risk') return 'அதிக ஆபத்து';
    if (risk === 'Likely CKD (Very High Risk)') return 'சிறுநீரக நோய் சாத்தியம் (மிக அதிக ஆபத்து)';
  } else if (lang === 'hi') {
    if (risk === 'Low Risk') return 'कम जोखिम';
    if (risk === 'Moderate Risk') return 'मध्यम जोखिम';
    if (risk === 'High Risk') return 'उच्च जोखिम';
    if (risk === 'Likely CKD (Very High Risk)') return 'संभावित सीकेडी (अत्यधिक जोखिम)';
  }
  return risk;
}
