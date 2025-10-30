/**
 * 📄 Datei: app/kategorie/[parent]/page.js
 */

import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getDomains } from "@/lib/strapi";
import { getDomainMeta } from "@/lib/seo";
import { Sparkles, ArrowLeft, Package } from "lucide-react";
import Link from "next/link";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

export async function generateMetadata({ params }) {
  const headersList = headers();
  const currentDomain = headersList.get("x-domain-slug") || "kenntihr";
  const { parent } = params;

  const domains = await getDomains();
  const domainData = domains.find((d) => d.slug === currentDomain);

  const category = await getCategoryBySlug(parent, currentDomain);
  if (!category) return { title: "Kategorie nicht gefunden" };

  const seo = getDomainMeta({
    currentDomain,
    title:
      category.seo?.meta_title ||
      `${category.name} | ${domainData?.name || currentDomain}.de`,
    description:
      category.seo?.meta_description ||
      `Entdecke Produkte in der Kategorie ${category.name}`,
    path: `/kategorie/${category.slug}`,
  });

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    openGraph: seo.og,
  };
}

export default async function CategoryPage({ params }) {
  const headersList = headers();
  const currentDomain = headersList.get("x-domain-slug") || "kenntihr";
  const { parent } = params;

  const category = await getCategoryBySlug(parent, currentDomain);
  if (!category) notFound();

  const hasProducts = category.products?.length > 0;
  const hasChildren = category.children?.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <section className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Zurück zur Startseite</span>
          </Link>

          <h1 className="text-5xl font-extrabold mb-4">{category.name}</h1>

          {category.content?.page_description && (
            <p className="text-lg text-white/90 max-w-3xl">
              {category.content.page_description}
            </p>
          )}
        </div>
      </section>

      {/* Inhalte */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        {/* ✅ UNTERKATEGORIEN */}
        {hasChildren && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8">
              Unterkategorien
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/kategorie/${category.slug}/${child.slug}`}
                  className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-transparent hover:border-purple-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="w-6 h-6 text-purple-500" />
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                      {child.name}
                    </h3>
                  </div>
                  <p className="text-slate-600 line-clamp-2">
                    {child.description || "Jetzt entdecken →"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ✅ PRODUKTE - WIRD AUCH GEZEIGT WENN CHILDREN EXISTIEREN! */}
        {hasProducts && (
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-8">
              {hasChildren ? "Alle Produkte" : "Produkte"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {category.products.map((product) => (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                >
                  <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden relative">
                    {product.featured_image?.url ? (
                      <img
                        src={`${STRAPI_URL}${product.featured_image.url}`}
                        alt={product.title || "Produktbild"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Package className="w-16 h-16 text-purple-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors">
                      {product.title}
                    </h3>
                    {product.description && (
                      <p className="text-slate-600 line-clamp-2 mb-4">
                        {product.description}
                      </p>
                    )}
                    <Link
                      href={`/produkt/${product.slug}`}
                      className="inline-block w-full text-center bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
                    >
                      Details anzeigen
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ✅ LEER-STATE NUR WENN GAR NICHTS DA IST */}
        {!hasProducts && !hasChildren && (
          <div className="text-center py-24">
            <div className="bg-white rounded-2xl p-12 shadow-lg max-w-2xl mx-auto">
              <Package className="w-20 h-20 text-slate-300 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Noch keine Inhalte vorhanden
              </h2>
              <p className="text-slate-600 mb-8">
                In dieser Kategorie wurden noch keine Unterkategorien oder Produkte angelegt.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Zurück zur Startseite
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export const revalidate = 1800;