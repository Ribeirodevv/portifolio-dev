# Pac-Man

Recriação do clássico Pac-Man em JavaScript puro (HTML5 Canvas), sem dependências externas.

## Como jogar

Abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Firefox, Edge, etc.).

**Controles:**
- Setas `↑ ↓ ← →` ou `W A S D` para mover o Pac-Man
- `Espaço` para pausar/retomar
- `Enter` para reiniciar após fim de jogo ou fase completa

## Recursos

- Labirinto clássico com pílulas e super pílulas
- 4 fantasmas com comportamentos distintos:
  - **Blinky** — persegue diretamente o Pac-Man
  - **Pinky** — mira 4 tiles à frente do Pac-Man (emboscada)
  - **Inky** — usa vetor entre a frente do Pac-Man e o Blinky
  - **Clyde** — persegue apenas se estiver longe
- Modos de comportamento: dispersar e perseguir (com cronograma), assustado e "comido" (voltando à casa)
- Túnel lateral com teletransporte (wrap)
- Movimento em trilhas (alinhado ao grid de tiles)
- Barra de tempo do modo assustado
- Sistema de vidas, pontuação e fases
- HUD com pontuação e vidas

## Como funciona

O labirinto é dividido em tiles (células de 20px). Cada personagem se move a partir de uma posição base (`tileX`/`tileY`) mais um "progresso" (0 a 1) até o próximo tile, o que garante que todos permaneçam nas trilhas.

## Estrutura de arquivos

```
.
├── index.html   # Estrutura da página (HUD, canvas, mensagem)
├── style.css    # Estilos do layout
└── game.js      # Lógica e desenho do jogo (todo comentado)
```

## Personalização

- **Mapa**: a grade `MAP` em `game.js` usa códigos `1`=parede, `2`=pílula, `3`=super pílula, `4`=vazio, `5`=porta da casa dos fantasmas.
- **AI dos fantasmas**: a função `ghostTarget(g)` em `game.js` centraliza os alvos de cada fantasma.

## Verificação

Não há testes automatizados; basta abrir `index.html` no navegador.