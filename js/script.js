
/* ========================================
   COLOR 1.0 — FUNCIONALIDADES
   ======================================== */

"use strict";

/* Elementos */
const themeToggle = document.getElementById("themeToggle");
const colorPicker = document.getElementById("colorPicker");
const colorPreview = document.getElementById("colorPreview");

const hexForm = document.getElementById("hexForm");
const hexInput = document.getElementById("hexInput");
const hexError = document.getElementById("hexError");

const hexValue = document.getElementById("hexValue");
const rgbValue = document.getElementById("rgbValue");
const hslValue = document.getElementById("hslValue");

const copyFeedback = document.getElementById("copyFeedback");
const copyButtons = document.querySelectorAll("[data-copy]");

/* Ícones do tema */
const sunIcon = `
    <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
    </svg>
`;

const moonIcon = `
    <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"></path>
    </svg>
`;

/* Tema claro e escuro */
function setTheme(theme) {
    const isLight = theme === "light";

    document.documentElement.dataset.theme = isLight ? "light" : "dark";

    themeToggle.innerHTML = isLight ? moonIcon : sunIcon;

    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Ativar tema escuro" : "Ativar tema claro"
    );

    themeToggle.setAttribute("aria-pressed", String(isLight));

    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
        themeColor.setAttribute(
            "content",
            isLight ? "#f5f7f8" : "#0b1014"
        );
    }
}

themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme || "dark";

    setTheme(currentTheme === "dark" ? "light" : "dark");
});

/* Conversão HEX para RGB */
function hexToRgb(hex) {
    const cleanHex = hex.replace("#", "");

    return {
        r: parseInt(cleanHex.substring(0, 2), 16),
        g: parseInt(cleanHex.substring(2, 4), 16),
        b: parseInt(cleanHex.substring(4, 6), 16)
    };
}

/* Conversão RGB para HSL */
function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const difference = max - min;

        s = l > 0.5
            ? difference / (2 - max - min)
            : difference / (max + min);

        switch (max) {
            case r:
                h = (g - b) / difference + (g < b ? 6 : 0);
                break;

            case g:
                h = (b - r) / difference + 2;
                break;

            case b:
                h = (r - g) / difference + 4;
                break;
        }

        h /= 6;
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

/* Validação do código HEX */
function normalizeHex(value) {
    let hex = value.trim();

    if (!hex.startsWith("#")) {
        hex = "#" + hex;
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
        return null;
    }

    return hex.toUpperCase();
}

/* Atualiza todas as informações da cor */
function updateColor(hex) {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    const rgbText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    const hslText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

    colorPicker.value = hex.toLowerCase();
    colorPreview.style.backgroundColor = hex;

    hexInput.value = hex;

    hexValue.textContent = hex;
    rgbValue.textContent = rgbText;
    hslValue.textContent = hslText;

    hexError.hidden = true;
    hexError.textContent = "";

    copyFeedback.textContent = "";
}

/* Seleção visual de cores */
colorPicker.addEventListener("input", () => {
    updateColor(colorPicker.value.toUpperCase());
});

/* Aplicação manual do código HEX */
hexForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const hex = normalizeHex(hexInput.value);

    if (!hex) {
        hexError.textContent = "Informe um código HEX válido, com 6 caracteres.";
        hexError.hidden = false;
        hexInput.focus();
        return;
    }

    updateColor(hex);
});

/* Limpa mensagens de erro ao editar */
hexInput.addEventListener("input", () => {
    hexError.hidden = true;
    hexError.textContent = "";
});

/* Cópia de texto */
async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return;
    }

    const temporaryInput = document.createElement("textarea");

    temporaryInput.value = value;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    temporaryInput.style.pointerEvents = "none";

    document.body.appendChild(temporaryInput);

    temporaryInput.select();
    temporaryInput.setSelectionRange(0, temporaryInput.value.length);

    const copied = document.execCommand("copy");

    temporaryInput.remove();

    if (!copied) {
        throw new Error("Não foi possível copiar o código.");
    }
}

/* Botões de cópia */
copyButtons.forEach((button) => {
    button.addEventListener("click", async () => {
        const targetId = button.dataset.copy;
        const target = document.getElementById(targetId);

        if (!target) {
            return;
        }

        const value = target.textContent;

        try {
            await copyText(value);

            copyFeedback.textContent = `${targetId.replace("Value", "")} copiado com sucesso.`;
        } catch (error) {
            copyFeedback.textContent = "Não foi possível copiar. Selecione e copie o código manualmente.";
        }
    });
});

/* Inicialização */
setTheme("dark");
updateColor("#32B8A5");
