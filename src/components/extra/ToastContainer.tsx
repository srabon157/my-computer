import React from 'react';
import { useStore } from '../../context/StoreContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes mcLgNextIn {
          0% {
            opacity: 0;
            transform: translateY(32px) scale(0.84);
            filter: blur(12px);
          }
          50% {
            opacity: 1;
            transform: translateY(-7px) scale(1.032);
            filter: blur(0);
          }
          74% {
            transform: translateY(2.5px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }
        @keyframes mcLgPrismatic {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes mcLgGleam {
          0%   { transform: translateX(-140%) skewX(-24deg); opacity: 0; }
          15%  { opacity: 0.95; }
          50%  { transform: translateX(260%) skewX(-24deg); opacity: 0; }
          100% { transform: translateX(260%) skewX(-24deg); opacity: 0; }
        }
        .mc-lg-next-toast {
          animation: mcLgNextIn 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .mc-lg-prismatic-rim {
          background-size: 240% 240%;
          animation: mcLgPrismatic 6s ease-in-out infinite;
        }
        .mc-lg-gleam {
          animation: mcLgGleam 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[372px] md:left-auto md:translate-x-0 md:bottom-6 md:right-6 md:w-full z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map(toast => {
          const isWarning = toast.type === 'warning';
          const isInfo = toast.type === 'info';

          return (
            <div
              key={toast.id}
              className="mc-lg-next-toast pointer-events-auto relative rounded-[30px] p-[1.5px] transition-transform duration-300"
              style={{
                boxShadow:
                  '0 28px 65px -12px rgba(15, 23, 42, 0.36), 0 8px 24px -6px rgba(56, 189, 248, 0.22), 0 2px 6px rgba(15, 23, 42, 0.10)',
              }}
            >
              {/* Colorful iridescent prismatic glass rim */}
              <span
                aria-hidden="true"
                className="mc-lg-prismatic-rim pointer-events-none absolute inset-0 rounded-[30px] opacity-90"
                style={{
                  background: isWarning
                    ? 'linear-gradient(125deg, rgba(255,255,255,0.95), rgba(251,191,36,0.75), rgba(255,255,255,0.85), rgba(249,115,22,0.7))'
                    : isInfo
                    ? 'linear-gradient(125deg, rgba(255,255,255,0.95), rgba(56,189,248,0.8), rgba(167,139,250,0.75), rgba(255,255,255,0.9))'
                    : 'linear-gradient(125deg, rgba(255,255,255,0.98), rgba(56,189,248,0.65), rgba(167,139,250,0.55), rgba(52,211,153,0.65), rgba(255,255,255,0.95))',
                }}
              />

              {/* Inner fluid glass body */}
              <div
                className={`relative overflow-hidden flex items-center gap-3.5 px-4 py-3.5 rounded-[28.5px] ${
                  isWarning || isInfo ? 'text-white' : 'text-slate-900'
                }`}
                style={{
                  background: isWarning
                    ? 'linear-gradient(135deg, rgba(251,191,36,0.46) 0%, rgba(234,88,12,0.38) 100%)'
                    : isInfo
                    ? 'linear-gradient(135deg, rgba(56,189,248,0.46) 0%, rgba(79,70,229,0.36) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.58) 0%, rgba(240,249,255,0.34) 45%, rgba(245,243,255,0.36) 75%, rgba(255,255,255,0.52) 100%)',
                  backdropFilter: 'blur(32px) saturate(230%) contrast(108%)',
                  WebkitBackdropFilter: 'blur(32px) saturate(230%) contrast(108%)',
                  boxShadow:
                    'inset 0 2px 2px rgba(255,255,255,0.95), inset 0 -2px 3px rgba(148,163,184,0.22), inset 1.5px 0 2px rgba(255,255,255,0.6), inset -1.5px 0 2px rgba(255,255,255,0.6)',
                }}
              >
                {/* Refracted colorful ambient light distortion */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-8 -left-6 w-32 h-24 rounded-full blur-2xl opacity-75"
                  style={{
                    background: isWarning
                      ? 'radial-gradient(circle, rgba(254,243,199,0.95), rgba(251,146,60,0.45) 60%, transparent 75%)'
                      : isInfo
                      ? 'radial-gradient(circle, rgba(186,230,253,0.95), rgba(167,139,250,0.5) 60%, transparent 75%)'
                      : 'radial-gradient(circle, rgba(56,189,248,0.55), rgba(167,139,250,0.45) 45%, rgba(52,211,153,0.4) 70%, transparent 82%)',
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-8 -right-4 w-28 h-24 rounded-full blur-2xl opacity-65"
                  style={{
                    background:
                      isWarning || isInfo
                        ? 'radial-gradient(circle, rgba(255,255,255,0.6), transparent 72%)'
                        : 'radial-gradient(circle, rgba(16,185,129,0.42), rgba(56,189,248,0.35) 55%, transparent 75%)',
                  }}
                />

                {/* Curved top glossy lens reflection */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-[1px] h-[46%] rounded-t-[26px] bg-gradient-to-b from-white/80 via-white/22 to-transparent"
                />

                {/* Traveling dynamic specular gleam */}
                <span
                  aria-hidden="true"
                  className="mc-lg-gleam pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/65 to-transparent"
                />

                {/* Glossy Icon Orb */}
                <div
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                    isWarning || isInfo
                      ? 'bg-white/25 border-white/60 text-white'
                      : 'border-white/85 text-emerald-600'
                  }`}
                  style={
                    !isWarning && !isInfo
                      ? {
                          background:
                            'linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(167,243,208,0.45) 60%, rgba(186,230,253,0.4) 100%)',
                          boxShadow:
                            '0 8px 18px -4px rgba(16,185,129,0.35), inset 0 1.5px 1px rgba(255,255,255,1)',
                        }
                      : {
                          boxShadow: 'inset 0 1.5px 1px rgba(255,255,255,0.8)',
                        }
                  }
                >
                  {isWarning ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : isInfo ? (
                    <Info className="w-5 h-5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 stroke-[2.25]" />
                  )}
                </div>

                {/* Text Content */}
                <div className="relative z-10 flex-1 min-w-0 pr-1">
                  <h4 className="font-bold text-[13px] sm:text-sm leading-tight tracking-[-0.015em]">
                    {toast.title}
                  </h4>
                  {toast.message && (
                    <p
                      className={`text-[11px] sm:text-xs mt-0.5 line-clamp-2 leading-snug ${
                        isWarning || isInfo ? 'text-white/90' : 'text-slate-700/85'
                      }`}
                    >
                      {toast.message}
                    </p>
                  )}
                </div>

                {/* Glossy Close Button */}
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 border ${
                    isWarning || isInfo
                      ? 'bg-white/15 border-white/30 text-white/90 hover:bg-white/30'
                      : 'bg-white/45 border-white/70 text-slate-500 hover:bg-white/80 hover:text-slate-900'
                  }`}
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};
