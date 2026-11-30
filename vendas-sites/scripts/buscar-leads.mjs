#!/usr/bin/env node
// Busca negócios no Google Maps (Places API New) e salva os que NÃO têm site.
// Uso: GOOGLE_PLACES_KEY=... node scripts/buscar-leads.mjs --nicho barbearia --cidade "Campinas, SP" [--max 60]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]]] : acc), [])
);
const key = process.env.GOOGLE_PLACES_KEY;
if (!args.nicho || !args.cidade) {
  console.error('Uso: node scripts/buscar-leads.mjs --nicho <nicho> --cidade "<cidade, UF>" [--max 60]');
  process.exit(1);
}
if (!key) {
  console.error("Defina GOOGLE_PLACES_KEY.");
  process.exit(1);
}

const nicho = JSON.parse(await readFile(path.join(raiz, "nichos", `${args.nicho}.json`), "utf8"));
const max = Number(args.max ?? 60);
const fields = [
  "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber",
  "places.internationalPhoneNumber", "places.websiteUri", "places.rating", "places.userRatingCount",
  "places.googleMapsUri", "places.businessStatus", "places.reviews", "nextPageToken",
].join(",");

const encontrados = [];
let pageToken;
do {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": fields },
    body: JSON.stringify({ textQuery: `${nicho.busca} em ${args.cidade}`, languageCode: "pt-BR", regionCode: "BR", pageSize: 20, pageToken }),
  });
  if (!res.ok) throw new Error(`Places API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  encontrados.push(...(data.places ?? []));
  pageToken = data.nextPageToken;
} while (pageToken && encontrados.length < max);

// Celular BR: só números com 9 dígitos após o DDD (WhatsApp provável)
const celular = (p) => {
  const d = (p ?? "").replace(/\D/g, "").replace(/^55/, "");
  return /^\d{2}9\d{8}$/.test(d) ? `55${d}` : null;
};

const qualificados = encontrados
  .filter((p) => p.businessStatus !== "CLOSED_PERMANENTLY")
  .filter((p) => !p.websiteUri || /instagram|facebook|linktr|wa\.me|whatsapp/i.test(p.websiteUri))
  .filter((p) => (p.rating ?? 0) >= 4 && (p.userRatingCount ?? 0) >= 10)
  .map((p) => ({
    id: p.id,
    nome: p.displayName?.text,
    nicho: args.nicho,
    cidade: args.cidade,
    endereco: p.formattedAddress,
    whatsapp: celular(p.internationalPhoneNumber ?? p.nationalPhoneNumber),
    telefone: p.nationalPhoneNumber,
    nota: p.rating,
    avaliacoes: p.userRatingCount,
    maps: p.googleMapsUri,
    siteAtual: p.websiteUri ?? null,
    depoimentos: (p.reviews ?? [])
      .filter((r) => r.rating >= 5 && r.text?.text?.length > 30)
      .slice(0, 3)
      .map((r) => ({ autor: r.authorAttribution?.displayName, texto: r.text.text })),
    status: "novo",
    historico: [{ data: new Date().toISOString(), evento: "lead capturado" }],
  }))
  .filter((l) => l.whatsapp);

const arquivo = path.join(raiz, "leads", "leads.json");
const atuais = JSON.parse(await readFile(arquivo, "utf8").catch(() => "[]"));
const ids = new Set(atuais.map((l) => l.id));
const novos = qualificados.filter((l) => !ids.has(l.id));
await writeFile(arquivo, JSON.stringify([...atuais, ...novos], null, 2));
console.log(`${encontrados.length} encontrados · ${qualificados.length} qualificados · ${novos.length} novos salvos em leads/leads.json`);
