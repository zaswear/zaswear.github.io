// Sustituye la lista de reserva del HTML por los repos públicos de GitHub en vivo.
// La API solo devuelve repos públicos: los privados nunca aparecen.
// Si la API falla (límite de 60 peticiones/hora por IP sin token), se queda la lista del HTML.

const USUARIO = "zaswear";
// Repos públicos que no se enseñan (no son míos o no quiero destacarlos).
const EXCLUIR = new Set([
  `${USUARIO}.github.io`,
  "open-refugio",
  "theartnoveau",
  "gamecalendar-mcp", // en su lugar sale la web, GameCalendar
]);

// Repos de otras organizaciones que sí son míos: la API de usuario no los devuelve.
const EXTRA = [
  "opoalerta/opoalerta",
  "utrecht-voor-iedereen/utrecht-beslist",
  "utrecht-voor-iedereen/utrecht-voor-jou",
];

// Proyectos con repo privado: salen como tarjeta enlazada a su web, nunca al código.
// Van siempre arriba (pushed_at = ahora).
const SIN_REPO = [
  { name: "gamecalendar", homepage: "https://gamecalendar.es", language: "JavaScript" },
];

// Web pública cuando la del repo no es la buena.
const WEB = { opoalerta: "https://opoalerta.es" };

// Idioma de la página: <html lang="en"> en / y <html lang="es"> en /es/.
const IDIOMA = document.documentElement.lang === "es" ? "es" : "en";

// Nombre de verdad y descripción propia de cada proyecto en los dos idiomas. La de GitHub queda
// solo como reserva para los repos nuevos que aún no estén aquí.
const DESCRIPCIONES = {
  "opoalerta": {
    nombre: "OpoAlerta",
    en: "Every public-sector job opening in Spain, in one search. Reads the official gazettes every day.",
    es: "Todas las oposiciones de España en un solo buscador. Lee cada día el BOE y los boletines autonómicos.",
    stack: { en: ["Python", "Next.js", "Open data"], es: ["Python", "Next.js", "Datos abiertos"] },
  },
  "utrecht-beslist": {
    nombre: "Utrecht Beslist",
    en: "What Utrecht's city council decides, without the jargon, in eight languages. Updates itself daily.",
    es: "Qué decide el ayuntamiento de Utrecht, contado sin jerga y en ocho idiomas. Se actualiza solo cada día.",
    stack: { en: ["Python", "LLM", "Static site"], es: ["Python", "LLM", "Web estática"] },
  },
  "utrecht-voor-jou": {
    nombre: "Utrecht Voor Jou",
    en: "The Utrecht benefits almost nobody knows about: 56 of them, in nine languages, with an “am I eligible?” check.",
    es: "Las ayudas de Utrecht que casi nadie conoce: 56, en nueve idiomas, con un test de «¿me corresponde?».",
    stack: { en: ["Vanilla JS", "PWA", "9 languages"], es: ["Vanilla JS", "PWA", "9 idiomas"] },
  },
  "filmoteca": {
    nombre: "Filmoteca",
    en: "My film diary: I log, rate and review what I watch. Imports your IMDb history.",
    es: "Mi diario de cine: apunto lo que veo, lo puntúo y lo reseño. Importa tu historial de IMDb.",
    stack: { en: ["Next.js", "Prisma", "PostgreSQL"], es: ["Next.js", "Prisma", "PostgreSQL"] },
  },
  "mijnutrecht": {
    nombre: "Mijn Utrecht",
    en: "Utrecht from someone who lives there: for visiting, for moving in, and a self-guided walking tour on your phone.",
    es: "Utrecht contada por alguien que vive allí: para visitarla, para mudarte y con un free tour en el móvil.",
    stack: { en: ["Vanilla JS", "Leaflet", "OSM"], es: ["Vanilla JS", "Leaflet", "OSM"] },
  },
  "mina-pontevedra": {
    nombre: "Miña Pontevedra",
    en: "A guide to Pontevedra with a walking tour that narrates each stop by GPS. Works offline.",
    es: "Guía de Pontevedra con un free tour que te narra cada parada por GPS. Funciona sin conexión.",
    stack: { en: ["Leaflet", "Web Speech", "PWA"], es: ["Leaflet", "Web Speech", "PWA"] },
  },
  "kaktus.dev": {
    nombre: "kaktus.dev",
    en: "38 micro-interactions in plain HTML, CSS and JS, ready to copy. No frameworks.",
    es: "38 micro-interacciones en HTML, CSS y JS puros, listas para copiar. Sin frameworks.",
    stack: { en: ["HTML", "CSS", "JS"], es: ["HTML", "CSS", "JS"] },
  },
  gamecalendar: {
    nombre: "GameCalendar",
    en: "Which games come out each week, with critic scores and industry events. No ads, no accounts.",
    es: "Qué juegos salen cada semana, con las notas de la crítica y los eventos del sector. Sin anuncios ni cuentas.",
    stack: { en: ["Vanilla JS", "PostgreSQL", "IGDB"], es: ["Vanilla JS", "PostgreSQL", "IGDB"] },
  },
};

