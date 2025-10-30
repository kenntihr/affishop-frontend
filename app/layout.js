/**
 * 📄 Datei: app/layout.js
 * 🔧 Globales Layout für alle Seiten (Header + Footer)
 */

import './globals.css';
import { headers } from 'next/headers';
import Link from 'next/link';
import { getMenus } from '@/lib/getMenus'; // ✅ Alias funktioniert jetzt (getestet)

export default async function RootLayout({ children }) {
  // 🧠 Next.js 15 → headers() ist asynchron
  const headersList = await headers();
  const domainSlug = headersList.get('x-domain-slug') || 'kenntihr';

  // 📡 Domain-spezifische Menüs aus Strapi laden
  const menus = await getMenus(domainSlug);
  const headerMenu = menus.find((m) => m.position === 'header');
  const footerMenu = menus.find((m) => m.position === 'footer');

  // 🔧 Developer Mode Schalter aus ENV
  const showAll = process.env.NEXT_PUBLIC_SHOW_ALL_DOMAINS === 'true';

  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative">

        {/* 🧪 DEV-MODUS-BANNER */}
        {showAll && (
          <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-center py-2 text-sm font-semibold shadow-md">
            🧪 Developer Mode aktiv – alle Inhalte werden angezeigt (Domain-Filter deaktiviert)
          </div>
        )}

        {/* HEADER */}
        <header className={`bg-white border-b shadow-sm ${showAll ? 'mt-8' : ''}`}>
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-purple-600">
              Affiliate Shop
            </Link>

            <nav className="flex gap-6">
              {headerMenu?.links?.length > 0 ? (
                headerMenu.links.map((link) => (
                  <Link
                    key={link.id}
                    href={link.url}
                    target={link.target_blank ? '_blank' : '_self'}
                    className="text-slate-700 hover:text-purple-600 font-medium transition-colors"
                  >
                    {link.title ?? link.label /* ✅ beide Fälle abgedeckt */}
                  </Link>
                ))
              ) : (
                <span className="text-slate-400 text-sm">
                  Menü nicht konfiguriert
                </span>
              )}
            </nav>
          </div>
        </header>

        {/* MAIN */}
        <main className="flex-grow">{children}</main>

        {/* FOOTER */}
        <footer className="bg-slate-900 text-white mt-12">
          <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="flex flex-wrap gap-4 justify-center">
              {footerMenu?.links?.length > 0 ? (
                footerMenu.links.map((link) => (
                  <Link
                    key={link.id}
                    href={link.url}
                    target={link.target_blank ? '_blank' : '_self'}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    {link.title ?? link.label}
                  </Link>
                ))
              ) : (
                <span className="text-white/40 text-sm">
                  Footer nicht konfiguriert
                </span>
              )}
            </div>

            <p className="text-center text-white/50 mt-8 text-sm">
              © {new Date().getFullYear()} Affiliate Shop
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
