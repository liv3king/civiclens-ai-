import type { Metadata } from 'next';
import './globals.css';
import 'leaflet/dist/leaflet.css';
import { CivicProvider } from '@/context/CivicContext';
import AppNavbar from '@/components/common/AppNavbar';
import { APP_CONFIG } from '@/config/appConfig';

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — Smart City Grievance Intelligence Command`,
  description: APP_CONFIG.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#FF3B69] selection:text-white transition-colors duration-300">
        <CivicProvider>
          <div className="relative min-h-screen flex flex-col bg-dot-grid overflow-hidden">
            {/* Ambient Watermelon Aurora Glow Orbs */}
            <div className="fixed top-[-15%] right-[-10%] w-[650px] h-[650px] rounded-full watermelon-aurora-pink pointer-events-none z-0" />
            <div className="fixed bottom-[-15%] left-[-10%] w-[650px] h-[650px] rounded-full watermelon-aurora-green pointer-events-none z-0" />

            {/* Top Navigation Bar with Demo Switcher */}
            <AppNavbar />

            {/* Main Application Canvas */}
            <main className="flex-1 relative z-10">{children}</main>

            {/* Footer */}
            <footer className="w-full border-t border-white/5 py-4 px-6 text-center text-xs text-slate-500 font-mono relative z-10">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00F5A0] animate-pulse"></span>
                  <span>{APP_CONFIG.name} • {APP_CONFIG.edition}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Watermelon Reactive Motion • Multimodal Vision • 500m Radar Deduplication
                </div>
              </div>
            </footer>
          </div>
        </CivicProvider>
      </body>
    </html>
  );
}
