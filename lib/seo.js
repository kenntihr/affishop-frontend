/**
 * 📄 Datei: lib/seo.js
 * 🔧 Zweck:
 *    Bereitet SEO-Daten (Meta-Titel, Beschreibung, Canonical, OG-Tags) domainabhängig auf.
 *    Nutzt Informationen aus Strapi (domain_content) und aus der aktuellen URL.
 *
 * 🌍 Einsatz:
 *    - in Layouts und Page Components (Next.js App Router)
 *    - zur Generierung von <head> Inhalten (SEO & Social Preview)
 *
 * ⚙️ Abhängigkeiten:
 *    - Header "x-domain-slug" (aus middleware.ts)
 *    - Daten aus lib/strapi.js (domain_content → seo/meta)
 *    - NEXT_PUBLIC_FRONTEND_URL (.env)
 *
 * 🧩 Beispiel:
 *    const seo = await getDomainMeta({
 *      currentDomain: "kenntihr",
 *      title: product.seo.meta_title,
 *      description: product.seo.meta_description,
 *      path: `/produkte/${product.slug}`,
 *    });
 *
 *    <head>
 *      <title>{seo.title}</title>
 *      <meta name="description" content={seo.description} />
 *      <link rel="canonical" href={seo.canonical} />
 *    </head>
 */

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || "https://kenntihr.de";

/**
 * Generiert SEO-Daten domainabhängig.
 * @param {object} params
 * @param {string} params.currentDomain - Domain-Slug (z. B. "kenntihr")
 * @param {string} params.title - Domain-spezifischer Meta-Titel aus Strapi
 * @param {string} params.description - Domain-spezifische Meta-Description aus Strapi
 * @param {string} [params.path="/"] - Aktueller Seitenpfad (z. B. "/spiritualitaet-esoterik")
 * @returns {object} { title, description, canonical, og }
 */
export function getDomainMeta({
  currentDomain,
  title,
  description,
  path = "/",
}) {
  // Domain-URL dynamisch bestimmen
  const DOMAIN_URL_MAP = {
    kenntihr: "https://kenntihr.de",
    herausgepickt: "https://herausgepickt.de",
  };

  const baseUrl = DOMAIN_URL_MAP[currentDomain] || FRONTEND_URL;
  const canonical = `${baseUrl}${path}`;

  // Fallbacks, falls Strapi-Felder leer sind
  const safeTitle = title || `Entdecke die besten Kurse auf ${baseUrl}`;
  const safeDescription =
    description ||
    "Finde inspirierende Mentoren, spirituelle Kurse und wertvolles Wissen für persönliches Wachstum.";

  // Open Graph Meta
  const og = {
    "og:title": safeTitle,
    "og:description": safeDescription,
    "og:url": canonical,
    "og:type": "website",
    "twitter:card": "summary_large_image",
    "twitter:title": safeTitle,
    "twitter:description": safeDescription,
  };

  return { title: safeTitle, description: safeDescription, canonical, og };
}
