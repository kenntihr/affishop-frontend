/**
 * 📄 Datei: lib/getMenus.js
 * 🔧 Zweck:
 *    Lädt Header- und Footer-Menüs domainabhängig aus Strapi v5.
 *    Wird vom globalen Layout (app/layout.js) verwendet.
 */

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

/**
 * Hole alle Menüs für die aktuelle Domain
 * @param {string} domainSlug - z. B. "kenntihr" oder "herausgepickt"
 * @returns {Promise<Array>} - Menüobjekte mit Links
 */
export async function getMenus(domainSlug = "kenntihr") {
  try {
    // populate sowohl domain als auch links
    const query = [
      `filters[domain][slug][$eq]=${domainSlug}`,
      "populate[domain]=*",
      "populate[links]=*",
      "pagination[pageSize]=50",
    ].join("&");

    const res = await fetch(`${STRAPI_URL}/api/menus?${query}`, {
      next: { revalidate: 600 }, // 10 Minuten Cache
    });

    if (!res.ok) {
      console.error(`❌ Fehler beim Laden der Menüs: ${res.status} ${res.statusText}`);
      return [];
    }

    const json = await res.json();
    const data = json?.data ?? [];

    return data.map((row) => {
      const attrs = row.attributes || {};
      const links = attrs.links?.map((link) => ({
        id: link.id,
        title: link.title,
        url: link.url,
        target_blank: !!link.target_blank,
      })) || [];

      return {
        id: row.id,
        title: attrs.title,
        position: attrs.position, // "header" oder "footer"
        domain: attrs.domain?.data?.attributes?.slug || domainSlug,
        links,
      };
    });
  } catch (error) {
    console.error("❌ getMenus() – Fetch-Fehler:", error);
    return [];
  }
}
