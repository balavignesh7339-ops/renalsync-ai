import React, { useEffect } from 'react';
import { AssessmentResult } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { History, X, Trash2, ArrowUpRight, TrendingDown } from 'lucide-react';

interface AssessmentHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  history: AssessmentResult[];
  onSelectAssessment: (assessment: AssessmentResult) => void;
  onClearHistory: () => void;
}

export const AssessmentHistory: React.FC<AssessmentHistoryProps> = ({
  isOpen,
  onClose,
  history,
  onSelectAssessment,
  onClearHistory,
}) => {
  // Handle escape key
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

  // Chart data sorted by timestamp ascending
  const chartData = [...history]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .map((item) => ({
      date: new Date(item.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      eGFR: item.calculatedEGFR || 0,
      RiskScore: item.riskScore,
    }));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d2d2d]/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#e5e1d8] relative max-h-[90vh] flex flex-col text-[#2d2d2d]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#8ba888]/15 text-[#5a5a40] rounded-xl border border-[#8ba888]/30">
              <History className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-[#1a1a1a]">Saved Patient Assessment Records</h2>
              <p className="text-xs text-[#8c8c8c]">Track longitudinal eGFR trajectory and CKD risk score trends</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8c8c8c] hover:text-[#1a1a1a] hover:bg-[#f9f8f4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          
          {history.length === 0 ? (
            <div className="text-center py-12 text-[#8c8c8c] space-y-2">
              <History className="h-10 w-10 mx-auto text-[#e5e1d8]" />
              <p className="text-sm font-semibold">No saved assessments yet.</p>
              <p className="text-xs text-[#8c8c8c]">Complete an assessment to save and monitor trends over time.</p>
            </div>
          ) : (
            <>
              {/* Trend Recharts Graph */}
              {chartData.length > 1 && (
                <div className="p-4 bg-[#f9f8f4] rounded-2xl border border-[#e5e1d8] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1a1a1a]">
                    <span className="flex items-center space-x-1.5">
                      <TrendingDown className="h-4 w-4 text-[#5a5a40]" />
                      <span>Longitudinal eGFR Trajectory Chart</span>
                    </span>
                    <span className="text-[10px] text-[#8c8c8c] font-normal">
                      Target: Maintain eGFR &gt; 60 mL/min
                    </span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e1d8" />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8c8c8c' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#8c8c8c' }} domain={[0, 140]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="eGFR"
                          stroke="#5a5a40"
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#5a5a40' }}
                          name="eGFR (mL/min)"
                        />
                        <Line
                          type="monotone"
                          dataKey="RiskScore"
                          stroke="#c87d5e"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={{ r: 3, fill: '#c87d5e' }}
                          name="Risk Score (%)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Saved Records List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#8c8c8c] uppercase tracking-wider">
                  Past Assessments ({history.length})
                </h3>

                {history.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => {
                      onSelectAssessment(record);
                      onClose();
                    }}
                    className="p-4 rounded-2xl border border-[#e5e1d8] hover:border-[#5a5a40] bg-white hover:bg-[#f9f8f4] transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-[#1a1a1a]">
                          {record.patientName || record.demographics.patientName || 'Anonymous Patient'}
                        </span>
                        <span className="text-[10px] text-[#8c8c8c]">
                          ({new Date(record.timestamp).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })})
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f9f8f4] border border-[#e5e1d8] text-[#5a5a40]">
                          {record.riskCategory}
                        </span>
                      </div>
                      <p className="text-xs text-[#8c8c8c] mt-1">
                        Age {record.demographics.age} {record.demographics.sex} • eGFR:{' '}
                        <strong className="text-[#1a1a1a]">{record.calculatedEGFR || 'N/A'} mL/min</strong> • Score:{' '}
                        <strong className="text-[#c87d5e]">{record.riskScore}%</strong>
                      </p>
                    </div>

                    <ArrowUpRight className="h-5 w-5 text-[#8c8c8c] group-hover:text-[#5a5a40] transition-colors" />
                  </div>
                ))}
              </div>
            </>
          )}

        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-[#e5e1d8] flex justify-between items-center">
            <button
              onClick={onClearHistory}
              className="flex items-center space-x-1.5 text-xs text-[#c87d5e] hover:underline font-bold"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear History</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white text-xs font-bold rounded-xl"
            >
              Close
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

