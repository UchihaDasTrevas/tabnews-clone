#!/usr/bin/env node
// Mercado Pago: cria link de pagamento (Pix/cartão) por lead e confirma pagamentos direto na API.
// Nunca confia em comprovante: o lead só vira "pago" quando a API do Mercado Pago retorna "approved".
// Uso:
//   MP_ACCESS_TOKEN=... node scripts/pagamentos.mjs --criar <placeId> [--tipo site|renovacao]
//   MP_ACCESS_TOKEN=... node scripts/pagamentos.mjs --verificar
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1] ?? true]] : acc), [])
);
const token = process.env.MP_ACCESS_TOKEN;
if (!token) throw new Error("Defina MP_ACCESS_TOKEN.");
const PRECOS = { site: 297, renovacao: 147 };

const arquivo = path.join(raiz, "leads", "leads.json");
const leads = JSON.parse(await readFile(arquivo, "utf8"));
const salvar = () => writeFile(arquivo, JSON.stringify(leads, null, 2));
const mp = async (url, init = {}) => {
  const res = await fetch(`https://api.mercadopago.com${url}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}: ${await res.text()}`);
  return res.json();
};

if (args.criar) {
  const l = leads.find((x) => x.id === args.criar);
  if (!l) throw new Error("lead não encontrado");
  const tipo = args.tipo === "renovacao" ? "renovacao" : "site";
  const ref = `${tipo}:${l.id}:${Date.now()}`;
  const pref = await mp("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": ref },
    body: JSON.stringify({
      items: [{ title: tipo === "site" ? `Site profissional – ${l.nome}` : `Renovação anual – ${l.nome}`, quantity: 1, currency_id: "BRL", unit_price: PRECOS[tipo] }],
      external_reference: ref,
      statement_descriptor: "SITE",
    }),
  });
  l.cobranca = { ref, tipo, valor: PRECOS[tipo], link: pref.init_point, criadaEm: new Date().toISOString() };
  l.status = "aguardando_pagamento";
  l.historico.push({ data: l.cobranca.criadaEm, evento: `cobrança ${tipo} R$ ${PRECOS[tipo]} criada` });
  await salvar();
  console.log(`Link de pagamento (${l.nome}): ${pref.init_point}`);
}

if (args.verificar) {
  for (const l of leads.filter((x) => x.status === "aguardando_pagamento" && x.cobranca)) {
    const r = await mp(`/v1/payments/search?external_reference=${encodeURIComponent(l.cobranca.ref)}&status=approved`);
    const pago = (r.results ?? []).find((p) => p.transaction_amount >= l.cobranca.valor);
    if (pago) {
      l.status = "pago";
      l.pagamento = { id: pago.id, valor: pago.transaction_amount, metodo: pago.payment_method_id, data: pago.date_approved };
      l.historico.push({ data: new Date().toISOString(), evento: `pagamento confirmado (MP ${pago.id})` });
      console.log(`✅ ${l.nome}: pago R$ ${pago.transaction_amount}`);
    }
  }
  await salvar();
}
