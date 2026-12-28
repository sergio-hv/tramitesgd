"use strict";

async function instalar() {
  $("barra").setAttribute("value", "0");
  mostrarPaso("avance");
  try {
    const termino = await invocar("instalar", { escritorio: $("escritorio").checked === true });
    if (termino) {
      mostrarPaso("listo");
    } else {
      cerrar(); // cancelado: no quedó nada instalado
    }
  } catch (e) {
    mostrarFallo(e);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  $("instalar").addEventListener("click", instalar);
  $("reintentar").addEventListener("click", instalar);
  $("cancelar").addEventListener("click", () => invocar("cancelar"));
  $("abrir").addEventListener("click", async () => {
    try {
      await invocar("abrir_y_cerrar");
    } catch (e) {
      mostrarFallo(e);
    }
  });
  await escuchar("avance", (porcentaje) => $("barra").setAttribute("value", String(porcentaje)));
  const { version, instalada } = await invocar("datos");
  for (const v of document.querySelectorAll("[data-version]")) {
    v.textContent = "Versión " + version;
  }
  if (instalada && instalada !== version) {
    $("t1").textContent = "¿Actualizar TramiteSGD?";
    $("instalar").textContent = "Actualizar";
    document.querySelector('[data-paso="inicio"] [data-version]').textContent =
      `Versión ${version}. Usted tiene la ${instalada}.`;
  }
  // Solo la primera vez: ofrecer el acceso directo y avisar que es una versión de prueba.
  $("opcion_escritorio").hidden = $("version_prueba").hidden = Boolean(instalada);
  mostrarPaso("inicio");
});
