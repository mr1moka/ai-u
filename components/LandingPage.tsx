
import React from 'react';
import Button from './Button';

interface LandingPageProps {
  onEnter: () => void;
  lang: 'ar' | 'en';
  onToggleLang: () => void;
}

const translations = {
  ar: {
    vision: "رؤية",
    future: "المستقبل",
    subtitle: "المستقبل بين يديك مع الذكاء الاصطناعي الأكثر تطوراً",
    enter: "دخول النظام",
    uae: "تكنولوجيا الإمارات 2026",
    architect: "AI WEB SYSTEM"
  },
  en: {
    vision: "Vision of",
    future: "the Future",
    subtitle: "The future in your hands with the most advanced AI",
    enter: "Enter System",
    uae: "UAE TECHNOLOGY 2026",
    architect: "AI WEB SYSTEM"
  }
};

const LandingPage: React.FC<LandingPageProps> = ({ onEnter, lang, onToggleLang }) => {
  const t = translations[lang];

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center bg-[#020617] overflow-hidden font-sans">
      <div className="absolute top-4 md:top-8 right-4 md:right-8 z-50">
        <button 
          onClick={onToggleLang}
          className="glass-card px-3 md:px-4 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-bold hover:bg-white/10 transition-all border-blue-500/20"
        >
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20"></div>
        <div className="absolute top-1/4 left-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-blue-600/10 blur-[100px] md:blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl w-full">
        <div className="mb-8 md:mb-12 animate-in fade-in zoom-in duration-1000">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-600 rounded-[2rem] md:rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative w-40 h-40 md:w-64 md:h-64 bg-[#0f172a]/80 backdrop-blur-xl border border-blue-500/30 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl flex flex-col items-center justify-center overflow-hidden">
              <span className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-500 select-none leading-none">AI</span>
              <div className="h-px w-2/3 md:w-3/4 bg-gradient-to-r from-transparent via-blue-500 to-transparent my-1 md:my-2"></div>
              <span className="text-lg md:text-2xl font-black tracking-[0.3em] text-white/90 select-none uppercase">WEB</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl md:text-7xl font-black text-white leading-tight tracking-tighter">
              {t.vision} <span className="text-blue-500">{t.future}</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-2xl font-light max-w-2xl mx-auto">{t.subtitle}</p>
          </div>
          
          <div className="flex items-center justify-center gap-3 text-[9px] md:text-[11px] font-bold text-blue-400 uppercase tracking-[0.3em] md:tracking-[0.4em]">
            <span>{t.architect}</span>
          </div>

          <div className="pt-4 md:pt-6">
            <Button 
              onClick={onEnter} 
              className="text-xl md:text-2xl px-12 md:px-20 py-6 md:py-8 rounded-2xl md:rounded-3xl bg-white text-[#020617] hover:scale-105 transition-all shadow-[0_20px_40px_rgba(59,130,246,0.15)] font-black"
            >
              {t.enter}
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 md:bottom-10 flex flex-col items-center gap-3 md:gap-4">
        <div className="flex gap-2 h-4 md:h-5 opacity-90">
          <div className="w-1.5 md:w-2 bg-[#FF0000]"></div>
          <div className="w-4 md:w-6 bg-[#00732F]"></div>
          <div className="w-4 md:w-6 bg-[#FFFFFF]"></div>
          <div className="w-4 md:w-6 bg-[#000000]"></div>
        </div>
        <p className="text-[8px] md:text-[10px] text-slate-500 font-bold tracking-widest uppercase">{t.uae}</p>
      </div>
    </div>
  );
};

export default LandingPage;
