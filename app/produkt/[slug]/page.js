/**
 * 📄 Datei: app/produkt/[slug]/page.js
 * 🔧 Zweck:
 *    Zeigt ein einzelnes Produkt domainabhängig an (kenntihr.de / herausgepickt.de)
 *    und generiert automatisch SEO-Metadaten anhand der Strapi-Daten (domain_content).
 *
 * 🌍 Einsatz:
 *    Produktdetailseiten im Multi-Domain-System
 *
 * ⚙️ Abhängigkeiten:
 *    - middleware.ts → liefert Header x-domain-slug
 *    - lib/strapi.js → getProductBySlug(slug, currentDomain)
 *    - lib/seo.js → getDomainMeta()
 *
 * 🧩 Features:
 *    ✅ Domainabhängiger Inhalt & SEO
 *    ✅ Dynamische Metadaten (Titel, Beschreibung, Canonical)
 *    ✅ Preislogik mit Sonderangeboten
 *    ✅ 3 Arten von Affiliate-Links
 *    ✅ Author & Provider Infos
 *    ✅ ISR Cache
 */

import { notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Tag,
  User,
  Building2,
  CheckCircle,
  Sparkles,
  Star,
} from "lucide-react";
import { getProductBySlug } from "@/lib/strapi";
import { getDomainMeta } from "@/lib/seo";

const STRAPI_URL =
  process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

/**
 * 🧭 SEO Metadaten generieren
 */
export async function generateMetadata({ params }) {
  const headersList = await headers(); // ✅ Next.js 15 – asynchron
  const currentDomain = headersList.get("x-domain-slug") || "kenntihr";
  const { slug } = params;

  const product = await getProductBySlug(slug, currentDomain);

  // ❌ Produkt nicht vorhanden oder Domain-Inhalt inaktiv
  if (!product) {
    return {
      title: "Produkt nicht verfügbar",
      description:
        "Dieses Produkt ist momentan deaktiviert, nicht veröffentlicht oder auf dieser Domain nicht verfügbar.",
      robots: "noindex, nofollow",
    };
  }

  // Zusätzliche Sicherheit: Prüfe Domain-Content-Aktivität
  const hasActiveDomainContent = product.domain_content?.some(
    (dc) => dc.domain?.slug === currentDomain && dc.is_active
  );

  if (!hasActiveDomainContent) {
    return {
      title: "Produkt nicht verfügbar",
      description: "Dieses Produkt ist auf dieser Domain momentan nicht aktiv.",
      robots: "noindex, nofollow",
    };
  }

  // ✅ SEO-Metadaten generieren
  const seo = getDomainMeta({
    currentDomain,
    title: product.seo?.meta_title || product.title,
    description:
      product.seo?.meta_description ||
      product.content?.hero_description ||
      "Entdecke inspirierende Kurse und Mentoren.",
    path: `/produkt/${product.slug}`,
  });

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    openGraph: seo.og,
  };
}

/**
 * 🧱 Produktdetailseite
 */
