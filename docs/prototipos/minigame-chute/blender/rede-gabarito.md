# Gabarito da rede (T1)

Seis batidas simuladas com o tecido do Blender no gol do jogo (7,32 x 2,44 m, 2 m de fundo, malha de 12 cm, bola de 430 g e 22 cm). São a meta para a rede do jogo.

Prévias: `previas/rede-<batida>.webp`. Dados a cada 1/30 s: `rede-<batida>.json`. Vídeos: `bruto/rede-<batida>.mp4` (só neste PC). Para refazer: `rede_sim.py`, `rede_render.py` e `rede_medidas.py`.

## Números

| Batida | Afunda | Em quanto tempo | Área que mexe (pico) | Balanço (pico) | Cai à metade em | Cai a 1/5 em | Parada total | Bola volta a | Bola no chão em |
|---|---|---|---|---|---|---|---|---|---|
| `cima_esq`, 110 km/h | 39 cm | 0,03 s | 18,6 m² | 6,9 cm | 0,15 s | 1,1 s | 2,9 s | 2,6 m/s | 0,54 s |
| `cima_dir`, 110 km/h | 40 cm | 0,02 s | 17,5 m² | 6,8 cm | 0,15 s | 1,1 s | 2,9 s | 2,8 m/s | 0,48 s |
| `baixo_dir`, 90 km/h | 39 cm | 0,05 s | 15,7 m² | 8,6 cm | 0,16 s | 0,5 s | 2,7 s | 2,2 m/s | 0,61 s |
| `meio`, 70 km/h | 55 cm | 0,06 s | 20,1 m² | 10,5 cm | 0,23 s | 0,4 s | 2,8 s | 1,8 m/s | 0,50 s |
| `teto`, 80 km/h | 25 cm | 0,13 s | 15,2 m² | 4,1 cm | 0,31 s | 1,3 s | 2,8 s | 1,4 m/s | 0,51 s |
| `fraca`, 40 km/h | 34 cm | 0,06 s | 11,7 m² | 5,5 cm | 0,25 s | 1,0 s | 2,8 s | 1,9 m/s | 0,28 s |

- **Os tempos contam do toque da bola na rede;** "cai à metade" e "cai a 1/5" contam do pico do balanço.
- **Afunda:** o quanto a rede sai para fora, no ponto da bola, a partir da posição de repouso.
- **Área:** nós a mais de 3 cm do repouso, vezes 0,0144 m². A rede toda tem cerca de 43 m².
- **Balanço:** desvio médio (rms) da rede inteira.
- **Parada total:** a partir daí a rede anda a menos de 5 cm/s em média.

**Conferência:** sem bola, a rede mexe no máximo 3,7 mm em 2 s. Em nenhuma batida a bola atravessou.

## O que dá o jeito de rede de verdade
1. **Parada, é uma caixa quase reta:** o meio do teto cai 5,8 cm e o fundo sai 3,9 cm.
2. **Cede rápido e fundo:** de 25 a 55 cm, com o ponto mais fundo entre 0,02 e 0,13 s.
3. **Onde bate muda mais do que a força:** 70 km/h no meio afunda mais (55 cm) do que 110 km/h no canto (39 cm), porque o poste e as cordas seguram.
4. **A onda corre longe:** em 0,1 a 0,2 s quase metade da rede se mexeu, e a onda passa do fundo para o teto e o lado.
5. **A bola morre na rede:** volta a só 1,4 a 2,8 m/s e chega ao chão em cerca de meio segundo.
6. **O balanço grande some logo, o pequeno demora:** metade em 0,15 a 0,3 s, mas só para de vez perto dos 3 s.

## Ajuste do tecido

| Ajuste | Valor | O que faz |
|---|---|---|
| Rigidez do fio | 0,5 (cerca de 4.200 N/m por fio de 12 cm) | menos: estufa mais; mais: fica dura |
| Reforço a 80 cm das cordas e postes | até 2,0 | sem ele a malha rasga no canto a 110 km/h |
| Resistência na diagonal | 0,004 | quase zero: o quadrado vira losango, como malha com nó |
| Compressão | 5% da rigidez | fio empurrado dobra, não empurra |
| Massa | 5 g por nó | leve: a onda corre rápido |
| Folga | **-2%** (fio mais curto que o vão) | é o que deixa a caixa reta; com folga positiva faz barriga |
| Amortecimento do fio / do ar | 0,06 / 0,03 | mais que isso, a rede para em meio segundo |
| Corda de cima do fundo | presa a 35% | cede com a batida e volta |
| Corda de baixo | presa a 50% | solta, a bola rasteira passa por baixo |
| Devolução de força à bola | 5% | com 100%, a bola voltava a 8 m/s |

## O que muda na rede do jogo
Valores para **começar a testar** no `index.html`. São contas a partir dos números acima; **não testei nenhum no jogo**.

| Hoje | Sugestão | Motivo |
|---|---|---|
| fio 4% mais comprido (`* 1.04`) | `* 0.98` | a tração segura a caixa reta, sem depender tanto da mola para a forma parada |
| `NET_K = 0.2` | subir aos poucos: 0,35, depois 0,5 | com 0,2 e 3 repetições, o fio do jogo equivale a uns 100 N/m, bem mais mole que o do gabarito. Parar quando a bola no meio a 70 km/h afundar cerca de 55 cm |
| `NET_W = 1 / 0.012` (nó de 12 g) | `1 / 0.005` | onda mais rápida. O comentário da linha diz 20 g, mas o valor é 12 g |
| velocidade `* 0.998` por passo | cerca de `0.982` | leva o balanço a 1/5 em cerca de 1 s. Os fios também freiam: se parar cedo demais, suba para 0,99 |
| `NET_SPRING = 0.0025` | baixar até a metade | com o fio tracionado, ela só ajuda a voltar |
| `TETHER = 1.0` m | `0.7` | a batida mais funda chega a 55 cm; o resto é margem |
| `NET_MAX = 1.25` | manter | no gabarito o fio estica no máximo 18% |
| bola devolvida pelo fio | quando a rede empurra a bola para o campo, passar só cerca de 5% da força | é o que faz a bola morrer e descer com a rede |

Mude um valor por vez, nesta ordem: folga, `NET_K`, devolução, amortecimento. Compare com `meio` e `cima_esq`, as duas batidas mais diferentes.

## Limites
- O tecido foi ajustado **a olho**, pela descrição dos vídeos em `referencias.md`, não por medidas de uma rede real. Use os números como meta visual.
- O Blender não empurra a bola de volta; essa parte é conta do script, e os 5% de devolução foram escolhidos para a bola morrer como nos vídeos.
- O prompt pedia a parte de baixo só encostando na grama. Ela ficou meio presa para a bola rasteira não escapar por baixo.
