import java.util.Properties

plugins {
    id("com.android.application")
}

/**
 * Versión única del proyecto: la de app/tauri.conf.json (la misma de escritorio).
 * El número interno de Android se deriva de ella: 1.2.3 → 10203.
 */
val versionProyecto: String = run {
    val texto = rootDir.parentFile.resolve("app/tauri.conf.json").readText()
    Regex("\"version\"\\s*:\\s*\"([0-9]+\\.[0-9]+\\.[0-9]+)\"").find(texto)?.groupValues?.get(1)
        ?: throw GradleException("No se encontró la versión en app/tauri.conf.json")
}
val codigoVersion: Int = versionProyecto.split('.').map { it.toInt() }.let { (a, b, c) -> a * 10000 + b * 100 + c }

/** Dato de firma: variable de entorno o propiedad de Gradle (~/.gradle/gradle.properties). */
fun valorFirma(nombre: String): String? =
    System.getenv(nombre)?.takeIf { it.isNotBlank() }
        ?: (project.findProperty(nombre) as String?)?.takeIf { it.isNotBlank() }

android {
    namespace = "local.tramitedoc.movil"
    compileSdk = 36

    defaultConfig {
        // Identidad de la aplicación en Android (regla común a todas las aplicaciones
        // de sergio-hv: io.github.sergio_hv.<aplicación>; el guion de la cuenta de
        // GitHub se escribe como guion bajo porque Android no admite guiones).
        // El paquete del código (namespace) es interno y no necesita coincidir.
        applicationId = "io.github.sergio_hv.tramitesgd"
        minSdk = 33          // Android 13
        targetSdk = 36       // Android 16
        versionCode = codigoVersion
        versionName = versionProyecto
        ndk {
            abiFilters += "arm64-v8a"
        }
    }

    // La misma aplicación para dos canales. La de GitHub busca y descarga sus versiones
    // nuevas (src/github); en las tiendas lo hace la tienda (src/tienda).
    flavorDimensions += "canal"
    productFlavors {
        create("github") {
            dimension = "canal"
            isDefault = true
        }
        create("tienda") {
            dimension = "canal"
        }
    }

    // Clave de firma propia. Se toma de variables de entorno
    // (GitHub) o de ~/.gradle/gradle.properties (equipo local). Si no está, la versión
    // de producción se firma con la clave de depuración de Android Studio.
    val almacenClaves = valorFirma("ANDROID_ALMACEN_CLAVES")?.let { file(it) }?.takeIf { it.exists() }
    signingConfigs {
        if (almacenClaves != null) {
            create("propia") {
                storeFile = almacenClaves
                storePassword = valorFirma("ANDROID_CLAVE_ALMACEN")
                keyAlias = valorFirma("ANDROID_ALIAS_CLAVE")
                keyPassword = valorFirma("ANDROID_CLAVE_ALIAS") ?: valorFirma("ANDROID_CLAVE_ALMACEN")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (almacenClaves != null) {
                signingConfigs.getByName("propia")
            } else {
                logger.warn("Sin clave propia: la versión de producción se firma con la clave de depuración.")
                signingConfigs.getByName("debug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

// Bibliotecas nativas del núcleo en Rust: las genera la tarea compilarRust (más
// abajo) en build/rustJniLibs, antes de cada compilación (preBuild).
androidComponents {
    onVariants { variante ->
        variante.sources.jniLibs?.addStaticSourceDirectory("build/rustJniLibs")
        variante.sources.assets?.addStaticSourceDirectory("build/licencias")
    }
}

dependencies {
    // Material Design 3 (componentes oficiales de Google para vistas Android).
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity:1.9.3")
    implementation("androidx.recyclerview:recyclerview:1.3.2")
    // Guion al inicio de cada página (vista adaptada sin destello del SGD original).
    implementation("androidx.webkit:webkit:1.12.1")
}

// ---------------------------------------------------------------------------
// Compilación del núcleo en Rust (carpeta superior) para Android.
// Requiere: rustup target add aarch64-linux-android  y  cargo install cargo-ndk
// ---------------------------------------------------------------------------

val raizRust: File = rootDir.parentFile
val salidaRust = layout.buildDirectory.dir("rustJniLibs")

/** Carpeta del NDK: la versión más reciente instalada en el SDK de Android. */
fun carpetaNdk(): File {
    val propiedades = Properties()
    val local = rootDir.resolve("local.properties")
    if (local.exists()) local.inputStream().use { propiedades.load(it) }
    val sdk = propiedades.getProperty("sdk.dir")
        ?: System.getenv("ANDROID_HOME")
        ?: System.getenv("ANDROID_SDK_ROOT")
        ?: throw GradleException("No se encontró el SDK de Android (local.properties no tiene sdk.dir).")
    val versiones = File(sdk, "ndk").listFiles { f -> f.isDirectory }?.toList().orEmpty()
    val masReciente = versiones.maxWithOrNull { a, b ->
        val va = a.name.split('.').map { it.toIntOrNull() ?: 0 }
        val vb = b.name.split('.').map { it.toIntOrNull() ?: 0 }
        va.zip(vb).map { (x, y) -> x.compareTo(y) }.firstOrNull { it != 0 } ?: va.size.compareTo(vb.size)
    }
    return masReciente ?: throw GradleException(
        "Falta el NDK de Android. En Android Studio: Settings → Languages & Frameworks → " +
            "Android SDK → pestaña SDK Tools → marque “NDK (Side by side)” → Apply."
    )
}

val compilarRust = tasks.register<Exec>("compilarRust") {
    group = "rust"
    description = "Compila el núcleo de TramiteSGD (Rust) para Android"
    val inicio = System.getProperty("user.home")
    workingDir = raizRust
    inputs.files(
        fileTree(raizRust) {
            include("Cargo.toml", "Cargo.lock", "nucleo/Cargo.toml", "nucleo/src/**", "movil/Cargo.toml", "movil/src/**")
        }
    )
    outputs.dir(salidaRust)
    commandLine(
        "$inicio/.cargo/bin/cargo", "ndk",
        "-t", "arm64-v8a",
        "-o", salidaRust.get().asFile.absolutePath,
        "build", "--release", "-p", "tramitedoc-movil"
    )
    doFirst {
        val tarea = this as Exec
        tarea.environment("ANDROID_NDK_HOME", carpetaNdk().absolutePath)
        tarea.environment("PATH", "$inicio/.cargo/bin:" + System.getenv("PATH"))
    }
}

/** Las licencias (la GPL y las de terceros), que se ven en Configuración. */
val copiarLicencias = tasks.register<Copy>("copiarLicencias") {
    from(raizRust.resolve("LICENCIAS.md"))
    into(layout.buildDirectory.dir("licencias"))
}

tasks.named("preBuild") {
    dependsOn(compilarRust, copiarLicencias)
}