export default async function ProductPage({ params }) {
  const headersList = await headers(); // ✅ asynchroner Header-Zugriff
  const currentDomain = headersList.get("x-domain-slug") || "kenntihr";
  const { slug } = params;

  // Produkt laden (domainabhängig)
  const product = await getProductBySlug(slug, currentDomain);
  if (!product) notFound();

  const content = product.content;
  const hasSpecialPrice =
    product.special_price && product.special_price < product.price;
  const displayPrice = hasSpecialPrice
    ? product.special_price
    : product.price;
  const savings = hasSpecialPrice ? product.price - product.special_price : 0;
  const savingsPercent = hasSpecialPrice
    ? Math.round((savings / product.price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* HERO */}
      <section className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Breadcrumb */}
          {product.categories?.length > 0 && (
            <Link
              href={`/kategorie/${product.categories[0].slug}`}
              className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-6 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Zurück zu {product.categories[0].name}</span>
            </Link>
          )}

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Bild */}
            <div className="relative">
              {product.featured_image?.url ? (
                <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl bg-white/10 backdrop-blur">
                  <img
                    src={`${STRAPI_URL}${product.featured_image.url}`}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square rounded-3xl bg-white/10 backdrop-blur flex items-center justify-center">
                  <Sparkles className="w-32 h-32 text-white/50" />
                </div>
              )}

              {hasSpecialPrice && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-full font-bold text-lg shadow-xl">
                  -{savingsPercent}%
                </div>
              )}
            </div>

            {/* Produktinfos */}
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold mb-6">
                {content?.hero_title || product.title}
              </h1>

              {content?.hero_description && (
                <p className="text-xl text-white/90 mb-8 leading-relaxed">
                  {content.hero_description}
                </p>
              )}

              {/* Preisbereich */}
              <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-6">
                <div className="flex items-baseline gap-4 mb-2">
                  {hasSpecialPrice ? (
                    <>
                      <span className="text-5xl font-extrabold text-white">
                        {displayPrice.toFixed(2)} €
                      </span>
                      <span className="text-2xl text-white/60 line-through">
                        {product.price.toFixed(2)} €
                      </span>
                    </>
                  ) : (
                    <span className="text-5xl font-extrabold text-white">
                      {displayPrice.toFixed(2)} €
                    </span>
                  )}
                </div>

                {hasSpecialPrice && product.special_offer_description && (
                  <div className="flex items-center gap-2 text-yellow-300">
                    <Tag className="w-5 h-5" />
                    <span className="font-semibold">
                      {product.special_offer_description}
                    </span>
                  </div>
                )}
              </div>

              {/* Meta-Infos */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {product.author && (
                  <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                    <div className="flex items-center gap-2 text-white/80 mb-1">
                      <User className="w-4 h-4" />
                      <span className="text-sm">Autor</span>
                    </div>
                    <p className="font-semibold">{product.author.name}</p>
                  </div>
                )}

                {product.provider && (
                  <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                    <div className="flex items-center gap-2 text-white/80 mb-1">
                      <Building2 className="w-4 h-4" />
                      <span className="text-sm">Anbieter</span>
                    </div>
                    <p className="font-semibold">{product.provider.name}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA-BUTTONS */}
      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="grid md:grid-cols-3 gap-4">
            {product.affiliate_link_direct && (
              <a
                href={product.affiliate_link_direct}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex items-center justify-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
              >
                <ExternalLink className="w-6 h-6" />
                <span>Jetzt sichern</span>
              </a>
            )}

            {product.affiliate_link_coupon && (
              <a
                href={product.affiliate_link_coupon}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Tag className="w-6 h-6" />
                <span>Mit Coupon kaufen</span>
              </a>
            )}

            {product.show_landingpage_button &&
              product.affiliate_link_landingpage && (
                <a
                  href={product.affiliate_link_landingpage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 bg-slate-700 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl"
                >
                  <Star className="w-6 h-6" />
                  <span>Mehr erfahren</span>
                </a>
              )}
          </div>

          {/* TRUST BADGES */}
          <div className="flex flex-wrap justify-center gap-6 mt-8 pt-8 border-t border-slate-200">
            {[
              "Sichere Zahlung",
              "Sofortiger Zugang",
              "Geprüfter Anbieter",
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-2 text-slate-600">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beschreibung */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl shadow-xl p-12">
          {content?.content_title && (
            <h2 className="text-3xl font-bold text-slate-900 mb-6">
              {content.content_title}
            </h2>
          )}

          {content?.content_description ? (
            <div
              className="prose prose-lg prose-purple max-w-none"
              dangerouslySetInnerHTML={{
                __html: content.content_description,
              }}
            />
          ) : (
            <p className="text-slate-600 text-lg">
              Keine Beschreibung verfügbar für diese Domain.
            </p>
          )}
        </div>
      </section>

      {/* AUTHOR + PROVIDER DETAILS */}
      {(product.author || product.provider) && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <div className="grid md:grid-cols-2 gap-8">
            {product.author && (
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border-2 border-purple-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Autor</p>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {product.author.name}
                    </h3>
                  </div>
                </div>
                {product.author.description && (
                  <p className="text-slate-700 leading-relaxed">
                    {product.author.description}
                  </p>
                )}
              </div>
            )}

            {product.provider && (
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-8 border-2 border-blue-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 font-medium">
                      Plattform
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {product.provider.name}
                    </h3>
                  </div>
                </div>
                {product.provider.description && (
                  <p className="text-slate-700 leading-relaxed">
                    {product.provider.description}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Bereit für deine Transformation?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Starte jetzt und sichere dir dieses Angebot
          </p>
          {product.affiliate_link_direct && (
            <a
              href={product.affiliate_link_direct}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center gap-3 bg-white text-purple-600 px-10 py-5 rounded-xl font-bold text-xl hover:bg-slate-100 transition-colors shadow-lg hover:shadow-xl"
            >
              <ExternalLink className="w-6 h-6" />
              <span>Jetzt kaufen</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * 🚀 ISR (Incremental Static Regeneration)
 * Cache die Seite für 30 Minuten
 */
export const revalidate = 1800;
