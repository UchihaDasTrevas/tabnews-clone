# Vendas de sites: pipeline automatizado

Oferta: site por **R$ 297** (hospedagem e domínio do 1º ano inclusos) e renovação de **R$ 147/ano**. Hospedagem no Cloudflare Pages. Plano completo e ranking de cidades: [PLANO.md](PLANO.md).

## Fluxo
```
buscar-leads  →  gerar-site  →  publicar --demos (Cloudflare)  →  mensagens  →  conversa/venda  →  Pix confirmado  →  publicar no domínio
   status: novo       demo                                 contatado → follow1 → arquivado          pago        entregue
```

## Comandos
```bash
# 1. Capturar leads sem site (Google Places API: precisa de GOOGLE_PLACES_KEY)
GOOGLE_PLACES_KEY=... node scripts/buscar-leads.mjs --nicho barbearia --cidade "Campinas, SP"
GOOGLE_PLACES_KEY=... node scripts/buscar-leads.mjs --nicho clinica-estetica --cidade "Campinas, SP"

# 2. Gerar os sites-demo em dist/<slug>/index.html
node scripts/gerar-site.mjs --previewBase https://preview.SEUDOMINIO.com.br

# 3. Gerar a fila do dia (abertura + follow-ups no D+2 e D+5) com links wa.me
node scripts/mensagens.mjs --limite 30 --assinatura "Seu Nome"
node scripts/mensagens.mjs --enviado <placeId>   # marca como enviado

# 0. Ranking de cidades por demanda
node scripts/avaliar-cidades.mjs

# 4. Publicar demos / site do cliente (CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
node scripts/publicar.mjs --demos --projeto demos-sites
node scripts/publicar.mjs --cliente <placeId> --dominio cliente.com.br

# 5. Cobrança e confirmação (MP_ACCESS_TOKEN)
node scripts/pagamentos.mjs --criar <placeId>
node scripts/pagamentos.mjs --verificar
```

- `nichos/*.json`: textos, cores e serviços de cada nicho (é só copiar um para criar outro).
- `vendas/roteiro-de-vendas.md`: script de conversa, objeções, fechamento e confirmação de Pix.
- `leads/` e `dist/` ficam fora do git porque guardam dados de contato de terceiros (LGPD).

## Pendente
- [ ] Token da Cloudflare (Pages:Edit) + Account ID
- [ ] Access token do Mercado Pago
- [ ] Computador conectado com o WhatsApp Web logado (para o envio das mensagens)
