// Componentes de Fluent UI que usan las ventanas de Windows, con su tema.
// Se empaquetan en ../windows/fluent.js (ver LEEME.md).
import "@fluentui/web-components/button.js";
import "@fluentui/web-components/checkbox.js";
import "@fluentui/web-components/dropdown.js";
import "@fluentui/web-components/link.js";
import "@fluentui/web-components/listbox.js";
import "@fluentui/web-components/option.js";
import "@fluentui/web-components/progress-bar.js";
import "@fluentui/web-components/switch.js";
import "@fluentui/web-components/tab.js";
import "@fluentui/web-components/tablist.js";
import "@fluentui/web-components/text-input.js";
import { setTheme } from "@fluentui/web-components/theme/set-theme.js";
import { webDarkTheme, webLightTheme } from "@fluentui/tokens";

const oscuro = matchMedia("(prefers-color-scheme: dark)");

function aplicar() {
  // Azul de los controles de Windows 11 en cada modo.
  const acento = oscuro.matches ? "#4CC2FF" : "#0067C0";
  setTheme({
    ...(oscuro.matches ? webDarkTheme : webLightTheme),
    colorBrandBackground: acento,
    colorCompoundBrandBackground: acento,
    colorCompoundBrandForeground1: acento,
    colorCompoundBrandStroke: acento,
    ...(oscuro.matches ? { colorNeutralForegroundOnBrand: "#000", colorNeutralForegroundInverted: "#000" } : {}),
    fontFamilyBase: "'Segoe UI Variable', 'Segoe UI', sans-serif",
  });
}

oscuro.addEventListener("change", aplicar);
aplicar();
