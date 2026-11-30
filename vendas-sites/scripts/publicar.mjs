#!/usr/bin/env node
// Publica no Cloudflare Pages.
//   Demos (todos):     node scripts/publicar.mjs --demos [--projeto demos-sites]
//   Site do cliente:   node scripts/publicar.mjs --cliente <placeId> --dominio barbeariax.com.br
// Requer CLOUDFLARE_API_TOKEN (permissão Pages:Edit) e CLOUDFLARE_ACCOUNT_ID.
import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1] ?? true]] : acc), [])
);
const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: conta } = process.env;
if (!token || !conta) throw new Error("Defina CLOUDFLARE_API_TOKEN e CLOUDFLARE_ACCOUNT_ID.");

const cf = async (url, init = {}) => {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${conta}${url}`, {
    ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const j = await res.json();
  if (!j.success && !(j.errors ?? []).some((e) => /already exists/i.test(e.message))) throw new Error(JSON.stringify(j.errors));
  return j.result;
};
const garantirProjeto = (name) => cf("/pages/projects", { method: "POST", body: JSON.stringify({ name, production_branch: "main" }) });
const deploy = (dir, projeto) =>
  execFileSync("npx", ["--yes", "wrangler@3", "pages", "deploy", dir, "--project-name", projeto, "--branch", "main", "--commit-dirty=true"], { stdio: "inherit" });

if (args.demos) {
  const projeto = typeof args.projeto === "string" ? args.projeto : "demos-sites";
  await garantirProjeto(projeto);
  deploy(path.join(raiz, "dist"), projeto);
  console.log(`Demos em https://${projeto}.pages.dev/<slug>/`);
}

if (args.cliente) {
  const arquivo = path.join(raiz, "leads", "leads.json");
  const leads = JSON.parse(await readFile(arquivo, "utf8"));
  const l = leads.find((x) => x.id === args.cliente);
  if (!l) throw new Error("lead não encontrado");
  if (l.status !== "pago") throw new Error(`${l.nome} ainda não está pago (status: ${l.status}).`);
  const projeto = `site-${l.slug}`.slice(0, 58);
  const dir = path.join(raiz, "build", l.slug);
  await mkdir(dir, { recursive: true });
  await cp(path.join(raiz, "dist", l.slug), dir, { recursive: true });
  await garantirProjeto(projeto);
  deploy(dir, projeto);
  if (typeof args.dominio === "string") {
    await cf(`/pages/projects/${projeto}/domains`, { method: "POST", body: JSON.stringify({ name: args.dominio }) });
    l.dominio = args.dominio;
  }
  l.status = "entregue";
  l.siteUrl = l.dominio ? `https://${l.dominio}` : `https://${projeto}.pages.dev`;
  l.renovacaoEm = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  l.historico.push({ data: new Date().toISOString(), evento: `publicado em ${l.siteUrl}` });
  await writeFile(arquivo, JSON.stringify(leads, null, 2));
  console.log(`Publicado: ${l.siteUrl}`);
}
