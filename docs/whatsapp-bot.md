# Bot do WhatsApp para votar (API oficial da Meta)

O bot faz a votação rápida pelo WhatsApp: **quantos gols você fez** e **uma nota de 1 a 10 para cada colega** (o voto no
Gol da Rodada fica só no app). Código: `app/api/whatsapp/route.ts` (endereço que a Meta chama), `lib/whatsapp/bot.ts`
(roteiro e travas), `lib/whatsapp/client.ts` (envio e assinatura), `app/eu/_components/whatsapp-card.tsx` (ligar o
número) e a migration `20261123120000_whatsapp_bot.sql`. Sem as variáveis abaixo, nada aparece e nada é enviado.

## Custo
Só o que o bot **envia** é cobrado. Cada número de empresa tem **1.000 mensagens grátis por mês**; depois, cerca de
R$ 0,035 por mensagem (Brasil, out./2026). A votação inteira são 4 mensagens do bot (gols, notas, confirmação e
"enviado"). O bot **para sozinho em 950 mensagens no mês** (`WHATSAPP_MONTHLY_CAP`), então a conta não passa da faixa grátis.

## Travas (para o custo não fugir)
- Só responde número ligado a uma conta (Eu → WhatsApp) e com rodada aberta para votar.
- Fora disso, no máximo **um aviso por dia** e depois silêncio.
- Resposta errada: repete no máximo 2 vezes; depois manda o link do app e fica quieto por 12 horas.
- No máximo 8 mensagens do bot por conversa; "Refazer" só uma vez.
- Figurinha, áudio, foto e mensagens repetidas da Meta são ignorados.

## Passo a passo na Meta (uma vez)
1. **Não instale o WhatsApp nem o WhatsApp Business com o número novo.** O número do bot fica só na API. Se já
   instalou, apague a conta nesse app (Configurações → Conta → Apagar conta) antes do passo 4.
2. Crie (ou use) um **portfólio empresarial** em business.facebook.com (grátis).
3. Em developers.facebook.com → **Criar app** → tipo **Empresa** → adicione o produto **WhatsApp**.
4. Em **WhatsApp → Configuração da API**, adicione o número novo e confirme pelo código por SMS. Anote o
   **ID do número de telefone** (Phone number ID).
5. **Nome de exibição:** "Cancha Club" (a Meta aprova em alguns dias; até lá aparece o número).
6. **Token permanente:** Configurações do negócio → Usuários → **Usuários do sistema** → crie um usuário admin →
   **Gerar token** para o app, com as permissões `whatsapp_business_messaging` e `whatsapp_business_management`.
7. **Segredo do app:** no app, Configurações → Básico → **Chave secreta do app**.
8. **Webhook:** WhatsApp → Configuração → Webhook → URL `https://www.canchaclub.com.br/api/whatsapp` e um
   **token de verificação** que você inventar (uma senha qualquer). Depois, **assine o campo `messages`**.
   (O passo do webhook só funciona depois que as variáveis abaixo estiverem na Vercel e o deploy tiver saído.)
9. Se a Meta pedir **forma de pagamento**, cadastre: dentro das 1.000 mensagens grátis não há cobrança.

## Variáveis na Vercel (Settings → Environment Variables, Production)
| Variável | O que é | Tipo |
| --- | --- | --- |
| `WHATSAPP_TOKEN` | o token permanente do passo 6 | Sensitive |
| `WHATSAPP_APP_SECRET` | a chave secreta do app do passo 7 | Sensitive |
| `WHATSAPP_VERIFY_TOKEN` | o token de verificação que você inventou no passo 8 | Sensitive |
| `WHATSAPP_PHONE_NUMBER_ID` | o ID do número do passo 4 | Plain |
| `NEXT_PUBLIC_WHATSAPP_BOT_NUMBER` | o número do bot com DDI e DDD, só dígitos (ex.: `5541999998888`) | Plain |
| `WHATSAPP_MONTHLY_CAP` | opcional, teto do mês (padrão 950) | Plain |

Nunca cole os tokens no chat; ponha direto na Vercel. Depois de pôr as variáveis, publique de novo (Redeploy).

## Como cada jogador usa
1. Em **Eu → Votar pelo WhatsApp → Ligar meu WhatsApp**: o app abre o WhatsApp com "CANCHA 123456" pronto; é só enviar.
2. Quando tiver rodada: manda qualquer mensagem para o bot (ou toca em "Abrir o bot" em Eu). O bot pergunta os gols,
   manda a lista dos colegas ("responda 7 8 6 9…"), mostra o resumo com **Confirmar** e envia.
A nota geral é espalhada pelas 3 estatísticas no estilo da carta de cada um (`bot_card_styles` + `spreadQuickScore`).
