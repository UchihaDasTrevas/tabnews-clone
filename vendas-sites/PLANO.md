# Plano de vendas de sites, por Kauan

## 1. Oferta
| Item | Valor | Custo real | Margem |
|---|---|---|---|
| Site (1º ano com domínio e hospedagem) | **R$ 297** | domínio .com.br ≈ R$ 40 + taxa MP ≈ R$ 3–15 | **≈ R$ 245–255** |
| Renovação anual | **R$ 147** | domínio ≈ R$ 40 + taxa MP | **≈ R$ 100** |

- **Hospedagem: Cloudflare Pages** (gratuita, rápida e com SSL automático). Atende todos os sites estáticos. Site que precise de banco de dados ou integração própria vira orçamento à parte.
- **Domínio .com.br:** a Cloudflare **não vende .com.br**. O registro é feito no **Registro.br** (≈ R$ 40/ano, exige CPF/CNPJ) e o DNS é apontado para a Cloudflare. O Registro.br não tem API aberta, então esse é **o único passo manual** (cerca de 3 minutos por cliente).
- **Pagamento:** link do Mercado Pago (Pix ou cartão). A confirmação vem pela API, **nunca pelo comprovante**.

## 2. Onde vender: cidades do interior longe das capitais
Critérios: entre 100 e 420 mil habitantes, a mais de 180 km de qualquer capital e com economia forte (agro, polos regionais).
A demanda foi **medida no Google Maps em 30/11/2026**, com amostra de 40 barbearias e clínicas de estética por cidade:

| # | Cidade | Pop. (mil) | Km da capital mais próxima | Sem site | Leads qualificados* |
|---|---|---|---|---|---|
| 1 | **Ji-Paraná/RO** | 124 | 316 | 88% | 28 |
| 2 | **Marabá/PA** | 266 | 440 | 70% | 23 |
| 3 | **Petrolina/PE** | 386 | 412 | 57% | 22 |
| 4 | Juazeiro do Norte/CE | 286 | 398 | 63% | 23 |
| 5 | Vitória da Conquista/BA | 370 | 328 | 57% | 22 |
| 6 | Imperatriz/MA | 273 | 466 | 63% | 22 |
| 7 | Cascavel/PR | 348 | 427 | 57% | 21 |
| 8 | Mossoró/RN | 264 | 209 | 73% | 22 |
| 9 | Montes Claros/MG | 414 | 355 | 65% | 19 |
| 10 | Barreiras/BA | 159 | 420 | 80% | 21 |

\*Sem site, nota a partir de 4, pelo menos 10 avaliações e celular no Google. Ranking completo: `node scripts/avaliar-cidades.mjs`.
**Por que o interior:** há menos agências disputando, a dor é maior (70–88% sem site) e o negócio já tem clientes que o avaliam bem, então o argumento é concreto. Sinop e Dourados ficaram por último porque já têm mais sites.

## 3. Nichos
1. **Barbearias:** decisão rápida (o dono decide sozinho), ticket compatível e agendamento pelo WhatsApp.
2. **Clínicas de estética:** valorizam imagem e já gastam com Instagram.
3. Próximos nichos (basta criar `nichos/<nicho>.json`): dentistas, fisioterapia, pet shops, oficinas e restaurantes.

## 4. Semana 1
| Dia | Ação | Volume |
|---|---|---|
| Seg | Publicar os demos no Cloudflare Pages e aquecer o número do WhatsApp Business | 0 |
| Ter | Ji-Paraná: barbearias com mais avaliações primeiro | 25 |
| Qua | Marabá + follow-up (D+2) de terça | 25 + follow-ups |
| Qui | Petrolina + follow-ups | 25 + follow-ups |
| Sex | Só follow-ups e fechamentos; revisar as métricas | — |

**Meta da semana:** 75 abordagens → cerca de 15 respostas (20%) → **3 a 5 vendas** (R$ 900–1.500).
**Métricas:** taxa de resposta, taxa de fechamento por cidade e por nicho, e objeções mais comuns. Ajustar a mensagem toda sexta.

## 5. Fluxo automatizado
```
avaliar-cidades → buscar-leads → gerar-site → publicar --demos → mensagens (WhatsApp Web)
   → conversa (roteiro) → pagamentos --criar → pagamentos --verificar → [Registro.br] → publicar --cliente --dominio
   → lembrete de renovação (30 e 7 dias antes) → pagamentos --criar --tipo renovacao
```
Status de cada lead em `leads/leads.json`: `novo → demo → contatado → follow1 → arquivado` | `aguardando_pagamento → pago → entregue`.

## 6. Regras que protegem o negócio
- **WhatsApp:** no máximo 30 primeiras mensagens por dia, intervalo de 2–4 min, todas personalizadas. Quem pedir para parar sai na hora. Assim o número não é banido.
- **LGPD:** só usamos dados públicos do Google Maps, com finalidade comercial clara e opção de sair. A base de leads fica fora do Git.
- **Transparência:** quem conversa é identificado como Kauan. Se o cliente perguntar se é um assistente, a resposta é a verdade.
- **Pix:** só vale o que a API do Mercado Pago confirmar.
- **Prazo:** o preview fica no ar por 7 dias e depois é removido dos demos públicos.

## 7. Recomendações
1. **Upsell no fechamento:** Google Meu Negócio otimizado (+R$ 97) e fotos profissionais por parceria local.
2. **Indicação:** R$ 50 por indicação que fechar. Em cidade pequena, o boca a boca rende muito.
3. **Prova social:** depois das 3 primeiras vendas, colocar "sites que já fizemos em Ji-Paraná" na mensagem.
4. **Expansão:** abrir 3 cidades novas por semana seguindo o ranking e cortar nichos com fechamento abaixo de 3%.
5. **Recorrência:** a renovação de R$ 147 com 100 clientes rende cerca de R$ 14,7 mil/ano com custo quase zero. Vale cuidar do cliente.
