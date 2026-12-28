//! Instalador de TramiteSGD para Windows.
//!
//! Lleva dentro el programa (lo pone `build.rs`) y sus avisos de licencia. Sin
//! argumentos muestra el asistente; con `/S`, o con los que usa el actualizador
//! (`/P /R /UPDATE`), instala sin ventanas.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
mod asistente;

#[cfg(windows)]
fn main() {
    asistente::ejecutar();
}

#[cfg(not(windows))]
fn main() {
    eprintln!("El instalador es solo para Windows.");
}
