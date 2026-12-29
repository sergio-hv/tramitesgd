// Ventana de Configuración en Windows: lee y cambia los valores mediante las órdenes de la aplicación.
"use strict";

const invocar = (orden, args) => window.__TAURI__.core.invoke(orden, args);
const $ = (id) => document.getElementById(id);
/** Opciones que son un interruptor. */
const INTERRUPTORES = ["abrir_al_iniciar", "notificar_errores", "confirmar_servidores_nuevos", "buscar_actualizaciones"];

/** Mientras se pintan los valores, los cambios de los controles no son del usuario. */
let pintando = false;
let ocultarAviso;
/** La última búsqueda pedida que ya se mostró. */
let pedida = 0;

function mostrarError(e) {
  $("aviso").textContent = "No se pudo guardar el cambio: " + e;
  $("aviso").hidden = false;
  clearTimeout(ocultarAviso);
  ocultarAviso = setTimeout(() => { $("aviso").hidden = true; }, 6000);
}

function pintar(a) {
  pintando = true;
  const b = a.actualizaciones;
  for (const id of INTERRUPTORES) $(id).checked = id === "buscar_actualizaciones" ? b.automatica : a[id];
  $("p_actualizaciones").hidden = !b.disponible;
  // Al buscar desde el menú, el resultado sale en su pestaña.
  if (b.pedida && b.pedida !== pedida) $("pestanas").activeid = "p_actualizaciones";
  pedida = b.pedida || pedida;
  $("version_actual").textContent = "TramiteSGD " + a.version;
  $("resultado").textContent = b.resultado;
  $("buscar_ahora").textContent = b.buscando ? "Buscando…" : "Buscar ahora";
  $("buscar_ahora").toggleAttribute("disabled", b.buscando);
  for (const o of $("al_firmar").querySelectorAll("fluent-option")) {
    // “Usar el firmador configurado” solo se ve si ya está así en el archivo.
    if (o.getAttribute("value") === "comando") o.hidden = o.disabled = a.al_firmar !== "comando";
  }
  $("al_firmar").value = a.al_firmar;
  // ⁨ y ⁩ aíslan la ruta para que el recorte por la izquierda no la desordene.
  $("carpeta").textContent = "\u2068" + a.carpeta + "\u2069";
  $("carpeta").title = a.carpeta;
  $("fila_predeterminada").hidden = !a.carpeta_personalizada;
  const filas = [
    ...a.servidores_fijos.map((s) => fila(s, "Permitido en el archivo de configuración", false)),
    ...a.servidores.map((s) => fila(s, "Aprobado por usted", true)),
  ];
  if (filas.length === 0) {
    const vacia = document.createElement("div");
    vacia.className = "fila nota";
    vacia.textContent = "Todavía no ha aprobado ningún servidor.";
    filas.push(vacia);
  }
  $("servidores").replaceChildren(...filas);
  pintando = false;
}

/** La lista desplegable reconoce sus opciones un momento después de crearse. */
async function listaPreparada() {
  const lista = $("al_firmar");
  for (let i = 0; i < 100 && !(lista.listbox?.options?.length && lista.control); i++) {
    await new Promise((r) => setTimeout(r, 10));
  }
}

function fila(nombre, detalle, quitable) {
  const div = document.createElement("div");
  div.className = "fila";
  const texto = document.createElement("div");
  texto.className = "texto";
  const nota = document.createElement("div");
  nota.className = "nota";
  nota.textContent = detalle;
  texto.append(nombre, nota);
  div.append(texto);
  if (quitable) {
    const b = document.createElement("fluent-button");
    b.textContent = "Quitar";
    b.setAttribute("aria-label", "Quitar " + nombre);
    b.addEventListener("click", () => ejecutar("quitar_servidor", { servidor: nombre }));
    div.append(b);
  }
  return div;
}

async function ejecutar(nombre, args = {}) {
  try {
    pintar(await invocar("orden", { nombre, args }));
  } catch (e) {
    mostrarError(e);
    pintar(await invocar("leer_ajustes"));
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  for (const id of INTERRUPTORES) {
    $(id).addEventListener("change", () => {
      if (!pintando) ejecutar("fijar", { clave: id, valor: $(id).checked });
    });
  }
  $("al_firmar").addEventListener("change", () => {
    if (!pintando) ejecutar("fijar", { clave: "al_firmar", valor: $("al_firmar").value });
  });
  for (const id of ["elegir_carpeta", "carpeta_predeterminada", "mostrar_carpeta", "buscar_ahora"]) {
    $(id).addEventListener("click", () => ejecutar(id));
  }
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("al_firmar").open) window.__TAURI__.window.getCurrentWindow().close();
  });
  await listaPreparada();
  await window.__TAURI__.event.listen("ajustes", (e) => pintar(e.payload));
  pintar(await invocar("leer_ajustes"));
});
