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
  },
  "utrecht-beslist": {
    nombre: "Utrecht Beslist",
    en: "What Utrecht's city council decides, without the jargon, in eight languages. Updates itself daily.",
    es: "Qué decide el ayuntamiento de Utrecht, contado sin jerga y en ocho idiomas. Se actualiza solo cada día.",
  },
  "utrecht-voor-jou": {
    nombre: "Utrecht Voor Jou",
    en: "The Utrecht benefits almost nobody knows about: 56 of them, in nine languages, with an “am I eligible?” check.",
    es: "Las ayudas de Utrecht que casi nadie conoce: 56, en nueve idiomas, con un test de «¿me corresponde?».",
  },
  "filmoteca": {
    nombre: "Filmoteca",
    en: "My film diary: I log, rate and review what I watch. Imports your IMDb history.",
    es: "Mi diario de cine: apunto lo que veo, lo puntúo y lo reseño. Importa tu historial de IMDb.",
  },
  "mijnutrecht": {
    nombre: "Mijn Utrecht",
    en: "Utrecht from someone who lives there: for visiting, for moving in, and a self-guided walking tour on your phone.",
    es: "Utrecht contada por alguien que vive allí: para visitarla, para mudarte y con un free tour en el móvil.",
  },
  "mina-pontevedra": {
    nombre: "Miña Pontevedra",
    en: "A guide to Pontevedra with a walking tour that narrates each stop by GPS. Works offline.",
    es: "Guía de Pontevedra con un free tour que te narra cada parada por GPS. Funciona sin conexión.",
  },
  "kaktus.dev": {
    nombre: "kaktus.dev",
    en: "38 micro-interactions in plain HTML, CSS and JS, ready to copy. No frameworks.",
    es: "38 micro-interacciones en HTML, CSS y JS puros, listas para copiar. Sin frameworks.",
  },
  gamecalendar: {
    nombre: "GameCalendar",
    en: "Which games come out each week, with critic scores and industry events. No ads, no accounts.",
    es: "Qué juegos salen cada semana, con las notas de la crítica y los eventos del sector. Sin anuncios ni cuentas.",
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

function tarjeta(repo) {
  const enlace = document.createElement("a");
  enlace.className = "card";
  enlace.href = WEB[repo.name] || repo.homepage?.trim() || repo.html_url;
  enlace.target = "_blank";
  enlace.rel = "noopener";

  const titulo = document.createElement("h3");
  titulo.textContent = DESCRIPCIONES[repo.name]?.nombre || repo.name;

  const texto = document.createElement("p");
  texto.textContent =
    DESCRIPCIONES[repo.name]?.[IDIOMA] || repo.description || SIN_DESCRIPCION[IDIOMA];

  enlace.append(titulo, texto);

  if (repo.language) {
    const lang = document.createElement("span");
    lang.className = "lang";
    lang.textContent = repo.language;
    if (COLORES[repo.language]) lang.style.setProperty("--dot", COLORES[repo.language]);
    enlace.append(lang);
  }
  return enlace;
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
