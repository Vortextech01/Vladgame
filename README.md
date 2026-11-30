# LA ESCALERA DIVINA · THE DIVINE LADDER

**Creado por: Carlos Davila** · Rama `claude/divine-ladder`

Juego arcade de plataformas extremas (estilo *Path of Pain*) construido sobre el motor de *VLAD: The Orthodox Warrior*. Sube los **ocho peldaños** de la Escalera de la Divina Ascensión (el icono de San Juan Clímaco) y vence a las **ocho pasiones** de la tradición ortodoxa (los *logismoi* de Evagrio Póntico y San Juan Casiano), en el orden en que se suben: **gula, lujuria, avaricia, ira, tristeza, acedia, vanagloria y soberbia**.

- **Una sola vida.** Si caes, la ascensión empieza de nuevo desde el primer peldaño. Las espinas dañan y te devuelven atrás.
- **Cada peldaño** es una sección de plataformas muy difícil y termina en el jefe de una pasión.
- **Cada pasión vencida** te da su virtud contraria como arma: Templanza, Castidad, Desprendimiento, Mansedumbre, Alegría, Vigilancia, Modestia y Humildad. Las virtudes se guardan entre partidas y eliges una antes de cada peldaño.
- **Mecánicas nuevas:**
  - Lámparas doradas que paras para rebotar.
  - Golpe hacia abajo para rebotar en lámparas, diablillos y espinas.
  - Plataformas que se derrumban, muros lisos que no se pueden escalar y gárgolas que escupen fuego (puedes parar sus bolas de fuego).
  - Diablillos voladores.
- **Cronómetro y récords** por personaje.

## Guerreros
| Personaje | Estilo | Plegaria (Q) |
|---|---|---|
| Vlad III Drăculea | Equilibrado | Estacas del Voivoda |
| Balduino IV, el Rey Leproso | Menos vida, más fuerza, parada más amplia | La Vera Cruz: onda sagrada que daña y cura |
| Constantino el Grande | Mucha vida, algo más lento | El Lábaro: escudo de invulnerabilidad |
| San Jorge | Rápido, con lanza larga | Carga de lanzas contra el dragón |
| **Arcángel Miguel** (se desbloquea al vencer a la Soberbia) | Triple salto, espada de fuego | «¿Quién como Dios?»: rayos y fuego |

## Jefes
| Pasión | Lo que hace |
|---|---|
| Gula | Te atrae hacia su boca y escupe bilis |
| Lujuria | Se teletransporta y lanza besos que invierten tus controles |
| Avaricia | Bloquea de frente con su escudo de oro y hace llover monedas explosivas |
| Ira | Se vuelve más rápida cuanto más la hieres |
| Tristeza | Flota, llora una lluvia de lágrimas y te ralentiza |
| Acedia | Duerme, despierta de golpe, invoca diablillos y crea zonas lentas |
| Vanagloria | Crea copias ilusorias de sí misma |
| Soberbia | El Dragón Caído: tres fases que combinan todo lo anterior |

## Cómo se juega
Abre `index.html` en el navegador. Los controles son los mismos que en Vlad. Sirve con teclado, mando o pantalla táctil. El juego está en español e inglés.

---

# VLAD: The Orthodox Warrior · El Guerrero Ortodoxo

**Creado por: Carlos Davila**

Metroidvania *souls-like* en 2D con estética oscura y gótica. Eres **Vlad III Drăculea**, Voivoda de Valaquia y cristiano ortodoxo, con la **cruz ortodoxa de tres travesaños** bordada en oro sobre el pecho. Defiendes el castillo de Poenari, sus murallas y los caminos de los Cárpatos frente a la invasión otomana de 1462.

## Cómo jugar

Abre `index.html` en el navegador. El juego está en **español e inglés**: el idioma se cambia desde el menú del título o desde la pausa (*Idioma / Language*). La primera vez se elige según el idioma del navegador. No hace falta instalar ni compilar nada. También puedes servir la carpeta:

```bash
python3 -m http.server 8000   # y abre http://localhost:8000
```

Funciona con teclado, mando y pantalla táctil (los botones aparecen solos en móvil).

