//! Lee `LICENCIAS.md` para “Acerca de TramiteSGD”, igual en todos los sistemas.
//!
//! El archivo lo genera `herramientas/licencias.py`. No es un lector de Markdown: solo
//! entiende la estructura de ese archivo.

use serde::Serialize;

const SITIO: &str = "https://github.com/sergio-hv/tramitesgd";
const LICENCIA: &str = "Software libre bajo la Licencia Pública General de GNU, versión 3 o posterior. \
    Se distribuye sin ninguna garantía.";

#[derive(Debug, Default, Serialize, PartialEq)]
pub struct Licencias {
    /// “Versión” y el número de la aplicación.
    pub version: String,
    /// De qué proyecto es y de quién: van en el encabezado, junto a la versión.
    pub proyecto: Vec<String>,
    /// La licencia y la falta de garantía en dos frases, para la pantalla principal.
    pub licencia: String,
    /// Párrafos sobre la licencia de la aplicación.
    pub inicio: Vec<String>,
    /// Dirección del repositorio, para mostrarla como enlace.
    pub codigo_fuente: String,
    /// Aclaración del resumen y sus puntos.
    pub nota_resumen: String,
    pub resumen: Vec<String>,
    /// El permiso adicional y la GPL.
    pub documentos: Vec<Documento>,
    pub nota_componentes: String,
    /// Los que lleva la versión del sistema pedido.
    pub componentes: Vec<Componente>,
    /// Textos a los que se refiere `Componente::textos`.
    pub textos: Vec<String>,
}

#[derive(Debug, Default, Serialize, PartialEq)]
pub struct Documento {
    pub titulo: String,
    pub texto: String,
    pub enlace: Option<Enlace>,
}

/// Unas palabras del texto de un documento que llevan a otro.
#[derive(Debug, Default, Serialize, PartialEq)]
pub struct Enlace {
    pub palabras: String,
    /// Su posición en `documentos`.
    pub documento: usize,
}

#[derive(Debug, Default, Serialize, PartialEq)]
pub struct Componente {
    pub nombre: String,
    pub licencia: String,
    pub sitio: String,
    pub autores: String,
    pub textos: Vec<usize>,
    #[serde(skip)]
    sistemas: String,
}

/// `sistema`: macOS, Windows, Linux, Android o iOS. `version`: la de la aplicación.
pub fn leer(md: &str, sistema: &str, version: &str) -> Licencias {
    let mut l = vacias(version);
    let mut todos: Vec<String> = Vec::new();
    let mut seccion = "";
    let mut suelto = String::new(); // líneas normales de la sección
    let mut literal: Option<String> = None; // texto entre cercas

    for linea in md.lines() {
        if linea.starts_with("~~~~~~") {
            match literal.take() {
                None => literal = Some(String::new()),
                Some(t) if seccion.starts_with("Textos de") => todos.push(unir(&t)),
                Some(t) => l.documentos.push(Documento { titulo: seccion.into(), texto: unir(&t), enlace: None }),
            }
        } else if let Some(t) = literal.as_mut() {
            t.push_str(linea);
            t.push('\n');
        } else if let Some(titulo) = linea.strip_prefix("## ") {
            cerrar(&mut l, seccion, &mut suelto);
            seccion = titulo;
        } else if let Some(nombre) = linea.strip_prefix("### ") {
            if seccion == "Componentes de terceros" {
                l.componentes.push(Componente { nombre: nombre.into(), ..Default::default() });
            }
        } else if let Some(c) = l.componentes.last_mut().filter(|_| seccion == "Componentes de terceros") {
            dato(c, linea);
        } else if !linea.starts_with("# ") {
            suelto.push_str(linea);
            suelto.push('\n');
        }
    }
    cerrar(&mut l, seccion, &mut suelto);
    // El permiso adicional enlaza a la licencia, que es el documento sin enlace.
    let licencia = l.documentos.iter().position(|d| d.enlace.is_none());
    for d in &mut l.documentos {
        d.enlace = d.enlace.take().zip(licencia).map(|(e, documento)| Enlace { documento, ..e });
    }

    // El segundo párrafo solo interesa en Linux.
    if sistema != "Linux" {
        l.nota_componentes.truncate(l.nota_componentes.find("\n\n").unwrap_or(l.nota_componentes.len()));
    }
    l.componentes.retain(|c| c.sistemas == "todos" || c.sistemas.split(", ").any(|s| s == sistema));
    // Solo los textos que hacen falta, con la numeración corregida.
    let mut nuevo = vec![None; todos.len()];
    for c in &mut l.componentes {
        c.textos = std::mem::take(&mut c.textos)
            .into_iter()
            .filter_map(|i| {
                let texto = todos.get(i.checked_sub(1)?)?;
                Some(*nuevo[i - 1].get_or_insert_with(|| {
                    l.textos.push(texto.clone());
                    l.textos.len() - 1
                }))
            })
            .collect();
    }
    l
}

