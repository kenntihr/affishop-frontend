/**
 * 📄 Datei: scripts/testDomainConnection.js
 * 🔧 Zweck:
 *    Testet die Verbindung zu Strapi und gibt alle Domains zurück,
 *    die im Backend hinterlegt sind.
 *
 * 🌍 Vorteile:
 *    ✅ Direkter Check ob Strapi läuft
 *    ✅ Zeigt alle Domain-Zuordnungen (domain_url → slug)
 *    ✅ Erkennt Probleme (z. B. falsche Ports, fehlende SSL, etc.)
 *
 * 🧩 Aufruf:
 *    npm run check:domains
 *
 * ⚙️ Voraussetzungen:
 *    - NEXT_PUBLIC_STRAPI_URL in .env.local muss gesetzt sein
 *    - Node.js >= 18
 */

import "dotenv/config";
import chalk from "chalk";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";
const ENDPOINT = `${STRAPI_URL}/api/domains?populate=*`;

console.log(chalk.blue.bold("\n🌐 Domain-Check gestartet..."));
console.log(chalk.gray(`Verwende Strapi-URL: ${STRAPI_URL}\n`));

async function testConnection() {
  try {
    const res = await fetch(ENDPOINT, {
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
      console.error(chalk.red(`❌ HTTP-Fehler: ${res.status} ${res.statusText}\n`));
      process.exit(1);
    }

    const json = await res.json();

    if (!json.data || json.data.length === 0) {
      console.warn(chalk.yellow("⚠️  Keine Domains in Strapi gefunden!\n"));
      console.log("Tipp: Öffne im Backend die Collection → 'Domains' und lege eine an.");
      process.exit(0);
    }

    console.log(chalk.green.bold("✅ Verbindung erfolgreich!\n"));
    console.log(chalk.white.bold("Gefundene Domains:\n"));

    json.data.forEach((d, i) => {
      const url = d.domain_url || "—";
      const slug = d.slug || "—";
      const active = d.is_main_domain ? chalk.green("✔ Hauptdomain") : chalk.gray("Neben-Domain");

      console.log(
        chalk.cyan(`${i + 1}. ${url}`) +
          chalk.white(" → ") +
          chalk.yellow(slug) +
          chalk.white(` (${active})`)
      );
    });

    console.log(chalk.gray("\n🧠 Diese Domains werden automatisch im Middleware-Cache gespeichert.\n"));
  } catch (err) {
    console.error(chalk.red("❌ Fehler bei der Verbindung zu Strapi:\n"));
    console.error(chalk.red(err.message));
    console.log(chalk.gray("\n💡 Hinweis: Ist dein Strapi-Server gestartet?"));
    console.log(chalk.gray("   → npm run develop (im Backend-Ordner)\n"));
    process.exit(1);
  }
}

testConnection();
