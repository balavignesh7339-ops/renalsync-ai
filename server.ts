import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Health Check API
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "KidneyRisk CKD Predictor" });
});

// Helper: generate a clean, simple, easy-to-understand fallback consultation guide
function generateSimpleConsultationGuide(data: any): string {
  const gStage = data.kdigoStage?.gStage || "2";
  const aStage = data.kdigoStage?.aStage || "2";
  const egfr = data.calculatedEGFR ? Math.round(data.calculatedEGFR) : 75;
  const acr = data.labs?.acr || 45;
  const riskCategory = data.riskCategory || "Moderate Risk";

  let statusExplanation = "";
  if (gStage === "1" || gStage === "2") {
    statusExplanation = `Your kidney filter speed (eGFR of <strong>${egfr}</strong>) is currently in a stable range. We noticed ${acr > 30 ? "some mild protein" : "minimal protein"} in your urine, which means protecting your kidneys now can help keep them strong for years to come.`;
  } else if (gStage === "3a" || gStage === "3b") {
    statusExplanation = `Your kidney filter speed (eGFR of <strong>${egfr}</strong>) indicates moderate stress on your kidneys' filtration system. Combined with your urine protein level (<strong>${acr} mg/g</strong>), proactive care with your doctor is important to slow down or prevent further changes.`;
  } else {
    statusExplanation = `Your kidney filter speed (eGFR of <strong>${egfr}</strong>) indicates that your kidneys need active medical support. Partnering closely with a nephrologist (kidney specialist) is the best step to protect your remaining kidney function.`;
  }

  const hasDiabetes = data.history?.hasDiabetes;
  const hasBP = data.history?.hasHypertension;

  return `
<div class="space-y-4 font-sans">
  <!-- Box 1: What Your Numbers Mean in Plain English -->
  <div class="bg-[#f2f7f1] border border-[#8ba888]/40 rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#8ba888]/20 text-[#2a4428]">1. PLAIN ENGLISH SUMMARY</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-1">What Your Kidney Numbers Mean</h4>
    <p class="text-xs text-[#3a5837] leading-relaxed">
      ${statusExplanation} Overall, your profile is classified as <strong>${riskCategory}</strong>.
    </p>
  </div>

  <!-- Box 2: 3 Questions to Ask Your Doctor -->
  <div class="bg-[#fcf8f2] border border-[#d8a070]/40 rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#d8a070]/20 text-[#7d4e24]">2. DOCTOR CONSULTATION GUIDE</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-2.5">3 Simple Questions to Ask at Your Next Appointment</h4>
    <ul class="space-y-2 text-xs text-[#68401c]">
      <li class="flex items-start">
        <span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span>
        <span><strong>"Are my current medications protecting my kidneys?"</strong> — Ask if kidney-protective therapies (like ACE inhibitors, ARBs, or SGLT2 inhibitors) are right for you.</span>
      </li>
      <li class="flex items-start">
        <span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span>
        <span><strong>"What is my personal target for ${hasBP ? "blood pressure" : "blood sugar and blood pressure"}?"</strong> — Keeping numbers within healthy ranges reduces filter strain.</span>
      </li>
      <li class="flex items-start">
        <span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span>
        <span><strong>"How often should we re-check my urine protein and blood eGFR?"</strong> — Regular monitoring helps catch small changes early.</span>
      </li>
    </ul>
  </div>

  <!-- Box 3: 3 Easy Daily Habits -->
  <div class="bg-[#fcfbf9] border border-[#e5e1d8] rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1a1a1a]/10 text-[#3a3a3a]">3. ACTIONABLE DAILY STEPS</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-2.5">3 Simple Habits to Protect Your Kidneys</h4>
    <ul class="space-y-2 text-xs text-[#4a4a4a]">
      <li class="flex items-start">
        <span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span>
        <span><strong>Stay well-hydrated with water:</strong> Choose plain water over sugary drinks or sodas to help your kidneys flush waste naturally.</span>
      </li>
      <li class="flex items-start">
        <span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span>
        <span><strong>Be mindful of daily salt intake:</strong> Try to keep sodium below 2,000 mg per day to keep your blood pressure steady.</span>
      </li>
      <li class="flex items-start">
        <span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span>
        <span><strong>Avoid over-the-counter NSAID pain relievers:</strong> Limit medications like ibuprofen or naproxen, which can reduce blood flow to kidney filters.</span>
      </li>
    </ul>
  </div>
</div>
`.trim();
}