/// Para las aplicaciones de Android y iOS.
pub fn json(l: &Licencias) -> Option<String> {
    serde_json::to_string(l).ok()
}

/// Lo que se lee al no encontrar el archivo.
pub fn no_encontradas(version: &str) -> Licencias {
    Licencias {
        inicio: vec!["No se pudieron leer las licencias. También están con el código fuente.".into()],
        ..vacias(version)
    }
}

fn vacias(version: &str) -> Licencias {
    Licencias {
        version: format!("Versión {version}"),
        codigo_fuente: SITIO.into(),
        licencia: LICENCIA.into(),
        ..Default::default()
    }
}

fn cerrar(l: &mut Licencias, seccion: &str, suelto: &mut String) {
    let texto = llano(suelto);
    // [palabras](LICENSE)
    let enlace = suelto.split_once("](LICENSE)").and_then(|(antes, _)| antes.rsplit_once('[')).map(|(_, palabras)| {
        Enlace { palabras: palabras.into(), documento: 0 }
    });
    suelto.clear();
    if texto.is_empty() {
        return;
    }
    match seccion {
        // La dirección del código fuente va aparte, como enlace.
        "" => {
            for p in texto.split("\n\n").filter(|p| !p.starts_with("Código fuente: ")) {
                if p.starts_with("Proyecto independiente") {
                    l.proyecto.insert(0, p.into());
                } else if p.starts_with("Copyright") {
                    l.proyecto.push(p.into());
                } else {
                    l.inicio.push(p.into());
                }
            }
        }
        "En resumen" => {
            let (nota, puntos) = texto.split_once("\n\n").unwrap_or(("", &texto));
            l.nota_resumen = nota.into();
            l.resumen = puntos.lines().map(|p| p.trim_start_matches("- ").into()).collect();
        }
        "Componentes de terceros" => l.nota_componentes = texto,
        s if s.starts_with("Permiso") => l.documentos.push(Documento { titulo: s.into(), texto, enlace }),
        _ => {}
    }
}

fn dato(c: &mut Componente, linea: &str) {
    let Some((clave, valor)) = linea.strip_prefix("- ").and_then(|t| t.split_once(": ")) else { return };
    match clave {
        "Licencia" => c.licencia = valor.into(),
        "Sistemas" => c.sistemas = valor.into(),
        "Sitio" => c.sitio = valor.trim_matches(['<', '>']).into(),
        "Autores" => c.autores = valor.into(),
        "Textos" => {
            c.textos = valor
                .split(", ")
                .filter_map(|t| t.strip_prefix('[')?.split_once(']')?.0.parse().ok())
                .collect()
        }
        _ => {}
    }
}

/// Quita las marcas de Markdown que usa `PERMISO-ADICIONAL.md` y une las líneas de cada
/// párrafo; las viñetas y los puntos numerados siguen en su línea.
fn llano(md: &str) -> String {
    let mut salida = String::new();
    for linea in md.lines() {
        let linea = linea.trim_start_matches('>').trim();
        let punto = linea.starts_with("- ") || linea.split_once(". ").is_some_and(|(n, _)| n.parse::<u8>().is_ok());
        let nueva = salida.is_empty() || salida.ends_with('\n');
        if linea.is_empty() {
            if !salida.ends_with("\n\n") {
                salida.push_str(if salida.ends_with('\n') { "\n" } else { "\n\n" });
            }
            continue;
        }
        if !nueva {
            salida.push(if punto { '\n' } else { ' ' });
        }
        // [texto](enlace) → texto; <dirección> → dirección.
        let mut resto = linea;
        while let Some(i) = resto.find(['[', '<']) {
            salida.push_str(&resto[..i]);
            let (cierre, fin) = if resto[i..].starts_with('[') { ("](", ')') } else { (">", '>') };
            let Some(j) = resto[i..].find(cierre) else { break };
            salida.push_str(&resto[i + 1..i + j]);
            let sigue = &resto[i + j..];
            resto = &sigue[sigue.find(fin).map_or(sigue.len(), |k| k + 1)..];
        }
        salida.push_str(resto);
    }
    salida.trim_matches('\n').to_string()
}

