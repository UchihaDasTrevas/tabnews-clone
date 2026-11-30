#!/usr/bin/env node
// Ranqueia cidades do interior por demanda real: distância da capital + % de negócios sem site no Google Maps.
// Uso: GOOGLE_PLACES_KEY=... node scripts/avaliar-cidades.mjs > cidades.md
// Custo aproximado: ~1 chamada por cidade/capital + 1 por cidade×nicho (Text Search).

const key = process.env.GOOGLE_PLACES_KEY;
if (!key) throw new Error("Defina GOOGLE_PLACES_KEY.");

// População: Censo 2022 (IBGE), em milhares, aproximada.
const cidades = [
  ["Rio Verde", "GO", 225], ["Rondonópolis", "MT", 245], ["Sinop", "MT", 196], ["Sorriso", "MT", 110],
  ["Luís Eduardo Magalhães", "BA", 107], ["Barreiras", "BA", 159], ["Vitória da Conquista", "BA", 370],
  ["Chapecó", "SC", 255], ["Passo Fundo", "RS", 206], ["Cascavel", "PR", 348], ["Toledo", "PR", 150],
  ["Dourados", "MS", 243], ["Montes Claros", "MG", 414], ["Imperatriz", "MA", 273], ["Marabá", "PA", 266],
  ["Santarém", "PA", 331], ["Araguaína", "TO", 171], ["Mossoró", "RN", 264], ["Petrolina", "PE", 386],
  ["Juazeiro do Norte", "CE", 286], ["Ji-Paraná", "RO", 124], ["Presidente Prudente", "SP", 225],
];
const capitais = {
  AC: "Rio Branco", AL: "Maceió", AP: "Macapá", AM: "Manaus", BA: "Salvador", CE: "Fortaleza", DF: "Brasília",
  ES: "Vitória", GO: "Goiânia", MA: "São Luís", MT: "Cuiabá", MS: "Campo Grande", MG: "Belo Horizonte",
  PA: "Belém", PB: "João Pessoa", PR: "Curitiba", PE: "Recife", PI: "Teresina", RJ: "Rio de Janeiro",
  RN: "Natal", RS: "Porto Alegre", RO: "Porto Velho", RR: "Boa Vista", SC: "Florianópolis", SP: "São Paulo",
  SE: "Aracaju", TO: "Palmas",
};
const nichos = ["barbearia", "clínica de estética"];

async function buscar(textQuery, fields, pageSize = 20) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": fields },
    body: JSON.stringify({ textQuery, languageCode: "pt-BR", regionCode: "BR", pageSize }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return (await res.json()).places ?? [];
}
const local = async (q) => (await buscar(q, "places.location", 1))[0]?.location;
const km = (a, b) => {
  const r = (x) => (x * Math.PI) / 180, R = 6371;
  const h = Math.sin(r(b.latitude - a.latitude) / 2) ** 2 + Math.cos(r(a.latitude)) * Math.cos(r(b.latitude)) * Math.sin(r(b.longitude - a.longitude) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
};
const celular = (p) => /^\d{2}9\d{8}$/.test((p ?? "").replace(/\D/g, "").replace(/^55/, ""));

const capLoc = {};
for (const uf of new Set(cidades.map((c) => c[1]))) capLoc[uf] = await local(`${capitais[uf]}, ${uf}`);
const todasCapitais = await Promise.all(Object.entries(capitais).map(async ([uf, n]) => capLoc[uf] ?? local(`${n}, ${uf}`)));

const linhas = [];
for (const [nome, uf, pop] of cidades) {
  const loc = await local(`${nome}, ${uf}`);
  const distCapital = km(loc, capLoc[uf]);
  const distQualquer = Math.min(...todasCapitais.filter(Boolean).map((c) => km(loc, c)));
  let total = 0, semSite = 0, qualificados = 0;
  for (const n of nichos) {
    const ps = await buscar(`${n} em ${nome}, ${uf}`,
      "places.websiteUri,places.rating,places.userRatingCount,places.nationalPhoneNumber,places.businessStatus");
    for (const p of ps.filter((p) => p.businessStatus !== "CLOSED_PERMANENTLY")) {
      total++;
      const sem = !p.websiteUri || /instagram|facebook|linktr|wa\.me|whatsapp/i.test(p.websiteUri);
      if (sem) semSite++;
      if (sem && (p.rating ?? 0) >= 4 && (p.userRatingCount ?? 0) >= 10 && celular(p.nationalPhoneNumber)) qualificados++;
    }
  }
  // Pontuação: leads qualificados na amostra (peso maior) + % sem site + porte + distância de capital
  const score = Math.round(qualificados * 3 + (semSite / Math.max(total, 1)) * 30 + Math.min(pop / 20, 20) + Math.min(distQualquer / 50, 10));
  linhas.push({ nome, uf, pop, distCapital, distQualquer, total, semSite, qualificados, score });
  console.error(`✓ ${nome}`);
}
linhas.sort((a, b) => b.score - a.score);
console.log("| # | Cidade | Pop. (mil) | Km da capital do estado | Km da capital mais próxima | Amostra | Sem site | Leads qualificados | Pontuação |");
console.log("|---|---|---|---|---|---|---|---|---|");
linhas.forEach((l, i) =>
  console.log(`| ${i + 1} | ${l.nome}/${l.uf} | ${l.pop} | ${l.distCapital} | ${l.distQualquer} | ${l.total} | ${l.semSite} (${Math.round((l.semSite / l.total) * 100)}%) | ${l.qualificados} | ${l.score} |`)
);