const SIN_DESCRIPCION = { en: "No description yet.", es: "Sin descripción todavía." };

// Colores de lenguaje (los de GitHub) para el punto de cada tarjeta.
const COLORES = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Python: "#3572A5",
  Shell: "#89e051",
};

const ETIQUETA_REPO = { en: "Code on GitHub", es: "Código en GitHub" };
const ICONO_GITHUB = "M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z";

// La tarjeta entera lleva a la web (el enlace del título se estira con ::after).
// Si además hay repo público y no es el mismo destino, un icono pequeño lleva al código.
function tarjeta(repo) {
  const web = WEB[repo.name] || repo.homepage?.trim() || repo.html_url;
  const codigo = repo.html_url && repo.html_url !== web ? repo.html_url : null;

  const card = document.createElement("article");
  card.className = "card";

  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");
  enlace.className = "card-link";
  enlace.href = web;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  enlace.textContent = DESCRIPCIONES[repo.name]?.nombre || repo.name;
  titulo.append(enlace);

  const texto = document.createElement("p");
  texto.textContent =
    DESCRIPCIONES[repo.name]?.[IDIOMA] || repo.description || SIN_DESCRIPCION[IDIOMA];

  const pie = document.createElement("div");
  pie.className = "card-foot";
  const stack = DESCRIPCIONES[repo.name]?.stack?.[IDIOMA];
  if (stack) {
    const etiquetas = document.createElement("span");
    etiquetas.className = "stack";
    etiquetas.textContent = stack.join(" · ");
    pie.append(etiquetas);
  } else if (repo.language) {
    const lang = document.createElement("span");
    lang.className = "lang";
    lang.textContent = repo.language;
    if (COLORES[repo.language]) lang.style.setProperty("--dot", COLORES[repo.language]);
    pie.append(lang);
  }
  if (codigo) {
    const repoLink = document.createElement("a");
    repoLink.className = "repo-link";
    repoLink.href = codigo;
    repoLink.target = "_blank";
    repoLink.rel = "noopener";
    repoLink.title = ETIQUETA_REPO[IDIOMA];
    repoLink.setAttribute("aria-label", `${ETIQUETA_REPO[IDIOMA]}: ${enlace.textContent}`);
    repoLink.innerHTML = `<svg viewBox="0 0 496 512" aria-hidden="true"><path d="${ICONO_GITHUB}"/></svg>`;
    pie.append(repoLink);
  }

  card.append(titulo, texto, pie);
  return card;
}

async function cargar() {
  const grid = document.getElementById("project-grid");
  try {
    const res = await fetch(
      `https://api.github.com/users/${USUARIO}/repos?per_page=100&sort=pushed`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!res.ok) return;
    const extra = await Promise.all(
      EXTRA.map((r) =>
        fetch(`https://api.github.com/repos/${r}`)
          .then((x) => (x.ok ? x.json() : null))
          .catch(() => null),
      ),
    );
    // Si falla alguna (límite de la API), mejor la lista completa del HTML que una a medias.
    if (extra.some((r) => r === null)) return;
    const ahora = new Date().toISOString();
    const manuales = SIN_REPO.map((p) => ({ ...p, fork: false, private: false, owner: { login: "" }, pushed_at: ahora }));
    const repos = [...manuales, ...(await res.json()), ...extra.filter(Boolean)]
      .filter((r) => !r.fork && !r.private && !(r.owner.login === USUARIO && EXCLUIR.has(r.name)))
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    if (repos.length) grid.replaceChildren(...repos.map(tarjeta));
  } catch {
    // sin red o API caída: se queda la lista de reserva
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
cargar();
