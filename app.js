// La lista de proyectos va fija en el HTML, en el orden que quiero (antes se pedía a la API de
// GitHub y se ordenaba por último push, así que el orden cambiaba solo y las tarjetas saltaban).

// El email se monta aquí para que no esté entero en el HTML que leen los bots.
for (const a of document.querySelectorAll("a.email")) {
  a.href = `mailto:${a.dataset.u}@${a.dataset.d}`;
}

document.getElementById("year").textContent = new Date().getFullYear();

const kirby = document.querySelector(".kirby-mascot");
if (kirby) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const syncMotion = () => kirby.setAttribute("aria-pressed", String(reducedMotion.matches));
  syncMotion();
  reducedMotion.addEventListener("change", syncMotion);
  kirby.addEventListener("click", () => {
    const paused = kirby.getAttribute("aria-pressed") === "true";
    kirby.setAttribute("aria-pressed", String(!paused));
  });
}
