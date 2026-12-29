//! La hora del equipo, para los registros y la carpeta de cada año.

use jiff::ZonedDateTime;

pub fn ahora() -> ZonedDateTime {
    ZonedDateTime::now()
}

/// `30-12-2026 08:05:09`. Si el sistema no dice su zona horaria, la hora es la universal y se
/// indica.
pub fn marca(t: &ZonedDateTime) -> String {
    let zona = if t.time_zone().is_unknown() { " UTC" } else { "" };
    format!("{}{zona}", t.strftime("%d-%m-%Y %H:%M:%S"))
}

/// `30_12_2026`, para el nombre del archivo de registro.
pub fn dia(t: &ZonedDateTime) -> String {
    t.strftime("%d_%m_%Y").to_string()
}

pub fn anio(t: &ZonedDateTime) -> String {
    t.strftime("%Y").to_string()
}

#[cfg(test)]
mod pruebas {
    use super::*;
    use jiff::{tz::TimeZone, Timestamp};

    #[test]
    fn el_anio_cambia_a_medianoche_en_lima() {
        let en = |instante: &str, zona: TimeZone| ZonedDateTime::new(instante.parse::<Timestamp>().unwrap(), zona);
        let lima = || TimeZone::get("America/Lima").unwrap();
        // En la hora universal ya es 2027 desde las 7 p. m. de Lima.
        let t = en("2027-01-01T04:59:59Z", lima());
        assert_eq!((marca(&t), dia(&t), anio(&t)), ("31-12-2026 23:59:59".into(), "31_12_2026".into(), "2026".into()));
        let t = en("2027-01-01T05:00:00Z", lima());
        assert_eq!((marca(&t), dia(&t), anio(&t)), ("01-01-2027 00:00:00".into(), "01_01_2027".into(), "2027".into()));
        // Sin zona conocida no se presenta la hora universal como si fuera la local.
        assert_eq!(marca(&en("2026-12-30T13:05:09Z", TimeZone::unknown())), "30-12-2026 13:05:09 UTC");
        assert_eq!(marca(&en("2026-12-30T13:05:09Z", TimeZone::UTC)), "30-12-2026 13:05:09");
    }
}
