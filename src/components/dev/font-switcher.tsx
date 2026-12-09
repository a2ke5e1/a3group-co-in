"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type FontPreset = {
  name: string;
  category: string;
  isDefault?: boolean;
  isSystem?: boolean;
};

const FONT_PRESETS: FontPreset[] = [
  { name: "Roboto", category: "Default", isDefault: true },
  { name: "Plus Jakarta Sans", category: "Geometric" },
  { name: "Inter", category: "UI Sans" },
  { name: "DM Sans", category: "Clean Sans" },
  { name: "Space Grotesk", category: "Display" },
  { name: "Manrope", category: "Modern Sans" },
  { name: "Outfit", category: "Geometric" },
  { name: "Sora", category: "Tech" },
  { name: "Instrument Sans", category: "Editorial" },
  { name: "Bricolage Grotesque", category: "Expressive" },
  { name: "Poppins", category: "Rounded" },
  { name: "Fraunces", category: "Serif" },
  { name: "Playfair Display", category: "Serif" },
  { name: "JetBrains Mono", category: "Mono" },
];

const STORAGE_KEY = "a3-dev-font-config";
const STYLESHEET_ATTR = "data-dev-font-link";
const HEADING_STYLE_ID = "dev-font-headings-style";

type FontConfig = {
  brandFont: string;
  bodyFont: string;
  paired: boolean;
};

const DEFAULT_CONFIG: FontConfig = {
  brandFont: "Roboto",
  bodyFont: "Roboto",
  paired: false,
};

function sanitizeFontName(value: string): string {
  return value
    .trim()
    .replace(/['";{}<>]/g, "")
    .replace(/\s+/g, " ");
}

function buildFontStack(fontName: string): string {
  const clean = sanitizeFontName(fontName);
  if (!clean) return "Roboto, system-ui, -apple-system, sans-serif";
  if (clean === "system-ui") return "system-ui, -apple-system, sans-serif";
  return `"${clean}", system-ui, -apple-system, sans-serif`;
}

function toNextFontIdentifier(fontName: string): string {
  return sanitizeFontName(fontName)
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("_");
}

function syncGoogleFontStylesheets(fontNames: string[]): Promise<void[]> {
  // Remove previously injected dev stylesheets no longer needed
  const uniqueNames = Array.from(
    new Set(
      fontNames
        .map(sanitizeFontName)
        .filter(
          (name) =>
            name.length > 0 && name !== "Roboto" && name !== "system-ui",
        ),
    ),
  );

  const existingLinks = Array.from(
    document.head.querySelectorAll<HTMLLinkElement>(`link[${STYLESHEET_ATTR}]`),
  );

  for (const link of existingLinks) {
    const fontAttr = link.getAttribute(STYLESHEET_ATTR) ?? "";
    if (!uniqueNames.includes(fontAttr)) {
      link.remove();
    }
  }

  const loadPromises = uniqueNames.map((name) => {
    const existing = document.head.querySelector<HTMLLinkElement>(
      `link[${STYLESHEET_ATTR}="${CSS.escape(name)}"]`,
    );
    if (existing) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      const encoded = encodeURIComponent(name).replace(/%20/g, "+");
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.setAttribute(STYLESHEET_ATTR, name);
      link.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700&display=swap`;

      let retriedSimple = false;
      link.onload = () => resolve();
      link.onerror = () => {
        if (!retriedSimple) {
          retriedSimple = true;
          link.href = `https://fonts.googleapis.com/css2?family=${encoded}&display=swap`;
        } else {
          resolve();
        }
      };

      document.head.appendChild(link);
    });
  });

  return Promise.all(loadPromises);
}

function applyFontVars(config: FontConfig) {
  const isDefault =
    config.brandFont === "Roboto" && config.bodyFont === "Roboto";

  if (isDefault) {
    document.getElementById(HEADING_STYLE_ID)?.remove();
    document.documentElement.style.removeProperty(
      "--md-sys-typescale-brand-font-family",
    );
    document.documentElement.style.removeProperty(
      "--md-sys-typescale-plain-font-family",
    );
    document.documentElement.style.removeProperty("--font-sans");
    document.body.style.removeProperty("font-family");
    return;
  }

  const brandStack = buildFontStack(config.brandFont);
  const bodyStack = buildFontStack(config.bodyFont);

  document.documentElement.style.setProperty(
    "--md-sys-typescale-brand-font-family",
    brandStack,
  );
  document.documentElement.style.setProperty(
    "--md-sys-typescale-plain-font-family",
    bodyStack,
  );
  document.documentElement.style.setProperty("--font-sans", bodyStack);
  document.body.style.setProperty("font-family", bodyStack);

  const existingHeadingStyle = document.getElementById(HEADING_STYLE_ID);
  if (config.paired) {
    const styleEl =
      existingHeadingStyle ??
      Object.assign(document.createElement("style"), {
        id: HEADING_STYLE_ID,
      });
    styleEl.textContent = `
      h1, h2, h3, h4, h5, h6,
      [class*="text-display-"],
      [class*="text-headline-"],
      .text-title-large {
        font-family: var(--md-sys-typescale-brand-font-family);
      }
    `;
    if (!existingHeadingStyle) {
      document.head.appendChild(styleEl);
    }
  } else {
    existingHeadingStyle?.remove();
  }
}

