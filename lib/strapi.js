/**
 * 📄 lib/strapi.js – v1.6.0 MULTI-DOMAIN READY
 * ✅ Basiert auf v1.5.8 (funktioniert!)
 * ✅ Erweitert um v1.4.0 Multi-Domain Features
 * ✅ Unterkategorien mit Produktzähler
 * ✅ Domain-spezifischer Content (hero_title, etc.)
 * ✅ Plural Endpoints (/categories, /products)
 */

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";
const SHOW_ALL = process.env.NEXT_PUBLIC_SHOW_ALL_DOMAINS === "true";

/* ---------------------------- Hilfsfunktionen ---------------------------- */

const unwrap = (e) => (e ? (e.attributes ? { id: e.id, ...e.attributes } : e) : null);
const unwrapRelSingle = (rel) => (rel?.data ? unwrap(rel.data) : null);
const unwrapRelArray = (rel) => (Array.isArray(rel?.data) ? rel.data.map(unwrap) : []);

// Für Strapi v5 populate=* (gibt flat arrays zurück!)
const unwrapFlat = (arr) => {
  if (!arr) return [];
  if (Array.isArray(arr)) return arr;
  if (arr.data) return unwrapRelArray(arr);
  return [];
};

// 🆕 Multi-Domain Helpers (aus v1.4.0)
const getDomainContentArray = (dc) => (Array.isArray(dc) ? dc : dc ? [dc] : []);
const normalize = (s) =>
  (s || "").replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/:\d+$/, "").replace(/\/$/, "").toLowerCase();

const isVisibleForDomain = (dc, cur) => {
  if (SHOW_ALL) return true;
  const arr = getDomainContentArray(dc);
  const n = normalize(cur);
  
  console.log("🔍 Domain Check:");
  console.log("   currentDomain:", cur, "→ normalized:", n);
  console.log("   domain_content:", arr.length, "entries");
  
  const result = arr.some((d) => {
    const domainSlug = d?.domain?.slug || d?.domain;
    const normalizedDomain = normalize(domainSlug);
    const isActive = d?.is_active;
    const matches = normalizedDomain === n && isActive;
    
    console.log(`   - domain: "${domainSlug}" → "${normalizedDomain}" | active: ${isActive} | matches: ${matches}`);
    
    return matches;
  });
  
  console.log("   → Result:", result);
  return result;
};

// 🆕 Findet aktiven Domain-Content oder Fallback
const getActiveDomainContent = (dc, currentDomain) => {
  const arr = getDomainContentArray(dc);
  return arr.find(
    (d) => normalize(d?.domain?.slug || d?.domain) === normalize(currentDomain) && d?.is_active
  ) || arr[0];
};

/* ------------------------------ Fetch Wrapper ----------------------------- */

async function strapiFetch(path, { revalidate = 1800 } = {}) {
  const url = `${STRAPI_URL}/api${path}`;
  console.log("🌐", url);
  
  try {
    const res = await fetch(url, { next: { revalidate } });

    if (res.status === 404) {
      console.warn("⚠️ 404");
      return [];
    }
    
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("❌", res.status, errText);
      return [];
    }
    
    const json = await res.json();
    const count = Array.isArray(json?.data) ? json.data.length : (json?.data ? 1 : 0);
    console.log(`✅ ${count} items geladen`);
    
    return json?.data ?? [];
  } catch (err) {
    console.error("❌ Fetch failed:", err.message);
    return [];
  }
}

/* ------------------------------ Domains laden ----------------------------- */

export async function getDomains() {
  const data = await strapiFetch(`/domains?populate=*&pagination[pageSize]=100`, { revalidate: 3600 });
  
  return (
    data?.map((r) => {
      const d = unwrap(r);
      return { 
        id: d.id, 
        name: d.name, 
        slug: d.slug, 
        domain_url: d.domain_url,
        logo: unwrapRelSingle(d.logo)
      };
    }) ?? []
  );
}

/* ------------------------- Hauptkategorien laden -------------------------- */

