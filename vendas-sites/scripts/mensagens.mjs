#!/usr/bin/env node
// Gera a fila de mensagens do dia (abertura + follow-ups) com link wa.me de 1 clique.
// Uso: node scripts/mensagens.mjs [--limite 30] [--assinatura "Kauan"]
// Saída: leads/fila-AAAA-MM-DD.md   |   Marcar envio: node scripts/mensagens.mjs --enviado <placeId>
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]]] : acc), [])
);
const arquivo = path.join(raiz, "leads", "leads.json");
const leads = JSON.parse(await readFile(arquivo, "utf8"));
const agora = new Date();
const dias = (iso) => (agora - new Date(iso)) / 864e5;
const assinatura = args.assinatura ?? process.env.ASSINATURA ?? "[seu nome]";

if (args.enviado) {
  const l = leads.find((x) => x.id === args.enviado);
  if (!l) throw new Error("lead não encontrado");
  const etapa = { demo: "contatado", contatado: "follow1", follow1: "arquivado" }[l.status] ?? l.status;
  l.status = etapa;
  l.ultimoContato = agora.toISOString();
  l.historico.push({ data: l.ultimoContato, evento: `mensagem enviada → ${etapa}` });
  await writeFile(arquivo, JSON.stringify(leads, null, 2));
  console.log(`${l.nome}: ${etapa}`);
  process.exit(0);
}

const textos = {
  demo: (l) =>
    `Oi, tudo bem? Aqui é ${assinatura}. Encontrei a ${l.nome} no Google — ${String(l.nota).replace(".", ",")} estrelas com ${l.avaliacoes} avaliações, parabéns pelo trabalho! 👏\n\n` +
    `Vi que vocês ainda não têm um site, então tomei a liberdade de montar uma prévia de como ficaria:\n${l.preview}\n\n` +
    `Se gostar, coloco no ar com domínio próprio (ex.: ${l.slug?.split("-").slice(0, 2).join("")}.com.br) por R$ 297, já com hospedagem e domínio do primeiro ano inclusos. ` +
    `Posso te explicar em 2 minutinhos?\n\n(Se não tiver interesse, é só me avisar que não envio mais mensagens.)`,
  contatado: (l) =>
    `Oi! Passando só pra saber se conseguiu ver a prévia do site da ${l.nome}: ${l.preview}\nQualquer ajuste de cor, foto ou serviço eu faço sem custo antes de publicar 😉`,
  follow1: (l) =>
    `Última mensagem, prometo 🙂 A prévia da ${l.nome} fica disponível até o fim da semana. Se quiser colocar no ar, é R$ 297 e fica pronto em até 48h. Se não for o momento, sem problemas!`,
};
const espera = { demo: 0, contatado: 2, follow1: 3 }; // dias desde o último contato

const fila = leads
  .filter((l) => l.whatsapp && textos[l.status] && dias(l.ultimoContato ?? 0) >= espera[l.status])
  .slice(0, Number(args.limite ?? 30));

const md = [`# Fila de mensagens — ${agora.toISOString().slice(0, 10)}`, "", `${fila.length} mensagens. Depois de enviar: \`node scripts/mensagens.mjs --enviado <id>\``, ""];
for (const l of fila) {
  const t = textos[l.status](l);
  md.push(`## ${l.nome} (${l.status})`, `- id: \`${l.id}\``, `- [Abrir no WhatsApp](https://wa.me/${l.whatsapp}?text=${encodeURIComponent(t)})`, "", "```", t, "```", "");
}
const saida = path.join(raiz, "leads", `fila-${agora.toISOString().slice(0, 10)}.md`);
await writeFile(saida, md.join("\n"));
console.log(`${fila.length} mensagens em ${path.relative(raiz, saida)}`);
