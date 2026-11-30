# Roteiro de vendas pelo WhatsApp

**Oferta:** site profissional por **R$ 297**, com hospedagem e domínio `.com.br` inclusos no 1º ano.
**Renovação:** **R$ 147/ano** (hospedagem + domínio + pequenos ajustes).
**Prazo:** no ar em até 48h após o pagamento e o envio das informações.

## Regras de envio (para não perder o número)
- WhatsApp Business, número aquecido (já usado em conversas normais há algumas semanas).
- No máximo **30 primeiras mensagens por dia**, espaçadas (1 a cada 2–4 min), terça a quinta, 9h30–11h30 / 14h–16h30.
- Toda mensagem personalizada (nome, nota, link da prévia). Nunca o mesmo texto em massa.
- Pediu para parar → status `arquivado` na hora, nunca mais contatar.
- Se o cliente perguntar se está falando com um robô/assistente, responder com a verdade.

## Fluxo da conversa
1. **Abertura** (gerada por `scripts/mensagens.mjs`): elogio real + prévia pronta + preço + saída fácil.
2. **Respondeu com interesse** → "Que bom! O que achou? Quer trocar alguma cor, foto ou serviço antes de publicar?"
3. **Coletar informações** (pode ser em uma mensagem só):
   - Domínio desejado (sugerir 2 opções disponíveis)
   - Logo e 3–6 fotos (opcional — dá pra usar as do Google/Instagram com autorização)
   - Lista de serviços e, se quiser, preços
   - Horário de funcionamento e Instagram
4. **Fechamento** → "Fechado! O valor é R$ 297 via Pix. Chave: `[CHAVE PIX]` (nome: `[TITULAR]`). Assim que cair, já começo e te mando o link em até 48h."
5. **Pagamento** → confirmar **no extrato/app do banco** (ou webhook do Mercado Pago), nunca só pelo comprovante (veja abaixo).
6. **Entrega** → publicar, mandar link + print, pedir avaliação/indicação: "Se conhecer alguém que precise de site, te dou R$ 50 por indicação que fechar."
7. **Renovação** → lembrete 30 dias e 7 dias antes do aniversário: R$ 147.

## Respostas para objeções
| Objeção | Resposta |
|---|---|
| "Tá caro" | "Entendo! Dá menos de R$ 25 por mês no primeiro ano, já com domínio e hospedagem. Um cliente novo que te achar pelo Google já paga o site." |
| "Já tenho Instagram" | "O Instagram é ótimo, mas quem procura '[nicho] em [bairro]' no Google não te encontra por lá. O site aparece no Google e leva direto pro seu WhatsApp." |
| "Vou pensar" | "Claro! Deixo a prévia no ar até sexta. Quer que eu ajuste algo enquanto isso pra você ver como ficaria com suas fotos?" |
| "Quem é você?" | "Sou [nome], faço sites para negócios locais aqui de [cidade]. Montei a prévia porque vi suas avaliações no Google e achei que valia mostrar." |
| "Já tenho site" | "Ah, que ótimo! Desculpa o incômodo. Se um dia quiser renovar ou deixar mais rápido no celular, fico à disposição." → arquivar |
| "É golpe?" | "Faz sentido desconfiar! Você só paga depois de ver a prévia e aprovar. Posso fazer chamada de vídeo se preferir." |
| "Parcela?" | "Consigo em 2x de R$ 148,50 no Pix (metade agora, metade na entrega)." |

## ⚠️ Confirmação de Pix
Comprovante (print ou PDF) **é facilmente falsificado** — é o golpe mais comum contra quem vende pelo WhatsApp.
O pagamento só vale quando o valor aparecer **no extrato da conta**. Duas opções:
- **Manual:** você confere no app do banco e marca o lead como `pago`.
- **Automática (recomendada):** cobrança Pix pelo Mercado Pago / Asaas / Efí com webhook, que marca `pago` sozinho e libera o deploy.