/// Los textos vienen cortados a unas 80 columnas: une las líneas que son una misma frase y
/// quita las rayas.
fn unir(original: &str) -> String {
    let mut salida = String::with_capacity(original.len());
    let mut anterior = 0;
    for linea in original.lines() {
        let limpia = linea.trim();
        let raya = |c: char| limpia.len() > 10 && limpia.chars().all(|x| x == c);
        if raya('=') || raya('-') {
            anterior = 0;
            continue;
        }
        let sigue = anterior >= 50 && limpia.chars().next().is_some_and(|c| !"-*•(".contains(c));
        salida.push(if sigue { ' ' } else { '\n' });
        salida.push_str(limpia);
        anterior = if limpia.is_empty() { 0 } else { linea.chars().count() };
    }
    salida.trim_matches('\n').to_string()
}

#[cfg(test)]
mod pruebas {
    use super::*;

    const ARCHIVO: &str = include_str!("../../LICENCIAS.md");

    #[test]
    fn une_las_lineas_de_una_frase() {
        let largo = "x".repeat(60);
        let t = format!("Título\n============\n  {largo}\n  sigue\n\n{largo}\n(b) otro\ncorta\nfin\n");
        assert_eq!(unir(&t), format!("Título\n{largo} sigue\n\n{largo}\n(b) otro\ncorta\nfin"));
    }

    #[test]
    fn quita_las_marcas() {
        assert_eq!(llano("Ver [LICENSE](LICENSE), en\n<https://a.pe>.\n\n>\n> Si:\n>\n> 1. uno\n>    y medio;\n> 2. dos"),
            "Ver LICENSE, en https://a.pe.\n\nSi:\n\n1. uno y medio;\n2. dos");
    }

    #[test]
    fn lee_el_archivo_real_en_cada_sistema() {
        for sistema in ["macOS", "Windows", "Linux", "Android", "iOS"] {
            let l = leer(ARCHIVO, sistema, "1.2.3");
            assert_eq!(l.version, "Versión 1.2.3");
            assert!(ARCHIVO.contains(&format!("Código fuente: <{}>", l.codigo_fuente)));
            assert_eq!(l.proyecto.len(), 2, "{:?}", l.proyecto);
            assert!(l.proyecto[0].starts_with("Proyecto independiente") && l.proyecto[1].starts_with("Copyright"));
            assert_eq!(l.inicio.len(), 3, "{:?}", l.inicio);
            assert!(l.inicio[1].starts_with("Como excepción, hay un permiso adicional para"), "{}", l.inicio[1]);
            assert!(l.nota_resumen.starts_with("Explicación sin valor legal"));
            assert!(l.resumen.len() >= 5 && l.resumen.iter().all(|r| !r.starts_with('-')));
            assert_eq!(l.documentos.len(), 2);
            assert!(l.documentos[0].texto.contains("siempre que:\n\n1. cumpla"), "{}", l.documentos[0].texto);
            assert!(l.documentos[1].texto.contains("TERMS AND CONDITIONS"));
            let enlace = l.documentos[0].enlace.as_ref().unwrap();
            assert_eq!((enlace.palabras.as_str(), enlace.documento), ("ver el texto completo", 1));
            assert_eq!(l.documentos[0].texto.matches(&enlace.palabras).count(), 1);
            assert_eq!(l.documentos[1].enlace, None);
            assert!(l.nota_componentes.starts_with("TramiteSGD incluye"), "{}", l.nota_componentes);
            assert_eq!(l.nota_componentes.contains("AppImage"), sistema == "Linux");
            assert!(l.componentes.len() > 50, "{sistema}: {}", l.componentes.len());
            for c in &l.componentes {
                assert!(!c.licencia.is_empty() && !c.textos.is_empty(), "{c:?}");
                assert!(c.textos.iter().all(|&i| !l.textos[i].is_empty()));
            }
        }
        let tiene = |s, n| leer(ARCHIVO, s, "").componentes.iter().any(|c| c.nombre.contains(n));
        assert!(tiene("Android", "AndroidX") && !tiene("iOS", "AndroidX"));
    }
}
