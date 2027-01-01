import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Phone, Sun, Moon, MonitorSmartphone } from 'lucide-react';
import { getStoreGatewayConfigs, StoreGatewayConfig } from './config/brandRoutes';
import { LivePreviewWindow } from './components/LivePreviewWindow';
import { BrandWatermarkBackdrop } from './components/BrandWatermarkBackdrop';
import { useThemeMode } from './utils/themeMode';

export default function App() {
  const stores = useMemo(() => getStoreGatewayConfigs(), []);
  const { themeMode, cycleThemeMode } = useThemeMode();
  const [transitioningStore, setTransitioningStore] = useState<StoreGatewayConfig | null>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const resetOverlay = () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      setTransitioningStore(null);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setTransitioningStore(null);
      }
    };

    window.addEventListener('pageshow', resetOverlay);
    window.addEventListener('pagehide', resetOverlay);
    window.addEventListener('popstate', resetOverlay);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pageshow', resetOverlay);
      window.removeEventListener('pagehide', resetOverlay);
      window.removeEventListener('popstate', resetOverlay);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleEnterStore = (store: StoreGatewayConfig) => {
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    setTransitioningStore(store);
    navTimerRef.current = setTimeout(() => {
      window.location.assign(store.targetUrl);
    }, 220);

    // Fallback: tự tắt màn chờ nếu trình duyệt giữ trang hoặc khôi phục từ bfcache
    resetTimerRef.current = setTimeout(() => {
      setTransitioningStore(null);
    }, 1800);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">
      {/* Nền pastel dịu nhẹ ban đầu + Icon minh họa Hoa & Ẩm thực 2 bên */}
      <BrandWatermarkBackdrop />

      {/* 1. Header Tối Giản: Biểu trưng V&V Trái • Tiêu Đề Căn Giữa • Đổi Giao Diện & Hotline Phải */}
      <header className="sticky top-2 sm:top-3 z-40 px-2 sm:px-6 pointer-events-none">
        <div className="max-w-7xl mx-auto gateway-glass-nav rounded-2xl sm:rounded-full px-2.5 sm:px-5 py-1.5 sm:py-2.5 grid grid-cols-[auto_1fr_auto] items-center gap-1.5 sm:gap-3 pointer-events-auto">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-[#262e38] border border-slate-200/80 dark:border-white/15 flex items-center justify-center shadow-2xs shrink-0">
              <img
                src="/icons/icon-store-3d.png"
                alt="Hệ Thống V&V"
                className="w-4.5 h-4.5 sm:w-5 sm:h-5 object-contain"
              />
            </div>
            <span className="hidden min-[420px]:inline-block text-[11px] sm:text-xs font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 to-orange-600 dark:from-emerald-400 dark:to-amber-400 bg-clip-text text-transparent">
              V&amp;V
            </span>
          </div>

          <div className="text-center min-w-0 px-0.5">
            <span className="font-extrabold text-[10px] min-[380px]:text-[11px] sm:text-sm lg:text-base text-slate-900 dark:text-white tracking-tight whitespace-nowrap block">
              Hệ Thống Dịch Vụ V&amp;V
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => cycleThemeMode()}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-[#262e38] hover:bg-white dark:hover:bg-[#313b48] border border-slate-200/80 dark:border-white/15 text-slate-700 dark:text-amber-300 flex items-center justify-center shadow-xs transition-colors cursor-pointer shrink-0"
              title={
                themeMode === 'dark'
                  ? 'Giao diện: Tối (Bấm để chuyển Tự động)'
                  : themeMode === 'auto'
                  ? 'Giao diện: Tự động (Bấm để chuyển Sáng)'
                  : 'Giao diện: Sáng (Bấm để chuyển Tối)'
              }
              aria-label="Chuyển chế độ Sáng / Tối"
            >
              {themeMode === 'dark' ? (
                <Moon className="w-3.5 h-3.5 text-sky-300" />
              ) : themeMode === 'auto' ? (
                <MonitorSmartphone className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-300" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
            </button>

            <a
              href="tel:0973973161"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-slate-900 dark:bg-[#262e38] hover:bg-slate-800 dark:hover:bg-[#313b48] dark:border dark:border-white/15 text-white text-[10px] sm:text-xs font-bold shadow-sm transition-colors active:scale-95 shrink-0"
            >
              <Phone className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
              <span>0973.973.161</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Nội Dung Chính: Mobile & Tablet xếp 1 cột dọc rõ ràng • Desktop xếp 2 cột song song */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-6 lg:pt-7 pb-3 flex flex-col gap-4 sm:gap-5 lg:gap-6">
        {/* Chào mừng & Giới thiệu ngắn gọn */}
        <section className="text-center max-w-4xl mx-auto space-y-1.5 px-1">
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[40px] font-bold text-slate-900 dark:text-white tracking-wide leading-tight">
            Chào Mừng Đến Với{' '}
            <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-orange-600 dark:from-emerald-300 dark:via-teal-200 dark:to-amber-300 bg-clip-text text-transparent">
              Hệ Thống Dịch Vụ V&amp;V
            </span>
          </h1>
          <p className="text-xs sm:text-sm lg:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Chọn không gian bạn muốn ghé thăm: hoa nghệ thuật tinh tế tại V&amp;V Florielle hoặc Lẩu, Mỳ Cay, Ăn Vặt tại Bummi.
          </p>
        </section>

        {/* Phương án 1: Mobile & Tablet 1 cột dọc (rộng rõ dễ xem) • Desktop >= 1024px 2 cột song song */}
        <section
          aria-label="Chọn cửa hàng thuộc Hệ Thống Dịch Vụ V&V"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 lg:gap-7 max-w-[540px] lg:max-w-none w-full mx-auto items-start"
        >
          {stores.map((store) => (
            <LivePreviewWindow key={store.id} store={store} onEnterStore={handleEnterStore} />
          ))}
        </section>
      </main>

      {/* 3. Footer Tối Giản */}
      <footer className="py-3 px-3 text-center text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300">© 2026 Hệ Thống Dịch Vụ V&amp;V</span>
      </footer>

      {/* Transition Overlay (Biểu trưng chung, hỗ trợ Dark Mode) */}
      {transitioningStore && (
        <div className="fixed inset-0 z-[9999] bg-white/90 dark:bg-[#090c10]/92 backdrop-blur-md portal-transition-overlay flex flex-col items-center justify-center gap-3 px-4">
          <img
            src="/icons/icon-store-3d.png"
            alt={transitioningStore.brandName}
            className="h-14 sm:h-16 w-auto max-w-[220px] object-contain"
          />
          <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
            Đang mở {transitioningStore.brandName}...
          </p>
        </div>
      )}
    </div>
  );
}