export async function getMainCategories(currentDomain) {
  console.log("📋 Lade Hauptkategorien für Domain:", currentDomain, "SHOW_ALL:", SHOW_ALL);
  
  const data = await strapiFetch(
    `/categories?filters[parent][$null]=true&populate=*&sort=name:asc&pagination[pageSize]=200`,
    { revalidate: 3600 }
  );

  if (!data?.length) {
    console.warn("⚠️ Keine Hauptkategorien gefunden");
    return [];
  }

  return data
    .map((r) => {
      const c = unwrap(r);
      
      // 🆕 Domain-Sichtbarkeit prüfen
      if (!SHOW_ALL && !isVisibleForDomain(c.domain_content, currentDomain)) {
        return null;
      }
      
      // 🆕 Aktiven Domain-Content holen
      const active = getActiveDomainContent(c.domain_content, currentDomain);
      
      // Children mit Domain-Filter
      const allChildren = unwrapFlat(c.children);
      const children = SHOW_ALL 
        ? allChildren 
        : allChildren.filter(ch => isVisibleForDomain(ch?.domain_content, currentDomain));
      
      console.log(`  📁 ${c.name}: ${children.length} Unterkategorien`);
      
      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        child_count: children.length,
        seo: { 
          meta_title: active?.meta_title || c.name, 
          meta_description: active?.meta_description || "" 
        },
        content: {
          page_title: active?.page_title || c.name,
          page_description: active?.page_description || "",
          hero_image: unwrapRelSingle(active?.hero_image),
        },
        children,
      };
    })
    .filter(Boolean);
}

/* ------------------------- Kategorie + Produkte -------------------------- */

export async function getCategoryBySlug(slug, currentDomain) {
  console.log("\n🔍 === getCategoryBySlug START ===");
  console.log("   Slug:", slug);
  console.log("   Domain:", currentDomain);
  console.log("   SHOW_ALL:", SHOW_ALL);
  
  const data = await strapiFetch(
    `/categories?filters[slug][$eqi]=${encodeURIComponent(slug)}&populate=*&pagination[pageSize]=1`,
    { revalidate: 1800 }
  );

  if (!data?.length) {
    console.warn("⚠️ Kategorie nicht gefunden");
    return null;
  }

  const cat = unwrap(data[0]);
  
  // 🆕 Domain-Sichtbarkeit prüfen
  if (!SHOW_ALL && !isVisibleForDomain(cat.domain_content, currentDomain)) {
    console.warn("⚠️ Kategorie nicht für diese Domain aktiv");
    return null;
  }
  
  // 🆕 Aktiven Domain-Content holen
  const active = getActiveDomainContent(cat.domain_content, currentDomain);
  
  // Children mit Domain-Filter
  const allChildren = unwrapFlat(cat.children);
  const children = SHOW_ALL 
    ? allChildren 
    : allChildren.filter(ch => isVisibleForDomain(ch?.domain_content, currentDomain));
  
  console.log(`📁 Kategorie: "${cat.name}"`);
  console.log(`   ID: ${cat.id}`);
  console.log(`   Unterkategorien: ${children.length}`);
  
  if (children.length > 0) {
    children.forEach(child => {
      console.log(`      ↳ ${child.name} (${child.slug})`);
    });
  }

  /* -------------------- ENTSCHEIDUNG: Produkte laden? -------------------- */
  
  let products = [];
  
  if (children.length > 0) {
    console.log("\n📂 Kategorie hat Unterkategorien → KEINE Produkte laden!");
    console.log("   (Produkte werden in Unterkategorien angezeigt)");
    
    // Produktanzahl für Unterkategorien laden
    console.log("\n📊 Lade Produktanzahl für Unterkategorien...");
    
    const childrenWithCount = await Promise.all(
      children.map(async (child) => {
        let countQuery = `/products?filters[categories][slug][$eqi]=${encodeURIComponent(child.slug)}&pagination[pageSize]=1`;
        
        // 🆕 Domain-Filter für Produkte
        if (!SHOW_ALL && currentDomain) {
          countQuery = `/products?filters[domain_slug][$eqi]=${encodeURIComponent(currentDomain)}&filters[categories][slug][$eqi]=${encodeURIComponent(child.slug)}&pagination[pageSize]=1`;
        }
        
        try {
          const countUrl = `${STRAPI_URL}/api${countQuery}`;
          const res = await fetch(countUrl, { next: { revalidate: 1800 } });
          
          if (res.ok) {
            const json = await res.json();
            const total = json?.meta?.pagination?.total || 0;
            console.log(`   📦 ${child.name}: ${total} Produkte`);
            
            return {
              ...child,
              product_count: total
            };
          }
        } catch (err) {
          console.error(`   ❌ Fehler bei ${child.name}:`, err.message);
        }
        
        return {
          ...child,
          product_count: 0
        };
      })
    );
    
    children.length = 0;
    children.push(...childrenWithCount);
    
  } else {
    console.log("\n📦 === PRODUKTE LADEN ===");
    console.log("   (Kategorie hat keine Unterkategorien → Zeige Produkte)");
    
    let query = `/products?filters[categories][slug][$eqi]=${encodeURIComponent(slug)}&populate=*&pagination[pageSize]=100`;
    
    // 🆕 Domain-Filter für Produkte
    if (!SHOW_ALL && currentDomain) {
      query = `/products?filters[domain_slug][$eqi]=${encodeURIComponent(currentDomain)}&filters[categories][slug][$eqi]=${encodeURIComponent(slug)}&populate=*&pagination[pageSize]=100`;
      console.log("   🔎 Filter aktiv: domain_slug =", currentDomain);
    } else {
      console.log("   🔎 SHOW_ALL Mode: Keine Filterung");
    }
    
    const productsData = await strapiFetch(query, { revalidate: 1800 });
    const allProducts = productsData.map(unwrap).filter(Boolean);
    
    // 🆕 Zusätzlicher Domain-Content Check bei Produkten
    products = SHOW_ALL 
      ? allProducts 
      : allProducts.filter(p => isVisibleForDomain(p.domain_content, currentDomain));
    
    console.log(`   ✅ ${products.length} Produkte gefunden`);
    
    if (products.length > 0) {
      const showCount = Math.min(3, products.length);
      console.log(`\n   📋 Erste ${showCount} Produkte:`);
      products.slice(0, showCount).forEach((p, i) => {
        console.log(`      ${i+1}. "${p.title}"`);
      });
    }
  }
  
  console.log("🔍 === getCategoryBySlug END ===\n");

  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    parent: unwrapRelSingle(cat.parent),
    seo: { 
      meta_title: active?.meta_title || cat.name, 
      meta_description: active?.meta_description || "" 
    },
    content: {
      page_title: active?.page_title || cat.name,
      page_description: active?.page_description || "",
      hero_image: unwrapRelSingle(active?.hero_image),
    },
    products,
    children,
  };
}

