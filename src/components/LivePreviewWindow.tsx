import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ExternalLink,
  MousePointerClick,
  Monitor,
  Clock,
  Truck,
  Flower2,
  Flame,
} from 'lucide-react';
import { StoreGatewayConfig } from '../config/brandRoutes';

interface LivePreviewWindowProps {
  store: StoreGatewayConfig;
  onEnterStore: (store: StoreGatewayConfig) => void;
}

export const LivePreviewWindow: React.FC<LivePreviewWindowProps> = ({ store, onEnterStore }) => {
  const isFloral = store.accent === 'emerald';
  const [iframeReachable, setIframeReachable] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [interactiveScroll, setInteractiveScroll] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [boxWidth, setBoxWidth] = useState<number>(540);

  // Kiểm tra khả năng kết nối tới web nhánh (hỗ trợ cold-start dev server)
  useEffect(() => {
    let cancelled = false;
    let activeController: AbortController | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let retryId: ReturnType<typeof setTimeout> | null = null;

    const probe = (attempt: number) => {
      if (cancelled) return;
      activeController = new AbortController();
      timeoutId = setTimeout(() => activeController?.abort(), 8000);

      fetch(store.targetUrl, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: activeController.signal,
      })
        .then(() => {
          if (!cancelled) setIframeReachable(true);
        })
        .catch(() => {
          if (cancelled) return;
          if (attempt < 1) {
            retryId = setTimeout(() => probe(attempt + 1), 1500);
          } else {
            setIframeReachable(false);
          }
        })
        .finally(() => {
          if (timeoutId) clearTimeout(timeoutId);
        });
    };

    probe(0);

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      if (retryId) clearTimeout(retryId);
      activeController?.abort();
    };
  }, [store.targetUrl]);

  // Thu nhỏ tỷ lệ đồng đều theo bề ngang khung (giữ nguyên tỷ lệ 16:10, không kéo giãn)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setBoxWidth(rect.width);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const virtualWidth = 1120;
  const virtualHeight = 700;
  const iframeScale = boxWidth / virtualWidth;

  const theme = isFloral
    ? {
        cardTint:
          'border-emerald-200/80 dark:border-white/15 hover:border-emerald-400/90 dark:hover:border-emerald-400/45 hover:shadow-[0_24px_54px_-12px_rgba(5,150,105,0.24)] dark:hover:shadow-[0_24px_54px_-12px_rgba(16,185,129,0.25)]',
        dot: 'bg-emerald-500',
        btnGradient:
          'from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/25',
        accentText: 'text-emerald-700 dark:text-emerald-300',
        iconBox: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-400/25 text-emerald-700 dark:text-emerald-300',
        glowBg: 'from-emerald-50 via-white to-rose-50 dark:from-[#161b22] dark:via-[#1c232d] dark:to-[#13181f]',
      }
    : {
        cardTint:
          'border-orange-200/80 dark:border-white/15 hover:border-orange-400/90 dark:hover:border-orange-400/45 hover:shadow-[0_24px_54px_-12px_rgba(234,88,12,0.24)] dark:hover:shadow-[0_24px_54px_-12px_rgba(249,115,22,0.25)]',
        dot: 'bg-orange-500',
        btnGradient:
          'from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 shadow-orange-500/25',
        accentText: 'text-orange-700 dark:text-orange-300',
        iconBox: 'bg-orange-50 dark:bg-orange-950/60 border-orange-200/80 dark:border-orange-400/25 text-orange-600 dark:text-orange-300',
        glowBg: 'from-orange-50 via-white to-lime-50 dark:from-[#161b22] dark:via-[#1c232d] dark:to-[#13181f]',
      };

  return (
    <article
      className={`gateway-glass-card rounded-3xl lg:rounded-[32px] p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between transition-all duration-200 ease-out lg:hover:-translate-y-0.5 ${theme.cardTint} group relative overflow-hidden min-w-0`}
    >
      {/* Tiêu Đề Căn Giữa */}
      <div className="relative text-center mb-3 pt-0.5">
        <div className="flex items-center justify-center gap-2">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${theme.iconBox}`}
          >
            {isFloral ? <Flower2 className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
          </div>
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {store.brandName}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-snug mt-1">{store.subtitle}</p>
      </div>

      {/* Khung Cửa Sổ Live Preview (Cố định 16:10, sắc nét trên cả Mobile 1 cột lẫn Desktop 2 cột) */}
      <div className="relative rounded-2xl border border-slate-200/90 dark:border-white/15 bg-white dark:bg-[#141920] overflow-hidden shadow-inner">
        {/* Compact Browser Chrome */}
        <div className="h-7 px-2.5 sm:px-3 bg-slate-100/95 dark:bg-[#1c232d] border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>

          <div className="flex-1 min-w-0 max-w-[210px] mx-auto px-2 py-0.5 rounded bg-white dark:bg-[#262e38] border border-slate-200/80 dark:border-white/15 text-[9px] sm:text-[9.5px] font-mono text-slate-500 dark:text-slate-300 truncate text-center">
            {store.displayUrl}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-[9px] sm:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300">
              <span className={`w-1.5 h-1.5 rounded-full ${theme.dot} shrink-0`} />
              <span className="hidden sm:inline">{iframeReachable ? 'Live' : 'Xem Nhanh'}</span>
            </span>
            {iframeReachable && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setInteractiveScroll((v) => !v);
                }}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-1 border transition-colors cursor-pointer shrink-0 ${
                  interactiveScroll
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-[#262e38] text-slate-600 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-[#313b48]'
                }`}
                title={interactiveScroll ? 'Tắt cuộn trực tiếp' : 'Cuộn xem trong khung'}
              >
                <Monitor className="w-2.5 h-2.5 shrink-0" />
                <span className="hidden sm:inline">{interactiveScroll ? 'Đang cuộn' : 'Cuộn Live'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tỷ lệ khung 16:10 đồng nhất */}
        <div
          ref={viewportRef}
          className={`relative w-full aspect-[16/10] bg-gradient-to-br ${theme.glowBg} overflow-hidden`}
        >
          {iframeReachable && (
            <iframe
              src={store.targetUrl}
              title={`Xem trước trực tiếp ${store.brandName}`}
              loading="eager"
              onLoad={() => setIframeLoaded(true)}
              style={{
                width: `${virtualWidth}px`,
                height: `${virtualHeight}px`,
                transform: `scale(${iframeScale})`,
              }}
              className={`absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-300 ${
                iframeLoaded ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
              } ${interactiveScroll ? 'pointer-events-auto' : 'pointer-events-none'}`}
            />
          )}

          {/* Fallback Showcase Card */}
          <div
            onClick={() => onEnterStore(store)}
            className={`absolute inset-0 p-2.5 sm:p-3 flex flex-col justify-between cursor-pointer transition-opacity duration-200 ${
              iframeReachable && iframeLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100 z-10'
            }`}
          >
            <div className="grid grid-cols-3 gap-2 flex-1 items-stretch">
              {store.previewProducts.map((prod) => (
                <div
                  key={prod.name}
                  className="rounded-xl bg-white/95 dark:bg-[#262e38]/90 border border-white dark:border-white/15 shadow-xs p-1.5 flex flex-col justify-between overflow-hidden"
                >
                  <div className="aspect-[4/3] rounded-md overflow-hidden bg-slate-100 dark:bg-[#161b22]">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-1">
                    <p className="text-[9px] font-bold text-slate-800 dark:text-white truncate">{prod.name}</p>
                    <p className={`text-[9px] font-extrabold ${theme.accentText}`}>{prod.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Click-to-Enter Hover Veil */}
          {!interactiveScroll && (
            <button
              type="button"
              onClick={() => onEnterStore(store)}
              className="absolute inset-0 z-20 bg-slate-900/0 hover:bg-slate-900/15 transition-colors duration-200 flex items-center justify-center cursor-pointer group/veil"
              aria-label={`Truy cập ${store.brandName}`}
            >
              <span className="opacity-0 group-hover:opacity-100 scale-95 group-hover/veil:scale-100 transition-all duration-200 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-[#161b22]/95 text-slate-900 dark:text-white text-xs font-extrabold shadow-lg border border-white dark:border-white/20 flex items-center gap-1.5">
                <MousePointerClick className={`w-3.5 h-3.5 ${theme.accentText}`} />
                <span>Mở {store.brandName}</span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Meta + CTA Button */}
      <div className="pt-3 mt-3 border-t border-slate-200/70 dark:border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Clock className={`w-3 h-3 shrink-0 ${theme.accentText}`} />
            <span>{store.hours}</span>
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Truck className={`w-3 h-3 shrink-0 ${theme.accentText}`} />
            <span>{store.deliverySpeed}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEnterStore(store)}
            className={`flex-1 py-2.5 lg:py-3 px-4 rounded-2xl bg-gradient-to-r ${theme.btnGradient} text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer min-w-0`}
          >
            <span className="truncate">{store.ctaLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <a
            href={store.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 lg:p-3 rounded-2xl bg-white/95 dark:bg-[#262e38]/90 hover:bg-white dark:hover:bg-[#313b48] border border-slate-200/90 dark:border-white/15 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white shadow-xs transition-colors shrink-0"
            title={`Mở ${store.brandName} trong tab mới`}
            aria-label={`Mở ${store.brandName} trong tab mới`}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
};