// Server-Side Gemini API route for AI Clinical Explanation & Doctor Discussion Points
app.post("/api/assess-ai", async (req, res) => {
  try {
    const { assessmentData } = req.body;
    if (!assessmentData) {
      return res.status(400).json({ error: "Missing assessment data." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return simple fallback if API key is not configured
      return res.json({
        summary: generateSimpleConsultationGuide(assessmentData),
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = `
You are a friendly, patient-centered medical AI Assistant. A patient wants an EASY-TO-UNDERSTAND, SIMPLE guide before their doctor's appointment.
CRITICAL INSTRUCTION: Do NOT write huge paragraphs or use medical jargon. Keep the wording very simple, concise, and easy to read (6th-grade reading level).

Patient CKD Risk Profile:
- KDIGO Category: ${assessmentData.riskCategory} (Risk Score: ${assessmentData.riskScore}%)
- Kidney Filter Speed (eGFR): ${assessmentData.calculatedEGFR ? assessmentData.calculatedEGFR.toFixed(0) + " mL/min" : "Not calculated"} (KDIGO Stage G${assessmentData.kdigoStage?.gStage || "?"})
- Urine Protein Level (ACR): ${assessmentData.labs.acr ? assessmentData.labs.acr + " mg/g" : "Not tested"} (KDIGO Stage A${assessmentData.kdigoStage?.aStage || "?"})
- Health History: ${assessmentData.history.hasDiabetes ? "Diabetes, " : ""}${assessmentData.history.hasHypertension ? "High Blood Pressure, " : ""}${!assessmentData.history.hasDiabetes && !assessmentData.history.hasHypertension ? "No diabetes or hypertension" : ""}

Please provide a SIMPLE, concise HTML response with exactly 3 short, easy-to-read sections formatted like this:

<div class="space-y-4 font-sans">
  <!-- Box 1: Simple Plain-English Summary -->
  <div class="bg-[#f2f7f1] border border-[#8ba888]/40 rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#8ba888]/20 text-[#2a4428]">1. PLAIN ENGLISH SUMMARY</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-1">What Your Kidney Numbers Mean</h4>
    <p class="text-xs text-[#3a5837] leading-relaxed">
      [Write 2-3 short, reassuring, simple sentences in everyday language explaining what their eGFR filter speed and urine protein level mean for their health. No medical jargon.]
    </p>
  </div>

  <!-- Box 2: 3 Easy Questions to Ask Doctor -->
  <div class="bg-[#fcf8f2] border border-[#d8a070]/40 rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#d8a070]/20 text-[#7d4e24]">2. DOCTOR CONSULTATION GUIDE</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-2.5">3 Simple Questions to Ask at Your Next Appointment</h4>
    <ul class="space-y-2 text-xs text-[#68401c]">
      <li class="flex items-start"><span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span><span><strong>"[Clear question 1]"</strong> — [1 short sentence why to ask]</span></li>
      <li class="flex items-start"><span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span><span><strong>"[Clear question 2]"</strong> — [1 short sentence why to ask]</span></li>
      <li class="flex items-start"><span class="font-bold text-[#d8a070] mr-2 text-sm leading-none">•</span><span><strong>"[Clear question 3]"</strong> — [1 short sentence why to ask]</span></li>
    </ul>
  </div>

  <!-- Box 3: 3 Easy Daily Habits -->
  <div class="bg-[#fcfbf9] border border-[#e5e1d8] rounded-2xl p-4">
    <div class="flex items-center space-x-2 mb-2">
      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1a1a1a]/10 text-[#3a3a3a]">3. ACTIONABLE DAILY STEPS</span>
    </div>
    <h4 class="font-serif font-bold text-sm text-[#1a1a1a] mb-2.5">3 Simple Habits to Protect Your Kidneys</h4>
    <ul class="space-y-2 text-xs text-[#4a4a4a]">
      <li class="flex items-start"><span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span><span><strong>[Habit 1]:</strong> [1 short simple sentence on what to do]</span></li>
      <li class="flex items-start"><span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span><span><strong>[Habit 2]:</strong> [1 short simple sentence on what to do]</span></li>
      <li class="flex items-start"><span class="font-bold text-[#5a5a40] mr-2 text-sm leading-none">•</span><span><strong>[Habit 3]:</strong> [1 short simple sentence on what to do]</span></li>
    </ul>
  </div>
</div>

Return ONLY valid HTML inside the <div class="space-y-4 font-sans"> container without markdown backticks. Do not include extra commentary.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({
      summary: response.text,
    });
  } catch (err: unknown) {
    console.error("Gemini API Error or Quota limit - using clean fallback:", err);
    // If quota exceeded or error, return clean simple consultation guide so user always gets simple answer
    res.json({
      summary: generateSimpleConsultationGuide(req.body.assessmentData),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KidneyRisk Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
