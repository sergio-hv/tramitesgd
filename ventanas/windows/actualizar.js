"use strict";

let actual = null;

function pintar(p) {
  if (!p) return;
  for (const v of document.querySelectorAll("[data-version]")) v.textContent = "TramiteSGD " + p.version;
  if (p.paso === "nueva") {
    $("versiones").textContent = `TramiteSGD ${p.version}. Usted tiene la ${p.actual}.`;
    $("novedades").hidden = p.novedades.length === 0;
    $("novedades").querySelector("ul").replaceChildren(...p.novedades.map((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      return li;
    }));
  } else if (p.paso === "descarga") {
    $("barra").setAttribute("value", String(p.porcentaje));
    $("porcentaje").textContent = p.porcentaje + " %";
  } else if (p.paso === "fallo") {
    $("fallo").textContent = p.texto;
  }
  if (p.paso !== actual) {
    actual = p.paso;
    mostrarPaso(p.paso);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  for (const b of document.querySelectorAll("[data-orden]")) {
    b.addEventListener("click", () => invocar("orden", { nombre: b.dataset.orden }));
  }
  await escuchar("actualizacion", pintar);
  pintar(await invocar("leer_actualizacion"));
});
