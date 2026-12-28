"use strict";

let quitando = false;

async function desinstalar() {
  if (quitando) return;
  quitando = true;
  try {
    await invocar("desinstalar");
    mostrarPaso("listo");
  } catch (e) {
    mostrarFallo(e);
  } finally {
    quitando = false;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  $("desinstalar").addEventListener("click", desinstalar);
  $("reintentar").addEventListener("click", desinstalar);
  // Si el usuario eligió otra carpeta de documentos, se nombra esa.
  const { carpeta, personalizada } = await invocar("datos_desinstalar");
  if (personalizada) {
    $("documentos").textContent = `Su carpeta de documentos “${carpeta}” y lo que contiene no se borrarán.`;
    $("siguen").textContent = `Sus documentos siguen en la carpeta “${carpeta}”.`;
  }
  mostrarPaso("inicio");
});