/* ---------------------------- Produkt nach Slug ---------------------------- */

export async function getProductBySlug(slug, currentDomain) {
  let query = `/products?filters[slug][$eqi]=${encodeURIComponent(slug)}&populate=*&pagination[pageSize]=1`;
  
  // 🆕 Domain-Filter
  if (!SHOW_ALL && currentDomain) {
    query = `/products?filters[domain_slug][$eqi]=${encodeURIComponent(currentDomain)}&filters[slug][$eqi]=${encodeURIComponent(slug)}&populate=*&pagination[pageSize]=1`;
  }
  
  const data = await strapiFetch(query, { revalidate: 1800 });

  if (!data?.length) return null;
  
  const p = unwrap(data[0]);
  
  // 🆕 Domain-Sichtbarkeit prüfen
  if (!SHOW_ALL && !isVisibleForDomain(p.domain_content, currentDomain)) {
    return null;
  }
  
  // 🆕 Aktiven Domain-Content holen
  const active = getActiveDomainContent(p.domain_content, currentDomain);

  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.price,
    featured_image: unwrapRelSingle(p.featured_image),
    gallery: unwrapRelArray(p.gallery),
    author: unwrapRelSingle(p.author),
    provider: unwrapRelSingle(p.provider),
    categories: unwrapRelArray(p.categories),
    seo: { 
      meta_title: active?.meta_title || p.title, 
      meta_description: active?.meta_description || "" 
    },
    content: {
      hero_title: active?.hero_title || p.title,
      hero_description: active?.hero_description || "",
      content_description: active?.content_description || "",
    },
  };
}