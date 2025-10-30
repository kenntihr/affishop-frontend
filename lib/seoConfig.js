/**
 * 📄 Datei: lib/seoConfig.js
 * 🔧 Zweck:
 *    Generiert SEO-Metadaten dynamisch anhand der aktiven Domain
 *    (geladen über useCurrentDomain oder Server Headers).
 */

export function getSeoForDomain(domainData) {
  if (!domainData) {
    return {
      title: "kenntihr.de – Entdecke inspirierende Kurse",
      description: "Mentoren, Kurse und Bewusstseinsarbeit auf kenntihr.de",
      favicon: "/favicon.ico",
    };
  }

  return {
    title: domainData.meta_title || `${domainData.name} | ${domainData.domain_url}`,
    description:
      domainData.meta_description ||
      `Entdecke einzigartige Mentoren und Angebote auf ${domainData.domain_url}`,
    favicon: domainData.logo || "/favicon.ico",
    color: domainData.primary_color || "#9333ea",
  };
}
