// Lo común de los asistentes: cambiar de paso, cerrar y responder al teclado.
"use strict";

const invocar = (orden, args) => window.__TAURI__.core.invoke(orden, args);
const escuchar = (evento, accion) => window.__TAURI__.event.listen(evento, (e) => accion(e.payload));
const $ = (id) => document.getElementById(id);

function mostrarPaso(nombre) {
  for (const paso of document.querySelectorAll("[data-paso]")) {
    paso.hidden = paso.dataset.paso !== nombre;
  }
  document.activeElement?.blur();
}

function mostrarFallo(texto) {
  $("fallo").textContent = texto;
  mostrarPaso("fallo");
}

const cerrar = () => invocar("cerrar");

document.addEventListener("DOMContentLoaded", () => {
  for (const b of document.querySelectorAll("[data-cerrar]")) {
    b.addEventListener("click", cerrar);
  }
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  // Como en los cuadros de Windows: Esc pulsa “Cancelar” o “Cerrar” y, si no hay ningún
  // control elegido con el teclado, Intro pulsa el botón predeterminado.
  document.addEventListener("keydown", (e) => {
    const boton = (cual) => document.querySelector(`[data-paso]:not([hidden]) ${cual}`)?.click();
    if (e.key === "Escape") boton("[data-esc]");
    if (e.key === "Enter" && document.activeElement === document.body) boton("[data-principal]");
  });
});
