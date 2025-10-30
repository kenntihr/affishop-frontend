/**
 * 📄 Datei: hooks/useCurrentDomain.js
 * 🔧 Zweck:
 *    Ein universeller Hook für dein Frontend,
 *    der die aktuell aktive Domain aus dem Middleware-Header liest
 *    und bei Bedarf alle Domain-Daten direkt aus Strapi lädt.
 *
 * 🌍 Vorteile:
 *    ✅ Keine Codeänderung nötig bei neuen Domains
 *    ✅ Admin pflegt alles im Strapi-Backend
 *    ✅ Frontend erkennt automatisch Domain, Farbe, Logo & SEO
 */

"use client";

import { useEffect, useState } from "react";

/**
 * useCurrentDomain()
 * Liefert Informationen über die aktuelle Domain.
 */
export function useCurrentDomain() {
  const [domainSlug, setDomainSlug] = useState(null);
  const [domainData, setDomainData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🧭 1. Domain aus Middleware-Header lesen
    // (Next.js Middleware setzt `x-domain-slug`)
    const domainFromMeta =
      document?.querySelector("meta[name='x-domain-slug']")?.content ||
      window?.__NEXT_DATA__?.props?.headers?.["x-domain-slug"];

    // Fallback: Hostname verwenden
    const currentDomain =
      domainFromMeta ||
      window?.location?.hostname?.replace("www.", "") ||
      "kenntihr";

    setDomainSlug(currentDomain);

    // 🧩 2. Strapi-Daten laden
    async function fetchDomainData() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_STRAPI_URL}/api/domains?filters[slug][$eq]=${currentDomain}&populate=*`
        );
        const json = await res.json();
        if (json?.data?.length > 0) {
          const d = json.data[0];
          setDomainData({
            id: d.id,
            name: d.name,
            slug: d.slug,
            domain_url: d.domain_url,
            is_main_domain: d.is_main_domain,
            meta_title: d.meta_title,
            meta_description: d.meta_description,
            primary_color: d.primary_color || "#9333ea",
            logo: d.logo?.url
              ? `${process.env.NEXT_PUBLIC_STRAPI_URL}${d.logo.url}`
              : null,
          });
        }
      } catch (err) {
        console.warn("⚠️ useCurrentDomain: Fehler beim Laden der Domain:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDomainData();
  }, []);

  return {
    loading,
    domainSlug,
    domainData,
    // kleine Helper-Funktionen:
    color: domainData?.primary_color || "#9333ea",
    metaTitle: domainData?.meta_title || `${domainSlug}.de`,
    metaDescription:
      domainData?.meta_description ||
      `Entdecke spannende Inhalte auf ${domainSlug}.de`,
    logoUrl: domainData?.logo,
  };
}
