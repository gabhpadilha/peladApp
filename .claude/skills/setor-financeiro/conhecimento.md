# Financeiro: conhecimento

Criado na faxina de 2026-12-06 para juntar o que estava espalhado. Decisões novas vão para `decisoes.md`; quando uma delas mudar algo daqui, corrija aqui também.

- **Preço do plano:** R$ 59,90 por mês por pelada, na página de apresentação (`PLAN_PRICE` em `app/apresentacao/_components/landing.tsx`; detalhes no `setor-marketing/conhecimento.md`, parágrafo "Página de apresentação"). Mudou o preço? Mude lá e confira o subagente `pesquisa-servicos`, que cita o valor.
- **Como se cobra hoje:** Pix e WhatsApp pessoais do dono do app; a separação vem aos poucos (CNPJ, conta PJ, Pix da empresa, número comercial), ver `decisoes.md` (2026-11-30) e as pendências do `setor-juridico`.
- **Onde ficam os dados de quem paga:** no banco do app, vistos pelo `/admin` (por enquanto contato e observações em `group_private`); nunca no repositório, no Notion ou em planilha. Controle de cobrança no `/admin`: projeto à parte, fase 4 do design dos setores.
- **Custos:** projeto sem custos, só planos gratuitos (`CLAUDE.md`, "Como trabalhar com o dono do app"); fornecedores e cotas no `setor-servicos`.
