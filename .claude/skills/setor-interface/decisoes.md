# Decisões · Interface

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-01 · Altura do slider de novidades e propaganda só com as cartas mais atrativas
Pedido do dono: "ajusta a altura do slider" e "pra fazer propaganda dos pacotes, usa sempre as cartas do evento que são mais atrativas". O carrossel estica todos os slides até a altura do mais alto, e o lançamento do Destino (730 px) deixava a Loja com um buraco enorme.
- `PackDropSlide` mais compacto (572 px no celular): título numa linha, subtítulo curto ("3 lendárias e 8 épicas…"), destaque menor (`max-w-[18rem]`), nome e raridade lado a lado, fileira de baixo menor.
- Fileira de baixo e propaganda: **só lendárias e épicas chamativas**, nunca comuns ou raras de runas. Destino: Rajada, Labareda e Cartada (antes Labareda, Runas e Forja).
- Slide da Loja durante um lançamento (`PackDrop.shopFan`/`shopText`): leque com as cartas do evento (Destino: Rajada, Tormenta, Cartada) em vez de Safira, Esmeralda e Ícone; meta "Pacotes do evento até …".
- `Slide` ganhou um "palco" (fundo escuro com brilho suave) atrás do visual: a sobra de altura vira palco em vez de buraco. Leque das cartas maior (`max-w-80`).

### 2026-12-01 · Slide de lançamento do Destino na Home
Entrada de dezembro em `PACK_DROPS` (`app/_components/pack-drop-slide.tsx`): Destino no meio, Tormenta e Embuste dos lados e, embaixo, uma skin de cada outra raridade (Labareda, Runas e Forja). A fileira de baixo passou a mostrar a raridade de cada skin (antes dizia "Épica" em todas).

### 2026-11-30 · Setor criado
Casa criada na organização por setores (`docs/superpowers/specs/2026-11-30-setores-agentes-design.md`). O que foi decidido até hoje está em `conhecimento.md`.
