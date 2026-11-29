# VOIVODA — La Cruz y el Dragón

Metroidvania *souls-like* en 2D con estética oscura y gótica. Eres **Vlad III Drăculea**, Voivoda de Valaquia y cristiano ortodoxo, con la **cruz ortodoxa de tres travesaños** bordada en oro sobre el pecho. Defiendes el castillo de Poenari, sus murallas y los caminos de los Cárpatos frente a la invasión otomana de 1462.

## Cómo jugar

Abre `index.html` en el navegador. No hace falta instalar ni compilar nada. También puedes servir la carpeta:

```bash
python3 -m http.server 8000   # y abre http://localhost:8000
```

Funciona con teclado, mando y pantalla táctil (los botones aparecen solos en móvil).

| Acción | Teclado | Mando |
|---|---|---|
| Moverse | ← → / A D | Cruceta / stick |
| Saltar (doble salto con la reliquia) | ↑ / ESPACIO | A |
| Atacar (combo de 3 golpes) | Z / J | X |
| Esquivar (con invulnerabilidad) | C / K / SHIFT | B |
| Parar (en el instante justo) | X / L | LB / RB |
| Beber mirra (curarse) | F | Y |
| Plegaria: *Estacas del Voivoda* | Q | LT / RT |
| Rezar en la troiță / hablar | E / W | ↑ |
| Pausa | ESC / ENTER | Start |

## Mecánicas souls-like

- **Aguante**: atacar, esquivar y parar lo consumen.
- **Parada**: si paras justo antes del golpe, el enemigo queda aturdido. Si atacas entonces, haces una **ejecución** con triple de daño. Las flechas paradas salen rebotadas.
- **Destellos**: un destello blanco anuncia un ataque que se puede parar. Uno rojo anuncia un ataque imparable que hay que esquivar o saltar.
- **Troițe**: son las cruces-santuario rumanas y hacen de hoguera. Al rezar en una recuperas vida y mirra y se guarda la partida, pero los enemigos reaparecen. Ahí también puedes gastar ducados para mejorar la vida y el daño.
- **Muerte**: al caer pierdes los ducados, que se quedan donde moriste. Si vuelves a por ellos, los recuperas. Si mueres antes de llegar, los pierdes para siempre.
- **Fervor**: se gana golpeando. Con 50 puntos haces brotar estacas del suelo.

## Mundo

Capilla de Poenari → Patio → Murallas → Puerta del Voivoda → Camino de los Cárpatos → (Cripta de Snagov) → Aldea Quemada → Campamento Otomano → Tienda de Hamza Bey.

- La **empalizada** de la aldea solo se supera con las *Alas del Arcángel Mihail* (doble salto). Están escondidas en la cripta, bajo el pozo del camino.
- El **Agha de los Jenízaros** guarda la llave del campamento.
- **Hamza Bey** es el jefe final y tiene dos fases.
- Secretos: *Corazón de Argeș* (+vida), *Frasco de Mirra* (+1 curación) y bolsas de ducados.

## Técnica

Todo está hecho en JavaScript puro con Canvas 2D, sin dependencias. El pixel-art (personajes, tiles y fondos con parallax), la iluminación dinámica y el audio se **generan por código**. El audio usa Web Audio: canto coral bizantino, ison, campanas y tambores *davul* en el campamento.

```
index.html      página y controles táctiles
css/style.css
js/engine.js    utilidades, entrada (teclado/mando/táctil), audio y música generativa
js/art.js       arte procedural: personajes, cruz ortodoxa, tiles, fondos
js/rooms.js     mapa del mundo, diálogos y objetos
js/entities.js  física, Vlad, IA de los enemigos y jefes, proyectiles
js/game.js      bucle, salas, cámara, luces, HUD, menús y guardado
```

La partida se guarda en `localStorage`.