| Acción | Teclado | Mando |
|---|---|---|
| Moverse | ← → / A D | Cruceta / stick |
| Saltar (doble salto con la reliquia) | ↑ / ESPACIO | A |
| Atacar (combo de 3 golpes) | Z / J | X |
| Golpe hacia arriba | ↑ + ataque | ↑ + X |
| Golpe hacia abajo en el aire (rebota en enemigos y estacas) / barrido bajo en el suelo | ↓ + ataque | ↓ + X |
| Esquivar (con invulnerabilidad) | C / K / SHIFT | B |
| Parar (en el instante justo) | X / L | LB / RB |
| Beber mirra (curarse) | F | Y |
| Plegaria: *Estacas del Voivoda* | Q | LT / RT |
| Embestida (con la Lanza de San Jorge) | ataque mientras esquivas | X al esquivar |
| Salto de pared (con el Medallón del Dragón) | contra el muro + saltar | igual |
| Rayo de San Ilie (50 fervor) | ↑ + Q | ↑ + LT |
| Rezar en la troiță / hablar | E / W | ↑ |
| Pausa | ESC / ENTER | Start |

## Mecánicas souls-like

- **Aguante**: atacar, esquivar y parar lo consumen.
- **Parada**: si paras justo antes del golpe, el enemigo queda aturdido. Si atacas entonces, haces una **ejecución** con triple de daño. Las flechas paradas salen rebotadas.
- **Destellos**: un destello blanco anuncia un ataque que se puede parar. Uno rojo anuncia un ataque imparable que hay que esquivar o saltar.
- **Troițe**: son las cruces-santuario rumanas y hacen de hoguera. Al rezar en una recuperas vida y mirra y se guarda la partida, pero los enemigos reaparecen. Ahí también puedes gastar ducados para mejorar la vida y el daño.
- **Muerte**: al caer pierdes los ducados, que se quedan donde moriste. Si vuelves a por ellos, los recuperas. Si mueres antes de llegar, los pierdes para siempre.
- **Fervor**: se gana golpeando. Con 50 puntos haces brotar estacas del suelo.
- **Al caer** aparece un versículo bíblico distinto cada vez, para animarte a levantarte y seguir luchando.

## Mundo

**Primera parte:** Capilla de Poenari → Patio → Murallas → Puerta del Voivoda → Camino de los Cárpatos → (Cripta de Snagov) → Aldea Quemada → Campamento Otomano → Tienda de Hamza Bey.

**Segunda parte:** Pantanos de Giurgiu → (Ermita de San Jorge) → Ruinas de Târgoviște → (Curtea Domnească) → Paso de los Cárpatos → Campamento del Sultán → Pabellón del Sultán.

### Reliquias (habilidades que se consiguen)

| Reliquia | Dónde | Qué hace |
|---|---|---|
| Alas del Arcángel Mihail | Cripta de Snagov | Doble salto. Permite cruzar la empalizada de la aldea. |
| Lanza de San Jorge | La suelta Deli Hasan en la Ermita de San Jorge | Embestida: atraviesa escudos y derriba muros agrietados. |
| Medallón de la Orden del Dragón | Lo suelta Radu en la Curtea Domnească | Deslizarse y saltar entre paredes. Permite escalar la torre de Târgoviște y el paso de montaña. |
| Trueno de San Ilie | Santuario en lo alto del Paso de los Cárpatos | Rayos sobre los enemigos cercanos. |

### Jefes

1. **Agha de los Jenízaros**: combos con maza, salto aplastante y carga. Suelta la llave del campamento.
2. **Hamza Bey, Halcón del Sultán**: dos fases, con lluvia de flechas y ondas de fuego.
3. **Deli Hasan, el Loco de la Frontera**: combos rápidos, salto con ondas y torbellino.
4. **Radu cel Frumos, el Hermano Traidor**: es el hermano de Vlad. Tiene combos veloces, dagas y estocadas. Su **guardia azul** contraataca si le golpeas: espera a que la baje.
5. **Mehmed II, el Conquistador** (jefe final): tres fases. Invoca jenízaros, bombardea con cañones y lanza una bala rodante de bombarda.

Secretos: *Corazón de Argeș* (+vida), *Frasco de Mirra* (+1 curación) y bolsas de ducados en varias zonas.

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
