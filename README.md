# Arena 1v1
Jogo de combate 1x1 em primeira pessoa (Three.js), para Android e navegador.

## Rodar localmente
`python -m http.server 8000` e abra http://localhost:8000 (abrir o arquivo direto não funciona).

## Publicar
Settings > Pages > Deploy from a branch > main > / (root).

## Próximas etapas
Combate e multiplayer.

## Controles
Celular: joystick à esquerda, botões à direita, arraste o lado direito para mirar.
PC: WASD, mouse (ou F) ataca, Shift dash, E habilidade, Q ultimate, I informações, Esc pausa.

## Personagens
Cada um fica em config/characters/ e é registrado em config/classes.js. Um tipo novo de poder vai em js/abilities/ e é registrado em js/abilities.js.

## Equilíbrio
Valores em config/characters/. Premissas em config/balance.js. Rode `node tests/balance.test.js`.
