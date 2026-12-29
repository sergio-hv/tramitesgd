// “Acerca de TramiteSGD” en Windows: la lista y, al elegir un elemento, su texto.
"use strict";

const invocar = (orden, args) => window.__TAURI__.core.invoke(orden, args);
const $ = (id) => document.getElementById(id);
/** Las páginas por las que se llegó a la actual: cuál, dónde estaba y qué se eligió. */
const anteriores = [];
let actual = "principal";
/** Lo que se ve en “detalle”: título, texto, componente y enlace. */
let contenido;
let documentos = [];

function crear(etiqueta, texto, clase = "") {
  const e = document.createElement(etiqueta);
  e.textContent = texto;
  e.className = clase;
  return e;
}

function ir(pagina) {
  anteriores.push({ pagina: actual, posicion: document.scrollingElement.scrollTop, elegido: document.activeElement, contenido });
  mostrar(pagina);
  document.scrollingElement.scrollTop = 0;
  (pagina === "detalle" ? $("texto") : $(pagina).querySelector(".volver")).focus();
}

function mostrar(pagina) {
  $(actual).hidden = true;
  $(pagina).hidden = false;
  actual = pagina;
}

function volver() {
  const anterior = anteriores.pop();
  if (anterior.pagina === "detalle") llenar(...anterior.contenido);
  mostrar(anterior.pagina);
  document.scrollingElement.scrollTop = anterior.posicion;
  (anterior.elegido?.isConnected ? anterior.elegido : $("texto")).focus({ preventScroll: true });
}

function fila(titulo, detalle, alElegir) {
  const b = crear("button", "", "fila");
  const t = crear("div", titulo, "texto");
  if (detalle) t.append(crear("div", detalle, "nota"));
  b.append(t);
  b.addEventListener("click", alElegir);
  return b;
}

function abrir(...nuevo) {
  ir("detalle");
  llenar(...nuevo);
  $("texto").scrollTop = 0;
}

function llenar(titulo, texto, c = {}, enlace = null) {
  contenido = [titulo, texto, c, enlace];
  $("titulo").textContent = titulo;
  $("detalle_licencia").textContent = c.licencia ? "Licencia: " + c.licencia : "";
  $("autores").textContent = c.autores ? "Autores: " + c.autores : "";
  $("sitio").textContent = c.sitio || "";
  for (const id of ["detalle_licencia", "autores", "sitio"]) $(id).hidden = !$(id).textContent;
  $("texto").textContent = texto;
  if (enlace) {
    // Las palabras del enlace llevan a otro documento.
    const [antes, despues] = texto.split(enlace.palabras);
    const a = crear("a", enlace.palabras);
    a.href = "#";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      abrirDocumento(documentos[enlace.documento]);
    });
    $("texto").replaceChildren(antes, a, despues);
  }
}

const abrirDocumento = (x) => abrir(x.titulo, x.texto, {}, x.enlace);

function pintar(d) {
  $("version").textContent = d.version;
  $("codigo_fuente").dataset.direccion = d.codigo_fuente;
  // De qué proyecto es, la licencia y, al final, los derechos de autor.
  $("proyecto").append(...[...d.proyecto.slice(0, 1), d.licencia, ...d.proyecto.slice(1)].map((p) => crear("p", p)));
  $("inicio").append(...d.inicio.map((p) => crear("p", p)));
  $("bloque_resumen").hidden = $("ir_componentes").hidden = !d.componentes.length;
  $("resumen").append(...d.resumen.map((p) => crear("li", p)));
  $("nota_resumen").textContent = d.nota_resumen;
  documentos = d.documentos;
  $("documentos").append(...documentos.map((x) => fila(x.titulo, "", () => abrirDocumento(x))));
  $("cuantos").textContent = $("titulo_componentes").textContent = `Componentes de terceros (${d.componentes.length})`;
  $("nota_componentes").textContent = d.nota_componentes;
  const filas = d.componentes.map((c) =>
    fila(c.nombre, c.licencia, () =>
      abrir(c.nombre, c.textos.map((i) => d.textos[i]).join("\n\n————————\n\n"), c)));
  $("lista_componentes").append(...filas);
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

for (const b of document.querySelectorAll(".volver")) b.addEventListener("click", volver);
for (const id of ["licencia", "componentes"]) $("ir_" + id).addEventListener("click", () => ir(id));
const abrirSitio = (direccion) => invocar("orden", { nombre: "abrir_sitio", args: { direccion } });
$("codigo_fuente").addEventListener("click", () => abrirSitio($("codigo_fuente").dataset.direccion));
$("sitio").addEventListener("click", (e) => {
  e.preventDefault();
  abrirSitio($("sitio").textContent);
});
// Esc vuelve a la página anterior y, desde la primera, cierra.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (anteriores.length) volver();
  else window.__TAURI__.window.getCurrentWindow().close();
});
invocar("leer_licencias").then(async (d) => {
  pintar(d);
  // La página principal se ve entera: la ventana toma su alto.
  await document.fonts.ready;
  invocar("orden", { nombre: "alto_licencias", args: { alto: Math.ceil($("principal").getBoundingClientRect().height) } });
});
