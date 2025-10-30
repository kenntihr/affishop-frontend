/**
 * 📄 Datei: scripts/checkEnvironment.js
 * 🔧 Zweck:
 *    Prüft, ob dein Projekt-Setup zur erwarteten Konfiguration in config/environment.json passt.
 *    Erkennt sofort Versions- oder Tool-Abweichungen (Next, Strapi, Node usw.)
 *
 * 🧩 Aufruf:
 *    npm run check:env
 */

import fs from "fs";
import chalk from "chalk";
import path from "path";
import { execSync } from "child_process";

const configPath = path.resolve("config/environment.json");

console.log(chalk.blue.bold("\n🧠 System-Umgebungscheck gestartet...\n"));

if (!fs.existsSync(configPath)) {
  console.error(chalk.red("❌ environment.json nicht gefunden!\n"));
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

// Node-Version prüfen
const currentNode = process.version.replace("v", "");
if (!currentNode.startsWith(config.environment.node.replace(">=", ""))) {
  console.warn(
    chalk.yellow(
      `⚠️  Node-Version weicht ab: erwartet ${config.environment.node}, gefunden v${currentNode}`
    )
  );
} else {
  console.log(chalk.green(`✔ Node ${currentNode}`));
}

// Next-Version prüfen
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
if (pkg.dependencies.next !== config.environment.next) {
  console.warn(
    chalk.yellow(
      `⚠️  Next-Version abweichend: erwartet ${config.environment.next}, gefunden ${pkg.dependencies.next}`
    )
  );
} else {
  console.log(chalk.green(`✔ Next ${pkg.dependencies.next}`));
}

// Strapi-Version (Backend-Ordner prüfen)
const backendPkgPath = path.resolve("../backend/package.json");
if (fs.existsSync(backendPkgPath)) {
  const backendPkg = JSON.parse(fs.readFileSync(backendPkgPath, "utf8"));
  const strapiVersion =
    backendPkg.dependencies["@strapi/strapi"] ||
    backendPkg.dependencies["strapi"];
  console.log(chalk.green(`✔ Strapi erkannt: ${strapiVersion || "Unbekannt"}`));
} else {
  console.warn(chalk.yellow("⚠️  Backend-Ordner nicht gefunden – Strapi nicht geprüft"));
}

console.log(chalk.gray("\n🔍 Funktionsflags:"));
Object.entries(config.features).forEach(([key, value]) => {
  console.log(
    value
      ? chalk.green(`  ✅ ${key}`)
      : chalk.gray(`  ❌ ${key}`)
  );
});

console.log(chalk.cyan("\n🏁 Umgebungsprüfung abgeschlossen.\n"));
