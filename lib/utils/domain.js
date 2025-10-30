/**
 * 📄 Datei: lib/utils/domain.js
 * 🔧 Zweck:
 *    Hilfsfunktionen für Multi-Domain-Logik (Strapi v5 kompatibel)
 *    ➕ Erweiterung: Developer-Mode-Schalter (NEXT_PUBLIC_SHOW_ALL_DOMAINS)
 */

export function getCurrentDomain() {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname.toLowerCase();

  if (host.includes("kenntihr")) return "kenntihr";
  if (host.includes("herausgepickt")) return "herausgepickt";

  return process.env.NEXT_PUBLIC_DEFAULT_DOMAIN || "kenntihr";
}

/**
 * 🎯 Wählt den aktiven Domain-Content für die aktuelle Domain aus
 * 🧩 Berücksichtigt den globalen Schalter NEXT_PUBLIC_SHOW_ALL_DOMAINS
 * @param {Array|Object} domainContentArray
 * @param {string} currentDomain
 * @returns {object|null}
 */
export function getActiveDomainContent(domainContentArray = [], currentDomain) {
  if (!Array.isArray(domainContentArray) || !currentDomain) return null;

  // 🧠 Developer Mode aktiv?
  const showAll = process.env.NEXT_PUBLIC_SHOW_ALL_DOMAINS === 'true';

  if (showAll && domainContentArray.length > 0) {
    console.log('🧩 Developer Mode aktiv – zeige ALLE Domain-Inhalte (Filter deaktiviert)');
    // Gibt einfach den ersten Eintrag zurück (egal ob aktiv oder Domain-gebunden)
    return domainContentArray[0];
  }

  // 🔍 Normaler Domain-Filter
  const match = domainContentArray.find((entry) => {
    const slug =
      entry?.domain?.slug ||
      entry?.domain?.data?.attributes?.slug ||
      entry?.domain?.data?.slug;

    return (
      slug === currentDomain &&
      (entry?.is_active === true || entry?.is_active === "true")
    );
  });

  if (match) return match;

  // 🔁 Fallback: erstes aktives Element
  const fallback = domainContentArray.find(
    (entry) => entry?.is_active === true || entry?.is_active === "true"
  );
  return fallback || null;
}

/**
 * 🧩 Debug-Helfer: zeigt im Terminal, welcher DomainContent aktiv ist
 */
export function debugActiveDomain(domainContentArray, currentDomain) {
  const active = getActiveDomainContent(domainContentArray, currentDomain);
  if (!active) {
    console.warn(
      `⚠️ Kein Domain-Content aktiv für "${currentDomain}"`,
      domainContentArray
    );
  } else {
    console.log(`✅ Aktiver Domain-Content für "${currentDomain}"`, {
      slug:
        active.domain?.data?.attributes?.slug ||
        active.domain?.slug ||
        "unbekannt",
      title: active.meta_title,
    });
  }
  return active;
}
