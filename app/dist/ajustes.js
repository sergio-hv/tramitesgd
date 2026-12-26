// Ventana de Ajustes: lee y cambia la configuración mediante las órdenes de la aplicación.
"use strict";

const invocar = (orden, args) => window.__TAURI__.core.invoke(orden, args);
const $ = (id) => document.getElementById(id);

function mostrarError(e) {
  const aviso = $("aviso");
  aviso.textContent = "No se pudo guardar el cambio: " + e;
  aviso.classList.remove("oculta");
  setTimeout(() => aviso.classList.add("oculta"), 6000);
}

function pintar(a) {
  $("abrir_al_iniciar").checked = a.abrir_al_iniciar;
  $("notificar_errores").checked = a.notificar_errores;
  $("confirmar_servidores_nuevos").checked = a.confirmar_servidores_nuevos;
  $("al_firmar").value = a.al_firmar;
  // ⁨ y ⁩ aíslan la ruta para que el recorte por la izquierda no la desordene.
  $("carpeta").textContent = "⁨" + a.carpeta + "⁩";
  $("carpeta").title = a.carpeta;
  $("fila_predeterminada").classList.toggle("oculta", !a.carpeta_personalizada);
  $("mostrar_carpeta").textContent = a.sistema === "macos" ? "Mostrar en Finder" : "Mostrar";
  $("version").textContent = "Versión " + a.version;

  const lista = $("servidores");
  lista.replaceChildren();
  const filas = [];
  for (const s of a.servidores_fijos) {
    filas.push(fila(s, "Permitido en el archivo de configuración", null));
  }
  for (const s of a.servidores) {
    filas.push(fila(s, "Aprobado por usted", s));
  }
  if (filas.length === 0) {
    const vacio = document.createElement("div");
    vacio.className = "fila vacio";
    vacio.textContent = "Todavía no ha aprobado ningún servidor.";
    filas.push(vacio);
  }
  lista.append(...filas);
}

function fila(nombre, detalle, quitable) {
  const div = document.createElement("div");
  div.className = "fila";
  const texto = document.createElement("span");
  texto.className = "texto";
  const t = document.createElement("span");
  t.className = "titulo";
  t.textContent = nombre;
  const n = document.createElement("span");
  n.className = "nota";
  n.textContent = detalle;
  texto.append(t, n);
  div.append(texto);
  if (quitable) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Quitar";
    b.setAttribute("aria-label", "Quitar " + nombre);
    b.addEventListener("click", () => ejecutar("quitar_servidor", { servidor: quitable }));
    div.append(b);
  }
  return div;
}

async function ejecutar(orden, args) {
  try {
    pintar(await invocar(orden, args));
  } catch (e) {
    mostrarError(e);
    pintar(await invocar("leer_ajustes"));
  }
}

function alCambiar(id, leer) {
  $(id).addEventListener("change", () => ejecutar("fijar_ajuste", { clave: id, valor: leer($(id)) }));
}

window.addEventListener("DOMContentLoaded", async () => {
  alCambiar("abrir_al_iniciar", (e) => e.checked);
  alCambiar("notificar_errores", (e) => e.checked);
  alCambiar("confirmar_servidores_nuevos", (e) => e.checked);
  alCambiar("al_firmar", (e) => e.value);
  $("elegir_carpeta").addEventListener("click", () => ejecutar("elegir_carpeta"));
  $("carpeta_predeterminada").addEventListener("click", () => ejecutar("carpeta_predeterminada"));
  $("mostrar_carpeta").addEventListener("click", () => invocar("mostrar_carpeta"));
  $("mostrar_configuracion").addEventListener("click", () => invocar("mostrar_configuracion"));
  // Esc cierra la ventana, como en los Ajustes del sistema.
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") window.__TAURI__.window.getCurrentWindow().close();
  });
  pintar(await invocar("leer_ajustes"));
});
