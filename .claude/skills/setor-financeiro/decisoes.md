# Decisões · Financeiro

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-06 · Faxina
- Criado o `conhecimento.md` com preço (`PLAN_PRICE`, R$ 59,90), cobrança atual, onde ficam os dados e a regra de custos, juntando o que estava espalhado no marketing, aqui e no `CLAUDE.md`. `SKILL.md` atualizado.
- Motivo: faxina com a skill limpeza-setores, aprovada pelo dono.

### 2026-11-30 · Dados de clientes e de cobrança ficam no app
Os dados de quem paga, quanto e quando ficam **no banco do app, vistos e mexidos pelo `/admin`**, nunca no repositório (o histórico do Git não apaga, ruim para a LGPD) nem no Notion ou numa planilha (separados do app, saem de sincronia com o acesso). Motivo do dono: "cobrar errado ou não liberar acesso é queimação de cara". O controle de cobrança no `/admin` é um projeto à parte, na fase 4 do design dos setores. Até lá, o contato e as observações ficam em `group_private`. Hoje a cobrança é por Pix e WhatsApp pessoais do dono; a separação vem aos poucos (CNPJ, conta PJ, Pix da empresa, número comercial).

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`).
