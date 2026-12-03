# zaswear.github.io → zaswear.es

Web personal de Nacho Pérez (zaswear). HTML + CSS + JS a mano, sin build ni dependencias.
La lista de proyectos va fija en el HTML, en orden de importancia (ya no se pide a la API
de GitHub). Fuentes servidas desde `fonts/`, sin Google Fonts: JetBrains Mono para títulos
y etiquetas, IBM Plex Sans para el texto largo (bio y descripciones).

## Ver en local

```bash
python3 -m http.server 8080   # http://localhost:8080
```

## Dominio (Hostinger → GitHub Pages)

**Pendiente.** No hay fichero `CNAME` a propósito: con él, GitHub redirige `zaswear.github.io`
(y todas las webs de proyecto) a `zaswear.es`, y mientras el dominio no resuelva todo se cae.
Orden: 1) DNS en Hostinger, 2) esperar a que `zaswear.es` apunte a GitHub,
3) `echo zaswear.es > CNAME`, 4) cambiar `https://zaswear.github.io` por `https://zaswear.es`
en `index.html` y `es/index.html` (canonical, hreflang y og:*), y push.

DNS de `zaswear.es` en Hostinger:

| Tipo  | Nombre | Valor               |
|-------|--------|---------------------|
| A     | @      | 185.199.108.153     |
| A     | @      | 185.199.109.153     |
| A     | @      | 185.199.110.153     |
| A     | @      | 185.199.111.153     |
| CNAME | www    | zaswear.github.io.  |

Borra antes los registros A/CNAME que Hostinger pone por defecto en `@` y `www`.
Cuando propague: Settings → Pages → marcar **Enforce HTTPS**.

Al tener dominio, las webs de proyecto de Pages (`zaswear.github.io/chronos-rss/`, …)
pasan a servirse en `zaswear.es/chronos-rss/`; GitHub redirige las URLs viejas solo.

## Idiomas

Inglés en `/` (`index.html`) y español en `/es/` (`es/index.html`), enlazadas con `hreflang`.
El selector es el «ES»/«EN» del pie. Al cambiar un texto, cámbialo en las dos páginas.
Las descripciones de los proyectos están en `DESCRIPCIONES` de `app.js` (en/es); un repo
nuevo que no esté ahí usa la descripción de GitHub.

## Miniatura al compartir

`og.jpg` (1200×630, JPG para que WhatsApp la enseñe). Sale de `logoembebido.png` con
`ffmpeg -i logoembebido.png -vf scale=1200:630 -q:v 3 og.jpg`. Las URLs de og:* deben ser absolutas.
