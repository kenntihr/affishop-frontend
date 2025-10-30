/**
 * 📄 Datei: app/page.js
 * 🔧 Zweck: Startseite mit domainabhängiger Kategorien-Anzeige
 * 
 * ✅ KORRIGIERT: Domain wird aus Middleware-Header gelesen und an Strapi übergeben
 */


import {
  Brain,
  Heart,
  TrendingUp,
  Sparkles,
  Home as HomeIcon,
  ChefHat,
  Users,
  Palette,
} from "lucide-react";

import { headers } from "next/headers";
import { getMainCategories, getDomains } from "@/lib/strapi";
import { getDomainMeta } from "@/lib/seo";

const iconMap = {
  Brain,
  Heart,
  TrendingUp,
  Sparkles,
  Home: HomeIcon,
  ChefHat,
  Users,
  Palette,
};

/**
 * 🧭 SEO-Metadaten – domainabhängig
 */
export async function generateMetadata() {
  const headersList = await headers(); // ✅ Next 15: asynchroner Zugriff
  const currentDomain = headersList.get("x-domain-slug") || "kenntihr";

  // Domain-Daten aus Strapi laden
  const domains = await getDomains();
  const domainData = domains.find((d) => d.slug === currentDomain);

  // SEO-Infos generieren (mit Fallbacks)
  const seo = getDomainMeta({
    currentDomain,
    title:
      domainData?.meta_title || `Willkommen auf ${currentDomain}.de`,
    description:
      domainData?.meta_description ||
      `Entdecke inspirierende Kurse, Mentoren und Kategorien auf ${currentDomain}.de`,
    path: "/",
  });

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    openGraph: seo.og,
  };
}

/**
 * 🏠 Startseite
 */
export default async function HomePage() {
  // 🔥 Domain aus Middleware-Header lesen
  const headersList = await headers(); // ✅ asynchron
  const currentDomain =
    headersList.get("x-domain-slug") ||
    process.env.NEXT_PUBLIC_DEFAULT_DOMAIN ||
    "kenntihr";

  // 🔥 Kategorien domainabhängig laden
  const categories = await getMainCategories(currentDomain);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-10"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:py-32 text-white text-center">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 drop-shadow-2xl">
            Entdecke die besten Produkte
          </h1>
          <p className="text-xl sm:text-2xl text-white/90 max-w-3xl mx-auto drop-shadow-lg">
            Für deine persönliche und berufliche Weiterentwicklung
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-transparent"></div>
      </section>

      {/* Kategorien */}
      <section className="max-w-7xl mx-auto px-4 py-16 -mt-8">
        {categories.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-slate-600 mb-4">
              Keine Kategorien gefunden
            </p>
            <p className="text-slate-500">
              Erstelle Kategorien in Strapi unter Content Manager → Categories
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
              const Icon = iconMap[category.icon_name] || Brain;

              return (
                <a
                  key={category.id}
                  href={`/kategorie/${category.slug}`}
                  className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-slate-200"
                >
                  {/* Icon */}
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Titel */}
                  <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors">
                    {category.name}
                  </h2>

                  {/* Beschreibung */}
                  {category.content?.page_description && (
                    <p className="text-slate-600 mb-4 line-clamp-2">
                      {category.content.page_description}
                    </p>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      {category.children?.length || 0} Unterkategorien
                    </span>

                    <svg
                      className="w-6 h-6 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Bereit für deine Transformation?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Starte jetzt deine Reise zur persönlichen Weiterentwicklung
          </p>
          <button className="bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-slate-100 transition-colors shadow-lg hover:shadow-xl">
            Alle Produkte entdecken
          </button>
        </div>
      </section>
    </div>
  );
}

/**
 * 🚀 ISR (Incremental Static Regeneration)
 * Cache: 30 Minuten
 */
export const revalidate = 1800;
