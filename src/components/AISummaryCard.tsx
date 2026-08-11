import React, { useState } from 'react';
import { AssessmentResult } from '../types';
import { Sparkles, Loader2, FileText, AlertCircle } from 'lucide-react';

interface AISummaryCardProps {
  assessment: AssessmentResult;
  onUpdateAssessment: (updated: AssessmentResult) => void;
}

export const AISummaryCard: React.FC<AISummaryCardProps> = ({
  assessment,
  onUpdateAssessment,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAI = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/assess-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentData: assessment }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate AI synthesis');
      }

      onUpdateAssessment({
        ...assessment,
        aiSummaryHtml: data.summary,
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'Error generating AI summary';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white text-[#2d2d2d] rounded-3xl p-6 shadow-xs border border-[#e5e1d8] space-y-4">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#e5e1d8] pb-3 gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#8ba888]/15 text-[#5a5a40] rounded-xl border border-[#8ba888]/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-[#1a1a1a] flex items-center space-x-2">
              <span>AI Physician Consultation Assistant</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-[#8ba888]/20 text-[#2a4428] border border-[#8ba888]/40 rounded-full">
                Simple & Easy Mode
              </span>
            </h3>
            <p className="text-xs text-[#6c6c6c]">
              Plain-English explanation of your kidney numbers and 3 simple questions for your doctor
            </p>
          </div>
        </div>

        {!assessment.aiSummaryHtml && (
          <button
            onClick={handleGenerateAI}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50 shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Creating Simple Guide...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#8ba888]" />
                <span>Get Simple Consultation Guide</span>
              </>
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 bg-[#c87d5e]/10 border border-[#c87d5e]/30 rounded-2xl text-xs text-[#c87d5e] flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 text-[#c87d5e] shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Rendered AI Content */}
      {assessment.aiSummaryHtml ? (
        <div className="space-y-4">
          <div className="bg-[#f9f8f4] border border-[#e5e1d8] px-3.5 py-2 rounded-xl flex items-center justify-between text-xs text-[#5a5a40]">
            <span className="font-semibold flex items-center space-x-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#8ba888]" />
              <span>Easy-to-Read Patient Consultation Guide</span>
            </span>
            <span className="text-[11px] text-[#8c8c8c]">No medical jargon</span>
          </div>

          <div
            className="prose prose-xs text-[#2d2d2d] leading-relaxed max-w-none text-xs space-y-3"
            dangerouslySetInnerHTML={{ __html: assessment.aiSummaryHtml }}
          />

          <div className="pt-3 border-t border-[#e5e1d8] flex items-center justify-between">
            <span className="text-[11px] text-[#8c8c8c]">
              Educational review only — show this summary to your doctor.
            </span>
            <button
              onClick={handleGenerateAI}
              disabled={loading}
              className="text-xs text-[#5a5a40] hover:text-[#1a1a1a] hover:underline flex items-center space-x-1 font-bold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loading ? 'Updating...' : 'Regenerate Simple Guide'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-[#f9f8f4] border border-[#e5e1d8] text-[#6c6c6c] text-xs text-center space-y-2">
          <FileText className="h-6 w-6 text-[#5a5a40] mx-auto" />
          <p className="max-w-md mx-auto font-medium text-[#3a3a3a]">
            Click <strong>"Get Simple Consultation Guide"</strong> for a short, plain-English summary of what your kidney numbers mean and 3 easy questions to ask at your next appointment.
          </p>
        </div>
      )}

    </div>
  );
};

