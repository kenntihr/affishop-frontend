/**
 * 📄 Datei: postcss.config.js
 * 🔧 Zweck:
 *    PostCSS-Konfiguration für Tailwind CSS v4
 *    Wird von Next.js automatisch verwendet
 *
 * 🌍 Features:
 *    ✅ Tailwind v4 PostCSS Plugin
 *    ✅ Autoprefixer für Browser-Kompatibilität
 *
 * ⚙️ Abhängigkeiten:
 *    - @tailwindcss/postcss (v4)
 *    - autoprefixer
 */
module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};