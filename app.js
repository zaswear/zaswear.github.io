// Sustituye la lista de reserva del HTML por los repos públicos de GitHub en vivo.
// La API solo devuelve repos públicos: los privados nunca aparecen.
// Si la API falla (límite de 60 peticiones/hora por IP sin token), se queda la lista del HTML.

const USUARIO = "zaswear";
// Repos públicos que no se enseñan (no son míos o no quiero destacarlos).
const EXCLUIR = new Set([
  `${USUARIO}.github.io`,
  "open-refugio",
  "theartnoveau",
]);

// Repos de otras organizaciones que sí son míos: la API de usuario no los devuelve.
const EXTRA = [
  "opoalerta/opoalerta",
  "utrecht-voor-iedereen/utrecht-beslist",
  "utrecht-voor-iedereen/utrecht-voor-jou",
];

// Web pública cuando la del repo no es la buena.
const WEB = { opoalerta: "https://opoalerta.es" };

// Idioma de la página: <html lang="en"> en / y <html lang="es"> en /es/.
const IDIOMA = document.documentElement.lang === "es" ? "es" : "en";

// Descripción propia de cada proyecto en los dos idiomas. La de GitHub queda
// solo como reserva para los repos nuevos que aún no estén aquí.
const DESCRIPCIONES = {
  "opoalerta": {
    en: "Free, unified search engine for public-sector job openings in Spain, built on official open data.",
    es: "Buscador unificado y gratuito de convocatorias de empleo público en España, sobre datos abiertos oficiales.",
  },
  "utrecht-beslist": {
    en: "Utrecht city council decisions in plain language, in eight languages.",
    es: "Las decisiones del ayuntamiento de Utrecht en lenguaje claro, en ocho idiomas.",
  },
  "utrecht-voor-jou": {
    en: "Multilingual guide to free benefits, grants and services in Utrecht.",
    es: "Guía multilingüe de ayudas, subvenciones y servicios gratuitos en Utrecht.",
  },
  "gamecalendar-mcp": {
    en: "MCP server for the GameCalendar database. Read-only by default.",
    es: "Servidor MCP para la base de datos de GameCalendar. Solo lectura por defecto.",
  },
  "filmoteca": {
    en: "Self-hosted film diary: log, rate and review what you watch.",
    es: "Diario de cine autoalojado: registra, puntúa y reseña lo que ves.",
  },
  "mijnutrecht": {
    en: "My guide to Utrecht, my new home.",
    es: "Mi guía de Utrecht, mi nueva casa.",
  },
  "mina-pontevedra": {
    en: "Local guide and digital free tour of Pontevedra, Galicia.",
    es: "Guía local y free tour digital de Pontevedra, en Galicia.",
  },
  "kaktus.dev": {
    en: "Frontend micro-interactions and Web API patterns in plain HTML, CSS and JS.",
    es: "Micro-interacciones de frontend y patrones de Web API en HTML, CSS y JS a pelo.",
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
  titulo.textContent = repo.name;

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
    const repos = [...(await res.json()), ...extra.filter(Boolean)]
      .filter((r) => !r.fork && !r.private && !(r.owner.login === USUARIO && EXCLUIR.has(r.name)))
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    if (repos.length) grid.replaceChildren(...repos.map(tarjeta));
  } catch {
    // sin red o API caída: se queda la lista de reserva
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
cargar();
