# Como funciona o Cancha Club (vídeo de apresentação para organizadores)

Pedido do dono em 2026-12-04: "material de apresentação para clientes, vídeo explicando como funciona detalhadamente, um passo a passo de todas as funções". Escolhas dele: **para o organizador** (quem contrata), **celular em pé** (1080 × 1920, serve para mandar no grupo, story e reels) e **completo, ~2:30**. Sem narração: texto na tela, no padrão do guia de marca (centralizado, logo em cima, lima de destaque, títulos curtos, apoio na norma culta). Jogadores e números inventados; nada de marca de terceiro.

| # | Cena | Tempo | Título (Barlow, caixa alta) | Apoio | Na tela |
|---|---|---|---|---|---|
| 1 | Abertura | 0:00–0:06 | Sua pelada vira **jogo** | O fantasy da sua pelada. | Marca grande, cartas entrando em leque |
| 2 | O problema | 0:06–0:14 | Toda semana, a mesma **história** | Ninguém lembra quem jogou bem. Os times saem desequilibrados. | O grupo da pelada com mensagens soltas, que somem |
| 3 | Passo 1 · Sua pelada | 0:14–0:26 | Cada jogador vira **carta** | O organizador cadastra o elenco com usuário e senha. Cada um coloca a própria foto. | Elenco sendo preenchido e as cartas aparecendo |
| 4 | Passo 2 · A rodada | 0:26–0:44 | Times **equilibrados** | Marque quem confirmou e sorteie: o app divide os times pelo OVR de cada um. | Confirmados marcados, botão sortear, mesa tática Branco x Preto com a média de cada time |
| 5 | Passo 3 · As notas | 0:44–1:00 | Quem jogou, **avalia** | Depois do jogo, cada um dá nota aos colegas pelo celular, em poucos toques, e informa os próprios gols. As notas são anônimas. | Votação rápida: 3 notas por jogador, gols confirmados |
| 6 | Passo 4 · Os prêmios | 1:00–1:18 | A noite de **premiação** | Ao fechar a rodada, saem as cartas especiais: Melhor Jogador, Gol da Rodada, Goleador da Rodada, os destaques e a Bola Murcha. | Revelação: pacote abrindo e as cartas de prêmio |
| 7 | Passo 5 · A carta | 1:18–1:30 | O OVR **muda** toda semana | A carta mostra Ataque, Criação e Defesa. Jogou bem, sobe; foi mal, desce. | Carta com OVR subindo ▲2, patente trocando |
| 8 | Passo 6 · O mês | 1:30–1:42 | Valendo **o mês todo** | Cada rodada soma pontos no ranking. No fim do mês saem o Time do Mês e o Campeão do Mês. | Ranking subindo, cartas do Time do Mês |
| 9 | Passo 7 · Recompensas | 1:42–2:00 | Motivo para **voltar** | Jogar e votar rendem XP, nível e CanchaCoins. As moedas viram pacotes de skins na Loja, e a repetida vai para o Mercado. | Pacote abrindo, skin lendária, Loja e moedas |
| 10 | Passo 8 · Todo dia | 2:00–2:10 | Todo dia **rende** | Bônus diário, objetivos do mês e eventos com skins novas. | Bônus diário, objetivos, capa do evento |
| 11 | Formatos | 2:10–2:18 | Futsal, society ou **campo** | O app se ajusta ao tamanho da sua pelada. | Mesa 1-2-1, 3-3-1 e 4-4-2 lado a lado |
| 12 | Fechamento | 2:18–2:30 | Sua pelada vira **jogo** | Notas, cartas, prêmios e ranking para a pelada de toda semana. | Marca, canchaclub.com.br e "Plano de R$ 59,90 por mês para a pelada inteira" |

**Fora do vídeo (de propósito):** placar e lista de presença (ficam no grupo), Comunidade e detalhes da economia (preço de pacote, chances), para não alongar.

**Produção:** kit de vídeo (`app/auth/marca/_components/video-kit.tsx`), arquivo `app/auth/marca/_videos/2026-12-como-funciona.tsx`, exportado por `scripts/marca/render-video.mjs` em 30 fps. As telas são os componentes reais do app com dados fictícios.
