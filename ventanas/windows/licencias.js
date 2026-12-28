// “Acerca de TramiteSGD” en Windows: la lista y, al elegir un elemento, su texto.
"use strict";

const invocar = (orden, args) => window.__TAURI__.core.invoke(orden, args);
const $ = (id) => document.getElementById(id);
/** Dónde estaba la lista y qué se eligió, para volver al mismo lugar. */
let posicion = 0;
let elegida;

function crear(etiqueta, texto, clase = "") {
  const e = document.createElement(etiqueta);
  e.textContent = texto;
  e.className = clase;
  return e;
}

function fila(titulo, detalle, alElegir) {
  const b = crear("button", "", "fila");
  const t = crear("div", titulo, "texto");
  if (detalle) t.append(crear("div", detalle, "nota"));
  b.append(t);
  b.addEventListener("click", () => {
    posicion = document.scrollingElement.scrollTop;
    elegida = b;
    alElegir();
  });
  return b;
}

function abrir(titulo, texto, c = {}) {
  $("titulo").textContent = titulo;
  $("licencia").textContent = c.licencia ? "Licencia: " + c.licencia : "";
  $("autores").textContent = c.autores ? "Autores: " + c.autores : "";
  $("sitio").textContent = c.sitio || "";
  for (const id of ["licencia", "autores", "sitio"]) $(id).hidden = !$(id).textContent;
  $("texto").textContent = texto;
  $("lista").hidden = true;
  $("detalle").hidden = false;
  $("texto").scrollTop = 0;
  $("texto").focus();
}

function volver() {
  $("detalle").hidden = true;
  $("lista").hidden = false;
  document.scrollingElement.scrollTop = posicion;
  elegida?.focus({ preventScroll: true });
}

function pintar(d) {
  $("version").textContent = d.version;
  $("codigo_fuente").textContent = d.codigo_fuente;
  $("proyecto").append(...d.proyecto.map((p) => crear("p", p)));
  $("inicio").append(...d.inicio.map((p) => crear("p", p)));
  $("bloque_resumen").hidden = !d.componentes.length;
  $("resumen").append(...d.resumen.map((p) => crear("li", p)));
  $("nota_resumen").textContent = d.nota_resumen;
  $("documentos").append(...d.documentos.map((x) => fila(x.titulo, "", () => abrir(x.titulo, x.texto))));
  $("titulo_componentes").textContent = `Componentes de terceros (${d.componentes.length})`;
  $("nota_componentes").textContent = d.nota_componentes;
  const filas = d.componentes.map((c) =>
    fila(c.nombre, c.licencia, () =>
      abrir(c.nombre, c.textos.map((i) => d.textos[i]).join("\n\n————————\n\n"), c)));
  $("componentes").append(...filas);
  $("buscar").addEventListener("input", () => {
    const busca = $("buscar").value.trim().toLowerCase();
    let hay = 0;
    d.componentes.forEach((c, i) => {
      const esta = c.nombre.toLowerCase().includes(busca) || c.licencia.toLowerCase().includes(busca);
      filas[i].hidden = !esta;
      hay += esta;
    });
    $("nada").hidden = hay > 0;
  });
}

$("volver").addEventListener("click", volver);
for (const id of ["codigo_fuente", "sitio"]) {
  $(id).addEventListener("click", (e) => {
    e.preventDefault();
    invocar("orden", { nombre: "abrir_sitio", args: { direccion: $(id).textContent } });
  });
}
// Esc vuelve a la lista y, desde ella, cierra.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if ($("detalle").hidden) window.__TAURI__.window.getCurrentWindow().close();
  else volver();
});
invocar("leer_licencias").then(pintar);
