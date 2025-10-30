/**
 * 📄 Datei: middleware.ts (Pro-Level + Debug)
 * 🔧 Zweck:
 *    Lädt automatisch alle Domains aus Strapi,
 *    cached sie im Edge Memory (1h) und fügt den Header `x-domain-slug` hinzu.
 *    Zusätzlich schreibt sie beim ersten erfolgreichen Domain-Ladevorgang
 *    eine Info in die Server-Konsole (nur 1x pro Stunde).
 *
 * 🌍 Vorteile:
 *    ✅ Automatische Domain-Erkennung
 *    ✅ Kein manuelles Mapping mehr nötig
 *    ✅ Offline-kompatibel (Fallback auf kenntihr)
 *    ✅ Middleware Debug-Ausgabe im Terminal
 *    ✅ Kompatibel mit Next.js 14+ Edge Middleware
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 📦 ENV-Strapi-URL
const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

// 🧠 Cache-Speicher im Speicher (Edge Runtime)
let domainCache: Record<string, string> = {};
let lastFetchTime = 0;

// ⏱ Cache Gültigkeit: 1 Stunde
const CACHE_TTL = 60 * 60 * 1000;

// 🪶 Verhindert doppeltes Logging im Terminal
let hasLoggedDomains = false;

/**
 * 🔄 Holt alle Domains aus Strapi (oder nutzt Cache)
 */
async function loadDomainsFromStrapi(): Promise<Record<string, string>> {
  const now = Date.now();

  // Wenn Cache gültig → sofort zurückgeben
  if (Object.keys(domainCache).length > 0 && now - lastFetchTime < CACHE_TTL) {
    return domainCache;
  }

  try {
    const res = await fetch(`${STRAPI_URL}/api/domains?populate=*`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) throw new Error(`Strapi HTTP Error: ${res.status}`);

    const data = await res.json();

    const newCache: Record<string, string> = {};

    // Mapping bauen: domain_url → slug
    data.data.forEach((d: any) => {
      const url = d.domain_url?.toLowerCase();
      const slug = d.slug?.toLowerCase();
      if (url && slug) {
        newCache[url] = slug;
        newCache[`www.${url}`] = slug; // www-Unterstützung
      }
    });

    domainCache = newCache;
    lastFetchTime = now;

    if (!hasLoggedDomains) {
      console.log("✅ [Middleware] Domains aus Strapi geladen:");
      Object.entries(newCache).forEach(([url, slug]) => {
        console.log(`   🌐 ${url} → ${slug}`);
      });
      console.log("🧠 Domains werden 1 Stunde gecached.\n");
      hasLoggedDomains = true;
    }

    return newCache;
  } catch (err: any) {
    console.warn("⚠️ [Middleware] Fehler beim Laden der Domains:", err.message);
    console.warn("   → Fallback auf lokale Defaults (kenntihr)\n");
    return domainCache;
  }
}

/**
 * 🧩 Haupt-Middleware
 */
export async function middleware(req: NextRequest) {
  const url = new URL(req.url);
  const host = url.hostname.toLowerCase();

  // Domains laden oder Cache verwenden
  const domains = await loadDomainsFromStrapi();

  // Standard: kenntihr (Offline-Fallback)
  let domainSlug =
    domains[host] || process.env.NEXT_PUBLIC_DEFAULT_DOMAIN || "kenntihr";

  // Optional: Subdomain-Support (z. B. mentor.kenntihr.de → mentor)
  if (!domains[host] && host.includes(".")) {
    const parts = host.split(".");
    const subdomain = parts[0];
    if (subdomain && subdomain !== "www" && subdomain !== "localhost") {
      domainSlug = subdomain.toLowerCase();
    }
  }

  // Header erweitern
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-domain-slug", domainSlug);

  // Antwort vorbereiten
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // Kurzes Cache-Header für Browser / CDN
  response.headers.set("Cache-Control", "public, max-age=60");

  return response;
}

/**
 * 🔧 Matcher: Greift auf alle Seiten (ausgenommen statische Dateien, API, Sitemap, Robots)
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api|sitemap|robots).*)",
  ],
};
