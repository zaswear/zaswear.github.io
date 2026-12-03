// Sustituye la lista de reserva del HTML por los repos públicos de GitHub en vivo.
// La API solo devuelve repos públicos: los privados nunca aparecen.
// Si la API falla (límite de 60 peticiones/hora por IP sin token), se queda la lista del HTML.

const USUARIO = "zaswear";
// Repos públicos que no se enseñan (no son míos o no quiero destacarlos).
const EXCLUIR = new Set([
  `${USUARIO}.github.io`,
  "open-refugio",
  "mdmakeit",
  "theartnoveau",
  "tengohambre",
  "utrecht-beslist", // copia vieja: el bueno está en utrecht-voor-iedereen
]);

// Repos de otras organizaciones que sí son míos: la API de usuario no los devuelve.
const EXTRA = [
  "opoalerta/opoalerta",
  "utrecht-voor-iedereen/utrecht-beslist",
  "utrecht-voor-iedereen/utrecht-voor-jou",
];

// Web pública cuando la del repo no es la buena.
const WEB = { opoalerta: "https://opoalerta.es" };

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
  texto.textContent = repo.description || "Sin descripción todavía.";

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
