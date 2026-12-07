// Corretor automático do eval memoria-setores.
// Uso: node evals/memoria-setores/grade.mjs <respostas.json> [cases.json|holdout.json]
// respostas.json = { "<id do caso>": "<resposta do agente>" }
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [answersPath, casesFile = "cases.json"] = process.argv.slice(2);
if (!answersPath) {
  console.error("Uso: node grade.mjs <respostas.json> [cases.json|holdout.json]");
  process.exit(1);
}
const answers = JSON.parse(readFileSync(answersPath, "utf8"));
const cases = JSON.parse(readFileSync(join(here, casesFile), "utf8"));

let passed = 0;
const rows = cases.map((c) => {
  const answer = String(answers[c.id] ?? "");
  const missing = c.deve.filter((pattern) => !new RegExp(pattern, "mi").test(answer));
  const forbidden = c.nao.filter((pattern) => new RegExp(pattern, "mi").test(answer));
  const ok = answer.length > 0 && missing.length === 0 && forbidden.length === 0;
  if (ok) passed += 1;
  const why = !answer ? "sem resposta" : [...missing.map((m) => `faltou /${m}/`), ...forbidden.map((f) => `proibido /${f}/`)].join("; ");
  return `| ${c.id} | ${c.setor} | ${ok ? "PASSA" : "FALHA"} | ${why} |`;
});

console.log(`Casos: ${casesFile} · passou ${passed}/${cases.length} (${Math.round((100 * passed) / cases.length)}%)\n`);
console.log("| caso | setor | resultado | motivo |\n|---|---|---|---|");
console.log(rows.join("\n"));
