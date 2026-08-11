import React, { useEffect, useRef, useState } from 'react';
import { AssessmentResult } from '../types';
import { Printer, Download, FileText, X, Activity, CheckCircle2, ArrowLeft, Loader2, FileDown } from 'lucide-react';
import { downloadPdfReport, downloadHtmlReport, downloadTextReport } from '../utils/downloadReport';

interface PrintableReportProps {
  assessment: AssessmentResult;
  onClose: () => void;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({
  assessment,
  onClose,
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      await downloadPdfReport(assessment, reportRef.current);
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-6 bg-[#2d2d2d]/70 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static animate-fade-in"
    >
      
      {/* Modal Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-[#e5e1d8] relative my-4 sm:my-8 text-[#2d2d2d] print:shadow-none print:border-none print:m-0 print:w-full print:max-w-none flex flex-col overflow-hidden"
      >
        
        {/* Sticky Top Navigation & Action Bar (Always visible on scroll) */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e5e1d8] p-4 sm:px-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 print:hidden shadow-xs">
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="flex items-center space-x-1.5 px-3 py-2 bg-[#f9f8f4] hover:bg-[#e5e1d8]/50 text-[#5a5a40] text-xs font-bold rounded-xl border border-[#e5e1d8] transition-colors"
              title="Return to Dashboard (Esc)"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to App</span>
            </button>

            <div>
              <span className="text-xs font-serif font-bold text-[#1a1a1a] block">
                Clinical Patient Evaluation Report
              </span>
              <span className="text-[10px] text-[#8c8c8c]">
                Ready to Print or Download as PDF
              </span>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            
            {/* Direct PDF Download Button */}
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="flex items-center space-x-1.5 px-4 py-2 bg-[#5a5a40] hover:bg-[#484833] text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
              title="Download direct PDF file"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4 text-[#8ba888]" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            {/* HTML Download */}
            <button
              onClick={() => downloadHtmlReport(assessment)}
              className="flex items-center space-x-1.5 px-3 py-2 bg-[#8ba888] hover:bg-[#7a9777] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              title="Download standalone HTML report file"
            >
              <Download className="h-4 w-4" />
              <span className="hidden md:inline">HTML</span>
            </button>

            {/* Text Download */}
            <button
              onClick={() => downloadTextReport(assessment)}
              className="flex items-center space-x-1.5 px-3 py-2 bg-[#f9f8f4] hover:bg-[#e5e1d8]/60 text-[#2d2d2d] text-xs font-bold rounded-xl border border-[#e5e1d8] transition-colors"
              title="Download plain text report for EHR"
            >
              <FileText className="h-4 w-4 text-[#8ba888]" />
              <span className="hidden md:inline">Text</span>
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#f9f8f4] hover:bg-[#e5e1d8]/60 text-[#2d2d2d] text-xs font-bold rounded-xl border border-[#e5e1d8] transition-colors"
              title="Print or Save as PDF via browser"
            >
              <Printer className="h-4 w-4 text-[#5a5a40]" />
              <span>Print</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 text-[#8c8c8c] hover:text-[#1a1a1a] rounded-full hover:bg-[#f9f8f4] transition-colors"
              title="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

          </div>
        </div>

        {/* Printable Report Content Body */}
        <div ref={reportRef} className="p-6 sm:p-10 space-y-6 flex-1 bg-white">
          
          <div className="flex items-center justify-between border-b-2 border-[#5a5a40] pb-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-[#5a5a40] text-[#8ba888] rounded-2xl flex items-center justify-center font-bold">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-serif font-bold text-[#1a1a1a]">RenalSync Clinical Assessment Report</h1>
                <p className="text-xs text-[#8c8c8c]">Chronic Kidney Disease Risk & KDIGO Guideline Staging</p>
              </div>
            </div>
            <div className="text-right text-xs text-[#2d2d2d]">
              <p><strong>Report ID:</strong> {assessment.id}</p>
              <p><strong>Date:</strong> {new Date(assessment.timestamp).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Patient Profile Grid */}
          <div className="p-4 bg-[#f9f8f4] rounded-2xl border border-[#e5e1d8] text-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5e1d8]">
              <div>
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">Patient Name:</span>
                <span className="text-base font-bold text-[#1a1a1a]">
                  {assessment.patientName || assessment.demographics.patientName || 'Anonymous Patient'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">Patient ID / Record:</span>
                <span className="font-mono text-xs text-[#5a5a40] font-bold">{assessment.id}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
              <div>
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">Age / Sex:</span>
                <span className="font-bold text-[#1a1a1a]">{assessment.demographics.age} yrs / {assessment.demographics.sex}</span>
              </div>
              <div>
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">BMI:</span>
                <span className="font-bold text-[#1a1a1a]">{assessment.calculatedBMI} kg/m²</span>
              </div>
              <div>
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">Serum Creatinine:</span>
                <span className="font-bold text-[#1a1a1a]">
                  {assessment.calculatedCreatinineMgDl ? `${assessment.calculatedCreatinineMgDl.toFixed(2)} mg/dL` : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-[#8c8c8c] font-bold block uppercase tracking-wider text-[10px]">Calculated eGFR:</span>
                <span className="font-bold text-[#5a5a40]">
                  {assessment.calculatedEGFR ? `${assessment.calculatedEGFR} mL/min/1.73m²` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Risk Summary Banner */}
          <div className="p-5 rounded-2xl border border-[#5a5a40] bg-[#5a5a40] text-white flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] text-[#8ba888] font-bold uppercase tracking-wider block">
                Evaluated CKD Risk Status
              </span>
              <h2 className="text-lg font-serif font-bold text-white">{assessment.riskCategory}</h2>
            </div>
            <div className="text-right">
              <span className="text-3xl font-serif font-bold text-[#8ba888]">{assessment.riskScore}%</span>
              <span className="text-[10px] text-[#e5e1d8] block uppercase font-bold tracking-wider">Composite Score</span>
            </div>
          </div>

          {/* KDIGO Staging if available */}
          {assessment.kdigoStage && (
            <div className="p-3.5 bg-[#8ba888]/15 border border-[#8ba888]/30 rounded-2xl text-xs flex justify-between items-center text-[#2d2d2d]">
              <span><strong>KDIGO Staging:</strong> G{assessment.kdigoStage.gStage} ({assessment.kdigoStage.gLabel}) / A{assessment.kdigoStage.aStage} ({assessment.kdigoStage.aLabel})</span>
              <span className="font-bold uppercase text-[10px] bg-[#8ba888]/30 text-[#5a5a40] px-2.5 py-1 rounded-lg">
                {assessment.kdigoStage.riskDescription}
              </span>
            </div>
          )}

          {/* Doctor Prescription & Medication Recommendations Section */}
          {assessment.medications && assessment.medications.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#e5e1d8]">
              <h3 className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider flex items-center space-x-1.5">
                <span>Prescription & Medication Recommendations (KDIGO Guidelines)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {assessment.medications.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-2xl border border-[#e5e1d8] bg-[#f9f8f4] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#5a5a40] uppercase">{m.drugClass}</span>
                      <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {m.status}
                      </span>
                    </div>
                    <p className="font-bold text-[#1a1a1a]">{m.name}</p>
                    <p className="text-[#c87d5e] font-semibold text-[11px]">Dosage: {m.dosage}</p>
                    <p className="text-[#2d2d2d]/80 text-[11px] leading-snug">{m.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Doctor's Custom Prescription Notes if typed */}
          {assessment.doctorPrescriptionNotes && (
            <div className="p-4 bg-[#f9f8f4] border border-[#e5e1d8] rounded-2xl space-y-1 text-xs">
              <span className="font-bold text-[#5a5a40] block uppercase tracking-wider text-[10px]">
                Doctor's Specific Prescription & Clinical Notes:
              </span>
              <p className="text-[#1a1a1a] font-medium leading-relaxed whitespace-pre-wrap">
                {assessment.doctorPrescriptionNotes}
              </p>
            </div>
          )}

          {/* Recommendations */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider">
              Clinical Management Recommendations
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl border border-[#e5e1d8] bg-[#f9f8f4]">
                <span className="font-bold text-[#5a5a40] uppercase tracking-wider text-[11px] block mb-1.5">Follow-up & Diagnostic Steps</span>
                <ul className="space-y-1.5 text-[#2d2d2d]">
                  {assessment.recommendations.followUp.map((item, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8ba888] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl border border-[#e5e1d8] bg-[#f9f8f4]">
                <span className="font-bold text-[#5a5a40] uppercase tracking-wider text-[11px] block mb-1.5">Lifestyle & Targets</span>
                <ul className="space-y-1.5 text-[#2d2d2d]">
                  {assessment.recommendations.lifestyle.map((item, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8ba888] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Physician Signature Line */}
          <div className="pt-8 mt-8 border-t border-[#e5e1d8] grid grid-cols-2 gap-8 text-xs text-[#2d2d2d]">
            <div>
              <p className="font-bold text-[#1a1a1a]">Reviewing Healthcare Clinician Signature:</p>
              <div className="h-12 border-b border-[#8c8c8c] mt-2" />
              <p className="text-[10px] text-[#8c8c8c] mt-1">MD / DO / NP / PA Signature & Stamp</p>
            </div>
            <div>
              <p className="font-bold text-[#1a1a1a]">Patient Consultation Notes:</p>
              <div className="h-12 border-b border-[#8c8c8c] mt-2" />
              <p className="text-[10px] text-[#8c8c8c] mt-1">Date of Visit</p>
            </div>
          </div>

          {/* Mandatory Disclaimer Footer */}
          <div className="pt-4 border-t border-[#e5e1d8] text-[10px] text-[#8c8c8c] leading-tight">
            <strong>Clinical Notice:</strong> This assessment report provides an educational risk estimate generated via the race-free 2021 CKD-EPI formula and KDIGO clinical guidelines. It is not a definitive medical diagnosis. For medical treatment and diagnosis, consult a licensed healthcare professional.
          </div>

        </div>

        {/* Bottom Footer Bar with Prominent Return / Close Button (Print Hidden) */}
        <div className="p-4 sm:px-8 bg-[#f9f8f4] border-t border-[#e5e1d8] flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <span className="text-xs text-[#8c8c8c]">
            Report ID: <code className="font-bold text-[#2d2d2d]">{assessment.id}</code>
          </span>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            {/* Download PDF Primary Button */}
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Downloading PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4 text-[#8ba888]" />
                  <span>Download PDF Report</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#f9f8f4] hover:bg-[#e5e1d8]/60 text-[#2d2d2d] border border-[#e5e1d8] text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Application</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};



