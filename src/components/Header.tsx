import React from 'react';
import { Activity, ShieldAlert, History, Upload, Globe } from 'lucide-react';
import { Language } from '../types';
import { t } from '../utils/i18n';

interface HeaderProps {
  onOpenDisclaimer: () => void;
  onOpenHistory: () => void;
  onOpenUploadModal: () => void;
  historyCount: number;
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDisclaimer,
  onOpenHistory,
  onOpenUploadModal,
  historyCount,
  currentLang,
  onSelectLang,
}) => {
  return (
    <header className="bg-white text-[#1a1a1a] border-b border-[#e5e1d8] sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-2xl bg-[#5a5a40] flex items-center justify-center text-white shadow-xs">
            <Activity className="h-6 w-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-serif font-bold tracking-tight text-[#1a1a1a]">
                {t(currentLang, 'appTitle')}
              </h1>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-[#f9f8f4] text-[#5a5a40] border border-[#e5e1d8] rounded-full">
                KDIGO 2021
              </span>
            </div>
            <p className="text-xs text-[#8c8c8c] font-sans hidden sm:block mt-0.5">
              {t(currentLang, 'appSubTitle')}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Language Selector Dropdown */}
          <div className="relative flex items-center bg-[#f9f8f4] border border-[#e5e1d8] rounded-xl px-2.5 py-1 text-xs font-bold text-[#5a5a40]">
            <Globe className="h-3.5 w-3.5 mr-1.5 text-[#5a5a40]" />
            <select
              value={currentLang}
              onChange={(e) => onSelectLang(e.target.value as Language)}
              className="bg-transparent text-xs font-bold text-[#1a1a1a] focus:outline-none cursor-pointer pr-1"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </div>

          {/* Upload Lab Report Button */}
          <button
            onClick={onOpenUploadModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#5a5a40] bg-[#8ba888]/15 hover:bg-[#8ba888]/25 border border-[#8ba888]/30 transition-colors"
            title="Upload Patient Lab Report (Blood / Urine)"
          >
            <Upload className="h-3.5 w-3.5 text-[#5a5a40]" />
            <span className="hidden md:inline">{t(currentLang, 'uploadReport')}</span>
          </button>

          {/* Medical Disclaimer Trigger */}
          <button
            onClick={onOpenDisclaimer}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#c87d5e] bg-[#f9f8f4] hover:bg-[#e5e1d8]/50 border border-[#e5e1d8] transition-colors"
            title="View Safety & Clinical Disclaimer"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-[#c87d5e]" />
            <span className="hidden lg:inline">Disclaimer</span>
          </button>

          {/* Assessment History Button */}
          <button
            onClick={onOpenHistory}
            className="relative flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#5a5a40] hover:bg-[#484833] transition-colors shadow-2xs"
          >
            <History className="h-3.5 w-3.5 text-[#8ba888]" />
            <span>{t(currentLang, 'history')}</span>
            {historyCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold bg-[#8ba888] text-white rounded-full">
                {historyCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
};

