# Sorteos IG

Herramienta local para sortear entre quienes comentaron un posteo de Instagram: filtra las
participaciones según las reglas, sortea **1 ganador y 1 suplente**, lo muestra con una animación
pensada para grabar en video y genera una constancia del resultado.

Todo corre en el navegador: no hay backend, no se usa la API de Instagram ni scraping, y ningún
dato sale de la compu.

## Cómo correrla

```bash
npm install
npm run dev      # http://localhost:5173
```

Otros comandos: `npm test` (Vitest), `npm run lint`, `npm run build`.

## Cómo se usa

1. Completá la **cuenta del cliente** (y, si querés, nombre del sorteo, cuentas excluidas y logo).
2. Pegá los comentarios copiados desde instagram.com en la compu, o cargá un `.txt`.
   También se acepta `usuario: comentario` o `usuario<TAB>comentario`, uno por línea.
3. Revisá la vista previa y la lista de participantes y descartados.
4. **Sortear**, y verificá a mano like y follow (botón "Abrir perfil").
5. Reproducí la animación o usá el **Modo video** (`Espacio` inicia, `Esc` sale) y grabá la pantalla.
6. Sumá la foto del ganador (arrastrar o `Ctrl+V` sobre el círculo) y copiá o descargá la constancia.

## Reglas de participación

- Un usuario, una chance (sin distinguir mayúsculas ni `@`).
- El comentario debe mencionar a otra persona con `@usuario`.
- No cuenta mencionarse a sí mismo, a la cuenta del cliente ni a una cuenta excluida.
- La cuenta del cliente y las excluidas no participan.

## Código

- `src/lib/`: lógica pura y testeada (`parseComments`, `rules`, `draw`, `reel`, `report`, `avatar`).
- `src/components/`: interfaz.
