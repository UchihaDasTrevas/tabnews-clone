#!/usr/bin/env node
// Gera o site-demo (HTML estático) de cada lead com status "novo" e marca como "demo".
// Uso: node scripts/gerar-site.mjs [--id <placeId>] [--previewBase https://preview.seudominio.com.br]
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]]] : acc), [])
);
const previewBase = args.previewBase ?? process.env.PREVIEW_BASE ?? "https://preview.seudominio.com.br";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function renderizar(lead, n) {
  const wa = `https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(n.mensagemWhats)}`;
  const c = n.cores;
  const depo = lead.depoimentos?.length ? lead.depoimentos : [];
  const schema = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: lead.nome, address: lead.endereco,
    telephone: lead.telefone, aggregateRating: lead.nota ? { "@type": "AggregateRating", ratingValue: lead.nota, reviewCount: lead.avaliacoes } : undefined,
  };
  return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(lead.nome)} | ${esc(lead.cidade ?? "")}</title>
<meta name="description" content="${esc(n.subtitulo)}">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
<style>
:root{--p:${c.primaria};--s:${c.secundaria};--t:${c.texto}}
*{box-sizing:border-box;margin:0}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--s);color:var(--t);line-height:1.6}
.w{max-width:1040px;margin:auto;padding:0 20px}header{padding:18px 0;font-weight:700;font-size:1.2rem}
.hero{padding-top:72px;padding-bottom:64px}.hero h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.15;max-width:16ch}
.hero p{margin:18px 0 28px;max-width:52ch;opacity:.85;font-size:1.1rem}
.btn{display:inline-block;background:var(--p);color:#fff;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:600}
.nota{margin-top:18px;font-size:.95rem;opacity:.85}
section{padding:56px 0}h2{font-size:1.8rem;margin-bottom:24px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.card{background:color-mix(in srgb,var(--t) 6%,transparent);border-radius:14px;padding:22px}
.card h3{margin-bottom:6px;color:var(--p)}blockquote{font-style:italic}cite{display:block;margin-top:10px;font-size:.9rem;opacity:.7}
iframe{width:100%;height:320px;border:0;border-radius:14px}
footer{padding:32px 0;font-size:.9rem;opacity:.7;text-align:center}
.fab{position:fixed;right:18px;bottom:18px;background:#25d366;color:#fff;border-radius:999px;padding:14px 20px;font-weight:700;text-decoration:none;box-shadow:0 6px 20px #0003}
</style></head><body>
<header class="w">${esc(lead.nome)}</header>
<main>
<div class="hero w"><h1>${esc(n.titulo)}</h1><p>${esc(n.subtitulo)}</p>
<a class="btn" href="${wa}">${esc(n.cta)}</a>
${lead.nota ? `<p class="nota">★ ${esc(String(lead.nota).replace(".", ","))} no Google · ${esc(lead.avaliacoes)} avaliações</p>` : ""}</div>
<section class="w"><h2>Serviços</h2><div class="grid">
${n.servicos.map((s) => `<div class="card"><h3>${esc(s.nome)}</h3><p>${esc(s.desc)}</p></div>`).join("\n")}
</div></section>
<section class="w"><h2>Por que escolher a ${esc(lead.nome)}</h2><div class="grid">
${n.diferenciais.map((d) => `<div class="card"><p>✓ ${esc(d)}</p></div>`).join("\n")}
</div></section>
${depo.length ? `<section class="w"><h2>O que dizem nossos clientes</h2><div class="grid">
${depo.map((d) => `<div class="card"><blockquote>“${esc(d.texto.slice(0, 260))}”</blockquote><cite>— ${esc(d.autor)}, via Google</cite></div>`).join("\n")}
</div></section>` : ""}
<section class="w"><h2>Onde estamos</h2><p style="margin-bottom:16px">${esc(lead.endereco)}</p>
<iframe loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(`${lead.nome} ${lead.endereco}`)}&output=embed" title="Mapa"></iframe></section>
</main>
<footer class="w">© ${new Date().getFullYear()} ${esc(lead.nome)}</footer>
<a class="fab" href="${wa}">WhatsApp</a>
</body></html>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arquivo = path.join(raiz, "leads", "leads.json");
  const leads = JSON.parse(await readFile(arquivo, "utf8"));
  const alvo = leads.filter((l) => (args.id ? l.id === args.id : l.status === "novo"));
  for (const lead of alvo) {
    const n = JSON.parse(await readFile(path.join(raiz, "nichos", `${lead.nicho}.json`), "utf8"));
    lead.slug ??= slug(`${lead.nome}-${(lead.cidade ?? "").split(",")[0]}`);
    const dir = path.join(raiz, "dist", lead.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.html"), renderizar(lead, n));
    lead.preview = `${previewBase.replace(/\/$/, "")}/${lead.slug}/`;
    if (lead.status === "novo") lead.status = "demo";
    lead.historico.push({ data: new Date().toISOString(), evento: "demo gerado" });
  }
  await writeFile(arquivo, JSON.stringify(leads, null, 2));
  console.log(`${alvo.length} site(s) gerado(s) em dist/`);
}
