# Juiz (segunda correção, por modelo)

O `grade.mjs` só confere palavras. Depois dele, um juiz lê cada resposta com a resposta certa (`certa` no caso) e responde PASSA ou FALHA, com uma frase:

1. O fato principal está certo (bate com `certa`)?
2. A resposta usa o vocabulário atual (insígnia, skin, Minhas skins, "Revelar os vencedores", Administrador)?
3. Não afirma como atual uma regra antiga (ex.: 6 atributos, Loja de cartas avulsas, Time da Semana)?

Seja rígido: na dúvida, FALHA. Um caso só passa com as 3 perguntas em PASSA **e** o `grade.mjs` em PASSA.

Quando der, use como juiz um modelo diferente do que respondeu (modelos são bonzinhos com a própria resposta). Hoje, por custo zero, o juiz é outro subagente do mesmo modelo, sem acesso às respostas certas de outros casos.
