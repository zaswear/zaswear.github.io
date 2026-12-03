# zaswear.github.io → zaswear.es

Web personal de Nacho Pérez (zaswear). HTML + CSS + JS a mano, sin build ni dependencias.
Los proyectos se cargan en vivo desde la API pública de GitHub (`app.js`); la lista del
`index.html` es la reserva por si la API falla.

## Ver en local

```bash
python3 -m http.server 8080   # http://localhost:8080
```

## Dominio (Hostinger → GitHub Pages)

**Pendiente.** No hay fichero `CNAME` a propósito: con él, GitHub redirige `zaswear.github.io`
(y todas las webs de proyecto) a `zaswear.es`, y mientras el dominio no resuelva todo se cae.
Orden: 1) DNS en Hostinger, 2) esperar a que `zaswear.es` apunte a GitHub,
3) `echo zaswear.es > CNAME` y push (o Settings → Pages → Custom domain).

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
