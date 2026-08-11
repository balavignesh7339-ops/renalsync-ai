import { AssessmentResult } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Downloads the assessment report directly as a high-quality PDF file
 */
export async function downloadPdfReport(assessment: AssessmentResult, _elementToCapture?: HTMLElement | null) {
  const dateStr = new Date(assessment.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const patientName = assessment.patientName || assessment.demographics.patientName || 'Anonymous Patient';

  // Create standard 800px wide offscreen desktop container to guarantee pixel-perfect styling matching the app
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.width = '800px';
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#2d2d2d';
  container.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  container.style.padding = '36px';
  container.style.boxSizing = 'border-box';
  container.style.zIndex = '-9999';

  // Construct HTML matching the exact app report layout
  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 20px; background: #ffffff;">
      <!-- Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #5a5a40; padding-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="height: 44px; width: 44px; background-color: #5a5a40; border-radius: 14px; display: flex; align-items: center; justify-content: center;">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8ba888" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>
            </svg>
          </div>
          <div>
            <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #1a1a1a; font-family: Georgia, serif;">RenalSync Clinical Assessment Report</h1>
            <p style="margin: 2px 0 0 0; font-size: 12px; color: #8c8c8c;">Chronic Kidney Disease Risk & KDIGO Guideline Staging</p>
          </div>
        </div>
        <div style="text-align: right; font-size: 12px; color: #2d2d2d; line-height: 1.4;">
          <div><strong>Report ID:</strong> ${assessment.id}</div>
          <div><strong>Date:</strong> ${dateStr}</div>
        </div>
      </div>

      <!-- Patient Profile Box -->
      <div style="padding: 16px; background-color: #f9f8f4; border-radius: 16px; border: 1px solid #e5e1d8; font-size: 12px;">
        <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; border-bottom: 1px solid #e5e1d8; margin-bottom: 12px;">
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; letter-spacing: 0.5px; display: block;">Patient Name:</span>
            <span style="font-size: 16px; font-weight: 700; color: #1a1a1a;">${patientName}</span>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; letter-spacing: 0.5px; display: block;">Record / Patient ID:</span>
            <span style="font-size: 12px; font-weight: 700; color: #5a5a40; font-family: monospace;">${assessment.id}</span>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; display: block; margin-bottom: 2px;">Age / Sex:</span>
            <span style="font-weight: 700; color: #1a1a1a;">${assessment.demographics.age} yrs / ${assessment.demographics.sex}</span>
          </div>
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; display: block; margin-bottom: 2px;">BMI:</span>
            <span style="font-weight: 700; color: #1a1a1a;">${assessment.calculatedBMI} kg/m²</span>
          </div>
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; display: block; margin-bottom: 2px;">Serum Creatinine:</span>
            <span style="font-weight: 700; color: #1a1a1a;">${assessment.calculatedCreatinineMgDl ? `${assessment.calculatedCreatinineMgDl.toFixed(2)} mg/dL` : 'N/A'}</span>
          </div>
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase; display: block; margin-bottom: 2px;">Calculated eGFR:</span>
            <span style="font-weight: 700; color: #5a5a40;">${assessment.calculatedEGFR ? `${assessment.calculatedEGFR} mL/min/1.73m²` : 'N/A'}</span>
          </div>
        </div>
      </div>

      <!-- CKD Risk Banner -->
      <div style="padding: 20px; border-radius: 16px; border: 1px solid #5a5a40; background-color: #5a5a40; color: #ffffff; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 10px; color: #8ba888; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; display: block;">Evaluated CKD Risk Status</span>
          <h2 style="margin: 4px 0 0 0; font-size: 18px; font-weight: 700; font-family: Georgia, serif; color: #ffffff;">${assessment.riskCategory}</h2>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 28px; font-weight: 700; font-family: Georgia, serif; color: #8ba888;">${assessment.riskScore}%</span>
          <span style="font-size: 10px; color: #e5e1d8; display: block; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Composite Score</span>
        </div>
      </div>

      <!-- KDIGO Staging -->
      ${assessment.kdigoStage ? `
        <div style="padding: 12px 16px; background-color: #f2f6f2; border: 1px solid #cce0cc; border-radius: 14px; font-size: 12px; display: flex; justify-content: space-between; align-items: center; color: #2d2d2d;">
          <span><strong>KDIGO Staging:</strong> G${assessment.kdigoStage.gStage} (${assessment.kdigoStage.gLabel}) / A${assessment.kdigoStage.aStage} (${assessment.kdigoStage.aLabel})</span>
          <span style="font-weight: 700; font-size: 10px; text-transform: uppercase; background-color: #dbead9; color: #5a5a40; padding: 4px 10px; border-radius: 8px;">
            ${assessment.kdigoStage.riskDescription}
          </span>
        </div>
      ` : ''}

      <!-- Doctor Prescription & Medications Section -->
      ${assessment.medications && assessment.medications.length > 0 ? `
        <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid #e5e1d8;">
          <h3 style="margin: 0; font-size: 12px; font-weight: 700; color: #1a1a1a; text-transform: uppercase; letter-spacing: 0.5px;">
            Doctor Prescription & Medication Recommendations (KDIGO)
          </h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 11px;">
            ${assessment.medications.map(m => `
              <div style="padding: 10px; border-radius: 12px; border: 1px solid #e5e1d8; background-color: #f9f8f4;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 9px; font-weight: 700; color: #5a5a40; text-transform: uppercase;">${m.drugClass}</span>
                  <span style="font-size: 9px; font-weight: 700; color: #2e7d32; background: #e8f5e9; padding: 1px 6px; border-radius: 6px;">${m.status}</span>
                </div>
                <div style="font-weight: 700; color: #1a1a1a; font-size: 12px; margin-top: 2px;">${m.name}</div>
                <div style="color: #c87d5e; font-weight: 700; font-size: 11px;">Dosage: ${m.dosage}</div>
                <div style="color: #4a4a4a; font-size: 10.5px; margin-top: 2px;">${m.purpose}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Custom Doctor Prescription Notes -->
      ${assessment.doctorPrescriptionNotes ? `
        <div style="padding: 12px; background-color: #f9f8f4; border: 1px solid #e5e1d8; border-radius: 14px; font-size: 11px; margin-top: 4px;">
          <span style="font-weight: 700; color: #5a5a40; text-transform: uppercase; font-size: 10px; display: block; margin-bottom: 4px;">Doctor's Specific Prescription & Clinical Notes:</span>
          <div style="color: #1a1a1a; font-weight: 500; white-space: pre-wrap; line-height: 1.4;">${assessment.doctorPrescriptionNotes}</div>
        </div>
      ` : ''}

      <!-- Recommendations -->
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <h3 style="margin: 0; font-size: 12px; font-weight: 700; color: #1a1a1a; text-transform: uppercase; letter-spacing: 0.5px;">
          Clinical Management Recommendations
        </h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 12px;">
          <!-- Follow Up -->
          <div style="padding: 14px; border-radius: 14px; border: 1px solid #e5e1d8; background-color: #f9f8f4;">
            <span style="font-weight: 700; color: #5a5a40; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 8px;">Follow-up & Diagnostic Steps</span>
            <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; color: #2d2d2d;">
              ${assessment.recommendations.followUp.map(item => `
                <li style="display: flex; align-items: flex-start; gap: 6px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8ba888" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;">
                    <path d="M20 6 9 17l-5-5"/>
                  </svg>
                  <span style="font-size: 11px; line-height: 1.3;">${item}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- Lifestyle -->
          <div style="padding: 14px; border-radius: 14px; border: 1px solid #e5e1d8; background-color: #f9f8f4;">
            <span style="font-weight: 700; color: #5a5a40; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 8px;">Lifestyle & Targets</span>
            <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; color: #2d2d2d;">
              ${assessment.recommendations.lifestyle.map(item => `
                <li style="display: flex; align-items: flex-start; gap: 6px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8ba888" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;">
                    <path d="M20 6 9 17l-5-5"/>
                  </svg>
                  <span style="font-size: 11px; line-height: 1.3;">${item}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- Physician Signature Section -->
      <div style="padding-top: 24px; margin-top: 12px; border-top: 1px solid #e5e1d8; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; font-size: 11px; color: #2d2d2d;">
        <div>
          <div style="font-weight: 700; color: #1a1a1a;">Reviewing Healthcare Clinician Signature:</div>
          <div style="height: 40px; border-bottom: 1px solid #8c8c8c; margin-top: 8px;"></div>
          <div style="font-size: 10px; color: #8c8c8c; margin-top: 4px;">MD / DO / NP / PA Signature & Stamp</div>
        </div>
        <div>
          <div style="font-weight: 700; color: #1a1a1a;">Patient Consultation Notes:</div>
          <div style="height: 40px; border-bottom: 1px solid #8c8c8c; margin-top: 8px;"></div>
          <div style="font-size: 10px; color: #8c8c8c; margin-top: 4px;">Date of Visit</div>
        </div>
      </div>

      <!-- Disclaimer Footer -->
      <div style="padding-top: 12px; border-top: 1px solid #e5e1d8; font-size: 9.5px; color: #8c8c8c; line-height: 1.3;">
        <strong>Clinical Notice:</strong> This assessment report provides an educational risk estimate generated via the race-free 2021 CKD-EPI formula and KDIGO clinical guidelines. It is not a definitive medical diagnosis. For medical treatment and diagnosis, consult a licensed healthcare professional.
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210 mm
    const pdfPageHeight = pdf.internal.pageSize.getHeight(); // 297 mm
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    if (imgHeight <= pdfPageHeight) {
      // Fits on a single page
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, imgHeight);
    } else {
      // Multi-page handling
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfPageHeight;

      while (heightLeft > 0) {
        position -= pdfPageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfPageHeight;
      }
    }

    pdf.save(`RenalSync_Clinical_Report_${assessment.id}.pdf`);
  } catch (err) {
    console.error('PDF generation error:', err);
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}

/**
 * Trigger direct file download in browser
 */
function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Downloads the assessment report as a beautifully styled standalone HTML file
 */
export function downloadHtmlReport(assessment: AssessmentResult) {
  const dateStr = new Date(assessment.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RenalSync Assessment Report - ${assessment.id}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap');
    
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #fdfcf8;
      color: #2d2d2d;
      line-height: 1.5;
      padding: 40px 20px;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #5a5a40;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .brand {
      font-family: 'Playfair Display', serif;
      font-size: 24px;
      font-weight: 700;
      color: #1a1a1a;
    }
    .subbrand {
      font-size: 12px;
      color: #8c8c8c;
      margin-top: 2px;
    }
    .meta {
      text-align: right;
      font-size: 12px;
      color: #2d2d2d;
    }
    .banner {
      background-color: #5a5a40;
      color: #ffffff;
      padding: 20px;
      border-radius: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .banner-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #8ba888;
      font-weight: 700;
    }
    .banner-category {
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      font-weight: 700;
      margin-top: 4px;
    }
    .banner-score {
      font-family: 'Playfair Display', serif;
      font-size: 32px;
      font-weight: 700;
      color: #8ba888;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      background: #f9f8f4;
      border: 1px solid #e5e1d8;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 24px;
    }
    .grid-label {
      font-size: 10px;
      text-transform: uppercase;
      color: #8c8c8c;
      font-weight: 700;
    }
    .grid-val {
      font-size: 13px;
      font-weight: 700;
      color: #1a1a1a;
      margin-top: 2px;
    }
    .section-title {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #1a1a1a;
      margin-bottom: 12px;
    }
    .factor-card {
      background: #f9f8f4;
      border: 1px solid #e5e1d8;
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 8px;
    }
    .factor-header {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 700;
    }
    .factor-desc {
      font-size: 11px;
      color: #555;
      margin-top: 4px;
    }
    .recs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    .rec-box {
      background: #f9f8f4;
      border: 1px solid #e5e1d8;
      border-radius: 14px;
      padding: 16px;
    }
    .rec-box-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #5a5a40;
      margin-bottom: 10px;
    }
    .rec-list {
      list-style: none;
      font-size: 12px;
    }
    .rec-list li {
      margin-bottom: 8px;
      padding-left: 16px;
      position: relative;
    }
    .rec-list li::before {
      content: "•";
      color: #8ba888;
      font-weight: bold;
      position: absolute;
      left: 0;
    }
    .signatures {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e5e1d8;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      font-size: 12px;
    }
    .sig-line {
      border-bottom: 1px solid #8c8c8c;
      height: 40px;
      margin-top: 8px;
    }
    .disclaimer {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #e5e1d8;
      font-size: 10px;
      color: #8c8c8c;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .container { border: none; box-shadow: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="brand">RenalSync Clinical Report</div>
        <div class="subbrand">Chronic Kidney Disease Risk & KDIGO Guideline Staging</div>
      </div>
      <div class="meta">
        <div><strong>Report ID:</strong> ${assessment.id}</div>
        <div><strong>Date:</strong> ${dateStr}</div>
      </div>
    </div>

    <div style="background:#f9f8f4; border: 1px solid #e5e1d8; border-radius: 14px; padding: 12px 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase;">Patient Name / Identifier</div>
        <div style="font-size: 16px; font-weight: 700; color: #1a1a1a;">${assessment.patientName || assessment.demographics.patientName || 'Anonymous Patient'}</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 10px; font-weight: 700; color: #8c8c8c; text-transform: uppercase;">Record ID</div>
        <div style="font-size: 12px; font-weight: 700; color: #5a5a40; font-family: monospace;">${assessment.id}</div>
      </div>
    </div>

    <div class="banner">
      <div>
        <div class="banner-title">Evaluated CKD Risk Status</div>
        <div class="banner-category">${assessment.riskCategory}</div>
      </div>
      <div>
        <div class="banner-score">${assessment.riskScore}%</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="grid-label">Age / Sex</div>
        <div class="grid-val">${assessment.demographics.age} yrs / ${assessment.demographics.sex}</div>
      </div>
      <div>
        <div class="grid-label">BMI</div>
        <div class="grid-val">${assessment.calculatedBMI} kg/m²</div>
      </div>
      <div>
        <div class="grid-label">Serum Creatinine</div>
        <div class="grid-val">${assessment.calculatedCreatinineMgDl ? `${assessment.calculatedCreatinineMgDl.toFixed(2)} mg/dL` : 'N/A'}</div>
      </div>
      <div>
        <div class="grid-label">Calculated eGFR</div>
        <div class="grid-val">${assessment.calculatedEGFR ? `${assessment.calculatedEGFR} mL/min/1.73m²` : 'N/A'}</div>
      </div>
    </div>

    ${assessment.kdigoStage ? `
    <div style="background:#8ba8881a; border: 1px solid #8ba88840; border-radius:12px; padding:12px 16px; margin-bottom:24px; font-size:12px;">
      <strong>KDIGO Classification:</strong> Stage G${assessment.kdigoStage.gStage} (${assessment.kdigoStage.gLabel}) / Stage A${assessment.kdigoStage.aStage} (${assessment.kdigoStage.aLabel}) &mdash; <em>${assessment.kdigoStage.riskDescription}</em>
    </div>
    ` : ''}

    <div class="section-title">Key Contributing Clinical Factors</div>
    <div style="margin-bottom: 24px;">
      ${[...assessment.contributingFactors]
        .sort((a, b) => b.impactPercentage - a.impactPercentage)
        .map(f => `
        <div class="factor-card">
          <div class="factor-header">
            <span>${f.factor}</span>
            <span style="color:#c87d5e;">+${f.impactPercentage}%</span>
          </div>
          <div class="factor-desc">${f.description}</div>
        </div>
      `).join('')}
    </div>

    ${assessment.medications && assessment.medications.length > 0 ? `
      <div class="section-title">Doctor Prescription & Medication Recommendations</div>
      <div style="margin-bottom: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        ${assessment.medications.map(m => `
          <div class="factor-card">
            <div class="factor-header">
              <span>${m.name}</span>
              <span style="color:#2e7d32; font-size: 11px;">${m.status}</span>
            </div>
            <div style="color: #c87d5e; font-weight: bold; font-size: 11px;">Dosage: ${m.dosage}</div>
            <div class="factor-desc">${m.purpose}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${assessment.doctorPrescriptionNotes ? `
      <div class="section-title">Doctor Prescription Notes</div>
      <div class="factor-card" style="margin-bottom: 24px;">
        <div style="white-space: pre-wrap; font-size: 12px; color: #1a1a1a;">${assessment.doctorPrescriptionNotes}</div>
      </div>
    ` : ''}

    <div class="section-title">Clinical Management Recommendations</div>
    <div class="recs-grid">
      <div class="rec-box">
        <div class="rec-box-title">Follow-up & Diagnostic Milestones</div>
        <ul class="rec-list">
          ${assessment.recommendations.followUp.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>
      <div class="rec-box">
        <div class="rec-box-title">Lifestyle & Medication Targets</div>
        <ul class="rec-list">
          ${assessment.recommendations.lifestyle.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="signatures">
      <div>
        <strong>Reviewing Healthcare Clinician Signature:</strong>
        <div class="sig-line"></div>
        <div style="font-size:10px; color:#8c8c8c; margin-top:4px;">MD / DO / NP / PA Signature & Stamp</div>
      </div>
      <div>
        <strong>Patient Consultation Notes:</strong>
        <div class="sig-line"></div>
        <div style="font-size:10px; color:#8c8c8c; margin-top:4px;">Date of Visit</div>
      </div>
    </div>

    <div class="disclaimer">
      <strong>Clinical Notice:</strong> Educational risk estimate based on race-free 2021 CKD-EPI equation and KDIGO 2021 practice guidelines. Not a medical diagnosis. Consult a licensed physician for clinical management.
    </div>
  </div>
</body>
</html>`;

  triggerDownload(htmlContent, `RenalSync_Clinical_Report_${assessment.id}.html`, 'text/html');
}

/**
 * Downloads the assessment report as a formatted EHR-ready plain text file
 */
export function downloadTextReport(assessment: AssessmentResult) {
  const dateStr = new Date(assessment.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  let textContent = `===============================================================
RENALSYNC CLINICAL ASSESSMENT REPORT
Report ID: ${assessment.id}
Date: ${dateStr}
===============================================================

PATIENT DEMOGRAPHICS & LAB VALUES:
- Patient Name: ${assessment.patientName || assessment.demographics.patientName || 'Anonymous Patient'}
- Age / Sex: ${assessment.demographics.age} years / ${assessment.demographics.sex}
- BMI: ${assessment.calculatedBMI} kg/m²
- Serum Creatinine: ${assessment.calculatedCreatinineMgDl ? assessment.calculatedCreatinineMgDl.toFixed(2) : 'N/A'} mg/dL
- eGFR (2021 CKD-EPI): ${assessment.calculatedEGFR || 'N/A'} mL/min/1.73m²
- Urine ACR: ${assessment.calculatedACRMgG ? Math.round(assessment.calculatedACRMgG) : 'N/A'} mg/g

CKD RISK EVALUATION:
- Risk Category: ${assessment.riskCategory}
- Composite Risk Score: ${assessment.riskScore}%
${assessment.kdigoStage ? `- KDIGO Stage: G${assessment.kdigoStage.gStage} (eGFR) / A${assessment.kdigoStage.aStage} (Albuminuria) - ${assessment.kdigoStage.riskDescription}\n` : ''}
KEY CONTRIBUTING FACTORS:
${[...assessment.contributingFactors].sort((a, b) => b.impactPercentage - a.impactPercentage).map(f => `- ${f.factor} (+${f.impactPercentage}% impact): ${f.description}`).join('\n')}

${assessment.medications && assessment.medications.length > 0 ? `DOCTOR PRESCRIPTION & MEDICATION RECOMMENDATIONS:
${assessment.medications.map(m => `- ${m.name} (${m.drugClass}) [${m.status}] | Dosage: ${m.dosage} | ${m.purpose}`).join('\n')}\n` : ''}
${assessment.doctorPrescriptionNotes ? `\nDOCTOR PRESCRIPTION NOTES:
${assessment.doctorPrescriptionNotes}\n` : ''}
CLINICAL RECOMMENDATIONS:
Follow-up Timeline & Testing:
${assessment.recommendations.followUp.map(item => `  * ${item}`).join('\n')}

Lifestyle & Treatment Targets:
${assessment.recommendations.lifestyle.map(item => `  * ${item}`).join('\n')}

${assessment.recommendations.specialistReferral ? `\nSPECIALIST REFERRAL TRIGGERED:
${assessment.recommendations.referralReason || 'Nephrology referral indicated due to reduced eGFR or severe albuminuria.'}\n` : ''}
===============================================================
DISCLAIMER: Educational risk estimate based on 2021 CKD-EPI equation
and KDIGO 2021 practice guidelines. Not a substitute for formal diagnosis.
===============================================================
`;

  triggerDownload(textContent, `RenalSync_Clinical_Report_${assessment.id}.txt`, 'text/plain');
}