export function DevFontSwitcher() {
  const popoverId = useId();
  const pairedId = useId();
  const brandInputId = useId();
  const bodyInputId = useId();
  const datalistId = useId();

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<FontConfig>(DEFAULT_CONFIG);
  const [brandInput, setBrandInput] = useState("Roboto");
  const [bodyInput, setBodyInput] = useState("Roboto");
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const applyAndPersist = async (next: FontConfig) => {
    const cleanConfig: FontConfig = {
      brandFont: sanitizeFontName(next.brandFont) || "Roboto",
      bodyFont: sanitizeFontName(next.bodyFont) || "Roboto",
      paired: next.paired,
    };

    setConfig(cleanConfig);
    setBrandInput(cleanConfig.brandFont);
    setBodyInput(cleanConfig.bodyFont);

    try {
      if (
        cleanConfig.brandFont === "Roboto" &&
        cleanConfig.bodyFont === "Roboto"
      ) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanConfig));
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }

    setStatus("Loading font…");
    await syncGoogleFontStylesheets([
      cleanConfig.brandFont,
      cleanConfig.bodyFont,
    ]);
    applyFontVars(cleanConfig);

    if (
      cleanConfig.brandFont === "Roboto" &&
      cleanConfig.bodyFont === "Roboto"
    ) {
      setStatus("Reset to default Roboto");
      return;
    }

    try {
      await document.fonts.ready;
      const bodyLoaded =
        cleanConfig.bodyFont === "Roboto" ||
        cleanConfig.bodyFont === "system-ui" ||
        document.fonts.check(`16px "${cleanConfig.bodyFont}"`) ||
        (await document.fonts.load(`16px "${cleanConfig.bodyFont}"`)).length >
          0;
      setStatus(
        bodyLoaded
          ? `Active: ${
              cleanConfig.paired
                ? `${cleanConfig.brandFont} + ${cleanConfig.bodyFont}`
                : cleanConfig.bodyFont
            }`
          : `Applied "${cleanConfig.bodyFont}" (could not verify on Google Fonts — check spelling)`,
      );
    } catch {
      setStatus(`Applied ${cleanConfig.bodyFont}`);
    }
  };

  // Restore saved dev font on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FontConfig>;
        if (parsed.brandFont || parsed.bodyFont) {
          void applyAndPersist({
            brandFont: parsed.brandFont || "Roboto",
            bodyFont: parsed.bodyFont || "Roboto",
            paired: Boolean(parsed.paired),
          });
        }
      }
    } catch {
      // Ignore malformed stored state
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync popover toggle state with native Popover API
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const handleToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      setOpen(toggleEvent.newState === "open");
    };
    panel.addEventListener("toggle", handleToggle);
    return () => panel.removeEventListener("toggle", handleToggle);
  }, []);

  // Manual fallback when Popover API is absent
  useEffect(() => {
    if (Object.hasOwn(HTMLElement.prototype, "popover") || !open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        delete panelRef.current?.dataset.fallbackOpen;
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const handleToggleFallback = () => {
    if (Object.hasOwn(HTMLElement.prototype, "popover")) return;
    const panel = panelRef.current;
    if (!panel) return;
    const nextOpen = panel.dataset.fallbackOpen !== "true";
    if (nextOpen) {
      panel.dataset.fallbackOpen = "true";
    } else {
      delete panel.dataset.fallbackOpen;
    }
    setOpen(nextOpen);
  };

  const handlePresetClick = (fontName: string) => {
    if (config.paired) {
      void applyAndPersist({
        ...config,
        bodyFont: fontName,
      });
    } else {
      void applyAndPersist({
        brandFont: fontName,
        bodyFont: fontName,
        paired: false,
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (config.paired) {
      void applyAndPersist({
        brandFont: brandInput || "Roboto",
        bodyFont: bodyInput || "Roboto",
        paired: true,
      });
    } else {
      const chosen = bodyInput || brandInput || "Roboto";
      void applyAndPersist({
        brandFont: chosen,
        bodyFont: chosen,
        paired: false,
      });
    }
  };

  const handleCopySnippet = async () => {
    const fonts = Array.from(
      new Set([config.brandFont, config.bodyFont]),
    ).filter((f) => f && f !== "system-ui");
    const imports = fonts.map(toNextFontIdentifier).join(", ");
    const snippet =
      fonts.length <= 1
        ? `import { ${imports || "Roboto"} } from "next/font/google";\n\nconst appFont = ${imports || "Roboto"}({\n  weight: ["400", "500", "700"],\n  display: "swap",\n  subsets: ["latin"],\n});`
        : `import { ${imports} } from "next/font/google";`;

    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus(snippet);
    }
  };

  const activeLabel =
    config.paired && config.brandFont !== config.bodyFont
      ? `${config.brandFont} / ${config.bodyFont}`
      : config.bodyFont;

  return (
    <div className="fixed right-4 bottom-4 z-50">
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={popoverId}
        popoverTargetAction="toggle"
        aria-controls={popoverId}
        aria-expanded={open}
        onClick={handleToggleFallback}
        className="bg-inverse-surface text-inverse-on-surface text-label-large border-outline-variant/40 flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 shadow-lg transition-transform [anchor-name:--dev-font-trigger] hover:scale-[1.02]"
      >
        <span
          aria-hidden="true"
          className="bg-inverse-primary text-on-primary-container rounded-full px-2 py-0.5 text-xs font-bold"
        >
          Aa
        </span>
        <span className="max-w-[14rem] truncate">Font: {activeLabel}</span>
      </button>

      <div
        ref={panelRef}
        id={popoverId}
        {...({ popover: "auto" } as Record<string, string>)}
        className={cn(
          "bg-surface-container-low text-on-surface border-outline-variant fixed inset-auto right-4 bottom-20 m-0 hidden max-h-[calc(100dvh-6.5rem)] w-[min(92dvw,25rem)] flex-col gap-4 overflow-auto rounded-2xl border p-4 shadow-xl [inset-block-end:anchor(--dev-font-trigger_top)]",
          "mb-3 data-[fallback-open=true]:flex [&:popover-open]:flex",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-title-medium font-semibold">Dev Font Tester</p>
            <p className="text-body-small text-on-surface-variant">
              Preview Google Fonts live across headings, body, and MD3 tokens.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void applyAndPersist({
                brandFont: "Roboto",
                bodyFont: "Roboto",
                paired: false,
              })
            }
            className="text-label-medium text-primary hover:bg-primary/10 min-h-8 cursor-pointer rounded-full px-3 py-1 font-medium"
          >
            Reset
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            id={pairedId}
            type="checkbox"
            checked={config.paired}
            onChange={(e) => {
              const nextPaired = e.target.checked;
              if (!nextPaired) {
                void applyAndPersist({
                  brandFont: config.bodyFont,
                  bodyFont: config.bodyFont,
                  paired: false,
                });
              } else {
                setConfig((prev) => ({ ...prev, paired: true }));
              }
            }}
            className="accent-primary h-4 w-4 cursor-pointer"
          />
          <label
            htmlFor={pairedId}
            className="text-body-medium cursor-pointer select-none"
          >
            Separate headings &amp; body fonts
          </label>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {config.paired && (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={brandInputId}
                className="text-label-medium text-on-surface-variant"
              >
                Headings / Display Google Font
              </label>
              <input
                id={brandInputId}
                type="text"
                list={datalistId}
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder="e.g. Space Grotesk"
                className="border-outline bg-surface text-on-surface min-h-11 rounded-xl border px-3 py-2 text-base"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label
              htmlFor={bodyInputId}
              className="text-label-medium text-on-surface-variant"
            >
              {config.paired
                ? "Body / UI Google Font"
                : "Google Font name (e.g. Plus Jakarta Sans)"}
            </label>
            <div className="flex gap-2">
              <input
                id={bodyInputId}
                type="text"
                list={datalistId}
                value={bodyInput}
                onChange={(e) => setBodyInput(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder="Type any Google Font…"
                className="border-outline bg-surface text-on-surface min-h-11 min-w-0 flex-1 rounded-xl border px-3 py-2 text-base"
              />
              <button
                type="submit"
                className="bg-primary text-on-primary text-label-large min-h-11 shrink-0 cursor-pointer rounded-xl px-4 py-2 font-medium hover:opacity-90"
              >
                Apply
              </button>
            </div>
          </div>

          <datalist id={datalistId}>
            {FONT_PRESETS.map((font) => (
              <option key={font.name} value={font.name} />
            ))}
          </datalist>
        </form>

        <div className="flex flex-col gap-2">
          <p className="text-label-medium text-on-surface-variant">
            {config.paired ? "Quick presets (Body font)" : "Quick presets"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {FONT_PRESETS.map((preset) => {
              const isSelected = config.paired
                ? config.bodyFont === preset.name
                : config.bodyFont === preset.name &&
                  config.brandFont === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handlePresetClick(preset.name)}
                  className={cn(
                    "text-label-medium min-h-8 cursor-pointer rounded-full border px-3 py-1 transition-colors",
                    isSelected
                      ? "bg-secondary-container text-on-secondary-container border-primary font-semibold"
                      : "bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container",
                  )}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-outline-variant/60 flex items-center justify-between gap-2 border-t pt-3">
          <p
            role="status"
            aria-live="polite"
            className="text-label-small text-on-surface-variant min-w-0 flex-1 truncate"
          >
            {status || `Current: ${activeLabel}`}
          </p>
          <button
            type="button"
            onClick={() => void handleCopySnippet()}
            className="border-outline-variant text-label-medium text-on-surface hover:bg-surface-container min-h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 py-1"
          >
            {copied ? "Copied!" : "Copy next/font"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DevFontSwitcher;
