# Telón Bravo

**[Ábrelo aquí: virtuanista.github.io/telon-bravo](https://virtuanista.github.io/telon-bravo/)**

La portada de un teatro ficticio, tapada por un telón de terciopelo que se agarra y se aparta con la mano.

![El escenario abierto con un faro, un velero y olas de cartón iluminados por el foco](docs/captura.png)

## Qué se puede hacer

- **Apartar el telón** agarrándolo por cualquier punto. La tela se pliega, sigue el gesto con retraso y, si la sueltas a medias, vuelve a caer.
- **Descubrir tres obras** con su decorado de cartón, su fecha y su reparto. Cada vez que el telón se cierra, cambia la escena.
- **Mover el foco** por el escenario abierto. Cada pieza proyecta su sombra hacia el lado contrario.

Las obras vistas y el sonido elegido se recuerdan al volver.

## Controles

| Acción | Ratón o dedo | Teclado |
| --- | --- | --- |
| Abrir el telón | Arrastrar la tela hacia su lado | `→` o `↑` |
| Cerrar el telón | Arrastrar la tela recogida hacia el centro | `←` o `↓` |
| Mover el foco | Mover el ratón o arrastrar el dedo por el escenario | `W` `A` `S` `D` |

También hay un botón para abrir y cerrar, y otro para silenciar el sonido.

## Abrirlo en local

Descarga el repositorio y abre `docs/index.html` en el navegador. No hay nada que instalar ni compilar.

## Cómo está hecho

HTML, CSS y JavaScript sin bibliotecas.

- `docs/tela.js`: el telón. Cada paño es una malla de muelles, y un sombreador de WebGL le pinta los pliegues y el brillo del terciopelo. Sin WebGL se dibuja con franjas planas.
- `docs/decorados.js`: las tres obras y sus piezas, dibujadas por código en canvas.
- `docs/teatro.js`: los gestos, el cambio de decorado, el foco y las sombras.
- `docs/sonido.js`: el roce de la tela, los golpes y los aplausos, generados con WebAudio.

Con la opción de reducir movimiento del sistema activada, el telón no se balancea y los decorados aparecen ya colocados.

## Licencia

Código bajo licencia [MIT](LICENSE). Las letras Alfa Slab One y Archivo Narrow usan la SIL Open Font License, incluida en `docs/fuentes/`.

Hecho por [Pepe Alvar](https://github.com/virtuanista).
