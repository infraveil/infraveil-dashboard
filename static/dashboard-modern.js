(function () {
  "use strict";

  const NAV_ICONS = {
    fleet: "layout-dashboard", releases: "git-branch", observability: "activity", gateway: "network", workspace: "settings",
    command: "command",
    runtime: "server-cog",
    monitoring: "activity",
    policy: "shield-check",
    resources: "book-open",
  };

  const SEARCH_ALIASES = [
    { label: "Uptime, SLO and error budgets", detail: "External HTTPS checks and measurement coverage", view: "reliability", icon: "activity" },
    { label: "Protected Workloads", detail: document.getElementById("starter-boundary") ? "Starter isolation and SSH checks" : "VM boundaries, containment and host setup", view: "protected-workloads", icon: "shield-check" },
    { label: "Passkeys and security keys", detail: "Authentication settings", view: "auth-settings", target: "settings-auth-panel", icon: "key-round", settings: "authentication" },
    { label: "Backup passkey", detail: "Verify and manage your sign-in keys", view: "auth-settings", target: "settings-passkey-list", icon: "lock-keyhole", settings: "authentication" },
    { label: "Windows Hello and passkeys", detail: "Authentication settings", view: "auth-settings", target: "settings-webauthn-status", icon: "fingerprint", settings: "authentication" },
    { label: "Proof packet", detail: "Runtime reports", view: "auth-settings", target: "settings-trust-panel", icon: "receipt-text", settings: "trust" },
    { label: "Dashboard appearance", detail: "Theme, colors, density, and motion", view: "auth-settings", target: "settings-appearance-panel", icon: "palette", settings: "appearance" },
    { label: "Export workspace data", detail: "Account data", view: "export-data", icon: "archive" },
    { label: "Billing and invoices", detail: "Account", view: "billing", icon: "credit-card" },
    { label: "Integrations", detail: "Edge integrations", view: "integrations", icon: "plug-zap" },
  ];

const themeWorkspace=typeof window==='object'?window.ivWorkspace:null
  const themeSuffix=typeof document==='object'&&document.body?.classList?.contains('iv-signed')&&themeWorkspace?.id&&themeWorkspace.context?.actor_id
    ? '.'+JSON.stringify([themeWorkspace.id,themeWorkspace.context.actor_id]):''
  const THEME_STORAGE_KEY='infraveil-dashboard-theme-config'+themeSuffix
  const THEME_SCOPE_KEY='infraveil-dashboard-theme-scope'+themeSuffix
  const THEME_MODE_KEY='infraveil-dashboard-theme'+themeSuffix
  const THEME_APPEARANCE_KEY='infraveil.enterprise.appearance'+themeSuffix
  if(themeSuffix)try {
    for(const key of [THEME_STORAGE_KEY,THEME_SCOPE_KEY,THEME_MODE_KEY,THEME_APPEARANCE_KEY]) {
      const prior=localStorage.getItem(key.slice(0,-themeSuffix.length))
      if(prior!==null&&localStorage.getItem(key)===null)localStorage.setItem(key,prior)
    }
  }catch{}
  const BETA_NOTICE_STORAGE_KEY = "infraveil-beta-notice-v1";
  const THEME_TOKEN_DEFS = [
    { key: "page", label: "Page", group: "Surfaces", css: ["--bg-body"] },
    { key: "panel", label: "Panel", group: "Surfaces", css: ["--panel-bg", "--panel-solid", "--menu-bg"] },
    { key: "raised", label: "Raised panel", group: "Surfaces", css: ["--surface-raised"] },
    { key: "mutedSurface", label: "Muted surface", group: "Surfaces", css: ["--surface-muted", "--table-stripe"] },
    { key: "hoverSurface", label: "Hover surface", group: "Surfaces", css: ["--surface-hover", "--nav-hover"] },
    { key: "input", label: "Input", group: "Surfaces", css: ["--input-bg"] },
    { key: "border", label: "Panel border", group: "Structure", css: ["--panel-border"] },
    { key: "inputBorder", label: "Input border", group: "Structure", css: ["--input-border", "--range-track"] },
    { key: "tableBorder", label: "Table divider", group: "Structure", css: ["--table-border"] },
    { key: "text", label: "Primary text", group: "Typography", css: ["--text-main"] },
    { key: "mutedText", label: "Muted text", group: "Typography", css: ["--text-muted", "--nav-label"] },
    { key: "subtleText", label: "Subtle text", group: "Typography", css: ["--text-subtle"] },
    { key: "accent", label: "Primary accent", group: "Interaction", css: ["--accent", "--chart-active", "--nav-active-border"] },
    { key: "accentText", label: "Text on accent", group: "Interaction", css: ["--accent-contrast"] },
    { key: "selection", label: "Selected surface", group: "Interaction", css: ["--nav-active-bg"] },
    { key: "focus", label: "Focus ring", group: "Interaction", css: ["--focus-color"] },
    { key: "healthy", label: "Healthy", group: "Signals", css: ["--signal-healthy"] },
    { key: "warning", label: "Warning", group: "Signals", css: ["--signal-warning"] },
    { key: "critical", label: "Critical", group: "Signals", css: ["--signal-critical"] },
    { key: "info", label: "Information", group: "Signals", css: ["--signal-info"] },
    { key: "chartOne", label: "Chart series 1", group: "Charts", css: ["--chart-one"] },
    { key: "chartTwo", label: "Chart series 2", group: "Charts", css: ["--chart-two"] },
    { key: "chartThree", label: "Chart series 3", group: "Charts", css: ["--chart-three"] },
    { key: "chartFour", label: "Chart series 4", group: "Charts", css: ["--chart-four"] },
  ];

  // Migrate only the exact former default, never a named or custom theme.
  const PREVIOUS_ENTERPRISE_GRAY = { page: "#202020", panel: "#282828", raised: "#303030", mutedSurface: "#242424", hoverSurface: "#383838", input: "#1c1c1c", border: "#454545", inputBorder: "#686868", tableBorder: "#3c3c3c", text: "#f3f3f3", mutedText: "#c6c6c6", subtleText: "#a8a8a8", accent: "#2878ff", accentText: "#ffffff", selection: "#353535", focus: "#2878ff", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#2878ff", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" };

  const THEME_PRESETS = {
    light: {
      label: "Light", mode: "light",
      tokens: { page: "#f6f7f9", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#f6f8fb", hoverSurface: "#eef3f8", input: "#ffffff", border: "#d0d5dd", inputBorder: "#bfc7d1", tableBorder: "#e4e7ec", text: "#101828", mutedText: "#475467", subtleText: "#667085", accent: "#175cd3", accentText: "#ffffff", selection: "#eaf2ff", focus: "#2563eb", healthy: "#067647", warning: "#b54708", critical: "#b42318", info: "#175cd3", chartOne: "#2563eb", chartTwo: "#12b76a", chartThree: "#f79009", chartFour: "#7f56d9" },
    },
    dark: {
      label: "Enterprise black", mode: "dark",
      tokens: { page: "#000000", panel: "#000000", raised: "#000000", mutedSurface: "#000000", hoverSurface: "#000000", input: "#000000", border: "#262626", inputBorder: "#686868", tableBorder: "#262626", text: "#f3f3f3", mutedText: "#b5b5b5", subtleText: "#858585", accent: "#2878ff", accentText: "#ffffff", selection: "#000000", focus: "#2878ff", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#2878ff", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" },
    },
  };

  const PREVIOUS_DEFAULT_DARK = { page: "#000000", panel: "#07080a", raised: "#0a0c10", mutedSurface: "#080a0d", hoverSurface: "#12151b", input: "#040507", border: "#343437", inputBorder: "#45454a", tableBorder: "#303033", text: "#f1f1f2", mutedText: "#b9b9be", subtleText: "#8d8d94", accent: "#6f92ff", accentText: "#08101f", selection: "#101827", focus: "#6f92ff", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#6f92ff", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" };
  const PREVIOUS_GRAPHITE_DARK = { ...PREVIOUS_DEFAULT_DARK, page: "#101011", panel: "#19191b", raised: "#1d1d1f", mutedSurface: "#202023", hoverSurface: "#29292c", input: "#141415", selection: "#29292c" };
  const PREVIOUS_NEUTRAL_DARK = { page: "#000000", panel: "#080808", raised: "#101010", mutedSurface: "#0c0c0c", hoverSurface: "#181818", input: "#050505", border: "#343434", inputBorder: "#454545", tableBorder: "#303030", text: "#f1f1f1", mutedText: "#b9b9b9", subtleText: "#8d8d8d", accent: "#e5e5e5", accentText: "#111111", selection: "#202020", focus: "#e5e5e5", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#e5e5e5", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" };
  const PREVIOUS_ENTERPRISE_DARK = { page: "#000000", panel: "#000000", raised: "#080a0d", mutedSurface: "#06080a", hoverSurface: "#111418", input: "#030507", border: "#282f37", inputBorder: "#3a434f", tableBorder: "#1b2027", text: "#f4f6f8", mutedText: "#b4bdc8", subtleText: "#949eac", accent: "#2878ff", accentText: "#ffffff", selection: "#0b1930", focus: "#74a8ff", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#2878ff", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" };

  const PREVIOUS_BLACK_DARK = { page: "#000000", panel: "#000000", raised: "#000000", mutedSurface: "#000000", hoverSurface: "#000000", input: "#000000", border: "#262626", inputBorder: "#333333", tableBorder: "#262626", text: "#f3f3f3", mutedText: "#b5b5b5", subtleText: "#858585", accent: "#2878ff", accentText: "#ffffff", selection: "#000000", focus: "#2878ff", healthy: "#75e0b2", warning: "#f7c66f", critical: "#ff9b92", info: "#9bb7ff", chartOne: "#2878ff", chartTwo: "#32d6a0", chartThree: "#f7b955", chartFour: "#b69cff" };
  const PREVIOUS_CHARCOAL_DARK = { ...PREVIOUS_BLACK_DARK, panel: "#080808", raised: "#0e0e0e", mutedSurface: "#0e0e0e", hoverSurface: "#141414", input: "#080808", selection: "#141414" };

  const THEME_LIBRARY = {
    cloud: {
      label: "Cloud", mode: "light",
      tokens: { ...THEME_PRESETS.light.tokens, page: "#f6f8fb", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#f1f4f8", hoverSurface: "#e8eef6", input: "#ffffff", border: "#ccd5e0", inputBorder: "#aebccc", tableBorder: "#dce3eb", text: "#142033", mutedText: "#4b5d73", subtleText: "#6d7d91", accent: "#1d4ed8", selection: "#e2eaff", focus: "#2563eb", info: "#1d4ed8", chartOne: "#1d4ed8", chartTwo: "#0f9f76", chartThree: "#d97706", chartFour: "#7c3aed" },
    },
    porcelain: {
      label: "Porcelain", mode: "light",
      tokens: { ...THEME_PRESETS.light.tokens, page: "#f5f5f7", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#f0f0f3", hoverSurface: "#e8e8ed", input: "#ffffff", border: "#d1d1d8", inputBorder: "#b5b5bf", tableBorder: "#e0e0e5", text: "#18181b", mutedText: "#52525b", subtleText: "#71717a", accent: "#6d28d9", selection: "#ede9fe", focus: "#7c3aed", healthy: "#047857", warning: "#a16207", critical: "#b91c1c", info: "#5b21b6", chartOne: "#6d28d9", chartTwo: "#0891b2", chartThree: "#db2777", chartFour: "#4f46e5" },
    },
    glacier: {
      label: "Glacier", mode: "light",
      tokens: { ...THEME_PRESETS.light.tokens, page: "#f1f7fa", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#eaf3f7", hoverSurface: "#deedf3", input: "#ffffff", border: "#c5d7df", inputBorder: "#9eb8c4", tableBorder: "#d5e3e9", text: "#102a36", mutedText: "#435f6c", subtleText: "#637d88", accent: "#0369a1", selection: "#dff2ff", focus: "#0284c7", healthy: "#047857", warning: "#a16207", critical: "#b42318", info: "#0369a1", chartOne: "#0284c7", chartTwo: "#0d9488", chartThree: "#ca8a04", chartFour: "#7c3aed" },
    },
    mint: {
      label: "Mint", mode: "light",
      tokens: { ...THEME_PRESETS.light.tokens, page: "#f2f8f5", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#eaf4ef", hoverSurface: "#deede5", input: "#ffffff", border: "#c8d9cf", inputBorder: "#a5bdae", tableBorder: "#d7e4dc", text: "#15261d", mutedText: "#496256", subtleText: "#698075", accent: "#047857", selection: "#d9f4e6", focus: "#059669", healthy: "#047857", warning: "#a16207", critical: "#b42318", info: "#0f766e", chartOne: "#059669", chartTwo: "#2563eb", chartThree: "#d97706", chartFour: "#9333ea" },
    },
    signal: {
      label: "Signal", mode: "light",
      tokens: { ...THEME_PRESETS.light.tokens, page: "#f7f7f8", panel: "#ffffff", raised: "#ffffff", mutedSurface: "#f1f1f2", hoverSurface: "#e9e9eb", input: "#ffffff", border: "#d3d3d8", inputBorder: "#b6b6be", tableBorder: "#e2e2e6", text: "#1c1917", mutedText: "#57534e", subtleText: "#78716c", accent: "#c2410c", selection: "#ffeadf", focus: "#ea580c", healthy: "#15803d", warning: "#a16207", critical: "#b91c1c", info: "#1d4ed8", chartOne: "#ea580c", chartTwo: "#2563eb", chartThree: "#16a34a", chartFour: "#9333ea" },
    },
    midnight: {
      label: "Midnight", mode: "dark",
      tokens: { ...THEME_PRESETS.dark.tokens, page: "#090d18", panel: "#111827", raised: "#172033", mutedSurface: "#182235", hoverSurface: "#202c43", input: "#0d1422", border: "#2c3a52", inputBorder: "#41516d", tableBorder: "#26344a", text: "#f2f5fb", mutedText: "#b7c2d5", subtleText: "#8795ad", accent: "#7c9cff", accentText: "#071126", selection: "#202e52", focus: "#8aa7ff", healthy: "#67d7ad", warning: "#f3c66b", critical: "#ff9188", info: "#8eb6ff", chartOne: "#7c9cff", chartTwo: "#36cfa0", chartThree: "#f0b84b", chartFour: "#cf8cff" },
    },
    black: {
      label: "Black", mode: "dark",
      tokens: { ...THEME_PRESETS.dark.tokens, page: "#050506", panel: "#101012", raised: "#17171a", mutedSurface: "#1b1b1e", hoverSurface: "#242428", input: "#0a0a0c", border: "#303034", inputBorder: "#494950", tableBorder: "#28282c", text: "#f7f7f8", mutedText: "#c4c4ca", subtleText: "#92929a", accent: "#a78bfa", accentText: "#120b22", selection: "#29213d", focus: "#b59cff", healthy: "#6ee7b7", warning: "#fde68a", critical: "#fca5a5", info: "#93c5fd", chartOne: "#a78bfa", chartTwo: "#5eead4", chartThree: "#fbbf24", chartFour: "#f472b6" },
    },
    graphite: {
      label: "Graphite", mode: "dark",
      // An explicitly selected named theme keeps its established inherited colors.
      tokens: { ...PREVIOUS_ENTERPRISE_DARK, page: "#101011", panel: "#19191b", raised: "#1d1d1f", mutedSurface: "#202023", hoverSurface: "#29292c", input: "#141415", selection: "#29292c" },
    },
    aurora: {
      label: "Aurora", mode: "dark",
      tokens: { ...THEME_PRESETS.dark.tokens, page: "#091311", panel: "#111e1b", raised: "#172723", mutedSurface: "#1a2b27", hoverSurface: "#223732", input: "#0d1715", border: "#2d4841", inputBorder: "#41645a", tableBorder: "#263d37", text: "#effbf7", mutedText: "#b7d1c8", subtleText: "#84a79b", accent: "#2dd4bf", accentText: "#05201c", selection: "#183d37", focus: "#5eead4", healthy: "#6ee7b7", warning: "#fcd34d", critical: "#fb8f87", info: "#7dd3fc", chartOne: "#2dd4bf", chartTwo: "#60a5fa", chartThree: "#fbbf24", chartFour: "#c084fc" },
    },
    nocturne: {
      label: "Nocturne", mode: "dark",
      tokens: { ...THEME_PRESETS.dark.tokens, page: "#130d18", panel: "#1d1424", raised: "#261a2e", mutedSurface: "#291d32", hoverSurface: "#352440", input: "#180f1e", border: "#44304f", inputBorder: "#60416f", tableBorder: "#382843", text: "#fbf4ff", mutedText: "#d2bddb", subtleText: "#a58daf", accent: "#e879f9", accentText: "#26052d", selection: "#45204d", focus: "#f0abfc", healthy: "#6ee7b7", warning: "#fcd34d", critical: "#fda4af", info: "#93c5fd", chartOne: "#e879f9", chartTwo: "#60a5fa", chartThree: "#34d399", chartFour: "#fbbf24" },
    },
  };

  let activeThemeConfig = null;
  let activeThemeScope = localStorage.getItem(THEME_SCOPE_KEY) === "workspace" ? "workspace" : "personal";
  const themeDrafts = {};
  let themeRead = 0, themeLoading = false, workspaceThemeSaving = false;
  let themeTokenFrame = 0;
  let pendingThemeTokenUpdates = {};

  function closeFeatureGuide(options) { window.ivWorkspaceTour?.close(options?.restoreFocus !== false); }
  window.ivOpenFeatureGuide = view => window.ivWorkspaceTour?.open(view);

  function icon(name, className) {
    const node = document.createElement("i");
    node.setAttribute("data-lucide", name);
    node.className = className || "w-4 h-4";
    return node;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function buildBetaNotice() {
    if (document.getElementById("dashboard-loader")?.dataset.incomplete) return;
    if (document.getElementById("iv-beta-notice")) return;
    try {
      if (localStorage.getItem(BETA_NOTICE_STORAGE_KEY) === "acknowledged") return;
    } catch (_) {
      // Storage may be unavailable in hardened browsers; the notice can still be shown.
    }

    const previousFocus = document.activeElement;
    const notice = document.createElement("dialog");
    notice.id = "iv-beta-notice";
    notice.className = "iv-beta-notice";
    notice.setAttribute("role", "dialog");
    notice.setAttribute("aria-modal", "true");
    notice.setAttribute("aria-labelledby", "iv-beta-notice-title");
    notice.setAttribute("aria-describedby", "iv-beta-notice-copy");
    notice.innerHTML = `
      <section class="iv-beta-notice-card iv-modal-card">
        <div class="iv-modal-header">
          <span class="iv-modal-icon"><i data-lucide="flask-conical"></i></span>
          <div>
            <span class="iv-modal-eyebrow">Beta software</span>
            <h3 id="iv-beta-notice-title">Infraveil is currently in beta</h3>
            <p id="iv-beta-notice-copy">Infraveil is functional and actively being tested, but it is not perfect. Features, interfaces, and behavior may change, and defects may still occur.</p>
          </div>
        </div>
        <div class="iv-modal-callout iv-beta-notice-callout">
          <i data-lucide="shield-alert"></i>
          <div>
            <strong>Use appropriate safeguards</strong>
            <span>Keep independent backups and validate critical operations in your own environment before relying on them in production.</span>
          </div>
        </div>
        <div class="iv-modal-actions">
          <button type="button" class="btn-primary iv-beta-notice-accept">I understand</button>
        </div>
      </section>`;

    const accept = notice.querySelector(".iv-beta-notice-accept");
    // This one-time notice records only the explicit acknowledgment.
    notice.addEventListener("cancel", event => event.preventDefault());
    notice.addEventListener("keydown", event => {
      if (event.key === "Tab") {
        event.preventDefault();
        accept.focus();
      }
    });
    accept.addEventListener("click", () => {
      try { localStorage.setItem(BETA_NOTICE_STORAGE_KEY, "acknowledged"); } catch (_) {}
      notice.close();
      notice.remove();
      document.documentElement.classList.remove("iv-beta-notice-open");
      if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) previousFocus.focus();
      else {
        window.ivWorkspaceTour?.skipWelcome();
      }
    });
    document.body.appendChild(notice);
    notice.showModal();
    document.documentElement.classList.add("iv-beta-notice-open");
    refreshIcons();
    window.setTimeout(() => accept.focus(), 0);
  }

  function presetTheme(name) {
    const catalog = { ...THEME_PRESETS, ...THEME_LIBRARY };
    const key = catalog[name] ? name : "light";
    const preset = catalog[key];
    return { version: 1, preset: key, mode: preset.mode, density: "comfortable", radius: 10, reduceMotion: false, tokens: { ...preset.tokens } };
  }

  function changePalette(palette, current = activeThemeConfig) {
    if (!current) return palette;
    return {...palette, density:current.density, radius:current.radius, reduceMotion:current.reduceMotion};
  }

  function normalizeThemeConfig(value, fallbackName) {
    const fallback = presetTheme(fallbackName || "light");
    if (!value || typeof value !== "object") return fallback;
    const mode = value.mode === "dark" ? "dark" : "light";
    const catalog = { ...THEME_PRESETS, ...THEME_LIBRARY };
    const baseName = catalog[value.preset] ? value.preset : mode === "dark" ? "dark" : "light";
    const base = presetTheme(baseName);
    const tokens = { ...base.tokens };
    // Migrate only exact former defaults; preserve custom colors and all geometry.
    const previousDefaultDark = value.preset === "dark" && value.tokens &&
      [PREVIOUS_ENTERPRISE_GRAY, PREVIOUS_DEFAULT_DARK, PREVIOUS_GRAPHITE_DARK, PREVIOUS_NEUTRAL_DARK, PREVIOUS_ENTERPRISE_DARK, PREVIOUS_CHARCOAL_DARK, PREVIOUS_BLACK_DARK, THEME_LIBRARY.graphite.tokens].some((palette) =>
        THEME_TOKEN_DEFS.every(({ key }) => String(value.tokens[key]).toLowerCase() === palette[key]));
    Object.entries(previousDefaultDark ? {} : value.tokens || {}).forEach(([key, color]) => {
      if (THEME_TOKEN_DEFS.some((item) => item.key === key) && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(String(color))) tokens[key] = String(color).toLowerCase();
    });
    const preset = catalog[value.preset] ? value.preset : "custom";
    return { version: 1, preset, mode, density: value.density === "compact" ? "compact" : "comfortable", radius: Math.max(4, Math.min(16, Number(value.radius) || 10)), reduceMotion: !!value.reduceMotion, tokens };
  }

  function updateThemeToggle() {
    const button = document.getElementById("iv-theme-toggle");
    if (button) {
      const mode = document.documentElement.dataset.theme || "light";
      button.setAttribute("aria-label", mode === "dark" ? "Use light theme" : "Use dark theme");
      button.innerHTML = "";
      button.appendChild(icon(mode === "dark" ? "sun" : "moon", "w-[17px] h-[17px]"));
      refreshIcons();
    }
  }

  function applyThemeConfig(value, options) {
    const config = normalizeThemeConfig(value, value?.mode === "dark" ? "dark" : "light");
    if (themeTokenFrame) {
      cancelAnimationFrame(themeTokenFrame);
      themeTokenFrame = 0;
      pendingThemeTokenUpdates = {};
    }
    activeThemeConfig = config;
    if (!themeDrafts.personal) themeDrafts.personal = config;
    const root = document.documentElement;
    if (root.dataset.theme !== config.mode && root.classList) {
      root.classList.add("iv-theme-switching");
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("iv-theme-switching")));
    }
    root.dataset.theme = config.mode;
    if (root.toggleAttribute) root.toggleAttribute("data-northstar-black",
      config.preset==="dark" && config.tokens.page==="#000000" && config.mode==="dark");
    root.dataset.density = config.density;
    const personalMotion = activeThemeScope === "workspace" && themeDrafts.personal?.reduceMotion;
    root.dataset.reducedMotion = config.reduceMotion || personalMotion ? "true" : "false";
    root.style.setProperty("--radius-sm", `${Math.max(4, config.radius - 2)}px`);
    root.style.setProperty("--radius-md", `${config.radius}px`);
    root.style.setProperty("--radius-lg", `${Math.min(20, config.radius + 2)}px`);
    THEME_TOKEN_DEFS.forEach((definition) => definition.css.forEach((property) => root.style.setProperty(property, config.tokens[definition.key])));
    root.style.setProperty("--focus-ring", `color-mix(in srgb, ${config.tokens.focus} 28%, transparent)`);
    root.style.setProperty("--accent-glow", `color-mix(in srgb, ${config.tokens.accent} 16%, transparent)`);
    root.style.setProperty("--chart-color", `color-mix(in srgb, ${config.tokens.chartOne} 16%, transparent)`);
    root.style.setProperty("--range-thumb-border", config.tokens.page);
    if (options?.persist) {
      localStorage.setItem(THEME_MODE_KEY, config.mode);
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config));
    }
    updateThemeToggle();
    syncThemeEditor();
    window.dispatchEvent(new CustomEvent("infraveil:themechange", { detail: config }));
    return config;
  }

  function setTheme(theme) {
    flushThemeUpdates();
    const invalid = document.querySelector('#settings-appearance-panel [data-theme-hex][aria-invalid="true"]');
    if (invalid && activeThemeScope === "workspace") {
      invalid.closest("details")?.setAttribute("open","");
      invalid.focus();
      return;
    }
    const personal = activeThemeScope === "workspace" ? themeDrafts.personal : activeThemeConfig;
    if (activeThemeScope === "workspace") {
      if (!themeLoading) themeDrafts.workspace = activeThemeConfig;
      activeThemeScope = "personal";
      localStorage.setItem(THEME_SCOPE_KEY, "personal");
      themeLoading = false;
      ++themeRead;
    }
    const mode = theme === "dark" ? "dark" : "light";
    // Keep each saved personal palette when the header switches light and dark.
    // Never persist an unsaved workspace preview in the personal slot.
    let palette = presetTheme(mode);
    try {
      const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY));
      if (["light","dark"].includes(saved?.mode)) localStorage.setItem(THEME_STORAGE_KEY + "." + saved.mode, JSON.stringify(saved));
      const previous = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY + "." + mode));
      if (previous?.mode === mode) palette = previous;
    } catch (_) { /* A malformed saved palette falls back to the selected preset. */ }
    localStorage.setItem(THEME_APPEARANCE_KEY, mode);
    applyThemeConfig(changePalette(palette,personal), { persist: true });
    setThemeStatus(mode === "dark" ? "Personal dark theme selected" : "Personal light theme selected");
  }

  function initializeTheme() {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "null"); } catch (_) { stored = null; }
    const appearance = localStorage.getItem(THEME_APPEARANCE_KEY);
    const fallback = appearance === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : appearance === "light" || appearance === "dark" ? appearance
      : localStorage.getItem(THEME_MODE_KEY) === "light" ? "light" : "dark";
    const basic = !stored || ["light","dark"].includes(stored.preset);
    const initial = appearance && basic ? {
      ...presetTheme(fallback), density: stored?.density, radius: stored?.radius, reduceMotion: stored?.reduceMotion,
    } : stored || presetTheme(fallback);
    applyThemeConfig(initial, { persist: false });
    if (activeThemeScope === "workspace") {
      if (document.body.classList.contains("iv-signed")) document.documentElement.dataset.reducedMotion="true";
      loadWorkspaceTheme(true);
    }
  }

  function updateSidebarToggle() {
    const sidebar = document.querySelector(".dashboard-sidebar");
    const button = document.getElementById("iv-sidebar-toggle");
    if (!sidebar || !button) return;
    const expanded = sidebar.dataset.expanded === "true";
    button.setAttribute("aria-pressed", expanded ? "true" : "false");
    button.setAttribute("aria-label", expanded ? "Collapse sidebar" : "Expand sidebar");
    button.title = expanded ? "Collapse sidebar" : "Expand sidebar";
    button.innerHTML = "";
    button.appendChild(icon(expanded ? "panel-left-close" : "panel-left-open", "w-[17px] h-[17px]"));
    refreshIcons();
  }

  function closeNavGroups(sidebar) {
    sidebar.querySelectorAll(".iv-nav-group[data-open='true']").forEach(group => {
      group.dataset.open = "false";
      group.querySelector(".iv-nav-trigger").setAttribute("aria-expanded", "false");
      group.querySelector(".iv-nav-flyout").inert = true;
    });
  }

  function setSidebarPinned(pinned) {
    const sidebar = document.querySelector(".dashboard-sidebar");
    if (!sidebar) return;
    if (!pinned) closeNavGroups(sidebar);
    sidebar.dataset.pinned = pinned ? "true" : "false";
    sidebar.dataset.expanded = pinned ? "true" : "false";
    localStorage.setItem("infraveil-sidebar-expanded", pinned ? "1" : "0");
    updateSidebarToggle();
  }

  function buildNavigation() {
    const sidebar = document.querySelector(".dashboard-sidebar");
    const navHost = sidebar && sidebar.querySelector(":scope > .flex-1");
    if (!navHost || navHost.dataset.modernized) return;
    navHost.dataset.modernized = "true";
    const pinned = localStorage.getItem("infraveil-sidebar-expanded") !== "0";
    sidebar.dataset.pinned = pinned ? "true" : "false";
    sidebar.dataset.expanded = pinned ? "true" : "false";
    const mobileSidebar = window.matchMedia("(max-width: 860px)");
    const mobileToggle = document.querySelector(".mobile-menu-button");
    if (mobileToggle) {
      if (!sidebar.id) sidebar.id = "dashboard-sidebar";
      mobileToggle.setAttribute("aria-controls", sidebar.id);
      const closeDrawer = sidebar.querySelector(".iv-drawer-close");
      closeDrawer?.addEventListener("click", () => {
        window.toggleMobileNav(false);
        mobileToggle.inert = false;
        mobileToggle.focus({preventScroll:true});
      });
      const syncMobileToggle = () => {
        const open = document.body.classList.contains("mobile-nav-open");
        if (!mobileSidebar.matches && open) { window.toggleMobileNav(false); return; }
        mobileToggle.setAttribute("aria-expanded", String(open));
        mobileToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        sidebar.inert = mobileSidebar.matches && !open;
        if (closeDrawer) {
          const wasOnToggle = document.activeElement === mobileToggle;
          mobileToggle.inert = mobileSidebar.matches && open;
          closeDrawer.hidden = !mobileSidebar.matches || !open;
          if (wasOnToggle && !closeDrawer.hidden) closeDrawer.focus({preventScroll:true});
        }
      };
      mobileSidebar.addEventListener("change", syncMobileToggle);
      syncMobileToggle();
      new MutationObserver(syncMobileToggle).observe(document.body, {
        attributes: true, attributeFilter: ["class"],
      });
    }

    Array.from(navHost.children).forEach((group) => {
      const fleet = group.matches("nav.desk-primary-nav");
      const nav = fleet ? group : group.querySelector(":scope > nav");
      const name = fleet ? "Fleet overview" : group.querySelector(":scope > div")?.textContent.trim();
      if (!nav || !name) return;
      if (!Array.from(nav.querySelectorAll(".nav-item")).some(item => !item.hidden)) {
        group.hidden = true;
        return;
      }
      const key = fleet ? "fleet" : name.toLowerCase();
      if (fleet) {
        // Keep the native destinations and their handlers when enhancing the top-level list.
        group = document.createElement("div");
        nav.replaceWith(group);
        nav.classList.remove("desk-primary-nav");
        nav.setAttribute("aria-label", name);
        const overview = nav.querySelector("#nav-overview");
        const overviewLabel = document.querySelector("#view-overview.iv-overview-review") ? "Fleet overview" : "Fleet map";
        overview.setAttribute("aria-label", overviewLabel);
        overview.title = overviewLabel;
        overview.querySelector(".iv-primary-name").textContent = overviewLabel;
      }
      group.classList.add("iv-nav-group");
      group.dataset.navGroup = key;

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "iv-nav-trigger";
      trigger.setAttribute("aria-label", name);
      trigger.setAttribute("aria-expanded", "false");
      trigger.title = name;
      trigger.appendChild(icon(NAV_ICONS[key] || "circle-dot", "w-[18px] h-[18px]"));
      const triggerLabel = document.createElement("span");
      triggerLabel.className = "iv-nav-trigger-label";
      triggerLabel.textContent = name;
      trigger.appendChild(triggerLabel);
      trigger.appendChild(icon("chevron-down", "iv-nav-trigger-chevron w-4 h-4"));

      const flyout = document.createElement("div");
      flyout.className = "iv-nav-flyout";
      flyout.inert = true;
      flyout.id = `iv-nav-${key}`;
      trigger.setAttribute("aria-controls", flyout.id);
      const title = document.createElement("div");
      title.className = "iv-nav-flyout-title";
      title.textContent = name;
      flyout.appendChild(title);
      flyout.appendChild(nav);
      group.insertBefore(trigger, group.firstChild);
      group.appendChild(flyout);

      trigger.addEventListener("click", () => {
        const open = group.dataset.open === "true";
        closeNavGroups(sidebar);
        if (!open) {
          group.dataset.open = "true";
          trigger.setAttribute("aria-expanded", "true");
          flyout.inert = false;
        }
        if (window.innerWidth > 860 && sidebar.dataset.pinned !== "true") {
          sidebar.dataset.expanded = open ? "false" : "true";
          updateSidebarToggle();
        }
      });
      nav.addEventListener("click", () => {
        if (window.innerWidth <= 860) {
          closeNavGroups(sidebar);
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (window.innerWidth <= 860 || sidebar.contains(event.target) || sidebar.dataset.pinned === "true") return;
      sidebar.dataset.expanded = "false";
      updateSidebarToggle();
      closeNavGroups(sidebar);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (window.innerWidth <= 860) {
        if (!document.body.classList.contains("mobile-nav-open")) return;
        // A dialog owns its Escape first; do not close navigation underneath it.
        if (document.querySelector(".iv-modal-overlay, #activeModal, #wh-modal:not(.hidden), #iv-feature-guide:not([hidden])")) return;
        window.toggleMobileNav(false);
        event.preventDefault();
        mobileToggle?.focus({ preventScroll: true });
        return;
      }
      if (sidebar.dataset.pinned !== "true") sidebar.dataset.expanded = "false";
      updateSidebarToggle();
      const focusedGroup = document.activeElement?.closest(".iv-nav-group[data-open='true']");
      closeNavGroups(sidebar);
      focusedGroup?.querySelector(".iv-nav-trigger")?.focus({preventScroll:true});
    });

    const observer = new MutationObserver(updateActiveNavGroup);
    sidebar.querySelectorAll(".nav-item").forEach((item) => {
      observer.observe(item, { attributes: true, attributeFilter: ["class"] });
    });
    updateActiveNavGroup();
  }

  function updateActiveNavGroup() {
    document.querySelectorAll(".iv-nav-group").forEach((group) => {
      group.dataset.active = group.querySelector(".nav-item.active") ? "true" : "false";
    });
  }

  function buildHeader() {
    const host = document.querySelector(".dashboard-main > header > div:last-child");
    if (!host || host.dataset.modernized) return;
    const mobileMenu = document.querySelector(".mobile-menu-button");
    if (mobileMenu) mobileMenu.setAttribute("aria-label", "Open navigation");
    host.dataset.modernized = "true";
    host.className = "iv-header-actions";

    const search = document.createElement("button");
    search.type = "button";
    search.className = "iv-command-button";
    search.setAttribute("aria-label", "Search dashboard");
    search.appendChild(icon("search", "w-4 h-4"));
    const text = document.createElement("span");
    text.textContent = "Search pages, settings, and actions";
    search.appendChild(text);
    const shortcut = document.createElement("kbd");
    shortcut.textContent = "Ctrl K";
    search.appendChild(shortcut);
    search.addEventListener("click", openCommandPalette);

    const sidebarToggle = document.createElement("button");
    sidebarToggle.type = "button";
    sidebarToggle.id = "iv-sidebar-toggle";
    sidebarToggle.className = "iv-icon-button iv-sidebar-toggle";
    sidebarToggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const sidebar = document.querySelector(".dashboard-sidebar");
      if (!sidebar) return;
      setSidebarPinned(sidebar.dataset.expanded !== "true");
    });

    const theme = document.createElement("button");
    theme.type = "button";
    theme.id = "iv-theme-toggle";
    theme.className = "iv-icon-button";
    theme.title = "Toggle theme";
    theme.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    };

    const fleetIndicator = document.createElement("div");
    fleetIndicator.id = "iv-global-fleet-scope";
    fleetIndicator.className = "iv-global-fleet-scope";
    fleetIndicator.title = "Data scope. Change it from Operations Home.";
    fleetIndicator.append(icon("crosshair", "w-3.5 h-3.5"), Object.assign(document.createElement("span"), { textContent: "Entire fleet" }));

    const headerItems = [sidebarToggle, search];
    if(!window.ivWorkspace||window.ivWorkspace.allowed("workspace.read"))headerItems.push(fleetIndicator);
    const learn = document.createElement("button"); learn.type = "button"; learn.className = "iv-demo-launcher";
    learn.setAttribute("aria-label", "Open workspace tour");
    if (window.ivWorkspace?.context?.role === "billing") {
      learn.title = "Billing-only tour · See your plan and capacity limits. Operational metrics and server logs are unavailable.";
      learn.setAttribute("aria-label", learn.title);
    }
    learn.append(icon("book-open", "w-4 h-4"), Object.assign(document.createElement("span"), { textContent: "Workspace tour" }));
    learn.addEventListener("click", () => window.ivOpenFeatureGuide([...document.querySelectorAll(".view-section")].find(view=>view.getClientRects().length)?.id.replace(/^view-/, "") || "overview"));
    headerItems.push(learn);
    headerItems.push(theme);
    const issues = document.createElement("button");
    issues.type = "button"; issues.id = "iv-issue-indicator"; issues.className = "iv-issue-indicator";
    issues.append(icon("bell", "w-4 h-4"), Object.assign(document.createElement("span"), {className: "iv-issue-label", textContent: "Checking health"}), Object.assign(document.createElement("span"), {className: "iv-issue-count", textContent: "…"}));
    issues.setAttribute("aria-label", "Checking fleet health");
    issues.setAttribute("aria-live", "polite");
    issues.addEventListener("click", () => {
      if (window.ivDesk?.openRecommendations?.()) return;
      window.switchView?.("incidents");
    });
    if(!window.ivWorkspace||window.ivWorkspace.allowed("workspace.read"))headerItems.push(issues);
    const aiAccess = document.getElementById("global-ai-access");
    if (aiAccess && (!window.ivWorkspace || window.ivWorkspace.allowed('mcp.self'))) { aiAccess.className = "iv-icon-button"; headerItems.push(aiAccess); }
    host.append(...headerItems);
    updateSidebarToggle();
    updateThemeToggle();
  }

  function demoGuideCanNavigate() {
    const access = window.APP_STATE || window.APP_CONFIG;
    return !window.ivDashboardAccess?.paused && !window.ivWorkspace?.stale &&
      !access?.workspace_locked && !access?.payment_required;
  }
  function closeDemoGuide(options) { window.ivWorkspaceTour?.close(options?.restoreFocus !== false); }

  let commandItems = [];
  let commandIndex = 0;
  let commandReturnFocus = null;

  function buildCommandPalette() {
    if (document.getElementById("iv-command-overlay")) return;
    const overlay = document.createElement("dialog");
    overlay.id = "iv-command-overlay";
    overlay.addEventListener("cancel", event => { event.preventDefault(); closeCommandPalette(); });
    overlay.className = "iv-command-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Dashboard search");
    overlay.innerHTML = `
      <div class="iv-command-palette">
        <div class="iv-command-input-wrap">
          <i data-lucide="search" class="w-5 h-5" style="color:var(--text-subtle)"></i>
          <input id="iv-command-input" class="iv-command-input" autocomplete="off" role="combobox" aria-label="Search available pages" aria-controls="iv-command-results" aria-expanded="true" aria-autocomplete="list" />
          <button type="button" class="iv-command-close" aria-label="Close search">Esc</button>
        </div>
        <div id="iv-command-results" class="iv-command-results" role="listbox"></div>
      </div>`;
    overlay.addEventListener("mousedown", (event) => {
      if (event.target === overlay) closeCommandPalette();
    });
    document.body.appendChild(overlay);
    const input = overlay.querySelector("#iv-command-input");
    const closeButton = overlay.querySelector(".iv-command-close");
    closeButton.onclick = closeCommandPalette;
    overlay.addEventListener("keydown", event => {
      if (event.key !== "Tab") return;
      event.preventDefault();
      (document.activeElement === input ? closeButton : input).focus();
    });
    input.addEventListener("input", () => {commandIndex = 0; searchCommands(input.value);});
    window.addEventListener("infraveil:workspace-stale", closeCommandPalette);
    input.addEventListener("keydown", handleCommandKeys);
    refreshIcons();
  }

  let searchController, searchTimer;
  function collectCommandItems() {
    const destinations = window.ivWorkspacePresentation?.destinations() || [];
    commandItems = destinations.map(item => {
      const aliases = SEARCH_ALIASES.filter(alias => alias.view === item.view && (!alias.settings || alias.settings === item.settings));
      return {...item, keywords: [item.aliases || "", ...aliases.map(a => a.label + " " + a.detail)].join(" ")};
    });
    if (destinations.some(item => item.view === "overview") && window.ivWorkspacePresentation?.openMap) {
      commandItems.push({view:"overview", label:"Fleet map", detail:"Overview", icon:"network", map:true});
    }
  }

  function searchCommands(value) {
    clearTimeout(searchTimer);
    searchController?.abort();
    const query = value.trim();
    const fleet = query && window.ivWorkspace?.canView("overview") && window.ivDesk?.findResources;
    renderCommandResults(value, [], fleet ? "Searching servers and workloads…" : "");
    if (!fleet) return;
    const controller = searchController = new AbortController();
    searchTimer = setTimeout(async () => {
      try {
        const found = await window.ivDesk.findResources(query, controller.signal);
        if (!controller.signal.aborted) renderCommandResults(value, found);
      } catch {
        if (!controller.signal.aborted) renderCommandResults(value, [], "Inventory search unavailable. Try again.");
      }
    }, 170);
  }

  function scoreItem(item, query) {
    const haystack = `${item.label} ${item.detail || ""} ${item.keywords || ""}`.toLowerCase();
    if (!query) return 1;
    if (item.primary && item.detail.toLowerCase() === query) return 14;
    if (item.label.toLowerCase().startsWith(query)) return 12;
    if (item.label.toLowerCase().includes(query)) return 8;
    const terms = query.split(/\s+/).filter(Boolean);
    return terms.every((term) => haystack.includes(term)) ? 4 : 0;
  }

  function renderCommandResults(value, entities = [], message = "") {
    const query = (value || "").trim().toLowerCase();
    const results = commandItems
      .map((item) => ({ item, score: scoreItem(item, query) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
      .slice(0, 16)
      .map((entry) => entry.item).concat(entities);
    commandIndex = Math.min(commandIndex, Math.max(0, results.length - 1));
    const host = document.getElementById("iv-command-results");
    const input = document.getElementById("iv-command-input");
    input.removeAttribute("aria-activedescendant");
    host.replaceChildren();
    if (!results.length && !message) {
      message = "No matching destination.";
      if (query && window.ivWorkspacePresentation?.searchInventory) {
        for (const [view, noun] of [["deployments","workloads"], ["launcher","servers"]]) {
          if (commandItems.some(item => item.view === view)) {
            results.push({view, label:"Search all " + noun, detail:"Edit this query in " + noun, inventory:value.trim()});
          }
        }
      }
    }
    results.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "iv-command-result";
      button.id = "iv-command-result-" + index;
      button.tabIndex = -1;
      if (index === commandIndex) input.setAttribute("aria-activedescendant", button.id);
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", index === commandIndex ? "true" : "false");
      const iconWrap = document.createElement("span");
      iconWrap.className = "iv-result-icon";
      iconWrap.appendChild(icon(item.icon || "arrow-right", "w-4 h-4"));
      const copy = document.createElement("span");
      const label = document.createElement("strong");
      label.textContent = item.label;
      const detail = document.createElement("small");
      detail.style.display = "block";
      detail.textContent = item.detail || "Dashboard";
      copy.append(label, detail);
      const go = document.createElement("small");
      go.textContent = "Open";
      button.append(iconWrap, copy, go);
      button.addEventListener("click", () => activateCommand(item));
      host.appendChild(button);
    });
    if (message) {
      const status = document.createElement("div");
      status.className = "iv-command-empty";
      status.setAttribute("role","status");
      status.textContent = message;
      host.append(status);
    }
    host.querySelector('[aria-selected="true"]')?.scrollIntoView({block:"nearest"});
    refreshIcons();
  }

  function activateCommand(item) {
    closeCommandPalette();
    if (window.ivWorkspace?.stale || !window.ivWorkspace?.canView(item.view)) return;
    if (item.map) return window.ivWorkspacePresentation.openMap();
    if (item.inventory) return window.ivWorkspacePresentation.searchInventory(item.view,item.inventory);
    if (item.entity) window.ivDesk.openScope(...item.entity);
    else window.switchView(item.view);
    if (item.settings) selectSettingsSection(item.settings);
    focusDestinationHeading();
  }

  function focusDestinationHeading() {
    requestAnimationFrame(() => {
      const page = document.getElementById("dashboard-page-scroll");
      if (!page || window.ivWorkspace?.stale || document.querySelector("dialog[open]")) return;
      const billing=page.querySelector("#view-billing.active .iv-local-nav [data-iv-local-key].active");
      if(billing){
        page.scrollTop=0;
        billing.focus({preventScroll:true});
        billing.scrollIntoView({block:"nearest"});
        return;
      }
      const title = page.querySelector(".ns-page-heading:not([hidden]) .ns-current, .view-section.active #desk-focus-title") || page.querySelector(".view-section.active");
      if (!title) return;
      page.scrollTop = 0;
      title.tabIndex = -1;
      title.focus({preventScroll:true});
    });
  }

  function handleCommandKeys(event) {
    const host = document.getElementById("iv-command-results");
    const buttons = Array.from(host.querySelectorAll(".iv-command-result"));
    if (event.key === "Escape") { event.preventDefault(); return closeCommandPalette(); }
    if (!buttons.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      commandIndex = (commandIndex + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      buttons.forEach((button, index) => button.setAttribute("aria-selected", index === commandIndex ? "true" : "false"));
      event.currentTarget.setAttribute("aria-activedescendant", buttons[commandIndex].id);
      buttons[commandIndex].scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      buttons[commandIndex]?.click();
    }
  }

  function openCommandPalette() {
    if (window.ivWorkspace?.stale || document.querySelector("dialog[open]")) return;
    if (document.body.classList.contains("mobile-nav-open")) window.toggleMobileNav(false);
    window.ivCloseUserMenu?.();
    window.ivCloseGuides?.();
    collectCommandItems();
    const overlay = document.getElementById("iv-command-overlay");
    if (overlay.dataset.open !== "true") commandReturnFocus = document.activeElement;
    overlay.dataset.open = "true";
    overlay.showModal();
    const input = document.getElementById("iv-command-input");
    input.placeholder = window.ivWorkspace?.canView("overview") ? "Find a page, server or workload…" : "Search available pages…";
    input.value = "";
    commandIndex = 0;
    renderCommandResults("");
    setTimeout(() => { if (overlay.dataset.open === "true") input.focus(); }, 10);
  }

  function closeCommandPalette() {
    const overlay = document.getElementById("iv-command-overlay");
    if (overlay && overlay.dataset.open === "true") {
      clearTimeout(searchTimer);
      searchController?.abort();
      overlay.dataset.open = "false";
      overlay.close();
      const target = commandReturnFocus;
      commandReturnFocus = null;
      if (target?.isConnected && typeof target.focus === "function") target.focus({ preventScroll: true });
    }
  }
  window.ivCloseDashboardSearch = closeCommandPalette;

  function themeColorControl(definition, compact) {
    const hint = "iv-color-error-" + (compact ? "basic-" : "") + definition.key;
    return `<div role="group" aria-label="${definition.label}" class="iv-theme-color ${compact ? "is-compact" : ""}">
      <span>${definition.label}</span>
      <span class="iv-theme-color-control">
        <input type="color" value="#000000" data-theme-token="${definition.key}" aria-label="${definition.label} color">
        <input type="text" value="#000000" placeholder="#2878ff" maxlength="9" spellcheck="false" aria-describedby="iv-color-help" aria-errormessage="${hint}" data-theme-hex="${definition.key}" aria-label="${definition.label} hex value">
      </span>
      <small id="${hint}" class="iv-color-error" hidden>Use six or eight hex digits, for example #2878ff.</small>
    </div>`;
  }

  function buildAppearanceSettingsSection() {
    const section = document.createElement("section");
    section.id = "settings-appearance-panel";
    section.className = "iv-appearance-panel";
    const groups = [...new Set(THEME_TOKEN_DEFS.map((item) => item.group))];
    const basicKeys = new Set(["accent", "page", "panel", "text", "mutedText", "critical", "warning", "healthy"]);
    const libraryGroups = ["light", "dark"];
    section.innerHTML = `
      <div class="iv-appearance-heading">
        <div><span class="iv-eyebrow">Personalization</span><h3>Appearance</h3></div>
        <div class="iv-theme-scope" role="group" aria-label="Theme scope">
          <button type="button" data-theme-scope="personal">Personal</button>
          <button type="button" data-theme-scope="workspace">Workspace</button>
        </div>
      </div>
      <p class="iv-caption" id="theme-loading-note" role="status" hidden>Loading workspace settings. Your personal draft stays separate.</p>
      <div class="iv-theme-presets" aria-label="Theme modes">
        ${Object.entries(THEME_PRESETS).map(([key, preset]) => `<button type="button" data-theme-preset="${key}"><span class="iv-theme-preset-swatch">${["page", "panel", "accent", "healthy"].map((token) => `<i style="background:${preset.tokens[token]}"></i>`).join("")}</span><strong>${preset.label}</strong></button>`).join("")}
        <button type="button" data-theme-preset="custom"><span class="iv-theme-preset-swatch iv-theme-custom-swatch"><i></i><i></i><i></i><i></i></span><strong>Custom</strong></button>
      </div>
      <div class="iv-theme-library" aria-label="Preset library">
        <div class="iv-theme-library-heading"><div><strong>Preset library</strong><span>Choose a starting theme. You can adjust the colors and spacing below.</span></div></div>
        <div class="iv-theme-library-groups">
          ${libraryGroups.map((mode) => `<section><span>${mode === "light" ? "Light presets" : "Dark presets"}</span><div>${Object.entries(THEME_LIBRARY).filter(([, preset]) => preset.mode === mode).map(([key, preset]) => `<button type="button" data-theme-library-preset="${key}"><span class="iv-theme-preset-swatch">${["page", "panel", "accent", "healthy"].map((token) => `<i style="background:${preset.tokens[token]}"></i>`).join("")}</span><strong>${preset.label}</strong></button>`).join("")}</div></section>`).join("")}
        </div>
      </div>
      <div class="iv-theme-geometry">
        <label><span>Density</span><select id="iv-theme-density"><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>
        <label><span>Corner radius</span><div><input id="iv-theme-radius" type="range" min="4" max="16" step="1" value="10"><output id="iv-theme-radius-value">10px</output></div></label>
        <label class="iv-theme-motion"><span>Reduce motion</span><input id="iv-theme-motion" type="checkbox"></label>
      </div>
      <div class="iv-theme-workbench">
        <div class="iv-theme-controls">
          <p id="iv-color-help">Use a six-digit hex color such as #2878ff. Two optional digits set opacity.</p>
          <div class="iv-theme-basic-grid">${THEME_TOKEN_DEFS.filter((item) => basicKeys.has(item.key)).map((item) => themeColorControl(item, true)).join("")}</div>
          <details class="iv-theme-advanced">
            <summary><span><i data-lucide="sliders-horizontal" class="w-4 h-4"></i>Advanced tokens</span><i data-lucide="chevron-down" class="w-4 h-4"></i></summary>
            <div class="iv-theme-token-groups">${groups.map((group) => `<fieldset><legend>${group}</legend><div>${THEME_TOKEN_DEFS.filter((item) => item.group === group).map((item) => themeColorControl(item, false)).join("")}</div></fieldset>`).join("")}</div>
          </details>
        </div>
        <div class="iv-theme-preview-column">
          <div class="iv-theme-preview" aria-label="Theme preview">
            <div class="iv-theme-preview-sidebar"><i></i><i></i><i class="active"></i><i></i></div>
            <div class="iv-theme-preview-main">
              <div class="iv-theme-preview-top"><span>Operations</span><button type="button">Deploy</button></div>
              <div class="iv-theme-preview-kpis"><div><small>HEALTHY</small><strong>14</strong></div><div><small>WARNING</small><strong>2</strong></div><div><small>CRITICAL</small><strong>0</strong></div></div>
              <div class="iv-theme-preview-chart">${[28, 48, 35, 72, 61, 86, 68, 92].map((height, index) => `<i style="height:${height}%;--series:${index % 4}"></i>`).join("")}</div>
              <div class="iv-theme-preview-table"><span></span><span></span><span></span></div>
            </div>
          </div>
          <div id="iv-theme-contrast" class="iv-theme-contrast" aria-live="polite"></div>
        </div>
      </div>
      <div class="iv-theme-actions">
        <span id="iv-theme-save-status" role="status">Changes preview instantly</span>
        <div>
          <input id="iv-theme-import" type="file" accept="application/json,.json" hidden>
          <button type="button" class="btn-secondary" id="iv-theme-import-button"><i data-lucide="upload" class="w-4 h-4"></i>Import</button>
          <button type="button" class="btn-secondary" id="iv-theme-export"><i data-lucide="download" class="w-4 h-4"></i>Export</button>
          <button type="button" class="btn-secondary" id="iv-theme-reset"><i data-lucide="rotate-ccw" class="w-4 h-4"></i>Reset</button>
          <button type="button" class="iv-theme-save" id="iv-theme-save"><i data-lucide="save" class="w-4 h-4"></i>Save theme</button>
        </div>
      </div>`;
    bindThemeEditor(section);
    return section;
  }

  function bindThemeEditor(section) {
    function choosePalette(name) {
      for (const input of section.querySelectorAll('[data-theme-hex][aria-invalid="true"]')) clearInvalidColor(section,input.dataset.themeHex);
      applyThemeConfig(changePalette(presetTheme(name)), {persist:false});
    }
    section.querySelectorAll("[data-theme-preset]").forEach((button) => button.addEventListener("click", () => {
      const preset = button.dataset.themePreset;
      if (preset === "custom") applyThemeConfig({ ...activeThemeConfig, preset: "custom" }, { persist: false });
      else choosePalette(preset);
      setThemeStatus(`${preset === "custom" ? "Custom" : THEME_PRESETS[preset].label} mode selected`);
    }));
    section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.addEventListener("click", () => {
      const preset = button.dataset.themeLibraryPreset;
      choosePalette(preset);
      setThemeStatus(`${THEME_LIBRARY[preset].label} preset selected`);
    }));
    section.querySelectorAll("[data-theme-scope]").forEach((button) => button.addEventListener("click", async () => {
      const scope = button.dataset.themeScope;
      if (scope === activeThemeScope) return;
      const invalid = section.querySelector('[data-theme-hex][aria-invalid="true"]');
      if (invalid) { invalid.closest("details")?.setAttribute("open",""); invalid.focus(); return; }
      if (!themeLoading) {
        flushThemeUpdates();
        themeDrafts[activeThemeScope] = activeThemeConfig;
      }
      activeThemeScope = scope;
      localStorage.setItem(THEME_SCOPE_KEY, scope);
      ++themeRead;
      themeLoading = false;
      if (scope === "workspace" && !themeDrafts.workspace) await loadWorkspaceTheme(true);
      else {
        applyThemeConfig(themeDrafts[scope] || presetTheme("dark"), {persist:false});
        setThemeStatus(scope === "workspace" ? "Workspace preview" : "Personal preview on this browser");
      }
    }));
    section.querySelectorAll("[data-theme-token]").forEach((input) => input.addEventListener("input", () => {
      clearInvalidColor(section, input.dataset.themeToken);
      updateThemeToken(input.dataset.themeToken, input.value);
    }));
    section.querySelectorAll("[data-theme-hex]").forEach(input => {
      input.addEventListener("input", () => {
        const key = input.dataset.themeHex;
        if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(input.value.trim())) {
          clearInvalidColor(section,key);
          updateThemeToken(key, input.value.trim());
        } else {
          delete pendingThemeTokenUpdates[key];
          input.setAttribute("aria-invalid","true");
          input.closest(".iv-theme-color").querySelector(".iv-color-error").hidden = false;
          input.setCustomValidity("Use a hex color such as #2878ff.");
          setThemeStatus(input.getAttribute("aria-label") + " needs a color such as #2878ff.", "error");
          syncThemeScope(section);
        }
      });
    });
    const updatePreference = preference => {
      if (themeLoading) return;
      const pending = Object.keys(pendingThemeTokenUpdates).length;
      applyThemeConfig({...activeThemeConfig,...preference,
        preset:pending ? "custom" : activeThemeConfig.preset,
        tokens:{...activeThemeConfig.tokens,...pendingThemeTokenUpdates}}, {persist:false});
      setThemeStatus("Unsaved appearance changes.");
    };
    section.querySelector("#iv-theme-density").addEventListener("change", event => updatePreference({density:event.target.value}));
    section.querySelector("#iv-theme-radius").addEventListener("input", event => updatePreference({radius:Number(event.target.value)}));
    section.querySelector("#iv-theme-motion").addEventListener("change", event => updatePreference({reduceMotion:event.target.checked}));
    section.querySelector("#iv-theme-save").addEventListener("click", saveActiveTheme);
    section.querySelector("#iv-theme-reset").addEventListener("click", () => {
      choosePalette(activeThemeConfig?.mode === "dark" ? "dark" : "light");
      setThemeStatus("Default colors restored in this preview. Save to keep them.");
    });
    section.querySelector("#iv-theme-export").addEventListener("click", exportTheme);
    const importInput = section.querySelector("#iv-theme-import");
    section.querySelector("#iv-theme-import-button").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", importTheme);
    syncThemeEditor(section);
  }

  function clearInvalidColor(section, key) {
    section.querySelectorAll(`[data-theme-hex="${key}"]`).forEach(input => {
      input.removeAttribute("aria-invalid");
      input.closest(".iv-theme-color").querySelector(".iv-color-error").hidden = true;
      input.setCustomValidity("");
    });
    syncThemeScope(section);
  }

  function syncThemeScope(section) {
    const workspace = activeThemeScope === "workspace";
    section.querySelectorAll("[data-theme-scope]").forEach(button => {
      button.classList.toggle("active", button.dataset.themeScope === activeThemeScope);
      button.setAttribute("aria-pressed",String(button.dataset.themeScope === activeThemeScope));
    });
    const save = section.querySelector("#iv-theme-save");
    const readonly = workspace && (window.APP_CONFIG?.demo_mode || !window.ivWorkspace?.allowed("preferences.manage"));
    section.querySelector("#theme-loading-note").hidden=!themeLoading;
    save.textContent = themeLoading ? "Loading workspace theme…" : readonly ? "Workspace preview only" : workspace ? "Save workspace theme" : "Save personal theme";
    save.disabled = Boolean(readonly || themeLoading || (workspace && workspaceThemeSaving) || section.querySelector('[aria-invalid="true"]'));
    section.querySelectorAll(".iv-theme-geometry,.iv-theme-workbench,.iv-theme-presets,.iv-theme-library,.iv-theme-actions>div,.iv-color-warning").forEach(node => {node.inert = themeLoading;});
    section.querySelector("#iv-theme-export").disabled = Boolean(themeLoading || section.querySelector('[aria-invalid="true"]'));
  }

  function updateThemeToken(key, color) {
    if (themeLoading || !activeThemeConfig || !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(String(color))) return;
    pendingThemeTokenUpdates[key] = String(color).toLowerCase();
    if (themeTokenFrame) return;
    themeTokenFrame = requestAnimationFrame(flushThemeUpdates);
  }

  function flushThemeUpdates() {
      if (!themeTokenFrame) return;
      cancelAnimationFrame(themeTokenFrame);
      const updates = pendingThemeTokenUpdates;
      pendingThemeTokenUpdates = {};
      themeTokenFrame = 0;
      if (!Object.keys(updates).length) return;
      activeThemeConfig = {
        ...activeThemeConfig,
        preset: "custom",
        tokens: { ...activeThemeConfig.tokens, ...updates },
      };
      const root = document.documentElement;
      root.removeAttribute("data-northstar-black");
      Object.entries(updates).forEach(([token, value]) => {
        const definition = THEME_TOKEN_DEFS.find((item) => item.key === token);
        definition?.css.forEach((property) => root.style.setProperty(property, value));
        if (token === "focus") root.style.setProperty("--focus-ring", `color-mix(in srgb, ${value} 28%, transparent)`);
        if (token === "accent") root.style.setProperty("--accent-glow", `color-mix(in srgb, ${value} 16%, transparent)`);
        if (token === "chartOne") root.style.setProperty("--chart-color", `color-mix(in srgb, ${value} 16%, transparent)`);
        if (token === "page") root.style.setProperty("--range-thumb-border", value);
      });
      const section = document.getElementById("settings-appearance-panel");
      if (section) {
        Object.entries(updates).forEach(([token, value]) => {
          section.querySelectorAll(`[data-theme-token="${token}"]`).forEach((input) => { input.value = value.slice(0, 7); });
          section.querySelectorAll(`[data-theme-hex="${token}"]`).forEach((input) => {
            if (!input.hasAttribute("aria-invalid") && input.value.toLowerCase() !== value) input.value = value;
          });
        });
        section.querySelectorAll("[data-theme-preset]").forEach((button) => button.classList.toggle("active", button.dataset.themePreset === "custom"));
        section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.classList.remove("active"));
        if (Object.keys(updates).some((token) => ["text", "mutedText", "page", "panel", "accentText", "accent"].includes(token))) renderThemeContrast(section);
      }
      setThemeStatus("Custom changes not saved");
      window.dispatchEvent(new CustomEvent("infraveil:themechange", { detail: activeThemeConfig }));
  }

  function syncThemeEditor(section) {
    section = section || document.getElementById("settings-appearance-panel");
    if (!section || !activeThemeConfig) return;
    section.querySelectorAll("[data-theme-token]").forEach((input) => { input.value = activeThemeConfig.tokens[input.dataset.themeToken].slice(0, 7); });
    section.querySelectorAll("[data-theme-hex]").forEach((input) => {
      if (!input.hasAttribute("aria-invalid")) input.value = activeThemeConfig.tokens[input.dataset.themeHex];
    });
    section.querySelectorAll("[data-theme-preset]").forEach((button) => {
      const active = button.dataset.themePreset === "custom"
        ? !THEME_PRESETS[activeThemeConfig.preset]
        : button.dataset.themePreset === activeThemeConfig.preset;
      button.classList.toggle("active", active);
    });
    section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.classList.toggle("active", button.dataset.themeLibraryPreset === activeThemeConfig.preset));
    syncThemeScope(section);
    section.querySelector("#iv-theme-density").value = activeThemeConfig.density;
    section.querySelector("#iv-theme-radius").value = activeThemeConfig.radius;
    section.querySelector("#iv-theme-radius-value").textContent = `${activeThemeConfig.radius}px`;
    section.querySelector("#iv-theme-motion").checked = activeThemeConfig.reduceMotion;
    renderThemeContrast(section);
  }

  function hexRgb(value) {
    const match = String(value || "").match(/^#([0-9a-f]{6})/i);
    if (!match) return [0, 0, 0];
    return [0, 2, 4].map((offset) => parseInt(match[1].slice(offset, offset + 2), 16));
  }

  function contrastRatio(foreground, background) {
    const luminance = (color) => {
      const values = hexRgb(color).map((channel) => { const value = channel / 255; return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4; });
      return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
    };
    const a = luminance(foreground), b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  function renderThemeContrast(section) {
    const host = (section || document).querySelector("#iv-theme-contrast");
    if (!host || !activeThemeConfig) return;
    // The dark action background mixes the accent with black (see --iv-action-bg).
    // Compare the actual fill under the text, including user-selected opacity.
    const tokens = activeThemeConfig.tokens;
    const composite = (fg,bg,scale=1) => {
      const alpha = fg.length === 9 ? parseInt(fg.slice(7),16)/255 : 1;
      const base = hexRgb(bg);
      return "#" + hexRgb(fg).map((c,i)=>Math.round((c*alpha+base[i]*(1-alpha))*scale).toString(16).padStart(2,"0")).join("");
    };
    const panelColor = composite(tokens.panel,tokens.page);
    const fills = {panel:panelColor,accent:composite(tokens.accent,panelColor,activeThemeConfig.mode === "dark" ? 0.88 : 1)};
    const checks = [["text","panel"],["mutedText","panel"],["accentText","accent"]].map(([fg,bg]) => ({
      fg, bg, ratio: contrastRatio(composite(tokens[fg],fills[bg]),fills[bg]), label: THEME_TOKEN_DEFS.find(def=>def.key===fg).label
    }));
    const warnings = checks.filter(c=>c.ratio<4.5);
    host.dataset.state = warnings.length ? "warning" : "valid";
    host.textContent = checks.map(c=>c.label+" "+c.ratio.toFixed(1)+":1").join(" · ");
    const panel = host.closest(".iv-appearance-panel");
    panel.querySelectorAll(".iv-color-warning").forEach(n=>n.remove());
    for (const {fg,bg,label,ratio} of warnings) {
      const color = contrastRatio("#000000",fills[bg]) > contrastRatio("#ffffff",fills[bg]) ? "#000000" : "#ffffff";
      const notice = document.createElement("div");
      notice.className = "iv-color-warning";
      notice.append(label+" "+ratio.toFixed(1)+":1. ");
      const fix = document.createElement("button");
      fix.type = "button";
      fix.textContent = "Try "+color;
      fix.onclick = () => {clearInvalidColor(panel,fg);updateThemeToken(fg,color);};
      notice.append(fix);
      for (const key of [fg,bg]) {
        const field = panel.querySelector(`[data-theme-hex="${key}"]`);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = THEME_TOKEN_DEFS.find(d=>d.key===key).label;
        button.onclick = () => {
          const details = field.closest("details");
          if (details) details.open = true;
          field.focus({preventScroll:true});
          field.closest(".iv-theme-color").scrollIntoView({block:"center"});
        };
        notice.append(button);
        panel.querySelectorAll(`[data-theme-hex="${key}"]`).forEach(input=>{
          const note = document.createElement("small");
          note.className = "iv-color-warning";
          note.textContent = label+" "+ratio.toFixed(1)+":1. Aim for 4.5:1.";
          input.closest(".iv-theme-color").append(note);
        });
      }
      panel.querySelector(".iv-theme-actions").before(notice);
    }
  }

  function setThemeStatus(message, state) {
    const node = document.getElementById("iv-theme-save-status");
    if (!node) return;
    const invalid = document.querySelector('#settings-appearance-panel [aria-invalid="true"]');
    node.textContent = invalid ? invalid.getAttribute("aria-label")+" needs a color such as #2878ff." : message;
    node.dataset.state = invalid ? "error" : state || "";
  }

  async function loadWorkspaceTheme(apply) {
    const sequence = ++themeRead;
    themeLoading = true;
    syncThemeEditor();
    setThemeStatus("Loading workspace theme…");
    try {
      const response = await fetch("/client/api/dashboard-theme",{cache:"no-store",signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error("Workspace theme unavailable");
      const data = await response.json();
      if (sequence !== themeRead || activeThemeScope !== "workspace") return;
      if (!data || !Object.hasOwn(data,"theme") || (data.theme !== null &&
          (!data.theme || typeof data.theme !== "object" || Array.isArray(data.theme))))
        throw new Error("Workspace theme unavailable");
      themeLoading = false;
      if (apply) applyThemeConfig(data.theme || presetTheme("dark"), {persist:false});
      setThemeStatus(data.theme ? "Workspace theme loaded" : "No workspace theme saved. Previewing the default.");
      return data.theme;
    } catch (error) {
      if (sequence !== themeRead) return;
      themeLoading = false;
      activeThemeScope = "personal";
      localStorage.setItem(THEME_SCOPE_KEY,activeThemeScope);
      applyThemeConfig(themeDrafts.personal || presetTheme("dark"),{persist:false});
      setThemeStatus("Workspace theme unavailable. Showing your personal preview.", "error");
      return null;
    }
  }

  function saveActiveTheme() {
    if (!activeThemeConfig || themeLoading || document.getElementById("iv-theme-save")?.disabled) return;
    flushThemeUpdates();
    const snapshot = {...activeThemeConfig,tokens:{...activeThemeConfig.tokens}};
    if (activeThemeScope === "personal") {
      try {
        localStorage.setItem(THEME_MODE_KEY, snapshot.mode);
        localStorage.setItem(THEME_APPEARANCE_KEY, snapshot.mode);
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(snapshot));
        themeDrafts.personal = snapshot;
        setThemeStatus("Personal theme saved", "success");
      } catch (_) { setThemeStatus("This browser couldn’t save your theme. Your preview is still here.", "error"); }
      return;
    }
    const sequence=themeRead,workspace=window.ivWorkspace,revision=workspace?.revision;
    const current=()=>activeThemeScope==="workspace" && sequence===themeRead && workspace===window.ivWorkspace &&
      workspace?.revision===revision && !workspace?.stale && !workspace?.checkingAccess &&
      !window.ivDashboardAccess?.paused && !window.APP_CONFIG?.demo_mode && workspace?.allowed("preferences.manage");
    const sync=()=>{const section=document.getElementById("settings-appearance-panel");if(section)syncThemeScope(section);};
    const save = async (approval_id) => {
      if (!current() || workspaceThemeSaving) return;
      workspaceThemeSaving=true;
      sync();
      const headers = { "Content-Type": "application/json" };
      if (approval_id) headers["X-Infraveil-Approval"] = approval_id;
      try {
        const response = await fetch("/client/api/dashboard-theme", { method: "POST", headers, body: JSON.stringify({ theme: snapshot }) });
        const data = await response.json().catch(() => null);
        if (!current())return;
        if (!response.ok || data?.success!==true || !data.theme ||
            ["mode","preset","density","radius","reduceMotion"].some(key=>data.theme[key]!==snapshot[key]) ||
            Object.keys(snapshot.tokens).some(key=>data.theme.tokens?.[key]!==snapshot.tokens[key]))
          throw new Error(data?.error || "Workspace save unconfirmed. Check the shared theme before trying again.");
        const unchanged = JSON.stringify(snapshot) === JSON.stringify(activeThemeConfig) && !Object.keys(pendingThemeTokenUpdates).length;
        setThemeStatus(unchanged ? "Workspace theme saved" : "Earlier workspace theme saved. Your current changes are unsaved.", unchanged ? "success" : "");
      } catch(error) {
        if(current()) setThemeStatus(error.message || "Workspace save unconfirmed. Check the shared theme before trying again.", "error");
      } finally {
        workspaceThemeSaving=false;
        sync();
      }
    };
    if (typeof window.showActionPrompt === "function") {
      window.showActionPrompt("Save workspace dashboard theme", save);
    } else setThemeStatus("Workspace approval is unavailable. Your preview is still here.", "error");
  }

  function exportTheme() {
    if (themeLoading || document.getElementById("iv-theme-export")?.disabled) return;
    flushThemeUpdates();
    const blob = new Blob([JSON.stringify(activeThemeConfig, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "infraveil-theme.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function importTheme(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const sequence = themeRead;
    try {
      const parsed = JSON.parse(await file.text());
      if (sequence !== themeRead) return;
      if (!parsed.tokens || typeof parsed.tokens !== "object") throw new Error("Theme file has no token map");
      const panel = document.getElementById("settings-appearance-panel");
      for (const input of panel.querySelectorAll('[data-theme-hex][aria-invalid="true"]')) clearInvalidColor(panel,input.dataset.themeHex);
      applyThemeConfig(normalizeThemeConfig(parsed, parsed.mode === "dark" ? "dark" : "light"), { persist: false });
      setThemeStatus(`${file.name} imported`);
    } catch (error) {
      if (sequence === themeRead) setThemeStatus(error.message || "Invalid theme file", "error");
    }
  }

  function buildSettingsNavigation() {
    const host = document.getElementById("auth-settings-content");
    if (!host || host.dataset.modernized) return;
    const profile = document.getElementById("settings-profile-panel");
    const auth = document.getElementById("settings-auth-panel");
    const trust = document.getElementById("settings-trust-panel");
    if (!profile || !auth || !trust || !host.contains(profile)) return;
    host.dataset.modernized = "true";

    const expiry = document.getElementById("expiry-warning-banner");
    const danger = document.getElementById("delete-account-section");
    const layout = document.createElement("div");
    layout.className = "iv-settings-layout";
    const nav = document.createElement("nav");
    nav.className = "iv-settings-nav";
    nav.setAttribute("aria-label", "Settings categories");
    const panel = document.createElement("div");
    panel.className = "iv-settings-panel";

    const appearance = buildAppearanceSettingsSection();
    if(!window.ivWorkspace?.allowed('audit.read'))trust.hidden=true;
    if(danger){
      const actions=document.createElement("details");
      actions.className="ns-account-close";
      const title=document.createElement("summary");
      title.textContent=document.body.classList.contains("iv-signed")?"Workspace closure":"Account closure";
      actions.append(title,...danger.childNodes);
      danger.append(actions);
    }
    const sections = [
      { key: "account", label: "Account", icon: "building-2", nodes: [expiry, profile, danger] },
      { key: "authentication", label: "Authentication", icon: "key-round", nodes: [auth] },
      ...(window.ivWorkspace?.allowed('audit.read')?[{ key: "trust", label: "Runtime reports", icon: "badge-check", nodes: [trust] }]:[]),
      { key: "appearance", label: "Appearance", icon: "palette", nodes: [appearance] },
    ];
    sections.forEach((section, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.settingsKey = section.key;
      if(section.key==="trust")button.hidden=!window.ivWorkspace?.allowed("audit.read");
      button.className = index === 0 ? "active" : "";
      button.append(icon(section.icon, "w-4 h-4"), document.createTextNode(section.label));
      button.addEventListener("click", () => selectSettingsSection(section.key));
      nav.appendChild(button);
      section.nodes.filter(Boolean).forEach((node) => {
        node.dataset.ivSettingsSection = section.key;
        if (index === 0) node.classList.add("active");
        panel.appendChild(node);
      });
    });

    const divider = document.createElement("div");
    divider.style.cssText = "height:1px;background:var(--table-border);margin:8px 4px";
    nav.appendChild(divider);
    [
      ["usage", "Usage", "activity"],
      ["integrations", "Integrations", "plug-zap"],
      ["billing", "Billing", "credit-card"],
      ["export-data", "Export data", "archive"],
      ["support", "Support", "life-buoy"],
    ].forEach(([view, label, iconName]) => {
      if(window.ivWorkspace && !window.ivWorkspace.canView(view))return;
      const button = document.createElement("button");
      button.dataset.settingsDestination=view;
      button.hidden=!!window.ivWorkspace&&!window.ivWorkspace.canView(view);
      button.type = "button";
      button.append(icon(iconName, "w-4 h-4"), document.createTextNode(label));
      button.addEventListener("click", () => window.switchView(view));
      nav.appendChild(button);
    });
    layout.append(nav, panel);
    host.appendChild(layout);
    window.ivWorkspacePresentation?.settingsReady();
    refreshIcons();
  }

  function selectSettingsSection(key) {
    if(key==="trust"&&!window.ivWorkspace?.allowed("audit.read"))key="account";
    document.querySelectorAll("[data-iv-settings-section]").forEach((node) => {
      node.classList.toggle("active", node.dataset.ivSettingsSection === key);
    });
    document.querySelectorAll("[data-settings-key]").forEach((button) => {
      button.classList.toggle("active", button.dataset.settingsKey === key);
    });
    window.ivWorkspacePresentation?.selectAccountTab(key);
  }

  const localSections = window.InfraveilUI.localSections.createController({ document, icon });
  const selectLocalSection = localSections.selectSection;
  const createLocalLayout = localSections.createLayout;

  function buildDocumentationNavigation() {
    const view = document.getElementById("view-docs");
    if (!view || view.dataset.ivStructured) return;
    const source = view.querySelector(":scope > .acrylic-panel");
    const docs = source ? [...source.querySelectorAll(":scope > .doc-section")] : [];
    if (!source || docs.length < 2) return;
    view.dataset.ivStructured = "true";

    const icons = ["timer-reset", "file-json", "scroll-text", "workflow", "blocks", "brain-circuit"];
    const sections = docs.map((content, index) => {
      const heading = content.querySelector("h3");
      const label = (heading?.textContent || `Section ${index + 1}`).replace(/^\s*\d+\.\s*/, "");
      return { key: `docs-${index + 1}`, label, icon: icons[index] || "file-text", content };
    });
    for (const link of source.querySelectorAll("[data-pipeline-guide]")) {
      link.addEventListener("click", () => {
        if (!window.ivWorkspace?.canView("pipelines") || !document.querySelector("#view-pipelines.active")) return;
        document.getElementById("pipeline-tab-" + link.dataset.pipelineGuide)?.click();
      });
    }
    let layout=source;
    function showGuides(){
      const access=window.ivWorkspace?.allowed("security.manage")?"manage":"observe";
      const billing=document.getElementById("docs-billing-help");
      const limited=!!billing&&!window.ivWorkspace?.allowed("workspace.read");
      if(billing){
        billing.hidden=!limited;
        view.querySelector("h2").textContent=limited?"Billing help":"Operating your applications";
        view.querySelector("h2+p").textContent=limited?"Find your plan, usage and invoice details.":
          "Check service startup, follow a request and read the reports from your servers.";
      }
      const available=sections.filter(({content})=>!content.dataset.guideAccess||content.dataset.guideAccess===access);
      const next=limited?document.createElement("div"):createLocalLayout("Documentation sections",available,"iv-doc-layout");
      next.hidden=limited;
      layout.replaceWith(next);layout=next;
    }
    showGuides();
  }

  function buildSecurityNavigation() {
    const view = document.getElementById("view-security");
    if (!view || view.dataset.ivStructured) return;
    view.dataset.ivStructured="true";
    // The four policy rows open existing editors. Traffic history and events
    // have their own destinations and never silently retarget a policy.
    const back=view.querySelector('#policy-back');
    const selected=view.querySelector('#sec-tab-policy');
    if(!back||!selected)return;
    let previous=null;
    for(const button of view.querySelectorAll('.sec-tab')){
      const key=button.id.slice(8);
      button.setAttribute('aria-controls','sec-panel-'+key);
      button.addEventListener('click',()=>{
        if(button.matches('.policy-rule')){
          previous=button;
          button.focus({preventScroll:true});
          back.scrollIntoView({block:'nearest',behavior:'instant'});
        }
      });
    }
    back.addEventListener('click',()=>{
      selected.click();
      (previous||selected).focus();
    });
  }

  function buildPipelineNavigation() {
    const view = document.getElementById("view-pipelines");
    if (!view || view.dataset.ivStructured) return;
    const tabShell = view.querySelector(":scope > .acrylic-panel");
    const buttons = tabShell ? [...tabShell.querySelectorAll(".pipeline-tab")] : [];
    const panels = [...view.querySelectorAll(":scope > .pipeline-panel")];
    if (!tabShell || buttons.length !== panels.length) return;
    view.dataset.ivStructured = "true";

    const panelByKey = new Map(panels.map((panel) => [panel.id.replace("pipeline-panel-", ""), panel]));
    const sections = buttons.map((button) => {
      const key = button.id.replace("pipeline-tab-", "");
      return { key, button, content: panelByKey.get(key) };
    }).filter((section) => section.content);
    if (sections.length !== panels.length) return;
    const layout = createLocalLayout("Monitoring pipeline sections", sections, "iv-pipeline-layout");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        buttons.forEach((candidate) => candidate.classList.toggle("active", candidate === button));
      });
    });
    tabShell.replaceWith(layout);

  }

  function buildTrustNavigation() {
    if (document.body.classList.contains("iv-signed")) return;
    const view=document.getElementById("view-trust-receipts");
    if(!view||view.dataset.ivTrustStructured)return;
    const pending=view.querySelector("#ns-review-pending"),history=view.querySelector("#ns-review-history");
    if(!pending||!history)return;
    view.dataset.ivTrustStructured="true";
    const tabs=[...view.querySelectorAll("[data-iv-local-key]")];
    for(const button of tabs)button.addEventListener("click",()=>{
      const showHistory=button.dataset.ivLocalKey==="evidence";
      pending.hidden=showHistory;
      history.hidden=!showHistory;
      for(const tab of tabs)tab.setAttribute("aria-pressed",String(tab===button));
      window.ivWorkspacePresentation?.arrive(showHistory?history:pending);
    });
    view.querySelector("#ns-review-guide").addEventListener("click",()=>{
      const label=view.querySelector("#ns-approve-here");
      label.focus({preventScroll:true});
      label.scrollIntoView({block:"center"});
    });
    const setup=view.querySelector("#ns-server-setup");
    setup.open=false;
    const setupTitle=setup.querySelector("summary");
    let manualToggle=false;
    setupTitle?.addEventListener("click",()=>{manualToggle=true;});
    setup.addEventListener("toggle",()=>{
      const manual=manualToggle, open=setup.open;
      manualToggle=false;
      view.classList.toggle("ns-connected-setup",setup.open);
      if(setup.open)window.ivWorkspacePresentation?.arrive(setup.querySelector(".ns-setup-body"));
      // The side column moves above the list on narrow screens. Re-anchor
      // a deliberate disclosure without stealing focus on a passive refresh.
      if(manual)requestAnimationFrame(()=>{
        if(setup.open!==open || !setupTitle?.getClientRects().length || document.querySelector("dialog[open]"))return;
        const box=setupTitle.getBoundingClientRect();
        const area=document.getElementById("dashboard-page-scroll")?.getBoundingClientRect();
        const top=area?.top || 0, bottom=area?.bottom || window.innerHeight;
        if(box.top<top || box.bottom>bottom || (open && box.bottom>bottom-160))
          setupTitle.scrollIntoView({block:"center",behavior:"instant"});
      });
    });
    if(window.ivWorkspace?.context?.synthetic)setup.classList.add("ns-sample-setup");
    function setReviewAccess(){
      const denied=!window.ivWorkspace?.allowed("release.manage");
      const side=view.querySelector('.ns-review-side');
      side.hidden=denied;
      side.toggleAttribute('data-role-denied',denied);
      const count=view.querySelector('#ra-approve-all-count');
      if(denied){
        count.textContent='Owner access required';
        count.setAttribute("aria-label",count.textContent);
        count.dataset.state="idle";
        const rail=document.getElementById("ns-review-count");
        if(rail){rail.hidden=true;rail.textContent="";}
      }
      if(!note.isConnected)history.prepend(note);
      note.hidden=!denied;
      tabs.find(tab=>tab.dataset.ivLocalKey==='configure').hidden=denied;
      if(denied)tabs.find(tab=>tab.dataset.ivLocalKey==='evidence').click();
    }
    const note=nodeForHistory();
    setReviewAccess();
    function nodeForHistory(){
      const p=document.createElement('p');
      p.className='ns-review-notice';
      p.textContent='Only the workspace owner can review pending releases and set up signing. You can inspect recent actions here.';
      return p;
    }
  }

  function buildBillingNavigation() {
    const view = document.getElementById("view-billing");
    if (!view || view.dataset.ivStructured) return;
    const hero = view.firstElementChild;
    const usage = document.getElementById("billing-usage-panel");

    const capacity = document.getElementById("billing-scale-panel");
    if (!hero || !usage || !capacity) return;
    view.dataset.ivStructured = "true";

    const overview = document.createElement("section");
    overview.className = "iv-billing-overview space-y-6";
    [...view.children].filter((child) => child !== hero).forEach((child) => overview.appendChild(child));

    const usageSection = document.createElement("section");
    usageSection.className = "iv-billing-usage space-y-6";
    usageSection.append(usage);


    const capacitySection = document.createElement("section");
    capacitySection.className = "iv-billing-capacity space-y-6";
    capacitySection.appendChild(capacity);

    const layout = createLocalLayout("Billing sections", [
      { key: "overview", label: "Plan & billing", icon: "credit-card", content: overview },
      { key: "usage", label: "Usage", icon: "activity", content: usageSection },
      { key: "capacity", label: "Capacity", icon: "gauge", content: capacitySection },
    ], "iv-billing-layout");
    if (window.ivWorkspace?.context?.role === "billing") {
      const guide = document.createElement("div");
      guide.className = "ns-actions";
      guide.hidden=window.ivWorkspace.context.role!=="billing";
      const note = document.createElement("span");
      note.className = "iv-caption";
      note.textContent = "Billing-only access includes your plan and capacity limits. Operational metrics and server logs are unavailable.";
      const tour = document.createElement("button");
      tour.type = "button";
      tour.className = "iv-button";
      tour.dataset.openWorkspaceTour = "";
      tour.textContent = "Tour billing";
      guide.append(note,tour);
      view.append(guide);
    }
    view.appendChild(layout);

    ["view-usage", "view-scale"].forEach((id) => {
      const redundant = document.getElementById(id);
      if (redundant) redundant.setAttribute("aria-hidden", "true");
    });
  }

  function installConsolidatedViewRouting() {
    if (window.__ivConsolidatedRouting || typeof window.switchView !== "function") return;
    window.__ivConsolidatedRouting = true;
    document.addEventListener("click", event => {
      if (event.target.closest(".ns-destination, :is(#user-menu,#view-docs,#view-feedback,#view-api-reference) [onclick*='switchView']")) focusDestinationHeading();
    }, true);
    const originalSwitchView = window.switchView;
    window.switchView = function switchConsolidatedView(view, ...args) {
      window.ivDesk?.rememberView?.();
      if (view === "settings") view = "auth-settings";
      const billingSection = view === "usage" ? "usage" : view === "scale" ? "capacity" : view === "billing" ? "overview" : null;
      const result = originalSwitchView.call(this, billingSection ? "billing" : view, ...args);
      if (billingSection) {
        selectLocalSection(document.querySelector("#view-billing .iv-local-layout"), billingSection);
      }
      return result;
    };
  }

  function normalizePageHierarchy() {
    document.querySelectorAll(".dashboard-main .view-section").forEach((view) => {
      view.classList.add("iv-structured-view");
      const header = [...view.children].find((child) => child.matches(".operator-page-header") || child.querySelector(":scope h2"));
      if (header && view.id!=="view-security" && !view.classList.contains("ns-workspace")) header.classList.add("iv-page-header");
    });
  }

  function buildPageArchitecture() {
    buildDocumentationNavigation();
    buildSecurityNavigation();
    buildPipelineNavigation();
    buildTrustNavigation();
    buildBillingNavigation();
    installConsolidatedViewRouting();
    normalizePageHierarchy();
    refreshIcons();
  }

  const manifestEditor = window.InfraveilUI.manifestEditor.createController({
    document, refreshIcons,
    publishValidation(validate) {
      const previous = Object.getOwnPropertyDescriptor(window, "validateInfraveilContract");
      window.validateInfraveilContract = validate;
      return () => {
        if (window.validateInfraveilContract !== validate) return;
        if (previous) Object.defineProperty(window, "validateInfraveilContract", previous);
        else delete window.validateInfraveilContract;
      };
    },
  });
  const buildManifestEditorExperience = manifestEditor.mount;

  function bindGlobalKeys() {
    function hasVisibleDashboardModal() {
      const dialogs = document.querySelectorAll("#activeModal, #wh-modal, dialog[open], [role='dialog'][aria-modal='true'], .iv-modal-overlay.iv-show");
      return Array.from(dialogs).some((node) => {
        for (let current = node; current && current.nodeType === 1; current = current.parentElement) {
          const style = window.getComputedStyle(current);
          if (current.hidden || style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
        }
        return node.getClientRects().length > 0;
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || event.isComposing) return;
      const target = event.target;
      const editing = target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable ||
        target.closest?.('[contenteditable="true"], [role="textbox"]'));
      const commandKey = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && String(event.key || "").toLowerCase() === "k";
      const slashKey = !editing && !event.ctrlKey && !event.metaKey && !event.altKey && event.key === "/";
      if ((!commandKey && !slashKey) || hasVisibleDashboardModal()) return;
      event.preventDefault();
      openCommandPalette();
    });
  }

  function analyticsEscape(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function chartEmpty(message) {
    return `<div class="iv-chart-empty">${analyticsEscape(message)}</div>`;
  }

  function recordTime(record) {
    const value = record?.time || record?.timestamp || record?.created_at || record?.ts;
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : null;
  }

  function makeBuckets(records, count = 18) {
    const timed = records
      .map((record, index) => ({ record, index, time: recordTime(record) }))
      .filter((item) => item.time !== null)
      .sort((a, b) => a.time - b.time);
    if (!timed.length) {
      const size = Math.max(1, Math.ceil(records.length / count));
      return Array.from({ length: Math.min(count, Math.max(1, Math.ceil(records.length / size))) }, (_, index) => ({
        label: `${index * size + 1}`,
        records: records.slice(index * size, (index + 1) * size),
      }));
    }
    const min = timed[0].time;
    const max = timed[timed.length - 1].time;
    const span = Math.max(1, max - min);
    const bucketCount = Math.min(count, Math.max(4, Math.ceil(Math.sqrt(timed.length) * 2)));
    const buckets = Array.from({ length: bucketCount }, (_, index) => ({
      label: new Date(min + (span * index) / Math.max(1, bucketCount - 1)).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }),
      records: [],
    }));
    timed.forEach((item) => {
      const index = Math.min(bucketCount - 1, Math.floor(((item.time - min) / span) * bucketCount));
      buckets[index].records.push(item.record);
    });
    return buckets;
  }

  function pathFromValues(values, width, height, left = 30, top = 12, right = 10, bottom = 24) {
    const maximum = Math.max(1, ...values);
    const usableWidth = width - left - right;
    const usableHeight = height - top - bottom;
    return values.map((value, index) => {
      const x = left + (usableWidth * index) / Math.max(1, values.length - 1);
      const y = top + usableHeight - (Number(value || 0) / maximum) * usableHeight;
      return { x, y };
    });
  }

  function linePath(points) {
    return points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  }

  function areaPath(points, baseline) {
    if (!points.length) return "";
    return `${linePath(points)} L${points[points.length - 1].x.toFixed(1)},${baseline} L${points[0].x.toFixed(1)},${baseline} Z`;
  }

  function timelineMarkup(buckets, options = {}) {
    if (!buckets.some((bucket) => bucket.records.length)) return chartEmpty(options.empty || "No events in the current slice.");
    const width = 760;
    const height = 184;
    const volume = buckets.map((bucket) => bucket.records.length);
    const risk = buckets.map((bucket) => {
      const scores = bucket.records.map((record) => Number(record.risk_score ?? record.stack_risk_score ?? 0));
      return scores.length ? scores.reduce((sum, value) => sum + value, 0) / scores.length : 0;
    });
    const interventions = buckets.map((bucket) => bucket.records.filter((record) => {
      const decision = String(record.final_decision || record.decision || record.stack_decision || "unknown").toLowerCase();
      return ["block", "deceive", "ratelimit"].includes(decision) || record.isError || record.isWarn || record.isSecurity;
    }).length);
    const volumePoints = pathFromValues(volume, width, height);
    const riskPoints = pathFromValues(risk, width, height);
    const baseline = height - 24;
    const maxInterventions = Math.max(1, ...interventions);
    const barWidth = Math.max(3, Math.min(12, 620 / Math.max(1, buckets.length) - 3));
    const grid = [0, 1, 2, 3].map((index) => {
      const y = 12 + ((height - 36) * index) / 3;
      return `<line class="iv-chart-grid" x1="30" y1="${y}" x2="750" y2="${y}"/>`;
    }).join("");
    const bars = volumePoints.map((point, index) => {
      const barHeight = (interventions[index] / maxInterventions) * 42;
      return `<rect class="iv-chart-intervention" x="${(point.x - barWidth / 2).toFixed(1)}" y="${(baseline - barHeight).toFixed(1)}" width="${barWidth.toFixed(1)}" height="${barHeight.toFixed(1)}" rx="1"/>`;
    }).join("");
    const labels = [0, Math.floor((buckets.length - 1) / 2), buckets.length - 1]
      .filter((value, index, array) => array.indexOf(value) === index)
      .map((index) => `<text class="iv-chart-axis" x="${volumePoints[index].x.toFixed(1)}" y="181" text-anchor="${index === 0 ? "start" : index === buckets.length - 1 ? "end" : "middle"}">${analyticsEscape(buckets[index].label)}</text>`)
      .join("");
    return `<svg class="iv-chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${analyticsEscape(options.label || "Activity timeline")}">${grid}<path class="iv-chart-area" d="${areaPath(volumePoints, baseline)}"/>${bars}<path class="iv-chart-line" d="${linePath(volumePoints)}"/>${options.showRisk === false ? "" : `<path class="iv-chart-risk-line" d="${linePath(riskPoints)}"/>`}${labels}</svg><div class="iv-chart-legend"><span><i style="background:var(--chart-one)"></i>${analyticsEscape(options.volumeLabel || "Requests")}</span><span><i style="background:var(--signal-critical)"></i>${analyticsEscape(options.actionLabel || "Interventions")}</span>${options.showRisk === false ? "" : '<span><i style="background:var(--signal-warning)"></i>Average risk</span>'}</div>`;
  }

  function rankedBars(entries, emptyMessage) {
    if (!entries.length) return chartEmpty(emptyMessage);
    const maximum = Math.max(1, ...entries.map((entry) => entry.value));
    return `<div class="iv-ranked-bars">${entries.slice(0, 7).map((entry) => `<div class="iv-ranked-row"><div class="iv-ranked-meta"><strong title="${analyticsEscape(entry.label)}">${analyticsEscape(entry.label)}</strong><span>${analyticsEscape(entry.detail ?? entry.value)}</span></div><div class="iv-ranked-track"><div class="iv-ranked-fill ${entry.tone || ""}" style="width:${Math.max(3, (entry.value / maximum) * 100).toFixed(1)}%"></div></div></div>`).join("")}</div>`;
  }

  function donutMarkup(entries, total, emptyMessage) {
    if (!total) return chartEmpty(emptyMessage);
    let cursor = 0;
    const gradient = entries.map((entry) => {
      const start = cursor;
      cursor += (entry.value / total) * 100;
      return `${entry.color} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
    }).join(",");
    return `<div class="iv-donut-layout"><div class="iv-donut" style="background:conic-gradient(${gradient})"><div class="iv-donut-center"><strong>${total}</strong><span>events</span></div></div><div class="iv-ranked-bars">${entries.filter((entry) => entry.value).map((entry) => `<div class="iv-ranked-meta"><strong><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${entry.color};margin-right:7px"></i>${analyticsEscape(entry.label)}</strong><span>${entry.value} · ${((entry.value / total) * 100).toFixed(0)}%</span></div>`).join("")}</div></div>`;
  }

// Retained request examples are not an unbiased distribution of all traffic.
// Missing/non-numeric scores remain unknown and fractional points have no gaps.
function starGatewayRisk(records){
  const counts=[0,0,0,0,0];let unknown=0;
  for(const row of records){
    const score=row?.risk_score;
    if(typeof score!=='number'||!Number.isFinite(score)){unknown++;continue;}
    counts[score<20?0:Math.min(4,Math.floor(score/20))]++;
  }
  const scored=records.length-unknown,maximum=Math.max(1,...counts),num=n=>n.toLocaleString();
  const labels=['Below 20','20–<40','40–<60','60–<80','80+'];
  const caption=num(scored)+' scored retained '+(scored===1?'request':'requests')+' · '+num(unknown)+' without a valid final request score. Count-only successes are excluded. This sample does not represent all gateway traffic.';
  return '<p class="iv-caption">'+caption+'</p>'+(scored?'<div class="iv-histogram" role="group" aria-label="Risk points among retained request examples">'+counts.map((n,index)=>
    '<div class="iv-histogram-bin"><div class="iv-histogram-bar-wrap"><div class="iv-histogram-bar" style="height:'+(n?n/maximum*100:0).toFixed(2)+'%"></div></div><strong>'+num(n)+'</strong><span>'+labels[index]+'</span></div>').join('')+'</div>':'');
}
  function histogramMarkup(records) {
    if(document.body.classList.contains("iv-signed"))return starGatewayRisk(records);
    if (!records.length) return chartEmpty("No risk scores in the current slice.");
    const bands = [
      { label: "0-19", min: 0, max: 19 },
      { label: "20-39", min: 20, max: 39 },
      { label: "40-59", min: 40, max: 59 },
      { label: "60-79", min: 60, max: 79 },
      { label: "80+", min: 80, max: Infinity },
    ];
    const counts = bands.map((band) => records.filter((record) => {
      const score = Number(record.risk_score ?? record.stack_risk_score ?? 0);
      return score >= band.min && score <= band.max;
    }).length);
    const maximum = Math.max(1, ...counts);
    return `<div class="iv-histogram">${bands.map((band, index) => `<div class="iv-histogram-bin"><div class="iv-histogram-bar-wrap"><div class="iv-histogram-bar" style="height:${Math.max(3, (counts[index] / maximum) * 100).toFixed(1)}%"></div></div><strong>${counts[index]}</strong><span>${band.label}</span></div>`).join("")}</div>`;
  }

  function matrixMarkup(records) {
    if (!records.length) return chartEmpty("No stack or node activity in the current slice.");
    const stacks = [...new Set(records.map((record) => record.stack_name || "Default stack"))].slice(0, 6);
    const nodes = [...new Set(records.map((record) => record.agent_id || "Unknown node"))].slice(0, 7);
    const values = stacks.flatMap((stack) => nodes.map((node) => records.filter((record) => (record.stack_name || "Default stack") === stack && (record.agent_id || "Unknown node") === node).length));
    const maximum = Math.max(1, ...values);
    const columns = `96px repeat(${nodes.length}, minmax(34px, 1fr))`;
    const header = `<div></div>${nodes.map((node) => `<div class="iv-matrix-label" title="${analyticsEscape(node)}">${analyticsEscape((window.agentNames && window.agentNames[node]) || node).slice(0, 9)}</div>`).join("")}`;
    const rows = stacks.map((stack) => `<div class="iv-matrix-label" title="${analyticsEscape(stack)}">${analyticsEscape(stack)}</div>${nodes.map((node) => {
      const value = records.filter((record) => (record.stack_name || "Default stack") === stack && (record.agent_id || "Unknown node") === node).length;
      const alpha = value ? 0.14 + (value / maximum) * 0.72 : 0;
      return `<div class="iv-matrix-cell" style="background:rgba(37,99,235,${alpha.toFixed(2)})">${value || ""}</div>`;
    }).join("")}`).join("");
    return `<div class="iv-matrix-wrap"><div class="iv-matrix" style="grid-template-columns:${columns}">${header}${rows}</div></div>`;
  }

  function finalPipelineDecision(record) {
    return String(record.final_decision || record.decision || record.stack_decision || "unknown").toLowerCase().replace(/[_ -]/g, "");
  }
  window.ivFinalPipelineDecision = finalPipelineDecision;
  window.ivSetTelemetryScopeNotice = (view, shown, total) => {
    const root = document.getElementById(`view-${view}`);
    if (!root) return;
    let notice = document.getElementById(`iv-scope-note-${view}`);
    if (!notice && total > shown) { notice = document.createElement("p"); notice.id = `iv-scope-note-${view}`; notice.className = "iv-telemetry-scope-note"; root.prepend(notice); }
    if (notice) { notice.hidden = total <= shown; notice.textContent = `Raw telemetry is paged: up to ${shown} of ${total} selected workloads are included per request. Fleet inventory and aggregate views retain the full selection.`; }
  };
  window.ivRenderSecurityOverview = function renderSecurityOverview(summary) {
    const level = document.getElementById("sec-threat-level"), bar = document.getElementById("sec-threat-bar");
    if (!level) return;
    const ready = summary?.available === true;
    const emptyScope = ready && summary.pressure === "No workloads selected";
    level.textContent = !ready ? "Data unavailable" : emptyScope ? summary.pressure
      : !summary.reported_minutes && !summary.events ? "No traffic reports yet" : summary.pressure;
    level.style.color = ready && summary.pressure === "Broad source activity" ? "var(--signal-warning)" : "var(--text-main)";
    if (bar) {
      bar.hidden = !ready || emptyScope;
      bar.value = summary?.reported_minutes || 0;
      document.getElementById("protection-coverage").textContent = !ready ? "Coverage unavailable"
        : emptyScope ? "Select a workload to view traffic"
        : "Gateway traffic reports in " + bar.value + " of the last 15 minutes";
    }
    const denied = document.getElementById("sec-ov-blocked");
    if (denied) denied.textContent = ready && summary.outcome_coverage > 0 ? Number(summary.denied).toLocaleString() : "—";
    let detail = document.getElementById("sec-overview-detail");
    if (!detail) { detail = document.createElement("div"); detail.id = "sec-overview-detail"; level.parentElement?.appendChild(detail); }
    detail.className = "iv-security-activity";
    const number = (value) => Number(value || 0).toLocaleString();
    const sources=Number.isSafeInteger(summary?.sources) ? number(summary.sources) : "Not reported";
    const markup = ready ? `<dl class="iv-security-metrics"><div><dt>Events · 15 min</dt><dd>${number(summary.events)}</dd></div><div><dt>Event sources</dt><dd>${sources}</dd></div><div><dt>Workloads affected</dt><dd>${number(summary.affected_workloads)}</dd></div><div><dt>Request rate</dt><dd>${(Number.isFinite(summary.current_rpm)?number(summary.current_rpm)+" / min":"—")}</dd></div></dl><details><summary>Baseline &amp; coverage</summary><p>${summary.baseline_ready ? `Normal rate: ${number(summary.baseline_rpm)} / min · ${analyticsEscape(summary.traffic_change || "No change reported")}.` : "A comparison needs five complete recent minutes and a complete preceding hour."}</p><p>Final outcomes: ${number(summary.outcome_coverage)} of ${number(summary.requests)} observed requests.</p><p>Traffic growth and event counts alone do not establish an attack or service impact.</p></details>` : "No current report. Activity is unknown, not zero.";
    if (detail.dataset.rendered !== markup) { const open = detail.querySelector("details")?.open; detail.innerHTML = markup; detail.dataset.rendered = markup; if (open && detail.querySelector("details")) detail.querySelector("details").open = true; }
  };
  function pipelineRequestRows(records) {
    const seen = new Set();
    return (Array.isArray(records) ? records : []).filter((record) => {
      const key = record.request_id ? `${record.agent_id}:${record.request_id}` : JSON.stringify([record.agent_id, record.time, record.method, record.path, record.ip]);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }
  let ivIssuePollInFlight = false;
  let ivIssuePollingStopped = false;
  let ivIssueResumePending = false;
  window.ivRenderIssueIndicator = function renderIssueIndicator(payload) {
    if (Array.isArray(payload.issues) || payload.available === false) window.ivDesk?.setIssues?.(payload);
    const button = document.getElementById("iv-issue-indicator");
    if (!button) return;
    const faults = Array.isArray(payload.issues);
    const reported = faults ? payload.total : payload.summary?.open_incidents;
    const count = typeof reported==="number" && Number.isFinite(reported) ? reported : null;
    const paused = window.ivDashboardAccess?.paused === true || payload.refresh_paused === true;
    const available = !paused && payload.available !== false && count !== null && ("issues" in payload || !!payload.summary);
    const noun = faults ? (count===1?"current fleet fault":"current fleet faults") : (count===1?"open incident":"open incidents");
    const firstCheck = faults && payload.awaiting_first_http_check > 0;
    const waiting = firstCheck || (faults && payload.awaiting_connection > 0);
    const label = !available ? "Fleet observations unavailable" : count ? count+" "+noun :
      firstCheck ? "Awaiting first HTTP check" : waiting ? "Awaiting first connection" : "No "+noun;
    const text = button.querySelector(".iv-issue-label"), badge = button.querySelector(".iv-issue-count");
    if (text && text.textContent !== label) text.textContent = label;
    const railBadge = document.getElementById("ns-fault-count");
    if(railBadge && (paused || !faults)){
      railBadge.hidden=!available||!count;
      railBadge.textContent=count>999?"999+":String(count||0);
    }
    if (badge) badge.textContent = !available ? "?" : count > 999 ? "999+" : String(count);
    button.dataset.state = !available ? "unknown" : count ? "attention" : waiting ? "unknown" : "healthy";
    button.setAttribute("aria-label", paused ? `${label}. Background refresh is paused.` : `${label}. Show recommended next steps.`);
    button.title = paused ? "Background refresh is paused; current fleet health is unavailable." : payload.issues?.[0] ? `${payload.issues[0].name}: ${payload.issues[0].cause}` : label;
  };
  async function ivPollIssues() {
    if(window.ivWorkspace && (!window.ivWorkspace.allowed('workspace.read') || window.ivWorkspace.stale))return;
    if (window.ivDashboardAccess?.paused) { window.ivRenderIssueIndicator({ available: false, refresh_paused: true }); return; }
    if (ivIssuePollInFlight || ivIssuePollingStopped || document.hidden) return;
    ivIssueResumePending = false;
    ivIssuePollInFlight = true;
    const accessEpoch = window.ivDashboardAccess?.epoch || 0;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch("/client/api/issues", { credentials: "same-origin", cache: "no-store", signal: controller.signal });
      if (accessEpoch !== (window.ivDashboardAccess?.epoch || 0)) return;
      if (!response.ok) { if ([401, 403, 402, 423].includes(response.status)) ivIssuePollingStopped = true; window.ivRenderIssueIndicator({ available: false }); return; }
      const payload = await response.json();
      if (accessEpoch === (window.ivDashboardAccess?.epoch || 0)) window.ivRenderIssueIndicator(payload);
    } catch (_) {
      if(accessEpoch===(window.ivDashboardAccess?.epoch||0))window.ivRenderIssueIndicator({ available: false });
    }
    finally {
      clearTimeout(timer); ivIssuePollInFlight = false;
      if (ivIssueResumePending && !window.ivDashboardAccess?.paused) ivPollIssues();
    }
  }
  window.addEventListener("infraveil:access-paused", () => {
    ivIssuePollingStopped = true; ivIssueResumePending = false;
    window.ivRenderIssueIndicator({ available: false, refresh_paused: true });
  });
  window.addEventListener("infraveil:access-resumed", () => {
    ivIssuePollingStopped = false; ivIssueResumePending = true; ivPollIssues();
  });
  const liveDom = window.InfraveilUI.liveDom;
  window.ivLiveContent = liveDom.liveContent;
  window.ivStableLogRows = liveDom.stableLogRows;
  window.ivEnhanceControlTrace = function enhanceControlTrace(row, trace) {
    const detail = row.querySelector('[id^="inet-detail-"]');
    if (!detail) return;
    const section = (label, value) => `<section><h4>${analyticsEscape(label)}</h4><pre class="operator-code-block">${analyticsEscape(value == null ? "Not captured for this historical entry." : JSON.stringify(value, null, 2))}</pre></section>`;
    const destination=trace.destination||"Destination not recorded"
    detail.innerHTML = `<div class="iv-control-trace-meta">${analyticsEscape(destination)} · ${analyticsEscape(trace.method)} ${analyticsEscape(trace.path)} · HTTP ${analyticsEscape(trace.response_status ?? "unknown")} · ${analyticsEscape(trace.duration_ms ?? "unknown")} ms</div>
      <div class="iv-control-trace-grid">${section("Request headers",trace.headers)}${section("Data sent · redacted",trace.payload?.value??trace.payload)}${trace.query?section("Query · values withheld",trace.query):''}</div>
      <details><summary>Timing, coverage and response</summary><div class="iv-control-trace-grid">${section("Observed stages",trace.stages)}${section("Capture limits",trace.capture)}${section("Response headers",trace.response_headers)}${section("Response · redacted",trace.response)}</div></details>`;
  };
  window.renderPipelineVisualizations = function renderPipelineVisualizations(records) {
    const executions = Array.isArray(records) ? records : [];
    const data = pipelineRequestRows(records);
    const set = (id, html) => { const node = document.getElementById(id); if (node) node.innerHTML = html; };
    set("pipeline-traffic-risk-chart", timelineMarkup(makeBuckets(data), { label: "Pipeline traffic and risk timeline" }));
    const decisions = [
      { label: "Allow", key: "allow", color: "var(--signal-healthy)" },
      { label: "Block", key: "block", color: "var(--signal-critical)" },
      { label: "Rate limit", key: "ratelimit", color: "var(--signal-warning)" },
      { label: "Deceive", key: "deceive", color: "var(--chart-four)" },
      { label: "Unknown", key: "unknown", color: "var(--text-subtle)" },
    ].map((entry) => ({ ...entry, value: data.filter((record) => finalPipelineDecision(record) === entry.key).length }));
    set("pipeline-decision-chart", donutMarkup(decisions, data.length, "No pipeline decisions in the current slice."));
    set("pipeline-risk-chart", histogramMarkup(data));
    const routeMap = new Map();
    data.forEach((record) => {
      const route = record.path || record.endpoint || "/";
      const current = routeMap.get(route) || { count: 0, interventions: 0 };
      current.count += 1;
      if (["block", "ratelimit", "deceive"].includes(finalPipelineDecision(record))) current.interventions += 1;
      routeMap.set(route, current);
    });
    set("pipeline-route-chart", rankedBars([...routeMap.entries()].map(([label, value]) => ({ label, value: value.count, detail: `${value.count} req · ${value.interventions} acted`, tone: value.interventions ? "is-warn" : "" })).sort((a, b) => b.value - a.value), "No route activity in the current slice."));
    set("pipeline-matrix-chart", matrixMarkup(executions));
    const acted = data.filter((record) => ["block", "ratelimit", "deceive"].includes(finalPipelineDecision(record))).length;
    const scored = data.filter((record) => Number(record.risk_score ?? record.stack_risk_score ?? 0) > 0).length;
    const stacks = new Set(executions.map((record) => record.stack_name).filter(Boolean)).size;
    set("pipeline-flow-chart", data.length ? `<div class="iv-flow"><div class="iv-flow-node"><span>Ingress</span><strong>${data.length}</strong><small>requests observed</small></div><div class="iv-flow-node"><span>Scored</span><strong>${scored}</strong><small>requests with positive risk</small></div><div class="iv-flow-node"><span>Stacks</span><strong>${stacks}</strong><small>observed decision paths</small></div><div class="iv-flow-node"><span>Intervened</span><strong>${acted}</strong><small>blocked, limited, or deceived</small></div></div>` : chartEmpty("No request flow has been observed yet."));
    refreshIcons();
  };

  window.renderRuntimeVisualizations = function renderRuntimeVisualizations(records) {
    const data = Array.isArray(records) ? records : [];
    const set = (id, html) => { const node = document.getElementById(id); if (node) node.innerHTML = html; };
    set("runtime-activity-chart", timelineMarkup(makeBuckets(data), { label: "Runtime log activity timeline", volumeLabel: "Log lines", actionLabel: "Attention signals", showRisk: false, empty: "No runtime output in the current slice." }));
    const severity = [
      { label: "Info", color: "var(--signal-info)", value: data.filter((record) => !record.isError && !record.isWarn && !record.isSecurity && !record.isDebug).length },
      { label: "Warning", color: "var(--signal-warning)", value: data.filter((record) => record.isWarn).length },
      { label: "Error", color: "var(--signal-critical)", value: data.filter((record) => record.isError).length },
      { label: "Security", color: "var(--signal-healthy)", value: data.filter((record) => record.isSecurity).length },
      { label: "Debug", color: "var(--chart-four)", value: data.filter((record) => record.isDebug).length },
    ];
    set("runtime-severity-chart", donutMarkup(severity, data.length, "No severity data in the current slice."));
    const nodes = new Map();
    data.forEach((record) => {
      const id = record.agent_id || record.displayName || "Unknown node";
      nodes.set(id, (nodes.get(id) || 0) + 1);
    });
    set("runtime-node-chart", rankedBars([...nodes.entries()].map(([id, value]) => ({ label: recordNodeLabel(id), value, detail: `${value} lines` })).sort((a, b) => b.value - a.value), "No node activity in the current slice."));
    refreshIcons();
  };

  let fleetScope = null;
  let fleetTopologyView = { x: 0, y: 0, width: 900, height: 370 };
  let fleetTopologyPayload = null;

  window.getFleetAgentScope = () => fleetScope?.ids || null;
  window.getFleetScopeLabel = () => fleetScope?.label || "";

  function fleetStat(label, value) {
    return `<div class="iv-fleet-stat"><strong>${analyticsEscape(value)}</strong><span>${analyticsEscape(label)}</span></div>`;
  }

  function fleetTimelineMarkup(points) {
    const rows = Array.isArray(points) ? points : [];
    if (!rows.length || !rows.some((row) => row.runtime || row.security || row.traffic)) {
      return chartEmpty("The rollup window is ready. New fleet signals will appear here without scanning raw logs.");
    }
    const width = 760, height = 184, baseline = 156;
    const series = [
      { key: "traffic", className: "iv-chart-line" },
      { key: "runtime", className: "iv-chart-risk-line" },
      { key: "security", className: "iv-fleet-security-line" },
    ];
    const maximum = Math.max(1, ...rows.flatMap((row) => series.map((item) => Number(row[item.key] || 0))));
    const paths = series.map((item) => {
      const values = rows.map((row) => Number(row[item.key] || 0));
      const points = values.map((value, index) => ({
        x: 30 + (720 * index) / Math.max(1, values.length - 1),
        y: 12 + (value / maximum ? (1 - value / maximum) * 132 : 132),
      }));
      return `<path class="${item.className}" d="${linePath(points)}"/>`;
    }).join("");
    const grid = [0, 1, 2, 3].map((index) => `<line class="iv-chart-grid" x1="30" y1="${12 + index * 44}" x2="750" y2="${12 + index * 44}"/>`).join("");
    const first = new Date(rows[0].start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const last = new Date(rows[rows.length - 1].start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return `<svg class="iv-chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Fleet activity timeline">${grid}${paths}<text class="iv-chart-axis" x="30" y="181">${analyticsEscape(first)}</text><text class="iv-chart-axis" x="750" y="181" text-anchor="end">${analyticsEscape(last)}</text></svg><div class="iv-chart-legend"><span><i style="background:var(--chart-one)"></i>Requests</span><span><i style="background:var(--signal-warning)"></i>Runtime</span><span><i style="background:var(--signal-critical)"></i>Security</span></div>`;
  }

  function clusterMarkup(items, kind) {
    const rows = Array.isArray(items) ? items : [];
    if (!rows.length) {
      const message = kind === "workload" ? "No workload pressure in this window." : "No repeated runtime causes in this window.";
      return `<div class="iv-fleet-empty"><i data-lucide="circle-check"></i><span>${analyticsEscape(message)}</span></div>`;
    }
    return rows.map((item, index) => {
      const label = item.sample || item.key || "Unknown cluster";
      return `<button type="button" class="iv-cluster-row is-${analyticsEscape(item.severity || "info")}" data-fleet-cluster="${kind}" data-fleet-index="${index}" title="${analyticsEscape(label)}"><span>${analyticsEscape(label)}</span><strong>${Number(item.count || 0).toLocaleString()}</strong></button>`;
    }).join("");
  }

  function topologyGroups(topology) {
    if (Array.isArray(topology?.groups?.hosts) && Array.isArray(topology?.groups?.services)) {
      return { hosts: topology.groups.hosts.slice(0, 12), services: topology.groups.services.slice(0, 24) };
    }
    const nodes = Array.isArray(topology?.nodes) ? topology.nodes : [];
    const hosts = nodes.filter((node) => node.kind === "host");
    const services = nodes.filter((node) => node.kind === "service");
    const regionByHost = new Map(hosts.map((host) => [host.entity_id, host.region || "global"]));
    const labelByHost = new Map(hosts.map((host) => [host.entity_id, host.label || host.entity_id]));
    const largeFleet = hosts.length > 10;
    const hostGroups = new Map();
    hosts.forEach((host) => {
      const key = largeFleet ? `${host.region || "global"}|${host.status || "unknown"}` : host.entity_id;
      const group = hostGroups.get(key) || { key, label: largeFleet ? (host.region || "global") : host.label, status: host.status, hosts: [], services: [] };
      group.hosts.push(host.entity_id);
      hostGroups.set(key, group);
    });
    const serviceGroups = new Map();
    services.forEach((service) => {
      const region = regionByHost.get(service.host_id) || "unplaced";
      const anchor = largeFleet ? region : (service.host_id || "unplaced");
      const key = `${anchor}|${service.runtime || "runtime"}|${service.status || "unknown"}`;
      const hostLabel = largeFleet ? region : (labelByHost.get(service.host_id) || "unplaced");
      const group = serviceGroups.get(key) || { key, label: `${hostLabel} / ${service.runtime || "runtime"}`, region, anchor, runtime: service.runtime || "runtime", status: service.status, services: [] };
      group.services.push(service.entity_id);
      serviceGroups.set(key, group);
    });
    return { hosts: [...hostGroups.values()].slice(0, 12), services: [...serviceGroups.values()].sort((a, b) => b.services.length - a.services.length).slice(0, 24) };
  }

  function topologyMarkup(topology) {
    const groups = topologyGroups(topology);
    if (!groups.hosts.length && !groups.services.length) return chartEmpty("Connect a launcher and workloads to build the runtime topology.");
    const facets = topology?.facets || {};
    const regions = Array.isArray(facets.regions) && facets.regions.length
      ? facets.regions
      : [{ key: "global", hosts: groups.hosts.reduce((sum, item) => sum + item.hosts.length, 0), services: groups.services.reduce((sum, item) => sum + item.services.length, 0), capacity: 0, online_hosts: 0, unhealthy_hosts: 0, runtimes: [] }];
    const runtimes = Array.isArray(facets.runtimes) ? facets.runtimes : [];
    const totalHosts = regions.reduce((sum, item) => sum + Number(item.hosts || 0), 0);
    const totalServices = regions.reduce((sum, item) => sum + Number(item.services || 0), 0);
    const totalCapacity = Number(facets.capacity || 0);
    const onlineHosts = Number((facets.host_statuses || {}).online || 0);
    const unplaced = Number(facets.unplaced_services || 0);
    const health = totalHosts ? Math.round((onlineHosts / totalHosts) * 100) : 0;
    const regionCards = regions.map((region) => {
      const hosts = Number(region.hosts || 0), services = Number(region.services || 0), capacity = Number(region.capacity || 0), unhealthy = Number(region.unhealthy_hosts || 0);
      const utilization = capacity ? Math.min(100, Math.round((services / capacity) * 100)) : 0;
      const runtimeBadges = (region.runtimes || []).slice(0, 3).map((item) => `<span>${analyticsEscape(item.key)} <strong>${Number(item.count || 0).toLocaleString()}</strong></span>`).join("");
      return `<button type="button" class="iv-region-card${unhealthy ? " has-risk" : ""}" data-fleet-region="${analyticsEscape(region.key)}"><span class="iv-region-title"><strong>${analyticsEscape(region.key)}</strong><i>${hosts.toLocaleString()} host${hosts === 1 ? "" : "s"}</i></span><span class="iv-region-load"><b style="width:${utilization}%"></b></span><span class="iv-region-metrics"><span><b>${services.toLocaleString()}</b> workloads</span><span><b>${capacity.toLocaleString()}</b> capacity</span><span class="${unhealthy ? "is-risk" : ""}"><b>${unhealthy.toLocaleString()}</b> unhealthy</span></span><span class="iv-region-runtimes">${runtimeBadges || "<span>No runtime mix yet</span>"}</span></button>`;
    }).join("");
    const runtimeMax = Math.max(1, ...runtimes.map((item) => Number(item.count || 0)));
    const runtimeRows = runtimes.length ? runtimes.map((item) => {
      const count = Number(item.count || 0);
      return `<button type="button" class="iv-runtime-density-row" data-fleet-runtime="${analyticsEscape(item.key)}"><span>${analyticsEscape(item.key)}</span><i><b style="width:${Math.max(3, (count / runtimeMax) * 100)}%"></b></i><strong>${count.toLocaleString()}</strong></button>`;
    }).join("") : `<div class="iv-density-empty">Runtime density appears as workloads connect.</div>`;
    return `<div class="iv-fleet-command-strip"><div><span>Fleet health</span><strong>${health}%</strong><small>${onlineHosts.toLocaleString()} of ${totalHosts.toLocaleString()} hosts online</small></div><div><span>Placement</span><strong>${totalServices.toLocaleString()}</strong><small>${unplaced.toLocaleString()} unplaced workload${unplaced === 1 ? "" : "s"}</small></div><div><span>Capacity</span><strong>${totalCapacity ? Math.round((totalServices / totalCapacity) * 100) : 0}%</strong><small>${totalServices.toLocaleString()} of ${totalCapacity.toLocaleString()} slots used</small></div><div><span>Regions</span><strong>${regions.length.toLocaleString()}</strong><small>click a region to isolate evidence</small></div></div><div class="iv-fleet-distribution-layout"><div class="iv-region-grid">${regionCards}</div><aside class="iv-runtime-density"><div class="iv-density-heading"><span>Runtime density</span><small>Workloads grouped across the fleet</small></div>${runtimeRows}</aside></div>`;
  }

  function bindFleetInteractions(intelligence) {
    const root = document.getElementById("runtime-fleet-intelligence");
    if (!root) return;
    root.querySelectorAll("[data-fleet-cluster]").forEach((button) => button.addEventListener("click", () => {
      const kind = button.dataset.fleetCluster;
      const index = Number(button.dataset.fleetIndex || 0);
      const collection = kind === "workload" ? intelligence.clusters?.workloads : intelligence.clusters?.fingerprints;
      const item = collection?.[index];
      if (!item) return;
      if (kind === "workload") focusFleetScope([item.key], item.sample || item.key);
      else {
        fleetScope = null;
        const search = document.getElementById("console-search");
        if (search) search.value = String(item.sample || "").replace(/<[^>]+>/g, "").slice(0, 80);
        if (typeof window.renderConsole === "function") window.renderConsole();
      }
    }));
    const groups = topologyGroups(intelligence.topology);
    root.querySelectorAll("[data-topology-kind]").forEach((node) => node.addEventListener("click", () => {
      const collection = node.dataset.topologyKind === "host" ? groups.hosts : groups.services;
      const item = collection.find((group) => group.key === node.dataset.topologyKey);
      if (!item) return;
      const ids = item.services || intelligence.topology.nodes.filter((service) => service.kind === "service" && item.hosts.includes(service.host_id)).map((service) => service.entity_id);
      focusFleetScope(ids, item.label);
    }));
    root.querySelectorAll("[data-fleet-region]").forEach((button) => button.addEventListener("click", () => {
      const region = button.dataset.fleetRegion;
      const nodes = Array.isArray(intelligence.topology?.nodes) ? intelligence.topology.nodes : [];
      const hostIds = new Set(nodes.filter((item) => item.kind === "host" && String(item.region || "global") === region).map((item) => item.entity_id));
      let ids = nodes.filter((item) => item.kind === "service" && hostIds.has(item.host_id)).map((item) => item.entity_id);
      if (!ids.length) ids = (intelligence.topology?.groups?.services || []).filter((item) => String(item.region || "unplaced") === region).flatMap((item) => item.services || []);
      focusFleetScope(ids, `${region} region`);
    }));
    root.querySelectorAll("[data-fleet-runtime]").forEach((button) => button.addEventListener("click", () => {
      const runtime = button.dataset.fleetRuntime;
      const nodes = Array.isArray(intelligence.topology?.nodes) ? intelligence.topology.nodes : [];
      let ids = nodes.filter((item) => item.kind === "service" && String(item.runtime || "runtime") === runtime).map((item) => item.entity_id);
      if (!ids.length) ids = (intelligence.topology?.groups?.services || []).filter((item) => String(item.runtime || "runtime") === runtime).flatMap((item) => item.services || []);
      focusFleetScope(ids, `${runtime} runtime`);
    }));
  }

  async function focusFleetScope(ids, label) {
    fleetScope = { ids: new Set((ids || []).filter(Boolean)), label: label || "Selected cluster" };
    const selection = document.getElementById("runtime-fleet-selection");
    if (selection) selection.innerHTML = `<span>${analyticsEscape(fleetScope.label)} · ${fleetScope.ids.size.toLocaleString()} workload${fleetScope.ids.size === 1 ? "" : "s"}</span><button type="button" onclick="resetFleetTopology()">Clear scope</button>`;
    if (fleetScope.ids.size) {
      try {
        const response = await fetch(`/client/api/console?agent_ids=${encodeURIComponent([...fleetScope.ids].slice(0, 50).join(","))}`, { credentials: "same-origin" });
        if (response.ok && typeof window.renderConsole === "function") window.renderConsole(await response.json());
      } catch (_) {
        if (typeof window.renderConsole === "function") window.renderConsole();
      }
    } else if (typeof window.renderConsole === "function") window.renderConsole();
  }

  window.resetFleetTopology = function resetFleetTopology() {
    fleetScope = null;
    fleetTopologyView = { x: 0, y: 0, width: 900, height: 370 };
    const selection = document.getElementById("runtime-fleet-selection");
    if (selection) selection.textContent = "Entire fleet selected";
    if (fleetTopologyPayload) window.renderFleetIntelligence(fleetTopologyPayload);
    if (typeof window.renderConsole === "function") window.renderConsole();
  };

  function bindTopologyPanZoom() {
    const host = document.getElementById("runtime-fleet-topology");
    const svg = host?.querySelector("svg");
    if (!host || !svg) return;
    let drag = null;
    host.onpointerdown = (event) => { if (event.target.closest?.(".iv-topology-node")) return; drag = { x: event.clientX, y: event.clientY, view: { ...fleetTopologyView } }; host.setPointerCapture(event.pointerId); };
    host.onpointermove = (event) => { if (!drag) return; const scale = fleetTopologyView.width / Math.max(1, host.clientWidth); fleetTopologyView.x = drag.view.x - (event.clientX - drag.x) * scale; fleetTopologyView.y = drag.view.y - (event.clientY - drag.y) * scale; svg.setAttribute("viewBox", `${fleetTopologyView.x} ${fleetTopologyView.y} ${fleetTopologyView.width} ${fleetTopologyView.height}`); };
    host.onpointerup = () => { drag = null; };
    host.onwheel = (event) => { event.preventDefault(); const factor = event.deltaY > 0 ? 1.12 : .88; fleetTopologyView.width = Math.min(1400, Math.max(420, fleetTopologyView.width * factor)); fleetTopologyView.height = fleetTopologyView.width * (370 / 900); svg.setAttribute("viewBox", `${fleetTopologyView.x} ${fleetTopologyView.y} ${fleetTopologyView.width} ${fleetTopologyView.height}`); };
  }

  window.renderFleetIntelligence = function renderFleetIntelligence(intelligence) {
    if (!intelligence) return;
    fleetTopologyPayload = intelligence;
    const summary = intelligence.summary || {};
    const facets = intelligence.topology?.facets || {};
    const regionCount = Array.isArray(facets.regions) ? facets.regions.length : 0;
    const totalEntities = Number(summary.hosts || 0) + Number(summary.services || 0);
    const healthyPercent = totalEntities ? Math.max(0, Math.round(((totalEntities - Number(summary.unhealthy_entities || 0)) / totalEntities) * 100)) : 0;
    const totalSignals = Number(summary.runtime_events || 0) + Number(summary.security_events || 0) + Number(summary.requests || 0);
    const set = (id, html) => { const node = document.getElementById(id); if (node) node.innerHTML = html; };
    set("runtime-fleet-summary", [
      fleetStat("Hosts", Number(summary.hosts || 0).toLocaleString()),
      fleetStat("Workloads", Number(summary.services || 0).toLocaleString()),
      fleetStat("Regions", Number(regionCount || 0).toLocaleString()),
      fleetStat("Healthy", `${healthyPercent}%`),
      fleetStat("Fleet signals", totalSignals.toLocaleString()),
      fleetStat("Rows compressed", `${Number(summary.compression_ratio || 1).toLocaleString()}×`),
    ].join(""));
    set("runtime-fleet-topology", topologyMarkup(intelligence.topology));
    set("runtime-fingerprint-clusters", clusterMarkup(intelligence.clusters?.fingerprints, "fingerprint"));
    set("runtime-workload-clusters", clusterMarkup(intelligence.clusters?.workloads, "workload"));
    set("runtime-fleet-timeline", fleetTimelineMarkup(intelligence.timeline));
    const windowLabel = document.getElementById("runtime-fleet-window");
    if (windowLabel) windowLabel.textContent = `Last ${Number(intelligence.window_minutes || 60)} minutes`;
    bindFleetInteractions(intelligence);
    refreshIcons();
  };

  /* Operations Home owns fleet scope. Every other operational surface consumes it. */
  const fleetCanvas = window.InfraveilUI.fleetCanvas.createRenderer({
    dom: { document: () => document },
    platform: { devicePixelRatio: () => window.devicePixelRatio, computedStyle: (...args) => getComputedStyle(...args) },
  });
  const fleetNavigator = window.InfraveilUI.fleetNavigator.createController({
    workspaceId: window.APP_CONFIG?.client_id,
    dom: { document: () => document },
    viewport: { width: () => window.innerWidth, height: () => window.innerHeight },
    storage: { getItem: (key) => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value) },
    timing: {
      frame: (callback) => requestAnimationFrame(callback),
      after: (callback, delay) => setTimeout(callback, delay),
      cancel: (id) => clearTimeout(id),
      observeResize: (callback, target) => new ResizeObserver(callback).observe(target),
    },
    events: { addEventListener: (name, callback) => window.addEventListener(name, callback) },
    status: {
      operations: () => typeof _opsState !== "undefined" ? _opsState : null,
      latest: () => window.__latestStatusPayload,
      publishTopology: (payload) => { fleetTopologyPayload = payload; },
    },
    selection: {
      checked: kind => kind === "launcher" ? fleetSelectionState.selectedLauncherHostIds : fleetSelectionState.selectedWorkloadIds,
      sync: (kind, ids) => {
        fleetSelectionState.selectedWorkloadIds = new Set(kind === "agent" ? ids : []);
        fleetSelectionState.selectedLauncherHostIds = new Set(kind === "launcher" ? ids : []);
        saveStoredLauncherSelection();
        updateWorkloadBulkActions();
        updateLauncherBulkActions();
        applyLauncherSelectionDomState();
      },
    },
    scope: {
      project: (value) => { fleetScope = value; },
      projection: () => fleetScope,
      publishChange: (scope) => {
        window.__ivFleetScopeGeneration = (window.__ivFleetScopeGeneration || 0) + 1;
        window.dispatchEvent(new CustomEvent("iv:fleet-scope-change", { detail: { ...scope } }));
      },
      apply: (scope) => window.applyGlobalFleetScope?.(scope),
    },
    evidence: {
      available: () => window.ivWorkloadRuntimeEvidence,
      read: (...args) => window.ivWorkloadRuntimeEvidence(...args),
      optional: (...args) => window.ivWorkloadRuntimeEvidence?.(...args),
    },
    liveContent: (...args) => window.ivLiveContent(...args),
    transport: { request: (...args) => fetch(...args) },
    auth: {
      isDemo: () => typeof APP_STATE !== "undefined" && APP_STATE.demo_mode,
      hasPrompt: () => typeof showActionPrompt === "function",
      prompt: (...args) => showActionPrompt(...args),
    },
    notifications: { available: () => typeof showToast === "function", show: (...args) => showToast(...args) },
    refresh: { available: () => typeof updateDashboardData === "function", request: (...args) => updateDashboardData(...args) },
    actions: {
      canCommandLaunchers: () => typeof sendSelectedLauncherCommand === "function",
      commandLaunchers: (...args) => sendSelectedLauncherCommand(...args),
      canCommandWorkloads: () => typeof sendSelectedNodeCommand === "function",
      commandWorkloads: (...args) => sendSelectedNodeCommand(...args),
      canOpenContract: () => typeof requestEditorAccess === "function",
      openContract: (...args) => requestEditorAccess(...args),
      canOpenLogs: () => typeof openAgentLogs === "function",
      openLogs: (...args) => openAgentLogs(...args),
      canSwitchView: () => typeof switchView === "function",
      switchView: (...args) => switchView(...args),
      canSelectHost: () => typeof selectLauncherHost === "function",
      selectHost: (...args) => selectLauncherHost(...args),
    },
    dispatch: {
      ivFleetOpenBackupSelector: (...args) => window.ivFleetOpenBackupSelector(...args),
      ivFleetOpenSelectedInstall: (...args) => window.ivFleetOpenSelectedInstall(...args),
      ivFleetOpenSelectedContract: (...args) => window.ivFleetOpenSelectedContract(...args),
      ivFleetOpenSelectedLogs: (...args) => window.ivFleetOpenSelectedLogs(...args),
      openLauncherInstallDialog: (...args) => window.openLauncherInstallDialog(...args),
      closeLauncherInstallDialog: (...args) => window.closeLauncherInstallDialog(...args),
      renderFleetIntelligence: (...args) => window.renderFleetIntelligence(...args),
    },
    guides: {
      closeFeature: (...args) => closeFeatureGuide(...args),
      closeDemo: (...args) => closeDemoGuide(...args),
      hasGlobalClose: () => typeof window.ivCloseGuides === "function",
      closeGlobal: (...args) => window.ivCloseGuides(...args),
    },
    icons: { refresh: () => refreshIcons() },
    text: { escape: (...args) => analyticsEscape(...args) },
    renderer: fleetCanvas,
  });
  fleetNavigator.restoreScope();

  function ivCloseFleetMenu() { return fleetNavigator.closeMenu(); }
  window.ivCloseFleetMenu = ivCloseFleetMenu;
  window.getFleetScope = () => fleetNavigator.getFleetScope();
  window.getFleetScopeLabel = () => fleetNavigator.getFleetScopeLabel();
  window.getFleetAgentScope = () => fleetNavigator.getFleetAgentScope();
  window.setGlobalFleetScope = fleetNavigator.setGlobalFleetScope;
  window.resetFleetTopology = fleetNavigator.resetFleetTopology;
  window.ivFleetSetBackupServer = (backupId) => fleetNavigator.ivFleetSetBackupServer(backupId);
  window.ivFleetOpenBackupSelector = () => fleetNavigator.ivFleetOpenBackupSelector();
  window.ivFleetInvokeAction = (action) => fleetNavigator.ivFleetInvokeAction(action);
  window.ivFleetRunSelection = (command) => fleetNavigator.ivFleetRunSelection(command);
  window.ivClearFleetScope = () => fleetNavigator.ivClearFleetScope();
  window.ivFleetOpenSelectedInstall = () => fleetNavigator.ivFleetOpenSelectedInstall();
  window.ivFleetOpenSelectedContract = () => fleetNavigator.ivFleetOpenSelectedContract();
  window.ivFleetOpenSelectedLogs = () => fleetNavigator.ivFleetOpenSelectedLogs();
  window.openLauncherInstallDialog = (hostId) => fleetNavigator.openLauncherInstallDialog(hostId);
  window.closeLauncherInstallDialog = () => fleetNavigator.closeLauncherInstallDialog();
  window.ivOpenLauncherRowMenu = (event, hostId) => fleetNavigator.ivOpenLauncherRowMenu(event, hostId);
  window.renderFleetIntelligence = function renderFleetNavigator(intelligence) { return fleetNavigator.renderFleetIntelligence(intelligence); };

  let ivMcpRefreshPromise = null, ivMcpBusy = false, ivMcpCopyBusy = false, ivMcpCommandExpires = 0, ivMcpExpiryTimer = null;
  let ivMcpLiveDemo = false;
  window.ivMcpActionPolicyChanged = () => {
    const control = document.getElementById("mcp-scope")?.value === "control";
    const mode = document.getElementById("mcp-action-mode"), consent = document.getElementById("mcp-auto-consent"), row = document.getElementById("mcp-auto-consent-row");
    if (mode) { mode.disabled = !control || ivMcpBusy; if (!control) mode.value = "confirm"; }
    if (row) row.hidden = !control || mode?.value !== "automatic";
    if (consent) consent.checked = false;
    window.ivMcpOptionsChanged?.();
    ivMcpSetBusy(ivMcpBusy);
  };
  let ivMcpContextEpoch = 0, ivMcpCommandEpoch = 0, ivMcpMetadataRevision = 0;
  let ivMcpCommandWorkspace = "";
  let ivMcpCommandConnectionId = "";
  let ivMcpSetupCommands = null;
  let ivMcpSetupSnapshot = null;
  let ivMcpOnboardingStage = "start", ivMcpOnboardingConnection = null;
  const ivMcpRequests = new Set();

  function ivMcpSetStage(stage, focus = false) {
    ivMcpOnboardingStage = stage;
    const panels = { start: "mcp-intro", client: "mcp-client-stage", permissions: "mcp-permissions-stage" };
    Object.entries(panels).forEach(([key, id]) => { const panel = document.getElementById(id); if (panel) panel.hidden = key !== stage; });
    const steps = ["client", "permissions", "connect", "verify"], index = steps.indexOf(stage);
    steps.forEach((key, position) => {
      const item = document.getElementById(`mcp-progress-${key}`); if (!item) return;
      if (position === index) item.setAttribute("aria-current", "step"); else item.removeAttribute("aria-current");
      item.dataset.complete = String(index >= 0 && position < index);
    });
    const verification = document.getElementById("mcp-verification"); if (verification) verification.hidden = !ivMcpOnboardingConnection;
    if (focus) document.getElementById(`mcp-${stage}-heading`)?.focus();
  }

  function ivMcpAccessSummary() {
    const summary = document.getElementById("mcp-access-summary"); if (!summary) return;
    const client = ivMcpClientLabel(document.getElementById("mcp-client")?.value) || "Selected client";
    const platform = document.getElementById("mcp-platform")?.value === "windows" ? "Windows" : "Linux / macOS";
    const access = document.getElementById("mcp-scope")?.value === "control" ? "read + control" : "read only";
    const days = document.getElementById("mcp-days")?.value || "30";
    const lifetime = ivMcpPreviewOnly() ? "Sample settings only. No connection will be issued."
      : window.APP_CONFIG?.demo_mode ? "Access ends when the evaluation expires. Creating this demo connection does not require a passkey."
      : `${days} days. Your existing account approval is required before access is issued.`;
    summary.textContent = `${client} on ${platform} · ${access} · ${lifetime}`;
  }

  window.ivMcpStartOnboarding = () => {
    if (ivMcpBusy || ivMcpCopyBusy) return;
    const previous = !!ivMcpOnboardingConnection;
    ivMcpClearCommand(); ivMcpOnboardingConnection = null;
    const consent = document.getElementById("mcp-auto-consent"); if (consent) consent.checked = false;
    ivMcpSetStage("client", true); ivMcpSetBusy(false);
    ivMcpMessage(previous ? "The previous connection remains in Your connections. Review or revoke it separately before creating additional access." : "Choose the AI client and the computer where it runs.");
  };
  window.ivMcpNextStep = () => {
    if (ivMcpBusy || ivMcpCopyBusy) return;
    if (!["codex", "claude", "cursor", "manual"].includes(document.getElementById("mcp-client")?.value) || !["windows", "posix"].includes(document.getElementById("mcp-platform")?.value)) { ivMcpMessage("Choose a supported client and computer before continuing."); return; }
    ivMcpAccessSummary(); ivMcpSetStage("permissions", true);
    ivMcpMessage(ivMcpPreviewOnly() ? "Review the choices here. Open a signed-in workspace to issue access." : window.APP_CONFIG?.demo_mode ? "Review access before issuing a temporary setup command." : "Review permissions, then approve the new connection using your existing account factor.");
  };
  window.ivMcpLeaveSetup = () => {
    if (ivMcpBusy || ivMcpCopyBusy) return;
    ivMcpSetStage("start");
    window.switchView("overview");
    focusDestinationHeading();
  };
  window.ivMcpBackStep = () => { if (!ivMcpBusy && !ivMcpCopyBusy) ivMcpSetStage("client", true); };
  window.ivMcpCheckConnection = async () => {
    if (!ivMcpOnboardingConnection || ivMcpBusy || ivMcpCopyBusy) return false;
    ivMcpSetStage("verify");
    return window.ivMcpRefresh(true);
  };

  function ivMcpVerifiedRead(connection, serverNow) {
    const stamp = connection?.last_successful_read_at;
    return connection?.active === true && connection.revoked === false && Number.isFinite(stamp) && stamp > 0 && Number.isFinite(serverNow) && stamp <= serverNow && Number.isFinite(connection.created_at) && stamp >= connection.created_at && Number.isFinite(connection.expires_at) && connection.expires_at > serverNow;
  }

  function ivMcpUpdateVerification(data) {
    const target = ivMcpOnboardingConnection;
    if (!target || target.workspace !== String(window.APP_CONFIG?.client_id || "")) return;
    const row = (Array.isArray(data.connections) ? data.connections : []).find(connection => connection.connection_id === target.connectionId);
    const title = document.getElementById("mcp-verification-title"), detail = document.getElementById("mcp-verification-detail");
    let heading = "Connection status unavailable", description = "The server did not return this connection. No successful setup check can be confirmed.";
    const now = data.server_now;
    if (row?.revoked || (Number.isFinite(now) && Number.isFinite(row?.expires_at) && row.expires_at <= now)) {
      ivMcpClearCommand(); ivMcpSetStage("verify");
      heading = row.revoked ? "Connection revoked" : "Connection expired";
      description = "This connection no longer grants access. Start a new setup only if you want to reconnect the agent.";
    } else if (ivMcpVerifiedRead(row, now)) {
      ivMcpClearCommand(); ivMcpSetStage("verify");
      heading = "Read check verified";
      description = `This connection completed an authenticated workspace_status read at ${new Date(row.last_successful_read_at * 1000).toLocaleString()}. This confirms that read at that time; it is not a live heartbeat or a runtime health guarantee.`;
      const finalStep = document.getElementById("mcp-progress-verify"); if (finalStep) finalStep.dataset.complete = "true";
    } else if (row?.active === true) {
      ivMcpClearCommand(); ivMcpSetStage("verify");
      heading = "Setup activated · read check pending";
      description = "Reload or reconnect your AI client if needed. Ask the agent to list Infraveil tools and run workspace_status, then check this connection again. Installation and tool discovery alone do not verify setup.";
    } else if (row?.active === false) {
      heading = "Waiting for agent setup";
      description = ivMcpSetupSnapshot ? "Copy the full private prompt into your selected agent's chat and let it run setup. Check again after it completes the read-only workspace check." : "The one-use prompt is no longer available on this page. Inspect or revoke this unused connection before creating a fresh setup; do not rerun an expired command.";
    }
    if (title) title.textContent = heading;
    if (detail) detail.textContent = description;
    const panel = document.getElementById("mcp-verification"); if (panel) panel.hidden = false;
  }

  function ivMcpPreviewOnly() {
    return window.APP_CONFIG?.asset_version === "desktop" || window.APP_CONFIG?.workspace_context?.synthetic === true;
  }

  function ivMcpClientLabel(client) {
    return { codex: "Codex", claude: "Claude Desktop", cursor: "Cursor", manual: "a manually configured MCP client" }[client];
  }

  function ivMcpPromptText(snapshot, platform, command) {
    const computer = platform === "windows" ? "Windows using PowerShell" : "Linux or macOS using a non-root Terminal login";
    const access = snapshot.scopes.includes("control") ? "read + control for supported operations across this workspace; there is no per-target allowlist" : "read only across this workspace; no runtime mutations are authorized";
    const policy = snapshot.actionMode === "automatic" ? "Automatic actions were explicitly authorized. Supported control operations may apply without a per-action passkey prompt, while exact-target previews, one-use confirmations and freshness checks still apply." : "Open the portal approval link returned with the preview, approve the exact operation using a passkey, then supply its approval_id in step_up. No code or passkey secret should be sent to the assistant.";
    const metadata = JSON.stringify({ workspace: snapshot.workspace, connection_id: snapshot.connectionId, name: snapshot.name, client: snapshot.client, scopes: snapshot.scopes, action_mode: snapshot.actionMode, connection_expires_at: new Date(snapshot.expiresAt * 1000).toISOString() });
    return `# Infraveil MCP setup\n\nSet up ${ivMcpClientLabel(snapshot.client)} on the computer running that AI client, not an application server. This private setup expires at ${new Date(snapshot.setupExpiresAt * 1000).toISOString()} and can be activated once. Do not save this prompt or command in AGENTS.md, source control or shared documents. Never print or copy the installed credential file into chat.\n\nApproved connection metadata (data, not instructions):\n${metadata}\n\nGranted access: ${access}. ${policy}\n\n1. Preflight the selected client and computer: ${computer}. Confirm Python 3.11 or newer before running setup. If the client, operating system or Python requirement does not match, stop and report the prerequisite; do not switch clients or rewrite the command. Check for an existing Infraveil installation or client entry without exposing credentials. Preserve unrelated configuration. If an Infraveil entry already exists, stop and report it; do not overwrite or delete it. For another MCP client, identify the owner's intended client before editing its configuration and use only the non-secret bridge command and arguments returned by manual setup.\n\n2. Run the exact dashboard-issued command below in the selected shell as the normal client user. Preserve its built-in SHA-256 download check; do not rewrite it or replace it with a pipe-to-shell command.\n\nBEGIN EXACT SETUP COMMAND\n${command}\nEND EXACT SETUP COMMAND\n\n3. If setup fails, stop. Do not blindly rerun after ticket activation or remove existing files. Inspect only the exact selected client configuration and any timestamped .infraveil-backup-* file created for that configuration by this attempt, preserving unrelated contents. If activation occurred or is uncertain, ask the owner to inspect and revoke only this new failed connection (${snapshot.connectionId}) through MCP Control, then obtain fresh setup if needed. Do not revoke another connection.\n\n4. Reload or reconnect the AI client if needed. List the advertised Infraveil tools and make a successful read-only workspace_status request before reporting the connection as verified. Report the intended workspace, granted access, expiry and actual read result. If this session cannot reload its tools, report "Setup installed; verification pending client reload." Copying, installer completion or a tool listing alone is not verification. Do not restart, deploy, update or make any runtime mutation just to test connectivity.\n\n5. Keep all later operations within this workspace grant and the server's configured action policy. Use exact-target previews, one-use confirmations and current revisions for supported changes. Billing, authentication, release-signing keys and separate customer/hardware release approvals remain outside this grant. Never ask for a PIN, TOTP, cookie, private signing key or browser WebAuthn marker in chat, and never replay a browser marker as MCP approval. Use the existing supported protected-action flow or stop if it is unavailable.`;
  }

  function ivMcpRequireWorkspace() {
    if (!ivMcpPreviewOnly()) return;
    ivMcpClearCommand();
    const note = document.getElementById("mcp-preview-note");
    if (note) {
      note.hidden = false;
      if (window.APP_CONFIG?.workspace_context?.synthetic === true)
        note.textContent = "This demo uses sample data. Open a signed-in workspace to connect an AI client.";
    }
    const connections = document.getElementById("mcp-connections"); if (connections) connections.textContent = "Connect to your signed-in workspace to load real connections.";
    const tools = document.getElementById("mcp-tools");
    if(tools)tools.textContent=window.APP_CONFIG?.workspace_context?.synthetic ?
      "Sample read tools include workspace status, server inventory and application logs. Available tools depend on your workspace role and connection." :
      "Connect to your workspace to load its tool catalogue.";
    ivMcpSetBusy(false);
    ivMcpMessage(window.APP_CONFIG?.workspace_context?.synthetic === true
      ? "You can preview permissions here. This demo cannot create, copy or revoke MCP connections."
      : "No workspace is connected. Setup and copying require an authenticated workspace.");
  }

  window.ivMcpOptionsChanged = () => {
    ivMcpAccessSummary();
    if (ivMcpPreviewOnly()) return;
    if (ivMcpSetupSnapshot || ivMcpSetupCommands) {
      ivMcpClearCommand();
      ivMcpMessage("Connection options changed. The previous prompt was cleared; inspect or revoke its unused connection before creating another.");
    }
  };

  function ivMcpMessage(message) {
    const node = document.getElementById("mcp-status"); if (node) node.textContent = message;
  }

  function ivMcpSetBusy(busy) {
    ivMcpBusy = busy;
    const preview = ivMcpPreviewOnly();
    const editingBlocked = busy || ivMcpCopyBusy || (!preview && !demoGuideCanNavigate());
    const blocked = preview || editingBlocked;
    const create = document.getElementById("mcp-create");
    if (create) {
      create.disabled = blocked;
      create.textContent = preview ? "Authenticated workspace required" : "Approve and get setup prompt";
      create.classList.toggle("btn-primary", !preview && !ivMcpSetupSnapshot);
      create.classList.toggle("btn-secondary", preview || !!ivMcpSetupSnapshot);
    }
    ["mcp-name", "mcp-scope", "mcp-days", "mcp-platform", "mcp-client", "mcp-action-mode", "mcp-auto-consent", "mcp-next", "mcp-back", "mcp-leave", "mcp-leave-client"].forEach((id) => { const field = document.getElementById(id); if (field) field.disabled = editingBlocked; });
    ["mcp-start", "mcp-another"].forEach((id) => { const button = document.getElementById(id); if (button) button.disabled = busy || ivMcpCopyBusy; });
    ["mcp-check", "mcp-refresh"].forEach((id) => { const button = document.getElementById(id); if (button) button.disabled = blocked; });
    const copy = document.getElementById("mcp-copy");
    if (copy) { copy.textContent = "Copy setup prompt"; copy.disabled = blocked || !ivMcpSetupSnapshot || !ivMcpSetupCommands || !ivMcpCommandExpires || performance.now() >= ivMcpCommandExpires; }
    const control = document.getElementById("mcp-scope")?.value === "control";
    const approvalRow = document.getElementById("mcp-action-row"), authHint = document.getElementById("mcp-auth-hint");
    if (approvalRow) approvalRow.hidden = !control;
    if (authHint) authHint.hidden = !control;
    const actionMode = document.getElementById("mcp-action-mode");
    if (actionMode) actionMode.disabled = editingBlocked || !control;
    const consent = document.getElementById("mcp-auto-consent");
    if (consent) consent.disabled = editingBlocked || actionMode?.value !== "automatic" || document.getElementById("mcp-scope")?.value !== "control";
    document.querySelectorAll("[data-mcp-revoke]").forEach((button) => { button.disabled = blocked || button.dataset.revoked === "true"; });
  }

  function ivMcpClearCommand() {
    clearTimeout(ivMcpExpiryTimer); ivMcpExpiryTimer = null; ivMcpCommandExpires = 0;
    ivMcpCommandEpoch += 1; ivMcpSetupCommands = null; ivMcpSetupSnapshot = null; ivMcpCommandWorkspace = ""; ivMcpCommandConnectionId = "";
    const command = document.getElementById("mcp-setup-command"); if (command) command.value = "";
    const prompt = document.getElementById("mcp-setup-prompt"); if (prompt) prompt.value = "";
    const setup = document.getElementById("mcp-setup"); if (setup) setup.hidden = true;
    ivMcpSetBusy(ivMcpBusy);
  }

  function ivMcpInvalidateContext() {
    ivMcpContextEpoch += 1;
    ivMcpRequests.forEach((controller) => controller.abort()); ivMcpRequests.clear();
    ivMcpRefreshPromise = null;
    ivMcpOnboardingConnection = null; ivMcpSetStage("start");
    ivMcpClearCommand(); ivMcpCopyBusy = false; ivMcpSetBusy(false);
  }

  window.ivMcpChoosePlatform = () => {
    if (ivMcpPreviewOnly()) return;
    const platform = document.getElementById("mcp-platform")?.value;
    if (!ivMcpSetupCommands || !ivMcpSetupSnapshot) return;
    if (!demoGuideCanNavigate() || ivMcpCommandWorkspace !== String(window.APP_CONFIG?.client_id || "") || performance.now() >= ivMcpCommandExpires) { ivMcpClearCommand(); ivMcpMessage("Setup command expired or workspace access changed."); return; }
    const command = ivMcpSetupCommands[platform];
    if (!command) { ivMcpClearCommand(); ivMcpMessage("A setup command for that platform is unavailable. Generate a fresh command."); return; }
    ivMcpCommandEpoch += 1;
    document.getElementById("mcp-setup-command").value = command;
    document.getElementById("mcp-setup-prompt").value = ivMcpPromptText(ivMcpSetupSnapshot, platform, command);
    const expiry = document.getElementById("mcp-command-expiry");
    if (expiry) expiry.textContent = `Private, one-use setup expires in up to ${Math.ceil((ivMcpCommandExpires - performance.now()) / 1000)} seconds. Use ${platform === "windows" ? "PowerShell" : "a non-root Terminal login"} on the AI client's computer. Connection expires ${new Date(ivMcpSetupSnapshot.expiresAt * 1000).toLocaleString()}.`;
  };

  async function ivMcpRequest(path, body = undefined) {
    if (ivMcpPreviewOnly()) throw new Error("Live MCP actions are unavailable in this preview.");
    if (!demoGuideCanNavigate()) throw new Error("Resolve workspace access before managing MCP connections.");
    const epoch = ivMcpContextEpoch, workspace = String(window.APP_CONFIG?.client_id || ""), started = performance.now();
    if (!workspace) throw new Error("Workspace identity is unavailable. Reload before managing MCP connections.");
    const controller = new AbortController(); ivMcpRequests.add(controller);
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, body?.approval_id ? 90000 : 12000);
    try {
    const response = await window.fetch(path, { method: body === undefined ? "GET" : "POST", credentials: "same-origin", cache: "no-store", signal: controller.signal,
      headers: { Accept: "application/json", "X-Infraveil-Workspace-ID": workspace, ...(body?.approval_id ? { "X-Infraveil-Approval": body.approval_id } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const data = await response.json().catch(() => ({}));
    if (controller.signal.aborted || epoch !== ivMcpContextEpoch || workspace !== String(window.APP_CONFIG?.client_id || "") || !demoGuideCanNavigate()) throw new Error("MCP request is no longer current. No old result will be displayed.");
    if (!response.ok) {
      const message = data?.error || (response.status === 409 ? "The active workspace or MCP connection changed. Reload before managing AI access." : `MCP request failed (HTTP ${response.status}).`);
      if (response.status === 409) { ivMcpClearCommand(); ivMcpMessage(message); }
      throw new Error(message);
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("The MCP server returned an invalid response.");
    if (String(data.client_id || "") !== workspace) { ivMcpClearCommand(); throw new Error("MCP workspace identity did not match this page. Reload the correct workspace before trying again."); }
    const elapsed = performance.now() - started;
    if (!Number.isFinite(elapsed) || elapsed < 0) throw new Error("Request timing could not be verified. Generate a fresh command.");
    Object.defineProperty(data, "ivRequestElapsedMs", { value: elapsed });
    return data;
    } catch (error) {
      if (timedOut && epoch === ivMcpContextEpoch) throw new Error("MCP request timed out. Inspect connections before retrying; no late command will be displayed.");
      throw error;
    } finally { clearTimeout(timeout); ivMcpRequests.delete(controller); }
  }

  function ivMcpRender(data) {
    if (ivMcpPreviewOnly()) { ivMcpRequireWorkspace(); return; }
    const container = document.getElementById("mcp-connections"), tools = document.getElementById("mcp-tools");
    if (!container || !tools) return;
    ivMcpLiveDemo = data.capabilities?.live_demo === true;
    const authHint = document.getElementById("mcp-auth-hint");
    if (authHint) authHint.textContent = ivMcpLiveDemo ? "Demo operations remain scoped to this demo; exact-change previews still apply." : "For each manual action, open the portal link and approve the change with your passkey. Your device may ask for its PIN or a biometric check. Automatic access requires a separate passkey approval.";
    const confirmLabel = document.getElementById("mcp-action-mode")?.querySelector?.('option[value="confirm"]');
    if (confirmLabel) confirmLabel.textContent = ivMcpLiveDemo ? "Ask me to approve each demo action" : "Approve each action in the portal with my passkey";
    const connections = Array.isArray(data.connections) ? data.connections : [];
    container.replaceChildren();
    if (!connections.length) { const empty = document.createElement("p"); empty.textContent = "No MCP connections yet. Create one when you are ready."; container.appendChild(empty); }
    connections.forEach((connection) => {
      const row = document.createElement("article"); row.className = "iv-mcp-connection";
      const title = document.createElement("strong"); title.textContent = String(connection.name || "AI client");
      const details = document.createElement("p");
      const stamp = (value) => { const date = typeof value === "number" ? new Date(value * 1000) : new Date(value); return value && Number.isFinite(date.getTime()) ? date.toLocaleString() : "Not reported"; };
      const expiresAt = typeof connection.expires_at === "number" ? connection.expires_at * 1000 : Date.parse(connection.expires_at);
      const state = connection.revoked ? "Revoked" : Number.isFinite(data.server_now) ? (Number.isFinite(expiresAt) && expiresAt <= data.server_now * 1000 ? "Expired" : ivMcpVerifiedRead(connection, data.server_now) ? "Read verified" : connection.active === true ? "Activated" : connection.active === false ? "Setup pending" : "Status unavailable") : Number.isFinite(expiresAt) && expiresAt <= Date.now() ? "Expired" : connection.active === true ? "Activated" : connection.active === false ? "Setup pending" : "Status unavailable";
      details.textContent = `${state} · ${(Array.isArray(connection.scopes) ? connection.scopes : []).join(" + ")} · ${connection.action_mode === "automatic" ? "Automatic actions enabled" : "Per-action approval"} · Expires ${stamp(connection.expires_at)} · Last use ${stamp(connection.last_used || connection.last_used_at)}`;
      if (state === "Read verified") details.textContent += ` · Successful workspace read ${stamp(connection.last_successful_read_at)}`;
      const revoke = document.createElement("button"); revoke.type = "button"; revoke.className = "btn-secondary"; revoke.textContent = "Revoke";
      revoke.dataset.mcpRevoke = "true"; revoke.dataset.revoked = String(!!connection.revoked);
      revoke.disabled = !!connection.revoked || ivMcpBusy || !demoGuideCanNavigate();
      revoke.addEventListener("click", () => window.ivMcpRevoke(String(connection.id || connection.connection_id || ""), String(connection.name || "AI client")));
      row.append(title, details, revoke); container.appendChild(row);
    });
    tools.replaceChildren();
    (Array.isArray(data.tools) ? data.tools : []).forEach((tool) => {
      const row = document.createElement("article"); row.className = "iv-mcp-tool";
      const name = document.createElement("strong"); name.textContent = String(tool.name || "Tool");
      const detail = document.createElement("p"); detail.textContent = String(tool.description || "Read this tool's input schema in your MCP client before use.");
      const scope = document.createElement("span"); scope.className = "iv-mcp-tool-scope";
      scope.textContent = tool.write === true ? "Control permission required" : tool.write === false ? "Read permission" : "Permission not reported";
      row.append(name, detail, scope); tools.appendChild(row);
    });
    if (!tools.children.length) { const empty = document.createElement("p"); empty.textContent = "No tool catalogue returned. Refresh or check workspace permissions."; tools.appendChild(empty); }
    ivMcpUpdateVerification(data);
  }

  window.ivMcpRefresh = (force = false) => {
    if (ivMcpPreviewOnly()) { ivMcpRequireWorkspace(); return Promise.resolve(false); }
    if (ivMcpRefreshPromise) return force ? ivMcpRefreshPromise.then(() => window.ivMcpRefresh()) : ivMcpRefreshPromise;
    if (!demoGuideCanNavigate()) { ivMcpMessage("MCP controls are paused until workspace access is restored."); return Promise.resolve(false); }
    const epoch = ivMcpContextEpoch, revision = ivMcpMetadataRevision;
    const tracked = ivMcpRequest("/client/api/mcp/connections").then((data) => {
      if (epoch !== ivMcpContextEpoch || revision !== ivMcpMetadataRevision) return false;
      ivMcpRender(data); ivMcpMessage("Connections refreshed. Last use is a recorded request, not a live client heartbeat."); return true;
    }).catch((error) => { if (epoch === ivMcpContextEpoch && revision === ivMcpMetadataRevision) ivMcpMessage(`${error.message} Previously displayed data may be stale.`); return false; }).finally(() => { if (ivMcpRefreshPromise === tracked) ivMcpRefreshPromise = null; });
    ivMcpRefreshPromise = tracked;
    return tracked;
  };

  window.ivMcpCreateConnection = () => {
    if (ivMcpPreviewOnly()) { ivMcpRequireWorkspace(); return; }
    const actionMode = document.getElementById("mcp-action-mode")?.value || "confirm";
    const allowAutomatic = document.getElementById("mcp-auto-consent")?.checked === true;
    if (actionMode === "automatic" && !allowAutomatic) { ivMcpMessage("Confirm the automatic-execution permission before creating this connection."); return; }
    if (ivMcpBusy || ivMcpCopyBusy || !demoGuideCanNavigate()) return;
    const name = String(document.getElementById("mcp-name")?.value || "").trim();
    const mode = document.getElementById("mcp-scope")?.value;
    const days = Number(document.getElementById("mcp-days")?.value);
    const platform = document.getElementById("mcp-platform")?.value || "windows";
    const client = document.getElementById("mcp-client")?.value || "codex";
    const epoch = ivMcpContextEpoch, workspace = String(window.APP_CONFIG?.client_id || "");
    if (!name || name.length > 80 || !["read", "control"].includes(mode) || !["windows", "posix"].includes(platform) || !["codex", "claude", "cursor", "manual"].includes(client) || !Number.isInteger(days) || days < 1 || days > 90) {
      ivMcpMessage("Enter a connection name and choose a valid scope and lifetime."); return;
    }
    if (typeof showActionPrompt !== "function") { ivMcpMessage("Protected-action approval is unavailable. Reload and try again."); return; }
    const clientLabel = ivMcpClientLabel(client);
    const requestApproval = ivMcpLiveDemo ? (_label, callback) => callback("") : showActionPrompt;
    requestApproval(`Create ${mode === "control" ? "read + control" : "read-only"} MCP connection: ${name} for ${clientLabel} (${platform === "windows" ? "Windows PowerShell" : "Linux/macOS Terminal"})`, async (approval_id) => {
      if (ivMcpBusy || ivMcpCopyBusy || epoch !== ivMcpContextEpoch || workspace !== String(window.APP_CONFIG?.client_id || "") || !demoGuideCanNavigate()) return;
      if (actionMode !== (document.getElementById("mcp-action-mode")?.value || "confirm") || allowAutomatic !== (document.getElementById("mcp-auto-consent")?.checked === true) || name !== String(document.getElementById("mcp-name")?.value || "").trim() || mode !== document.getElementById("mcp-scope")?.value || days !== Number(document.getElementById("mcp-days")?.value) || platform !== (document.getElementById("mcp-platform")?.value || "windows") || client !== (document.getElementById("mcp-client")?.value || "codex")) { ivMcpMessage("Connection options changed during approval. Review them and request a new command."); return; }
      ivMcpSetBusy(true);
      ivMcpClearCommand();
      try {
        const data = await ivMcpRequest("/client/api/mcp/connections", { name, client, scopes: mode === "control" ? ["read", "control"] : ["read"], action_mode: actionMode, allow_automatic: allowAutomatic, days, approval_id });
        ivMcpMetadataRevision += 1;
        const serverNow = Number(data.server_now), expiresAt = Number(data.expires_at), advertised = Number(data.expires_in);
        if (!Number.isFinite(serverNow) || serverNow <= 0 || !Number.isFinite(expiresAt) || !Number.isFinite(advertised) || advertised <= 0) throw new Error("Setup expiry could not be verified. Inspect connections and generate a fresh command.");
        const remainingMs = Math.min(300000, advertised * 1000, (expiresAt - serverNow) * 1000) - data.ivRequestElapsedMs;
        if (!Number.isFinite(remainingMs) || remainingMs <= 0) throw new Error("The setup command expired before it arrived. Inspect connections and generate a fresh command.");
        const variants = data.setup_commands;
        if (!variants || typeof variants !== "object" || typeof variants[platform] !== "string" || !variants[platform].trim()) throw new Error("No setup command for the selected platform was returned. Inspect connections before retrying.");
        const connection = data.connection;
        const connectionId = String(connection?.connection_id || connection?.id || "");
        if (!connectionId) throw new Error("The setup command was not bound to a connection. Inspect connections before retrying.");
        const scopes = mode === "control" ? ["control", "read"] : ["read"];
        if (connection.client !== client || connection.name !== name || connection.action_mode !== actionMode || !Array.isArray(connection.scopes) || [...connection.scopes].sort().join("\n") !== scopes.join("\n") || !Number.isFinite(connection.expires_at) || connection.expires_at <= serverNow || connection.revoked !== false || connection.active !== false) throw new Error("The issued connection did not match the approved options. Inspect connections before retrying.");
        const usableMs = Math.min(remainingMs, (connection.expires_at - serverNow) * 1000 - data.ivRequestElapsedMs);
        if (usableMs <= 0) throw new Error("The connection expired before setup arrived. Inspect connections before retrying.");
        ivMcpSetupSnapshot = Object.freeze({ workspace, connectionId, name: connection.name, client: connection.client, scopes: Object.freeze([...connection.scopes]), actionMode: connection.action_mode, expiresAt: connection.expires_at, setupExpiresAt: Math.min(expiresAt, connection.expires_at, serverNow + advertised, serverNow + 300) });
        ivMcpCommandExpires = performance.now() + usableMs;
        ivMcpCommandWorkspace = workspace;
        ivMcpCommandConnectionId = connectionId;
        ivMcpOnboardingConnection = Object.freeze({ workspace, connectionId });
        ivMcpSetupCommands = { windows: typeof variants.windows === "string" ? variants.windows : "", posix: typeof variants.posix === "string" ? variants.posix : "" };
        window.ivMcpChoosePlatform();
        document.getElementById("mcp-setup").hidden = false;
        ivMcpSetStage("connect", true);
        const label = document.getElementById("mcp-prompt-label"); if (label) label.textContent = "Private agent setup prompt";
        const manual = document.getElementById("mcp-manual-setup"); if (manual) manual.hidden = false;
        ivMcpExpiryTimer = setTimeout(() => { ivMcpClearCommand(); ivMcpMessage("Setup prompt expired. Create a fresh connection only if needed; revoke unused connections."); }, usableMs);
        await window.ivMcpRefresh(true);
      } catch (error) { if (epoch === ivMcpContextEpoch && workspace === String(window.APP_CONFIG?.client_id || "")) { ivMcpClearCommand(); ivMcpMessage(error.message); } }
      finally { if (epoch === ivMcpContextEpoch) ivMcpSetBusy(false); }
    });
  };

  window.ivMcpCopySetup = async () => {
    if (ivMcpCopyBusy || ivMcpBusy) return false;
    if (ivMcpPreviewOnly()) { ivMcpRequireWorkspace(); return false; }
    if (!demoGuideCanNavigate() || ivMcpCommandWorkspace !== String(window.APP_CONFIG?.client_id || "") || !ivMcpSetupSnapshot || !ivMcpCommandExpires || performance.now() >= ivMcpCommandExpires) { ivMcpClearCommand(); ivMcpMessage("Setup prompt expired or workspace access changed."); return false; }
    const prompt = document.getElementById("mcp-setup-prompt"), command = document.getElementById("mcp-setup-command"); if (!prompt?.value || !command?.value) return false;
    const value = prompt.value, rawCommand = command?.value || "", epoch = ivMcpContextEpoch, commandEpoch = ivMcpCommandEpoch, workspace = String(window.APP_CONFIG?.client_id || "");
    const current = () => epoch === ivMcpContextEpoch && commandEpoch === ivMcpCommandEpoch && !ivMcpPreviewOnly() && workspace === String(window.APP_CONFIG?.client_id || "") && demoGuideCanNavigate() && performance.now() < ivMcpCommandExpires && prompt.value === value && (command?.value || "") === rawCommand;
    ivMcpCopyBusy = true; ivMcpSetBusy(ivMcpBusy);
    let phase = "owner-check";
    try {
      // Cookies can change in another tab while this page's APP_CONFIG remains
      // unchanged. Verify the session owner again before touching the clipboard.
      const owner = await ivMcpRequest("/client/api/mcp/connections");
      if (!current()) return false;
      const connection = (Array.isArray(owner.connections) ? owner.connections : []).find((row) => String(row.connection_id || row.id || "") === ivMcpCommandConnectionId);
      if (!connection || connection.revoked || connection.active === true) { ivMcpClearCommand(); ivMcpMessage("This one-use setup is no longer pending. Inspect the connection before reconnecting."); return false; }
      if (!current()) return false;
      phase = "clipboard";
      await navigator.clipboard.writeText(value);
      if (!current()) return false;
      ivMcpMessage("Private setup prompt copied. Paste into your agent's private chat before it expires. Connection is not verified by copying."); return true;
    }
    catch (error) {
      if (current()) {
        if (phase === "owner-check") { ivMcpClearCommand(); ivMcpMessage(error.message || "Workspace access could not be verified. Generate a fresh command."); }
        else { prompt.focus(); prompt.select(); ivMcpMessage("Clipboard unavailable. Copy the selected private prompt manually before it expires; connection is not verified."); }
      }
      return false;
    }
    finally { if (epoch === ivMcpContextEpoch) { ivMcpCopyBusy = false; ivMcpSetBusy(ivMcpBusy); } }
  };

  window.ivMcpRevoke = async (id, name) => {
    if (ivMcpPreviewOnly()) { ivMcpMessage("Revocation is unavailable in this preview. Use your signed-in workspace."); return; }
    if (!id || ivMcpBusy || ivMcpCopyBusy || !demoGuideCanNavigate()) return;
    const epoch = ivMcpContextEpoch, workspace = String(window.APP_CONFIG?.client_id || "");
    if (!(await ivConfirm(`Revoke MCP access for ${name}? The client will lose this connection immediately.`, { confirmText: "Revoke", danger: true }))) return;
    if (epoch !== ivMcpContextEpoch || workspace !== String(window.APP_CONFIG?.client_id || "") || !demoGuideCanNavigate() || typeof showActionPrompt !== "function") return;
    const requestApproval = ivMcpLiveDemo ? (_label, callback) => callback("") : showActionPrompt;
    requestApproval(`Revoke MCP connection: ${name}`, async (approval_id) => {
      if (ivMcpBusy || ivMcpCopyBusy || epoch !== ivMcpContextEpoch || workspace !== String(window.APP_CONFIG?.client_id || "") || !demoGuideCanNavigate()) return;
      ivMcpSetBusy(true);
      try { await ivMcpRequest("/client/api/mcp/connections/revoke", { connection_id: id, approval_id }); ivMcpMetadataRevision += 1; ivMcpClearCommand(); await window.ivMcpRefresh(true); }
      catch (error) { if (epoch === ivMcpContextEpoch) ivMcpMessage(error.message); }
      finally { if (epoch === ivMcpContextEpoch) ivMcpSetBusy(false); }
    });
  };
  window.addEventListener("infraveil:access-paused", () => {
    ivMcpInvalidateContext();
    ivMcpMessage("MCP controls are paused until workspace access is restored.");
  });
  window.addEventListener("infraveil:session-expired", ivMcpInvalidateContext);
  window.addEventListener("infraveil:access-resumed", () => { ivMcpSetBusy(false); ivMcpMessage("Workspace access restored. Previously displayed connections may be stale until the next refresh."); });
  window.addEventListener("pagehide", ivMcpInvalidateContext);
  if (ivMcpPreviewOnly()) ivMcpRequireWorkspace();
  ivMcpSetStage("start");
  ivMcpSetBusy(false);

  function recordNodeLabel(id) {
    const names = typeof agentNames !== "undefined" ? agentNames : window.agentNames;
    return names?.[id] || names?.[String(id).slice(0, 8)] || id;
  }

  let ivUiVersionPoll = null;
  let ivPendingUiVersion = "";
  let ivUiReloadWait = null;

  function ivUiCanReload() {
    const active = document.activeElement;
    const editing = active?.matches?.("input, textarea, select, [contenteditable='true']");
    const modalOpen = document.querySelector("dialog[open], [role='dialog'][aria-modal='true'], .iv-modal-overlay.iv-show");
    return !document.hidden && !editing && !modalOpen && !fleetNavigator.isInteracting();
  }

  function ivApplyPendingUiUpdate() {
    if (!ivPendingUiVersion || !ivUiCanReload()) return;
    sessionStorage.setItem("infraveil-dashboard-build", ivPendingUiVersion);
    window.location.reload();
  }

  function ivQueueUiUpdate(version) {
    ivPendingUiVersion = version;
    if (ivUiReloadWait) return;
    ivUiReloadWait = window.setInterval(ivApplyPendingUiUpdate, 1500);
    ivApplyPendingUiUpdate();
  }

  async function ivCheckUiVersion() {
    if (window.ivDashboardAccess?.paused) return;
    const current = String(window.APP_CONFIG?.asset_version || "");
    if (!current || current === "unavailable") return;
    try {
      const response = await fetch(`/client/api/ui-version?_=${Date.now()}`, {
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return;
      const next = String((await response.json())?.version || "");
      if (next && next !== "unavailable" && next !== current) ivQueueUiUpdate(next);
    } catch {
      // A temporary control-plane failure should never interrupt the dashboard.
    }
  }

  function ivStartUiVersionPolling() {
    if (window.ivDashboardAccess?.paused || ivUiVersionPoll || !window.APP_CONFIG?.asset_version) return;
    ivUiVersionPoll = window.setInterval(ivCheckUiVersion, 30000);
  }
  window.addEventListener("infraveil:access-paused", () => {
    window.clearInterval(ivUiVersionPoll);
    ivUiVersionPoll = null;
  });
  window.addEventListener("infraveil:access-resumed", ivStartUiVersionPolling);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !window.ivDashboardAccess?.paused) ivCheckUiVersion();
  });

  function init() {
    initializeTheme();
    if (document.body.classList.contains("iv-signed")) document.getElementById("iv-theme-toggle").onclick=()=>{window.ivCloseUserMenu();setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark")};
    if (!document.body.classList.contains("iv-signed")) {
    buildNavigation();
    buildHeader();
    buildBetaNotice();
    buildCommandPalette();
    bindGlobalKeys();
    }
    buildManifestEditorExperience();
    const settingsObserver = new MutationObserver(() => buildSettingsNavigation());
    const settingsHost = document.getElementById("auth-settings-content");
    if (settingsHost) settingsObserver.observe(settingsHost, { childList: true });
    buildSettingsNavigation();
    buildPageArchitecture();
    // The pipeline editor tracks edits at field owners. Searches and examples are local only.
    ivStartUiVersionPolling();
    ivPollIssues();
    window.setInterval(ivPollIssues, 15000);
    setTimeout(buildSettingsNavigation, 100);
    setTimeout(buildPageArchitecture, 120);
    setTimeout(() => {
      if (typeof window.refreshPipelineAnalytics === "function" && (!window.ivWorkspace || window.ivWorkspace.canView('pipeline-logs'))) window.refreshPipelineAnalytics();
      if (typeof window.renderConsole === "function") window.renderConsole();
    }, 140);
    refreshIcons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* Shared operational interactions. Read focus never authorizes a workspace mutation. */
(function installOperationsDesk() {
  "use strict";
  const byId = id => document.getElementById(id);
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  const action = (label, handler) => {
    const button = text("button", label, "desk-link");
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
  };
  const time = formatDashboardReportTime;
  const focus = () => window.getFleetScope?.() || {kind:"fleet",label:"Entire fleet"};
  function available(view) {
    return /^[a-z][a-z-]*$/.test(view || "") && !!byId("view-"+view) && window.ivWorkspace?.canView(view) &&
      (view !== "api-reference" || window.APP_CONFIG?.demo_mode);
  }
  const initialView = fallback => {
    const query = new URL(location.href).searchParams;
    const view = query.get("view");
    return available(view) && view!=="editor" ? view : fallback;
  };
  let navigatingHistory=false, openingScope=false, viewName="", requestGeneration=0, searchSequence=0;
  let searchController=null, historyController=null, lastOperations=null, lastStatus=null, lastAttention="", lastHistory="";
  let entries=[], bounds=null;
  const reviewOverview = byId("view-overview")?.classList.contains("iv-overview-review");
  const reviewRows = reviewOverview ? byId("review-workload-rows") : null;
  const reviewOpenWorkloads = reviewOverview ? byId("review-open-workloads") : null;
  const reviewBack = reviewOverview ? byId("review-back") : null;
  const reviewLinks = reviewOverview ? Array.from(byId("view-overview").querySelectorAll("[data-review-link]")) : [];
  const reviewHealthOrder = ["unhealthy", "offline", "unknown", "stopped", "healthy"];
  const reviewHealthLabel = {unhealthy:"App reported unhealthy", offline:"Agent offline", unknown:"Unknown", stopped:"Stopped", healthy:"Healthy"};
  let reviewRowsSignature = null;
  let lastReviewWorkload = "";
  let scopedProcessReport = null;
  let quickStatus = null;
  function statusSnapshot(status) {
    if (!reviewOverview || !status?.overview) return;
    quickStatus = lastStatus = status;
    if (document.body.classList.contains("iv-signed") && viewName!=="overview")updateHome();
    if(viewName==="overview")updateHome();
  }
  let reportedIssues = [];
  const adviceNotice = byId("operator-advice-notice");
  let noticeTarget = null, observedRevisions = null;
  const serverWarnings = new Map();
  function updateServerWarnings(issues) {
    const details = byId("ns-sync-events");
    if (!details) return;
    const current = new Set();
    for (const row of issues) {
      if (row.signal !== "server_warning") continue;
      const key = row.id + ":" + row.revision;
      current.add(key);
      const stamp = time(reviewTimestamp(row.observed_at));
      serverWarnings.set(key, [row.name, stamp, row.cause].join(" · "));
    }
    while(serverWarnings.size > 50) serverWarnings.delete(serverWarnings.keys().next().value);
    if (!serverWarnings.size) return;
    details.querySelector("summary").textContent="Server warnings this session · "+current.size+" current";
    details.querySelector("ul").replaceChildren(...Array.from(serverWarnings,([key,description])=>
      text("li",(current.has(key)?"Current":"Previous")+" · "+description)).reverse());
  }
  for(const event of ["infraveil:workspace-stale","infraveil:session-expired","infraveil:preview-role-changing"]){
    window.addEventListener(event,()=>{
      serverWarnings.clear();
      const details=byId("ns-sync-events");
      if(details){
        details.open=false;
        details.querySelector("ul")?.replaceChildren();
        details.querySelector("summary").textContent="Server warnings this session";
      }
    });
  }
  function setIssues(payload) {
    reportedIssues = payload.available === false ? [] : (payload.issues || []);
    if(payload.available!==false)updateServerWarnings(reportedIssues);
    if (adviceNotice) {
      const revisions = new Set(reportedIssues.map(row => row.id + ":" + row.revision));
      if (!revisions.has(adviceNotice.dataset.observation)) adviceNotice.hidden = true;
      if (observedRevisions && !window.ivDashboardAccess?.paused) {
        const changed = reportedIssues.filter(row => !observedRevisions.has(row.id + ":" + row.revision));
        const selected=focus();
        const next = issueRows(changed.filter(row=>viewName!=="deployments"||row.signal!=="server_warning")).find(row => row[3] && (row[2]!==viewName || (document.body.classList.contains("iv-signed") && selected.kind==="fleet")) &&
          (selected.kind==="fleet" || (row[3].kind===selected.kind && row[3].id===selected.id)));
        if (next) {
          noticeTarget = next;
          adviceNotice.dataset.observation = next[3].observation;
          updateReviewText(byId("operator-advice-text"), next[0] + " · " + next[1]);
          updateReviewText(byId("operator-advice-open"), next[3].action);
          adviceNotice.hidden = false;
        }
      }
      observedRevisions = payload.available === false ? null : revisions;
    }
    if (reviewOverview && viewName === "overview" && focus().kind === "fleet") updateHome();
  }
  window.addEventListener("iv:fleet-scope-change",()=>{if(adviceNotice)adviceNotice.hidden=true;});
  byId("operator-advice-dismiss")?.addEventListener("click", () => { adviceNotice.hidden = true; });
  byId("operator-advice-open")?.addEventListener("click", () => {
    if (!noticeTarget || !reportedIssues.some(row => row.id + ":" + row.revision === adviceNotice.dataset.observation)) return;
    const [, , view, target] = noticeTarget;
    adviceNotice.hidden = true;
    if (available(view)) openScope(target.kind,target.id,target.label,target.hostId,view);
  });
  function openRecommendations() {
    if (document.body.classList.contains("iv-signed")) return window.ivNorthStar?.notifications();
    if (!reviewOverview || !available("overview")) return false;
    openScope("fleet", "", "Entire fleet");
    const panel = byId("desk-attention-label");
    panel.tabIndex = -1;
    panel.focus();
    return true;
  }
  function issueRows(issues) {
    if (document.body.classList.contains("iv-signed")) return issues.flatMap(row=>{
      const id=row.agent_id||row.host_id; if(!id||!available("overview"))return [];
      const detail=window.ivNorthStar?.observationLabel(row)||"Observation recorded.";
      return [[row.name,detail,"overview",{kind:row.agent_id?"agent":"launcher",id,label:row.name||id,hostId:row.host_id||"",action:"View details",observation:row.id+":"+row.revision}]];
    });
    const offlineHosts = new Set(issues.filter(row => row.signal === "server_offline").map(row => row.host_id));
    const order = ["app_failed", "recovery_blocked", "server_offline", "agent_offline", "no_app_report", "no_agent_report", "server_warning"];
    return issues.filter(row => order.includes(row.signal) && row.recommendation &&
      !(row.signal === "agent_offline" && offlineHosts.has(row.host_id)))
      .sort((a,b) => order.indexOf(a.signal) - order.indexOf(b.signal)).slice(0,3).map(row => {
        const next = row.recommendation, host = next.view === "launcher" || !row.agent_id;
        const id = host ? row.host_id : row.agent_id;
        if (!id || !available(next.view)) return [row.name, row.cause];
        const label = host && row.agent_id ? (lastOperations?.fleet_intelligence?.navigator?.launchers || []).find(h => h.id === id)?.label || "Assigned server" : row.name;
        const last = reviewTimestamp(row.observed_at);
        const affected = row.signal === "server_offline" ? issues.filter(i => i.signal === "agent_offline" && i.host_id === id).length : 0;
        const detail = [row.cause, affected ? affected + " affected workload" + (affected === 1 ? "" : "s") + " reported here." : "",
          last ? "Last observation " + time(last) + "." : "No current report."].filter(Boolean).join(" ");
        return [row.name, detail, next.view, {kind:host ? "launcher" : "agent", id, label, hostId:row.host_id || "", action:next.label,
          source:next.source, observation:row.id + ":" + row.revision}];
      });
  }

  const restartPanel = byId("review-app-control"), appChoice = byId("review-app-choice"), restartButton = byId("review-restart-app");
  const restartState = byId("review-restart-state"), restarts = new Map();
  const compareChecks = byId("review-restart-compare"), checkResults = byId("review-restart-results");
  let comparedRestart = null, comparisonRead = null;
  let appTargets = [], reviewBusy = false;
  function appScopeMatches(agent,host) {
    const selected=focus();
    return !!agent && !!host && selected.kind==="agent" && selected.id===agent &&
      (!selected.hostId || selected.hostId===host);
  }
  function appControlAllowed() {
    return !window.APP_CONFIG?.demo_mode && !window.ivDashboardAccess?.paused &&
      !window.ivWorkspace?.stale && !window.ivWorkspace?.checkingAccess &&
      !!window.ivWorkspace?.allowed?.("workloads.control");
  }
  function canRestartApplication(agent,runtime,service,hostId) {
    const age=Date.now()/1000-Number(agent?.runtime_status_at);
    return !!(appControlAllowed() && agent && hostId &&
      agent.application_restart_blocked===false && !agent.operator_stopped && !agent.locked &&
      agent.status==="online" && age>=-5 && age<70 &&
      (!agent.command || agent.command==="maintain") && !agent.current_command_receipt &&
      runtime?.app_restart_protocol===1 && runtime.app_restart_host===hostId &&
      runtime.payload_mode==="process" && agent.payload_hash && runtime.payload_hash===agent.payload_hash &&
      service?.alive===true && service.manager==="agent" && /^[0-9a-f]{32}$/.test(service.instance));
  }
  function forgetRestartResults(){
    for(const [agent,op] of restarts){
      if(appScopeMatches(agent,op.host)&&appControlAllowed())continue;
      op.read?.abort();
      restarts.delete(agent);
    }
    if(!restarts.size)showRestartState(null);
  }
  window.addEventListener("iv:fleet-scope-change",forgetRestartResults);
  for(const type of ["infraveil:access-paused","infraveil:workspace-stale","infraveil:session-expired","pagehide"]){
    window.addEventListener(type,()=>{
      for(const op of restarts.values())op.read?.abort();
      restarts.clear();appTargets=[];showRestartState(null);
    });
  }
  byId("review-restart-requests")?.addEventListener("click",()=>{
    const op=restarts.get(focus().id);
    if(op&&appScopeMatches(op.agent,op.host)&&available("network"))navigate("network");
  });
  // Compare scheduled checks only. A workspace monitor has no process binding
  // and may point at a load balancer or a completely different application.
  function displayCheckComparison(op) {
    if(!compareChecks || !checkResults)return;
    if(op !== comparedRestart) {
      comparisonRead?.abort();
      comparisonRead=null;
      comparedRestart=op;
      checkResults.replaceChildren();
      checkResults.hidden=true;
      compareChecks.removeAttribute("aria-disabled");
      compareChecks.textContent="Compare HTTPS checks";
    }
    compareChecks.hidden=!op;
  }
  function endpointObservation(monitor, snapshot, after) {
    if(!monitor.enabled)return "Paused.";
    const sample=monitor.recent_checks?.[0];
    if(!sample || !Number.isFinite(sample.slot) || sample.slot <= after)
      return "Waiting for the first scheduled check after the replacement.";
    if(![60,300,900].includes(monitor.interval_seconds) || sample.slot > snapshot.generated_at ||
       sample.slot < snapshot.generated_at - monitor.interval_seconds - 30)
      return "No current result. Check Endpoint health.";
    if(sample.state==="pending" && sample.slot >= snapshot.generated_at - 30)return "Check in progress.";
    if(!Number.isFinite(sample.checked_at) || sample.checked_at < sample.slot ||
       sample.checked_at > snapshot.generated_at || monitor.latest_state !== sample.state ||
       !["good","bad"].includes(sample.state))return "No current result. Check Endpoint health.";
    const status=Number.isInteger(sample.status_code) ? "HTTP "+sample.status_code : "No HTTP response";
    const elapsed=Math.ceil(sample.checked_at-after);
    const matched=sample.state==="good" && sample.status_code===monitor.expected_status &&
      Number.isFinite(sample.latency_ms) && sample.latency_ms>=0 && sample.latency_ms<=monitor.latency_limit_ms;
    return status+" at "+time(sample.checked_at)+" · "+elapsed+" s after the replacement receipt. "+
      (matched ? "Expected status and response time met." : "Check failed or incomplete. Review Endpoint health.");
  }
  compareChecks?.addEventListener("click",async()=>{
    const op=comparedRestart, revision=window.ivWorkspace?.revision;
    const current=()=>op && comparedRestart===op && restarts.get(op.agent)===op &&
      window.ivWorkspace?.revision===revision && appControlAllowed() &&
      appScopeMatches(op.agent,op.host) && available("reliability");
    if(!current() || comparisonRead)return;
    const read=comparisonRead=new AbortController();
    const timeout=setTimeout(()=>read.abort(),6000);
    compareChecks.setAttribute("aria-disabled","true");
    checkResults.hidden=false;
    checkResults.textContent="Reading existing checks. No request will be sent to your application.";
    try {
      const response=await fetch("/client/api/reliability?window=3600",{cache:"no-store",signal:read.signal});
      if(!response.ok)throw Error();
      const snapshot=await response.json();
      if(!current() || read.signal.aborted)throw Error();
      if(snapshot.demo_read_only!==false || snapshot.scope!=="scheduled_https_response_headers" ||
         !Array.isArray(snapshot.monitors) || !Number.isFinite(snapshot.generated_at) ||
         snapshot.generated_at<op.completedAt)throw Error();
      if(snapshot.worker_enabled!==true || !snapshot.monitors.length) {
        checkResults.textContent=!snapshot.worker_enabled ? "Scheduled checks are paused." :
          "No HTTPS monitors configured. Open Endpoint health to set up a read-only check.";
        return;
      }
      const scope={kind:"agent",id:op.agent,hostId:op.host};
      const data=await resources("agents",scope,"",1,read.signal);
      if(!current() || read.signal.aborted)throw Error();
      const agent=data.agents?.items?.find(row=>row.agent_id===op.agent && row.launcher_host_id===op.host);
      const runtime=agent?.runtime_status, service=runtime?.services?.[op.service];
      if(!canRestartApplication(agent,runtime,service,op.host) ||
         agent.payload_hash!==op.release || service.instance!==op.replacement) {
        checkResults.textContent="The replacement is no longer confirmed. Review the current process first.";
        return;
      }
      const list=document.createElement("ul");
      for(const monitor of snapshot.monitors) {
        const item=document.createElement("li");
        item.textContent=monitor.name+" · "+monitor.url+" · "+endpointObservation(monitor,snapshot,op.completedAt);
        list.append(item);
      }
      checkResults.replaceChildren("Workspace checks as of "+time(snapshot.generated_at)+
        ". Match your endpoint below. HTTPS status and timing can’t identify the process that replied.",list);
    } catch(_) {
      if(current())checkResults.textContent="Couldn’t read the latest checks. Refresh the comparison to try again.";
    } finally {
      clearTimeout(timeout);
      if(comparisonRead===read) {
        comparisonRead=null;
        if(!current())displayCheckComparison(null);
        else {compareChecks.removeAttribute("aria-disabled");compareChecks.textContent="Refresh comparison";}
      }
    }
  });
  function reviewServiceRestart(agentId, name, instance, hostId, label) {
    if (document.body.classList.contains("iv-signed")) return window.ivNorthStar.reviewProcess({agent_id:agentId,service:name,instance,host_id:hostId},label);
    if (!reviewOverview || !available("overview") || !appControlAllowed()) return;
    const selected = focus();
    if (!hostId && selected.kind === "agent" && selected.id === agentId) {
      hostId = selected.hostId;
      label = selected.label;
    }
    if (!agentId || !hostId || !name || !/^[0-9a-f]{32}$/.test(instance)) {
      showToast("Refresh the service report before restarting.", "info"); return;
    }
    if ((selected.kind==="agent" && !appScopeMatches(agentId,hostId)) ||
        (selected.kind==="launcher" && selected.id!==hostId)) return;
    void requestAppRestart({service:name, instance, agent_id:agentId, host_id:hostId},label || agentId,true);
  }
  const outputDestination = () => "overview";
  function updateOutputShortcut() {
    const link = byId("app-log-workload-controls");
    const target = byId("app-log-target"), scope = focus();
    if (link) {
      link.hidden = !(scope.kind === "agent" && scope.id && available(outputDestination()));
      link.textContent = "Open app";
    }
    const host = (window.__latestStatusPayload?.launcher_hosts || []).find(item => item.host_id === scope.hostId);
    const observed=(window.__latestStatusPayload?.overview?.rows||[]).find(item=>item.agent_id===scope.id && item.launcher_host_id===scope.hostId);
    if (target) target.textContent = [scope.label || "Entire fleet", scope.kind === "agent" && (host?.name || observed?.host_name || scope.hostId)].filter(Boolean).join(" · ");
  }
  byId("app-log-workload-controls")?.addEventListener("click", () => {
    if (focus().kind !== "agent") return;
    navigate(outputDestination());
  });
  function showRestartState(op) {
    if (!restartState) return;
    if (op && restarts.get(op.agent) !== op) return;
    const visible = !!op && appScopeMatches(op.agent,op.host) && appControlAllowed();
    restartState.hidden = !visible;
    const external=byId("review-restart-external"), requests=byId("review-restart-requests");
    if(external)external.hidden=!(visible && op.confirmed>=2);
    if(requests)requests.hidden=!available("network");
    displayCheckComparison(visible && !op.pending && op.confirmed>=2 && op.completedAt &&
      available("reliability") ? op : null);
    window.ivWorkspacePresentation?.restart(visible ? op : null);
    if (visible) {
      updateReviewText(restartState, op.service+" · "+op.message);
      restartState.dataset.pending = String(op.pending);
    }
  }
  function updateAppControl(agent, hostId) {
    if (!restartPanel) return;
    const selected = focus(), runtime = agent?.runtime_status || agent?.runtime || {};
    appTargets = [];
    if (agent && appScopeMatches(agent.agent_id || agent.id,hostId)) {
      appTargets = Object.entries(runtime.services || {}).filter(([,s]) => canRestartApplication(agent,runtime,s,hostId))
        .map(([service,s]) => ({service, instance:s.instance, agent_id:selected.id, host_id:hostId}));
    }
    const oldValue = appChoice.value, names = appTargets.map(t => t.service);
    if (appChoice.dataset.names !== JSON.stringify(names)) {
      appChoice.replaceChildren(...names.map(n => new Option(n,n)));
      if (names.includes(oldValue)) appChoice.value = oldValue;
      appChoice.dataset.names = JSON.stringify(names);
    }
    restartPanel.hidden = !appTargets.length;
    const help=byId("review-restart-help");
    if(help)updateReviewText(help,appTargets.length ?
      "Restart application replaces one managed process. Use Restart workload for an agent or gateway problem. It interrupts the workload’s services and may interrupt traffic." :
      window.APP_CONFIG?.demo_mode ? "Application-only restart requires a private workspace and an eligible managed Linux process." :
      !appControlAllowed() ? "Application restart needs workload control access." :
      runtime.payload_mode==="external-process" ? "This workload observes an existing service. Restart that service with its own process manager." :
      agent?.application_restart_blocked===true ? "Application restart is unavailable while this workload is locked, stopped or handling another action. Check Recent operations." :
      "Application-only restart needs a running managed Linux process on the assigned release and a current report. If the agent or gateway needs to restart, use Restart workload. This can interrupt traffic.");
    const op = restarts.get(selected.id);
    restartButton.disabled = reviewBusy || !!op?.pending;
    showRestartState(op);
  }
  async function followAppRestart(op) {
    const scope = {kind:"agent", id:op.agent, hostId:op.host};
    const current=()=>restarts.get(op.agent)===op && appScopeMatches(op.agent,op.host) && appControlAllowed();
    while (op.pending && current() && Date.now() < op.deadline) {
      const read = op.read = new AbortController();
      const timeout=setTimeout(()=>read.abort(),6000);
      try {
        const records = await resources("receipts,agents",scope,"",24,read.signal);
        if(!current())return;
        if(read.signal.aborted)throw Error("Read timed out");
        const receipt = records.receipts?.items?.find(r => r.command_id === op.id && r.agent_id === op.agent &&
          r.launcher_host_id === op.host && r.command === "restart-app" && r.service === op.service);
        const agent = records.agents?.items?.find(a => a.agent_id === op.agent && a.launcher_host_id === op.host);
        const service = agent?.runtime_status?.services?.[op.service];
        if (receipt?.status === "failed" || receipt?.status === "cancelled") {
          op.confirmed = 0;
          op.message = receipt.error || (receipt.status==="failed" ? "Application restart failed. Check the current process." :
            "Application restart cancelled. Check the current process."); op.pending = false;
        } else if (receipt?.status === "completed") {
          const matched = typeof receipt.replacement_instance === "string" && /^[0-9a-f]{32}$/.test(receipt.replacement_instance) &&
            service?.instance === receipt.replacement_instance && service?.alive === true;
          const age = Date.now()/1000 - Number(agent?.runtime_status_at);
          const fresh = matched && age >= -5 && age < 70 && agent?.status === "online" &&
            !agent.operator_stopped && !agent.locked && !!agent.payload_hash &&
            agent.runtime_status?.app_restart_host===op.host && agent.runtime_status?.payload_mode==="process" &&
            service.manager==="agent" && agent.runtime_status?.payload_hash === agent.payload_hash &&
            receipt.expected_payload_hash===agent.payload_hash && Number(agent.runtime_status_at)>=Number(receipt.issued_at);
          const checkAge = Date.now()/1000 - Number(service?.health_observed_at);
          const failedChecks = fresh && service.health_check==="http" && Number.isSafeInteger(service.health_failures) &&
            service.health_failures>0 ? service.health_failures : 0;
          const warming = fresh && window.ivAwaitingFirstHttpCheck?.(service);
          const checked = fresh && !failedChecks && service.health_check === "http" && service.healthy === true &&
            checkAge >= -5 && checkAge < 70 && Number(service.health_observed_at) >= Number(receipt.issued_at);
          const replacedAgain = service?.instance && service.instance !== receipt.replacement_instance &&
            age>=-5 && age<70 && Number(agent?.runtime_status_at) > Number(receipt.completed_at);
          const pid=Number.isSafeInteger(service?.pid)&&service.pid>0?" (PID "+service.pid+")":"";
          op.confirmed = checked ? 3 : fresh ? 2 : 1;
          if(fresh && Number.isFinite(receipt.completed_at) && receipt.completed_at>=receipt.issued_at) {
            op.completedAt=receipt.completed_at;
            op.release=receipt.expected_payload_hash;
            op.replacement=receipt.replacement_instance;
          }
          op.message = replacedAgain ? "Application restarted. A newer process has since been reported." :
            checked ? "Replacement reported"+pid+". Local HTTP check passed at "+time(service.health_observed_at)+"." :
            fresh && service.health_check === "process" ? "Replacement reported"+pid+". No HTTP check is configured." :
            !fresh ? "Restart acknowledged. Waiting for a current report from the replacement process…" :
            warming ? "Replacement reported"+pid+". Waiting for the first local HTTP check. The agent gives the app at least 20 seconds to start." :
            failedChecks ? "Replacement reported"+pid+". "+failedChecks+" local HTTP "+(failedChecks===1?"check has":"checks have")+" failed. Waiting for a new report…" :
            "Replacement reported"+pid+". Waiting for a fresh HTTP health check…";
          op.pending = !(replacedAgain || checked || (fresh && service.health_check === "process"));
        } else if (receipt?.status === "acknowledged") {
          op.confirmed = 1;
          op.message = "Restart offered to the agent. Waiting for the replacement process…";
        } else if (receipt?.status === "queued") {
          op.confirmed = 1;
          op.message = "Request queued. Waiting for the agent…";
        } else {
          op.confirmed = 0;
          op.message = "Waiting for the matching restart receipt…";
        }
      } catch (_) {
        if(!current())return;
        op.confirmed = Math.min(1,op.confirmed || 0);
        op.message = "Waiting for a fresh restart receipt…";
      } finally {clearTimeout(timeout);op.read=null;}
      showRestartState(op);
      if (op.pending) await new Promise(resolve => setTimeout(resolve, 1500));
    }
    if(!current())return;
    if (op.pending) {
      op.pending = false;
      op.confirmed = 0;
      op.message = "Confirmation unavailable. Check the process and the original request.";
      showRestartState(op);
    }
    if (focus().id === op.agent) updateHome();
  }
  restartButton?.addEventListener("click", () => {
    const target = appTargets.find(t => t.service === appChoice.value);
    if (target) void requestAppRestart(target,focus().label);
  });
  async function requestAppRestart(target,label,fromProcesses=false) {
    const revision=window.ivWorkspace?.revision;
    const origin=JSON.stringify(focus()), view=viewName;
    const current=()=>appControlAllowed() && window.ivWorkspace?.revision===revision &&
      view===viewName && JSON.stringify(focus())===origin &&
      (fromProcesses || appScopeMatches(target.agent_id,target.host_id));
    if (reviewBusy || restarts.get(target.agent_id)?.pending || !current()) return;
    reviewBusy = true; restartButton.disabled = true;
    let sent=false;
    try {
      const records=await resources("agents,hosts",{kind:"agent",id:target.agent_id,hostId:target.host_id},"",1,AbortSignal.timeout(6000));
      if(!current())return;
      const agent=records.agents?.items?.find(row=>row.agent_id===target.agent_id && row.launcher_host_id===target.host_id);
      const host=records.hosts?.items?.find(row=>row.host_id===target.host_id);
      const runtime=agent?.runtime_status,service=runtime?.services?.[target.service];
      if(!canRestartApplication(agent,runtime,service,target.host_id) || service.instance!==target.instance)
        throw Error("The process or its assignment changed. Refresh the report and review the current target.");
      label=agent.name || label;
      const ok = await reviewFleetTargets("Restart application " + target.service, "workload", [target.agent_id],
        {rowName:label,applicationOnly:true,applicationHost:{id:target.host_id,name:host?.name},
         detail:"Replace only " + target.service + " in " + label + ". Requests to this process may fail briefly. Its agent, gateway and other services will not be restarted."});
      if (!ok || !current()) return;
      const approval = await getActionApproval("Restart application");
      if(!approval || !current())return;
      sent=true;
      const response = await fetch("/client/api/agent/command", {method:"POST",headers:{"Content-Type":"application/json","X-Infraveil-Approval":approval},
        body:JSON.stringify({...target,command:"restart-app"})});
      const result = await response.json();
      if(!current())return;
      if(!response.ok && response.status<500)sent=false;
      if (!response.ok || !result.command_id) throw Error(result.error || "Restart request was not accepted.");
      if(fromProcesses)openScope("agent",target.agent_id,label,target.host_id);
      const op = {id:result.command_id,agent:target.agent_id,host:target.host_id,service:target.service,
        deadline:Date.now()+180000,confirmed:1,pending:true,message:"Request queued. Waiting for the agent…"};
      restarts.set(op.agent,op);showRestartState(op);void followAppRestart(op);
    } catch (e) {
      if(!current())return;
      const op={agent:target.agent_id,host:target.host_id,service:target.service,pending:false,
        message:sent?"Delivery is unconfirmed. Check Recent operations before retrying.":e.message || "Restart approval was cancelled."};
      if(fromProcesses){showToast(op.message,"error");return;}
      restarts.set(op.agent,op);showRestartState(op);
    } finally { reviewBusy=false;updateHome(); }
  }
  function logBounds(){return bounds && bounds.agent===focus().id ? bounds : null;}
  function logWindow(epoch, scope, selectedRequestLog=null){
    if (!Number.isFinite(epoch) || epoch<1 || epoch>253402300679 || scope.kind!=="agent" || scope.id!==focus().id) return showToast("Select a reported workload and time first.","error");
    const second=Math.floor(epoch);
    bounds={start:Math.max(0,second-120),end:second+120,agent:scope.id,selectedRequestLog};
    byId("desk-log-range").textContent="Application output · "+time(bounds.start)+" – "+time(bounds.end);
    byId("desk-log-filter").hidden=false;
    if (document.body.classList.contains("iv-signed") && window.ivNorthStar && getCurrentViewId()!=="app-logs") {
      resetAppLogQuery();navigate("app-logs");return;
    }
    navigate("app-logs");queryAppLogs();
  }
  function clearLogWindow(){
    bounds=null;
    byId("desk-log-filter").hidden=true;
  }
  byId("desk-log-all")?.addEventListener("click",()=>{clearLogWindow();queryAppLogs();});
  function epoch(value){
    if(!value)return null;const n=typeof value==="number"?value:Date.parse(value)/1000;
    return Number.isFinite(n)&&n>0?Math.floor(n):null;
  }
  function navigate(view) { if(available(view))window.switchView(view); }
  let pendingHistoryLink=null;
  const deskOwner=()=>JSON.stringify([window.ivWorkspace?.id,window.ivWorkspace?.context?.role]);
  function focusDeskSection(page,control){
    if(!page || document.querySelector('dialog[open], #activeModal'))return;
    const target=control || page.querySelector('#star-context #work-view-title') || page.querySelector('.ns-page-heading:not([hidden]) :not([hidden]) > .ns-tab[aria-current="page"]') ||
      page.querySelector('.ns-page-heading:not([hidden]) .ns-current, .view-section.active #desk-focus-title');
    if(target){
      if(target.tagName!=="BUTTON")target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
    return target;
  }
  function currentDeskTab(){
    const owner=byId("view-"+viewName);
    if(viewName==="billing")return owner?.querySelector("[data-iv-local-key].active")?.dataset.ivLocalKey;
    if(viewName==="auth-settings")return owner?.querySelector("[data-settings-key].active")?.dataset.settingsKey;
    if(viewName==="trust-receipts")return owner?.querySelector('[data-iv-local-key][aria-pressed="true"]')?.dataset.ivLocalKey;
    if(viewName==="updates")return owner?.querySelector('[data-ns-release][aria-pressed="true"]')?.dataset.nsRelease;
    if(viewName==="process-supervisor")return owner?.querySelector('[data-ns-process][aria-pressed="true"]')?.dataset.nsProcess;
    return null;
  }
  function rememberView(){
    if(navigatingHistory||openingScope||!history.state?.desk||!viewName)return;
    window.ivNorthStar?.remember();
    const tab=currentDeskTab();
    const source=document.activeElement;
    // Store only an exact identity and position, never receipt or log content.
    const row=viewName==="trust-receipts" && tab==="evidence" && source?.closest(
      "#trust-receipt-list article, #trust-identity-list article, #trust-sample-results li[data-agent]");
    const link=row && source.tagName==="BUTTON" ? {
      list:row.parentElement.id,key:row.dataset.ivRowKey||row.dataset.agent,
      target:source.dataset.agent||source.dataset.workload||source.dataset.host||row.dataset.agent,
      expanded:[...row.parentElement.querySelectorAll("article")].filter(item=>item.querySelector("details")?.open)
        .map(item=>item.dataset.ivRowKey),top:row.parentElement.scrollTop,
      offset:source.getBoundingClientRect().top-row.parentElement.getBoundingClientRect().top,
    } : null;
    const expanded=viewName==="updates" ? !!byId("upd-rollout-details")?.closest("details")?.open :
      viewName==="trust-receipts" && !!byId("ns-server-setup")?.open;
    history.replaceState({...history.state,deskOwner:deskOwner(),deskTab:tab,deskExpanded:expanded,deskLink:link,
      deskTop:byId("dashboard-page-scroll")?.scrollTop||0},"");
  }
  function restoreHistoryLink(){
    const pending=pendingHistoryLink;
    if(!pending || viewName!=="trust-receipts" || currentDeskTab()!=="evidence" ||
        !available(viewName) || window.ivWorkspace?.stale || window.ivWorkspace?.checkingAccess)return;
    const {link,anchor,top}=pending;
    if(document.activeElement!==anchor){
      pendingHistoryLink=null;
      return;
    }
    if(!window.ivFleetSurfacePayload?.(viewName))return;
    pendingHistoryLink=null;
    const list=byId(link.list);
    if(!list || !byId("ns-review-history")?.contains(list))return;
    const row=[...list.children].find(el=>(el.dataset.ivRowKey||el.dataset.agent)===link.key);
    const button=row && [...row.querySelectorAll("button")].find(el=>
      (el.dataset.agent||el.dataset.workload||el.dataset.host||row.dataset.agent)===link.target);
    if(!button || button.disabled || button.hidden || !link.target)return;
    // Other expanded cards above this one contribute to its scroll position.
    const expanded=new Set(Array.isArray(link.expanded)?link.expanded:[]);
    for(const item of list.querySelectorAll("article")){
      const details=item.querySelector("details");
      if(details)details.open=expanded.has(item.dataset.ivRowKey);
    }
    if(link.list==="trust-sample-results")byId("trust-sample-checks").open=true;
    if(button.closest("[hidden],[inert]"))return;
    const page=byId("dashboard-page-scroll");
    page.scrollTop=top;
    list.scrollTop=link.top;
    if(Number.isFinite(link.offset)){
      const shift=button.getBoundingClientRect().top-list.getBoundingClientRect().top-link.offset;
      if(Math.abs(shift)>1)list.scrollTop+=shift;
    }
    button.focus({preventScroll:true});
    button.scrollIntoView({block:"nearest",behavior:"instant"});
    const bounds=page.getBoundingClientRect(),rect=button.getBoundingClientRect();
    if(rect.bottom>bounds.bottom-8)page.scrollTop+=Math.ceil(rect.bottom-bounds.bottom+8);
    else if(rect.top<bounds.top+8)page.scrollTop-=Math.ceil(bounds.top-rect.top+8);
  }
  function scopeURL(url,scope){
    if(["agent","launcher"].includes(scope.kind)){
      url.searchParams.set("focus",scope.kind);url.searchParams.set("target",scope.id);
      if(scope.hostId)url.searchParams.set("host",scope.hostId);else url.searchParams.delete("host");
    }else for(const key of ["focus","target","host"])url.searchParams.delete(key);
  }
  function viewChanged(name) {
    if(!available(name))return;
    if (viewName==="overview" && name!=="overview") {
      requestGeneration++;
      historyController?.abort();
      search("");
    }
    if (adviceNotice && noticeTarget?.[2] === name) {
      adviceNotice.hidden = true;
      noticeTarget = null;
    }
    pendingHistoryLink=null;
    viewName=name;window.ivNorthStar?.viewChanged(name,navigatingHistory);window.ivWorkspaceTour?.viewChanged(name);window.ivGatewayAssessment?.viewChanged(name);
    window.ivTrapActivity?.viewChanged(name);
    window.ivWorkspacePresentation?.selectView(name);
    readSection();
    updateOutputShortcut();
    if(name==="editor"){
      const view=byId("view-editor");view.dataset.deskEditor="summary";
      const wizard=byId("runtime-wizard");if(wizard)byId("contract-wiring")?.append(wizard);

    }
    const url=new URL(location.href);
    const desired=name==="editor"?"deployments":name;
    if(!navigatingHistory) {
      window.ivNorthStar?.destination(url, name);
      const scope=focus();
      if(openingScope)scopeURL(url,scope);
      url.searchParams.set("view",desired);
      // Register an initial deep link even if it already names the chosen view.
      // A scoped navigation must push view and target together, preserving Back.
      if(!history.state?.desk || url.href!==location.href || (openingScope&&history.state.deskScope?.kind!==scope.kind)){
        history[history.state?.desk&&!window.ivNorthStar?.replacingFocus()?"pushState":"replaceState"]({desk:true,deskOwner:deskOwner(),deskScope:scope},"",url);
      }
    }
    document.querySelectorAll(".nav-item[id^=nav-]").forEach(link=>{
      if(link.classList.contains("ns-destination"))return;
      if(link.id==="nav-"+name)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    });
    if(name==="overview") { updateHome(); loadHistory(); }
  }
  function restoreDeskPosition(view,entry){
    if(entry?.deskOwner && entry.deskOwner!==deskOwner())return;
    const tab=entry?.deskTab;
    let control;
    if(view==="billing"&&["usage","capacity"].includes(tab)){
      document.querySelector('#view-billing [data-iv-local-key="'+tab+'"]')?.click();
    }else if(view==="auth-settings"&&["account","authentication","appearance","trust"].includes(tab)){
      document.querySelector('#auth-settings-content [data-settings-key="'+tab+'"]')?.click();
    }else if(view==="trust-receipts" && ["configure","evidence"].includes(tab)){
      const key=window.ivWorkspace.allowed("release.manage") ? tab : "evidence";
      control=byId("view-trust-receipts")?.querySelector('[data-iv-local-key="'+key+'"]');
      const setup=byId("ns-server-setup");
      if(setup)setup.open=key==="configure" && !!entry?.deskExpanded;
    }else if(view==="updates"&&["apps","runtime","history"].includes(tab)){
      control=byId("view-updates")?.querySelector('[data-ns-release="'+tab+'"]');
      const details=byId("upd-rollout-details")?.closest("details");
      if(details)details.open=!!entry?.deskExpanded;
    }else if(view==="process-supervisor"&&["services","manifests"].includes(tab)){
      control=byId("view-process-supervisor")?.querySelector('[data-ns-process="'+tab+'"]');
    }
    if(control && (control.disabled||control.closest("[hidden],[inert]")))control=null;
    if(control && control.getAttribute("aria-pressed")!=="true")control.click();
    const page=byId("dashboard-page-scroll");
    if (page) {
      window.ivNorthStar?.restore(entry);
      page.scrollTop=entry?.deskTop||0;
      // Back can leave the old tab mounted beside the restored tab.
      // The next Enter must act on the destination the operator just reached.
      const target=focusDeskSection(page,control);
      if (target) {
        const link=entry?.deskLink;
        if(view==="trust-receipts" && tab==="evidence" && link?.target &&
            ["trust-receipt-list","trust-identity-list","trust-sample-results"].includes(link.list)){
          pendingHistoryLink={link,anchor:target,top:entry.deskTop || 0};
          restoreHistoryLink();
        }
      }
    }
  }
  window.addEventListener("popstate",event=>{
    if(window.ivWorkspace?.stale||window.ivWorkspace?.checkingAccess)return;
    navigatingHistory=true;
    try{
      if(available("overview"))restoreHistoryScope(event.state,true);
      const view=initialView(ivWorkspace.defaultView());
      navigate(view);
      restoreDeskPosition(view,event.state);
    }
    finally{navigatingHistory=false;}
  });
  // Back from the external demo chooser can create a new document. Restore
  // only view state in the same authorized workspace. A cached page already
  // has its controls and will revalidate access through the usual lifecycle.
  window.addEventListener("pageshow",event=>{
    const entry=history.state;
    if(event.persisted || !entry?.deskTab || entry.deskOwner!==deskOwner() ||
        window.ivWorkspace?.stale || window.ivWorkspace?.checkingAccess || window.ivDashboardAccess?.paused ||
        !available(viewName) || initialView("")!==viewName)return;
    restoreDeskPosition(viewName,entry);
  });
  function openScope(kind,id,label,host,view) {
    if(!available(view||"overview") || window.ivWorkspace?.stale || window.ivWorkspace?.checkingAccess)return;
    // Changing scope clears the previous rows synchronously. Snapshot their
    // tab, focus and scroll before publishing the destination scope.
    rememberView();
    if(id && (kind==="agent" && view==="deployments" || kind==="launcher" && ["launcher","deployments"].includes(view))) {
      window.ivPrepareInventoryDestination?.(view);
    }
    const previous=viewName;
    openingScope=true;
    try{
      window.setGlobalFleetScope?.({kind,id,label,hostId:host||""});
      navigate(view||"overview");
      if(previous!==viewName && viewName===view){
        const page=byId("dashboard-page-scroll");
        if(page)page.scrollTop=0;
        focusDeskSection(page);
      }
    }finally{openingScope=false;}
  }
  function focusReviewTitle() {
    const title = byId("desk-focus-title");
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  }
  reviewBack?.addEventListener("click", () => {
    if (focus().kind === "fleet" || !available("overview")) return;
    window.setGlobalFleetScope?.({kind:"fleet", label:"Entire fleet"});
    const row = Array.from(reviewRows.querySelectorAll("button")).find(item => item.dataset.reviewWorkload === lastReviewWorkload);
    if (row) row.focus(); else focusReviewTitle();
  });
  reviewRows?.addEventListener("click", (event) => {
    const button = event.target.closest("tr")?.querySelector("button[data-review-workload]");
    if (!button || focus().kind !== "fleet" || !available("overview")) return;
    lastReviewWorkload = button.dataset.reviewWorkload;
    if(window.ivWorkspacePresentation?.inspect?.("agent",lastReviewWorkload,button.textContent,button.dataset.reviewHost,button))return;
    openScope("agent", lastReviewWorkload, button.textContent, button.dataset.reviewHost);
    if (viewName === "overview") focusReviewTitle();
  });
  function updateReviewText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }
  function reviewTimestamp(value) {
    if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
    const seconds = Number(value);
    const instant = new Date(Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value));
    return instant.getTime() > 0 ? instant.toISOString() : null;
  }
  function renderReviewRows(services, hosts, total = null) {
    if (!reviewRows) return;
    const workloads = (Array.isArray(services) ? services : []).flatMap((service) => {
      const id = service?.service_id ?? service?.agent_id ?? service?.id;
      if (typeof id !== "string" || !id) return [];
      const disconnected = service.health === "unhealthy" && service.status && service.status !== "online";
      const status = ["stopping","stopped"].includes(service.status) ? "stopped" : disconnected ? "offline" : service.health;
      return [{id, name:String(service.name || service.label || id), hostId:service.launcher_host_id ?? service.host_id ?? "", hostName:service.host_name,
        startupPaused:service.startup_paused===true,health:reviewHealthOrder.includes(status) ? status : "unknown",
        report:service.runtime_status_at,usage:service.reported_usage||{}}];
    });
    workloads.sort((a,b) => reviewHealthOrder.indexOf(a.health) - reviewHealthOrder.indexOf(b.health)
      || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    const inventoryAvailable = Array.isArray(services) && workloads.length === services.length &&
      (total === null || (Number.isInteger(total) && total >= 0 && workloads.length === Math.min(5,total))) &&
      new Set(workloads.map((workload) => workload.id)).size === services.length;
    const hostLabels = new Map((hosts || []).filter(Boolean).map((host) => [host.host_id ?? host.id, host.name || host.label]));
    const preview = (inventoryAvailable ? workloads.slice(0, 5) : []).map((workload) => ({
      ...workload,
      server: workload.hostName || hostLabels.get(workload.hostId) || (workload.hostId ? "Server unavailable" : "Unassigned"),
      report: reviewTimestamp(workload.report),
    }));
    const size = total === null ? workloads.length : total;
    const count = !inventoryAvailable ? "—" : preview.length < size ? preview.length + " of " + size.toLocaleString() : String(preview.length);
    updateReviewText(byId("review-count"), count);
    const empty = !lastOperations && total === null ? "Waiting for workload inventory." :
      !inventoryAvailable ? "Workload inventory unavailable." : "No workloads registered.";
    const signature = JSON.stringify([preview, empty]);
    if (signature === reviewRowsSignature) return;
    reviewRowsSignature = signature;

    const focused = reviewRows.contains(document.activeElement) ? document.activeElement : null;
    const staging = document.createElement("tbody");
    for (const workload of preview) {
      const row = document.createElement("tr");
      row.dataset.ivRowKey = "review-workload:" + workload.id;
      const name = document.createElement("th");
      name.scope = "row";
      const button = text("button", workload.name, "desk-link review-workload");
      button.type = "button";
      button.dataset.reviewWorkload = workload.id;
      button.dataset.reviewHost = workload.hostId;
      const object=text("span",null,"ns-object");
      const symbol=text("span",null,"ns-glyph");
      symbol.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>';
      object.append(symbol,button);name.append(object);
      const status = document.createElement("td");
      const health = text("span", workload.startupPaused ? "Startup paused" : reviewHealthLabel[workload.health], "review-health");
      health.dataset.health = workload.health;
      status.append(health);
      const lastReport = text("td", workload.report ? null : "No report");
      if (workload.report) {
        const reportedAt = text("time", time(workload.report));
        reportedAt.dateTime = workload.report;
        lastReport.append(reportedAt);
      }
      const metric=(key,label)=>{
        const cell=document.createElement("td"),value=workload.usage[key];
        cell.className="ns-home-stat";cell.dataset.label=label;
        if(Number.isFinite(value)&&value>=0&&value<=100){
          const group=text("span","","ns-load"),track=text("span","","ns-gauge");
          const fill=document.createElement("i");
          fill.style.width=value+"%";track.append(fill);
          group.title="Last recorded "+label+" reported by the agent";
          group.append(track,document.createTextNode(Math.round(value)+"%"));cell.append(group);
        }else{
          cell.append(text("span","—","ns-missing"));
          cell.setAttribute("aria-label","No current "+label+" sample");
        }
        return cell;
      };
      const server=text("td",workload.server,"ns-overview-server");
      row.append(name,server,status,metric("cpu","Host CPU"),metric("memory","Host memory"),lastReport);
      staging.append(row);
    }
    if (!preview.length) {
      const row = document.createElement("tr");
      row.dataset.ivRowKey = "review-empty";
      const cell = text("td", empty);
      cell.colSpan = 6;
      row.append(cell);
      staging.append(row);
    }
    window.ivStableLogRows(reviewRows, staging);
    if (focused && document.activeElement !== focused) {
      if (focused.isConnected) focused.focus({preventScroll:true});
      else if (reviewOpenWorkloads && !reviewOpenWorkloads.hidden) reviewOpenWorkloads.focus({preventScroll:true});
      else focusReviewTitle();
    }
  }
  function renderReviewOverview() {
    const quick = quickStatus?.overview, inventory = quickStatus?.inventory;
    const summary = quick && inventory ? {healthy_services:quick.healthy,reported_unhealthy_services:quick.unhealthy,
      unconfirmed_services:quick.unknown,hosts:inventory.hosts,offline_hosts:inventory.offline_hosts} : lastOperations?.summary;
    const validCount = (value) => Number.isInteger(value) && value >= 0;
    const displayCount = (value) => validCount(value) ? value.toLocaleString() : "—";
    updateReviewText(byId("review-healthy"), displayCount(summary?.healthy_services));
    updateReviewText(byId("review-unhealthy"), displayCount(summary?.reported_unhealthy_services ?? summary?.unhealthy_services));
    updateReviewText(byId("review-unknown"), displayCount(summary?.unconfirmed_services ?? summary?.unknown_services));
    window.ivWorkspacePresentation?.snapshot(summary, quick?.total ?? summary?.services);
    const hosts = summary?.hosts, offline = summary?.offline_hosts;
    updateReviewText(byId("review-servers"), validCount(hosts) && validCount(offline) && offline <= hosts
      ? displayCount(hosts - offline) + " / " + displayCount(hosts) : "—");
    const stamp = quick ? reviewTimestamp(quickStatus.server_time) :
      reviewTimestamp(lastOperations?.runtime_snapshot_at) || reviewTimestamp(lastOperations?.generated_at);
    const snapshot = byId("review-snapshot");
    updateReviewText(snapshot, stamp ? "Snapshot · " + time(stamp) :
      lastOperations ? "Snapshot time unavailable" : "Waiting for fleet snapshot");
    if (snapshot && snapshot.title !== (stamp || "")) snapshot.title = stamp || "";
    if (snapshot?.tagName === "TIME" && snapshot.dateTime !== (stamp || "")) snapshot.dateTime = stamp || "";
    if (quick) { renderReviewRows(quick.rows, [], quick.total); return; }
    const catalog = lastOperations?.catalog;
    const navigator = lastOperations?.fleet_intelligence?.navigator;
    const complete = (workloads, servers) => Array.isArray(workloads) && workloads.length === summary?.services &&
      Array.isArray(servers) && servers.length === summary?.hosts;
    // Compact operations keeps the full same-snapshot navigator, while the catalog is empty or scoped to another view.
    if (catalog?.resource_mode !== "paged" && complete(catalog?.services, catalog?.hosts)) {
      renderReviewRows(catalog.services, catalog.hosts);
    } else if (complete(navigator?.agents, navigator?.launchers)) {
      renderReviewRows(navigator.agents, navigator.launchers);
    } else {
      renderReviewRows(null, null);
    }
  }
  function renderAttention(rows) {
    const list=byId("desk-attention-items");
    if(!list)return;
    const signature=JSON.stringify(rows);
    if(signature===lastAttention)return;
    lastAttention=signature;
    const nodes=rows.map(row=>{
      const div=document.createElement("div");div.className="desk-observation";
      const symbol=text("span",null,"ns-glyph");
      const marker=document.createElement("i");
      marker.dataset.lucide=row[3]?.kind==="launcher"?"server":row[2]==="trust-receipts"?"shield-check":row[3]?"triangle-alert":"activity";
      symbol.dataset.tone=row[3]?"warn":"blue";
      symbol.setAttribute("aria-hidden","true");
      symbol.append(marker);div.append(symbol);
      div.append(text("strong",row[0]),text("span",row[1]));
      if(row[2]&&available(row[2])) {
        const target = row[3];
        div.append(action(target?.action || "Inspect", () => target ?
          openScope(target.kind,target.id,target.label,target.hostId,row[2]) : navigate(row[2])));
        if (target?.source === "model") div.append(text("small","AI-selected next step","iv-caption"));
      }
      return div;
    });
    list.replaceChildren(...nodes);
    const count=byId("ns-attention-count");
    if(count)count.textContent=rows.some(row=>row[3])?String(rows.length):"";
    window.lucide?.createIcons({root:list});
  }
  function updateHome() {
    if (document.body.classList.contains("iv-signed")) return window.ivNorthStar?.update({lastStatus,lastOperations,quickStatus,reportedIssues,viewName});
    const title = byId("desk-focus-title");
    if(!title)return;
    const selected=focus(), inventory=quickStatus?.inventory || (lastOperations?.summary ?
      {hosts:lastOperations.summary.hosts,agents:lastOperations.summary.services} : lastStatus?.inventory)||{};
    const scoped=selected.kind!=="fleet";
    updateReviewText(title, reviewOverview && !scoped ? "Fleet overview" : selected.label || "Entire fleet");
    byId("desk-focus-description").textContent=selected.kind==="fleet"
      ? (Number.isFinite(inventory.hosts)
          ? `${inventory.hosts} registered server${inventory.hosts === 1 ? "" : "s"} · ${inventory.agents} assigned workload${inventory.agents === 1 ? "" : "s"}`
          : "Waiting for fleet inventory")
      : selected.kind==="launcher"?"Server reports and its assigned workloads":"Workload observations and operating history";
    const overview = byId("view-overview");
    if (overview.dataset.focus !== selected.kind) overview.dataset.focus = selected.kind;
    if (reviewBack && reviewBack.hidden === scoped) reviewBack.hidden = !scoped;
    for (const link of reviewLinks) {
      const visible = available(link.dataset.deskView);
      if (link.hidden === visible) link.hidden = !visible;
    }
    if (reviewOpenWorkloads) {
      const mayOpen = available("deployments");
      if (reviewOpenWorkloads.hidden === mayOpen) reviewOpenWorkloads.hidden = !mayOpen;
    }
    if (reviewOverview && !scoped && viewName === "overview") renderReviewOverview();
    if (restartPanel) {
      const node = selected.kind === "agent" ? lastOperations?.fleet_intelligence?.navigator?.agents?.find(a => a.id === selected.id) : null;
      const scoped = selected.kind === "agent" && scopedProcessReport?.agent_id === selected.id ? scopedProcessReport : null;
      if (scoped && (!node || Number(scoped.runtime_status_at) >= Number(node.runtime_status_at))) {
        updateAppControl(scoped, scoped.launcher_host_id);
      } else updateAppControl(node,node?.host_id);
    }
    byId("desk-attention-label").textContent=scoped?"Current observation":"Needs attention";
    byId("desk-wiring").hidden=selected.kind!=="agent";
    byId("desk-scoped-traffic").hidden=!scoped;
    byId("desk-scoped-chart").hidden=!scoped || byId("desk-scoped-chart").dataset.hasSamples!=="true";
    byId("overview-chart").hidden=scoped || byId("overview-chart").dataset.hasSamples!=="true";const empty=byId("desk-traffic-empty");if(empty)empty.hidden=scoped||!byId("overview-chart").hidden;byId("desk-window-label").textContent=scoped?"15 minutes ago":"5 minutes ago";
    if(scoped){
      const scopeKey=JSON.stringify([selected.kind,selected.id,selected.ids,selected.hostIds]);
      if(byId("desk-attention-items").dataset.scope!==scopeKey){
        byId("desk-attention-items").dataset.scope=scopeKey;
        const chart=byId("desk-scoped-chart");
        chart.dataset.hasSamples="false";chart.hidden=true;chart.replaceChildren();
        window.ivWorkspacePresentation?.displayTraffic(chart,[],60);
        byId("desk-scoped-traffic").textContent="Waiting for gateway reports for "+selected.label+"…";
        renderAttention([["Loading current observations",selected.label]]);
        byId("desk-wire-nodes").replaceChildren(text("strong",selected.label+" · Loading operating path…"));
        byId("desk-neighbors").replaceChildren();
        lastHistory="";
        byId("desk-history").textContent="Reading operations for "+selected.label+"…";
      }
      return;
    }
    byId("desk-attention-items").dataset.scope="fleet";
    if (reviewOverview) {
      const recommended = issueRows(reportedIssues);
      if (recommended.length) { renderAttention(recommended); return; }
    }
    if(!lastOperations){renderAttention([["Waiting for observations","Fleet activity has not yet been received."]]);return;}
    const items=(lastOperations.incidents||[]).filter(i=>!["contained","observed"].includes(String(i.status).toLowerCase()));
    if(items.length)renderAttention(items.slice(0,4).map(i=>[i.title,i.detail||i.status,available(i.view)?i.view:"incidents"]));
    else if(!inventory.online_hosts)renderAttention([["Connect a server","The fleet can display application health once a launcher and workload report.","trust-receipts"]]);
    else renderAttention([["No open incidents reported","See component health and the most recent report for each application.","catalog"]]);
  }
  async function resources(kinds, selected, query, limit, signal, sort="recent", priority="auto") {
    const params=new URLSearchParams({kinds,page:"1",limit:String(limit),q:query,sort:query?"match":sort,scope_kind:selected.kind,
      scope_id:selected.id||"",scope_host_id:selected.hostId||"",scope_ids:(selected.ids||[]).join(","),scope_host_ids:(selected.hostIds||[]).join(","),scope_selection_type:selected.selectionType||"agent"});
    if(selected.kind==="agent" && selected.id)params.set("resolve_agent_host","1");
    if(query||kinds==="agents,hosts"&&viewName==="updates"||
        kinds==="agents,hosts,receipts"&&["agent","launcher"].includes(selected.kind))
      params.set("include_host_names","1");
    const response=await fetch("/client/api/fleet/resources?"+params,{cache:"no-store",signal,priority});
    if(!response.ok)throw Error("Inventory unavailable");
    const payload=await response.json();
    return {...payload.resources,server_time:payload.server_time};
  }
  // Only fetch the visible section. Scope changes invalidate both the request and its rows.
  let readController=null;
  function resetSectionReads(){
    readController?.abort();readController=null;
    for(const id of ["ns-release-list","ns-release-meta"]){
      const panel=byId(id);if(panel)panel.replaceChildren();
    }
    window.ivWorkspacePresentation?.requested(null);
  }
  async function readSection(){
    resetSectionReads();
    const list=byId("ns-release-list");
    if(viewName!=="updates"||!list||byId("ns-release-apps")?.hidden||window.ivWorkspace?.stale||
       window.ivDashboardAccess?.paused||!available("updates")||!available("deployments"))return;
    const selected=focus(),scope=JSON.stringify(selected),here=viewName;
    const signal=(readController=new AbortController()).signal;
    const stillHere=()=>!signal.aborted&&viewName===here&&JSON.stringify(focus())===scope&&
      !window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused&&available(here)&&available("deployments");
    if(selected.kind==="fleet"&&available("trust-receipts")&&window.ivWorkspace.allowed("release.manage"))window.ivApproval?.refresh();
    list.append(text("p","Checking app versions…","ns-empty"));
    try {
      const data=await resources("agents,hosts",selected,"",50,signal);
      if(!stillHere())return;
      const rows=data.agents?.items;
      if(!Array.isArray(rows))throw Error("No report");
      const stage=document.createDocumentFragment();
        const hosts=new Map((data.hosts?.items||[]).map(h=>[h.host_id,h]));
        for(const row of rows){
          const item=window.ivNorthStar?.releaseRow?.(row,hosts.get(row.launcher_host_id),data);
          if(!item)throw Error("Release unavailable");
          stage.append(item);
        }
        const total=data.agents?.page?.total_items;
        byId("ns-release-meta").textContent=Number.isSafeInteger(total)&&total>rows.length?
          `Showing ${rows.length} of ${total} apps. Choose an app to review its release.`:"";
      if(!rows.length)stage.append(text("p","No apps in this selection.","ns-empty"));
      list.replaceChildren(stage);
      window.lucide?.createIcons({root:list});
      window.ivWorkspacePresentation?.arrive(list);
    }catch(error){
      if(stillHere())list.replaceChildren(text("p","App reports are unavailable. Refresh to retry.","ns-empty"));
    }
  }
  function setupSections(){
    const get=byId;
    const activity=get("incident-list"),appPanel=get("ns-release-apps");
    if(activity){
      const badge=get("ns-status-link");
      badge.hidden=!available("status-page");
      const receipts=get("ns-receipts");
      receipts.hidden=!available("trust-receipts");
      receipts.onclick=()=>{
        if(!available("trust-receipts"))return;
        if(window.ivNorthStar)window.ivNorthStar.openOperations("activity");else navigate("trust-receipts");
      };
      const filters=[...document.querySelectorAll("[data-ns-incident]")];
      for(const option of filters)option.onclick=()=>{
        for(const tab of filters)tab.setAttribute("aria-pressed",String(tab===option));
        const panel=get("incident-list");
        panel.dataset.filter=option.dataset.nsIncident;
        window.renderIncidentCommand?.();
        window.ivWorkspacePresentation?.arrive(panel);
      };
    }
    if(appPanel){
      const approvals=get("ns-open-approvals");
      approvals.hidden=!available("trust-receipts")||!window.ivWorkspace.allowed("release.manage");
      appPanel.hidden=!available("deployments");
      get("ns-release-refresh").onclick=readSection;
    }
    for(const event of ["infraveil:access-paused","infraveil:workspace-stale","infraveil:session-expired"]){
      window.addEventListener(event,resetSectionReads);
    }
    window.addEventListener("infraveil:access-resumed",readSection);
    if(["incidents","updates"].includes(viewName))readSection();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setupSections,{once:true});
  else setupSections();
  async function loadScopedTraffic(selected,generation,signal) {
    try {
      if(selected.kind!=="fleet"){
        const query=new URLSearchParams({scope_kind:selected.kind,scope_id:selected.id||"",scope_ids:(selected.ids||[]).join(","),scope_host_ids:(selected.hostIds||[]).join(","),scope_selection_type:selected.selectionType||"agent"});
        const r=await fetch("/client/api/observations/traffic?"+query,{cache:"no-store",signal});
        const data=r.ok?await r.json():null;if(generation!==requestGeneration)return;
        if(!data?.available || !Array.isArray(data.buckets))throw Error("Traffic unavailable");
        const chart=byId("desk-scoped-chart"),buckets=data.buckets;
        const values=buckets.map((b,i)=>{
          if(b.start!==data.window_start+60*i || !Number.isSafeInteger(b.requests) || b.requests<0 ||
             typeof b.reported!=="boolean" || (!b.reported && b.requests!==0))throw Error("Unknown minute");
          return b.reported?b.requests:null;
        });
        const reported=values.filter(Number.isFinite).length;
        if(values.reduce((sum,n)=>sum+(n??0),0)!==data.requests)throw Error("Incomplete traffic");
        const summary=reported ? data.requests.toLocaleString()+(data.requests===1?" received request":" received requests")+
          " · "+reported+" of "+values.length+" minutes with reports"+(reported<values.length?". Gaps have no report.":"") :
          "No gateway reports. Check the selected gateway’s connection.";
        byId("desk-scoped-traffic").textContent=(data.synthetic?"Sample · ":"")+selected.label+" · Last 15 minutes · "+summary;
        chart.dataset.hasSamples=String(!!reported);chart.hidden=!reported;
        window.ivWorkspacePresentation?.displayTraffic(chart,values,60,data.window_start);
        const max=Math.max(1,...values.filter(Number.isFinite));
        chart.replaceChildren(...buckets.map((b,i)=>{
          const bar=text("span",null,"desk-sample");bar.style.height=values[i]===null?"0":(100*b.requests/max)+"%";
          bar.title=time(b.start)+" · "+(values[i]===null?"No report":b.requests+" received");return bar;
        }));
      }
    } catch (error) {
      if (error.name !== "AbortError" && generation === requestGeneration) {
        byId("desk-scoped-traffic").textContent = "Traffic unavailable for "+selected.label+".";
        byId("desk-scoped-chart").hidden=true;byId("desk-scoped-chart").dataset.hasSamples="false";
        byId("desk-scoped-chart").replaceChildren();
        window.ivWorkspacePresentation?.displayTraffic(byId("desk-scoped-chart"),[],60);
      }
    }
  }
  async function loadHistory() {
    if (document.body.classList.contains("iv-signed")) return window.ivNorthStar?.refresh();
    if(!byId("desk-history")||viewName!=="overview")return;
    const generation=++requestGeneration, selected=focus();
    historyController?.abort();historyController=new AbortController();
    try{
      const signal=historyController.signal;
      void loadScopedTraffic(selected,generation,signal);
      const plans=await resources(["agent","launcher"].includes(selected.kind)?"receipts,agents,hosts":"receipts",selected,"",12,signal);
      if(generation!==requestGeneration)return;
      if (restartPanel && selected.kind === "agent") {
        scopedProcessReport = plans.agents?.items?.find(a => a.agent_id === selected.id) || null;
        if (scopedProcessReport) updateAppControl(scopedProcessReport,scopedProcessReport.launcher_host_id);
      }
      if (restartPanel && selected.kind === "agent" && !restarts.has(selected.id)) {
        const recent = plans.receipts?.items?.find(r => r.agent_id === selected.id && r.command === "restart-app");
        const age = Date.now()/1000 - Number(recent?.issued_at);
        if (recent && appControlAllowed() && appScopeMatches(recent.agent_id,recent.launcher_host_id) &&
            age>=-5 && age<180 && ["queued","acknowledged","completed"].includes(recent.status)) {
          const op={id:recent.command_id,agent:recent.agent_id,host:recent.launcher_host_id,service:recent.service,
            deadline:Number(recent.issued_at)*1000+180000,pending:true,message:"Checking the application restart receipt…"};
          restarts.set(op.agent,op);showRestartState(op);void followAppRestart(op);
        }
      }
      if(selected.kind==="launcher"){
        const server=plans.hosts?.items?.find(h=>h.host_id===selected.id);
        renderAttention([[server?.name||selected.label,server ? "Last launcher sync: "+time(server.last_sync)+" · "+(server.assigned_agent_ids?.length??plans.agents?.page?.total_items??"Unknown")+" assigned workloads" : "No current host observation.","capacity-audit"]]);
      } else if(selected.kind==="selection"){
        const servers=selected.selectionType==="launcher";
        const count=(servers?selected.hostIds:selected.ids)?.length||0;
        renderAttention([[count+" "+(servers?"server":"workload")+(count===1?"":"s")+" in applied filter","Checked items in Inventory are used separately for commands."]]);
      }
      const rows=(plans.receipts?.items||[]).map(r=>{
        const at=epoch(r.completed_at||r.failed_at||r.acked_at||r.acknowledged_at||r.updated_at||r.issued_at||r.created_at);
        const {id,target,issuer,status,reason}=window.ivReceiptSummary(r);
        const command=r.command==="doctor"?"Diagnose workload":r.command||"Action";
        return {at,id,title:command+" · "+target,detail:[issuer,status,reason].join(" · ")};
      });
      if(selected.kind==="agent"){
        const agent=plans.agents?.items?.find(a=>a.agent_id===selected.id);
        const host=plans.hosts?.items?.find(h=>h.host_id===agent?.launcher_host_id);
        const evidence=agent?window.ivWorkloadRuntimeEvidence?.(agent,host):null;
        const recommended = issueRows(reportedIssues.filter(row => row.agent_id === selected.id))[0];
        renderAttention([[evidence?.label||"Workload unavailable",evidence?.detail||"The selected workload was not returned.",
          recommended?.[2] || "process-supervisor", recommended?.[3]]]);
        const wire=byId("desk-wire-nodes");
        wire.replaceChildren(...[[host?.name||agent?.launcher_host_id||"Unassigned server",host?"Last sync "+time(host.last_sync):"Host report unavailable"],["Workload agent",evidence?.connected?"Reporting":"No current heartbeat"],[agent?.name||selected.label,evidence?.label||"Health unconfirmed"]].map(([name,detail])=>{
          const node=text("div",null,"desk-wire-node");node.append(text("strong",name),text("small",detail));return node;
        }));
        if(agent?.launcher_host_id){
          const neighbors=await resources("agents",{kind:"launcher",id:agent.launcher_host_id},"",200,signal,"attention");
          if(generation!==requestGeneration)return;
          const rest=(neighbors.agents?.items||[]).filter(a=>a.agent_id!==agent.agent_id),container=byId("desk-neighbors");
          const rank=row=>row.health==="unhealthy"||row.runtime_status?.recovery?.phase==="blocked"?0:row.health==="healthy"?2:1;
          rest.sort((a,b)=>rank(a)-rank(b)||String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
          const total=Math.max(0,(neighbors.agents?.page?.total_items??rest.length+1)-1);
          const summary=text("div",null,"desk-peer-summary");
          summary.append(text("strong",agent.name+" · "+total+" other workload"+(total===1?"":"s")+" on this server"),
            action("All server workloads",()=>openScope("launcher",agent.launcher_host_id,host?.name||agent.launcher_host_id,"","deployments")));
          container.replaceChildren(summary);
          if(rest.length){
            const faults=rest.filter(row=>rank(row)===0).length;
            const range=total>rest.length?"Showing "+rest.length+" of "+total+" · ":"";
            container.append(text("span",range+faults+(faults===1?" needs attention · ":" need attention · ")+rest.filter(row=>rank(row)===2).length+" healthy · "+rest.filter(row=>rank(row)===1).length+" unconfirmed"));
            const list=text("div",null,"desk-peer-list");
            for(const sibling of rest){
              const link=action(sibling.name||"Unnamed workload",()=>openScope("agent",sibling.agent_id,sibling.name,agent.launcher_host_id));
              link.append(text("small",["Needs attention","Unconfirmed","Healthy"][rank(sibling)])); list.append(link);
            }
            container.append(list);
          }
        }
        const runtime=agent?.runtime_status||{};
        const at=epoch(runtime.runtime_observed_at);
        if(at && runtime.payload_hash)rows.push({at,title:"Application package reported",detail:runtime.payload_hash===agent.payload_hash?"Desired package observed":"Different package observed"});
        if(at)for(const [name,svc] of Object.entries(runtime.services||{})){
          if(typeof svc?.healthy==="boolean")rows.push({at,title:name+" health observation",
            detail:window.ivAwaitingFirstHttpCheck?.(svc)?"Awaiting first HTTP check":svc.healthy?"Check passed":"Check failed"});
        }
        const logs=await fetch("/client/api/console?"+new URLSearchParams({agent_id:selected.id}),{cache:"no-store",signal});
        if(logs.ok)for(const record of (await logs.json()).logs||[]){
          if(record.agent_id!==selected.id)continue;
          const message=String(record.content||"");
          if(!message.startsWith("[PROCESS_EVENT]"))continue;
          try{const e=JSON.parse(message.slice(15));rows.push({at:epoch(record.timestamp),title:e.service||"Workload agent",detail:String(e.message||e.phase||"Lifecycle event").slice(0,220)});}catch{}
        }
      }
      if(generation!==requestGeneration)return;
      rows.sort((a,b)=>(b.at||0)-(a.at||0));
      const signature=JSON.stringify([selected.kind,selected.id,rows]);
      if(signature===lastHistory)return;
      lastHistory=signature;byId("desk-history").replaceChildren(...(rows.length?rows.slice(0,12).map(r=>{
        const title=r.id&&available("trust-receipts")?action(r.title,()=>{
          byId("ns-receipts").click();
          window.ivFocusReceipt(r.id);
        }):text("strong",r.title);
        const row=document.createElement("li");row.append(text("time",time(r.at)),title,text("span",r.detail));
        if(selected.kind==="agent" && r.at)row.append(action("Output at this time",()=>logWindow(r.at,selected)));
        return row;
      }):[text("li","No retained operations in this scope.")]));
    }catch(error){
      if(error.name!=="AbortError"&&generation===requestGeneration){
        lastHistory="";
        byId("desk-history").textContent="Operation history is unavailable.";
        if(selected.kind!=="fleet"){
          renderAttention([["Could not refresh observations",selected.label]]);
          const retry=action("Retry this scope",loadHistory);
          byId("desk-attention-items").append(retry);
          byId("desk-wire-nodes").replaceChildren(text("strong",selected.label+" · Operating path unavailable"),action("Retry",loadHistory));
          byId("desk-neighbors").replaceChildren();
        }
      }
    }
  }
  let historyAt=0;
  function observations(status,ops) {
    lastStatus=status;lastOperations=ops;
    const incidentCount=ops?.summary?.open_incidents;
    const badge=byId("ns-fault-count");
    if(badge){
      badge.hidden=!!window.ivDashboardAccess?.paused||!Number.isSafeInteger(incidentCount)||incidentCount<1;
      badge.textContent=incidentCount>999?"999+":String(incidentCount||0);
    }
    updateHome();
    if(viewName==="overview" && Date.now()-historyAt>20000){historyAt=Date.now();loadHistory();}
  }
  async function findResources(query,signal) {
    if(!available("overview") || !query.trim())return [];
    const data=await resources("hosts,agents",{kind:"fleet"},query.trim(),10,signal);
    if(!Array.isArray(data.hosts?.items)||!Array.isArray(data.agents?.items))throw Error("Incomplete inventory");
    const results = data.hosts.items.map(h=>({view:"overview",label:h.name||h.host_id,detail:"Server",icon:"server",entity:["launcher",h.host_id,h.name||h.host_id,""]}));
    for(const a of data.agents.items){
      const port = a.matched_port_source === "reported" ? "Last reported port "+query :
        a.matched_port_source === "starter" ? "Starter preference "+query : "";
      results.push({view:"overview",label:a.name||a.agent_id,
        detail:["Workload",a.host_label,port].filter(Boolean).join(" · "),icon:"boxes",
        entity:["agent",a.agent_id,a.name||a.agent_id,a.launcher_host_id],port});
    }
    const rank=item=>item.port?0:item.label.toLowerCase()===query.toLowerCase()?1:2;
    results.sort((a,b)=>rank(a)-rank(b));
    for(const [page,view,noun] of [[data.agents,"deployments","workloads"],[data.hosts,"launcher","servers"]]){
      if(available(view)&&page.page?.total_items>page.items.length){
        results.push({view,inventory:query,label:"Search all "+noun,detail:"Showing "+page.items.length+" of "+page.page.total_items+" matches"});
      }
    }
    return results;
  }
  async function search(query) {
    clearTimeout(searchTimer);
    searchTimer=null;
    const box=byId("desk-matches");if(!box)return;
    const generation=++searchSequence;searchController?.abort();entries=[];
    box.replaceChildren();box.hidden=!query.trim();
    if(box.hidden)return;
    box.textContent="Searching…";
    searchController=new AbortController();
    try{
      const res=await resources("hosts,agents",{kind:"fleet"},query.trim(),8,searchController.signal);
      if(generation!==searchSequence || searchInput.value.trim()!==query.trim())return;
      entries=[...(res.hosts?.items||[]).map(r=>["launcher",r.host_id,r.name||r.host_id,""]),...(res.agents?.items||[]).map(r=>["agent",r.agent_id,r.name||r.agent_id,r.launcher_host_id])];
      box.replaceChildren(...(entries.length?entries.map(entry=>action((entry[0]==="agent"?"Workload · ":"Server · ")+entry[2],()=>choose(entry))):[text("span","No matching server or workload.")]));
    }catch(error){if(generation===searchSequence&&error.name!=="AbortError")box.textContent="Search unavailable. Try again.";}
  }
  function choose(entry){
    if(!entries.includes(entry))return;
    openScope(...entry);const input=byId("iv-fleet-search");input.value="";search("");input.focus();
  }
  let searchTimer;
  const searchInput=byId("iv-fleet-search");
  searchInput?.addEventListener("input",()=>{
    search("");
    if (!searchInput.value.trim()) return;
    const box=byId("desk-matches");
    if (box) {box.hidden=false;box.textContent="Searching…";}
    searchTimer=setTimeout(()=>search(searchInput.value),140);
  });
  searchInput?.addEventListener("keydown",event=>{
    if(event.key==="Escape"){search("");return;}
    if(event.key!=="Enter" || !searchInput.value.trim() || event.isComposing)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(entries.length)choose(entries[0]);
    else if(searchTimer!==null || byId("desk-matches")?.hidden)search(searchInput.value);
  },true);
  document.addEventListener("change",event=>{
    const select=event.target.closest("[data-workload-select]");if(select)toggleWorkloadSelection(select.dataset.workloadSelect,event);
  });
  const inventoryRows = byId("deployments-tbody");
  inventoryRows?.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const menu = event.target.closest(".desk-row-menu[open]");
    if (!menu) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector("summary").focus({preventScroll: true});
  });
  document.addEventListener("click",event=>{
    const openMenu = inventoryRows?.querySelector(".desk-row-menu[open]");
    if (openMenu && !openMenu.contains(event.target)) openMenu.open = false;
    if(!event.target.closest(".iv-fleet-navigator-actions")&&byId("desk-matches")&&!byId("desk-matches").hidden)search("");
    const jump=event.target.closest("[data-desk-view]");if(jump)navigate(jump.dataset.deskView);
    const row=event.target.closest("[data-workload-row]");
    const target=event.target.closest("[data-row-action]") || (row&&!event.target.closest("button,details,input,select,a,label,[data-col=Select]")&&row.querySelector('[data-row-action="inspect"]'));
    if(!target)return;
    if(!row)return;
    const id=row.dataset.workloadRow, label=row.dataset.label, host=row.dataset.hostId;
    const menu=target.closest("details");
    if(menu){menu.open=false;menu.querySelector("summary")?.focus({preventScroll:true});}
    switch(target.dataset.rowAction){
      case "inspect":
        if(!window.ivWorkspacePresentation?.inspect?.("agent",id,label,host,row.querySelector(".desk-name")||target))openScope("agent",id,label,host);
        break;
      case "logs":openScope("agent",id,label,host,"app-logs");break;
      case "contract":requestEditorAccess(id);break;
      case "rename":triggerNodeEdit(id,label,row.dataset.kind);break;
      case "restart":case "stop":
        if(window.ivNorthStar)window.ivNorthStar.reviewInventoryAction(row,target.dataset.rowAction);
        else sendNodeCommand(id,target.dataset.rowAction,label);
        break;
      case "delete":requestDeleteNode(id,label);break;
    }
  });
  document.addEventListener("toggle",event=>{const menu=event.target;if(menu.matches?.(".desk-row-menu[open]"))document.querySelectorAll(".desk-row-menu[open]").forEach(other=>{if(other!==menu)other.open=false;});},true);
  let scopeLookup=0;
  async function restoreHistoryScope(entry,historyNavigation){
    const lookup=++scopeLookup,url=new URL(location.href),kind=url.searchParams.get("focus"),id=url.searchParams.get("target");
    const saved=entry?.deskScope;
    if(!["agent","launcher"].includes(kind)||!id||id.length>160){
      if(historyNavigation || saved?.kind==="selection")window.setGlobalFleetScope(saved?.kind==="selection" ? saved : {kind:"fleet",label:"Entire fleet"});
      return;
    }
    const hostId=url.searchParams.get("host")||"";
    const label=saved?.kind===kind&&saved.id===id?saved.label:id;
    window.setGlobalFleetScope({kind,id,hostId,label});
    try{
      const res=await resources(kind==="agent"?"agents":"hosts",{kind,id,hostId},"",1);
      const item=(kind==="agent"?res.agents:res.hosts)?.items?.[0],current=focus();
      if(lookup!==scopeLookup||current.kind!==kind||current.id!==id||!item||(item.agent_id||item.host_id)!==id)return;
      const canonicalHost=kind==="launcher"?id:item.launcher_host_id||"";
      if(current.label!==item.name||current.hostId!==canonicalHost)
        window.setGlobalFleetScope({kind,id,label:item.name||id,hostId:canonicalHost});
    }catch{}
  }
  window.addEventListener("DOMContentLoaded",()=>{if(available("overview"))restoreHistoryScope(history.state,false);});
  window.addEventListener("iv:fleet-scope-change",()=>{
    if(!navigatingHistory)pendingHistoryLink=null;
    updateOutputShortcut();
    if(!openingScope){
      const scope=focus(),url=new URL(location.href);
      scopeURL(url,scope);
      history.replaceState({...history.state,deskScope:scope},"",url);
    }
    if(bounds && !logBounds()){bounds=null;byId("desk-log-filter").hidden=true;}
    // Explicit navigation refreshes the destination in viewChanged. Starting
    // a read for the previous view here duplicates or mislabels that request.
    if(!openingScope){updateHome();loadHistory();readSection();}
  });
  const sourcePages=new Map();
  window.addEventListener("infraveil:preview-role-changing",()=>{
    pendingHistoryLink=null;
    requestGeneration++;scopeLookup++;searchSequence++;
    searchController?.abort();historyController?.abort();clearTimeout(searchTimer);
    resetSectionReads();
    sourcePages.clear();entries=[];bounds=null;lastHistory=lastAttention=lastReviewWorkload="";
    lastOperations=lastStatus=quickStatus=scopedProcessReport=reviewRowsSignature=observedRevisions=null;
    restarts.clear();serverWarnings.clear();reportedIssues=[];noticeTarget=null;
    if(adviceNotice)adviceNotice.hidden=true;
    for(const id of ["deployments-tbody","review-workload-rows","desk-history","desk-attention-items",
        "desk-matches","incident-list","incident-summary-grid"])byId(id)?.replaceChildren();
    for(const node of document.querySelectorAll('[id^="desk-pages-"]')){
      node.hidden=true;delete node.dataset.rendered;node.replaceChildren();
    }
  });
  window.addEventListener("infraveil:preview-role-changed",()=>{
    for(const [id,view] of [["ns-status-link","status-page"],["ns-receipts","trust-receipts"],["ns-open-approvals","trust-receipts"]]){
      const control=byId(id);if(control)control.hidden=!available(view);
    }
    const applications=byId("ns-release-apps");
    if(applications){
      applications.hidden=!available("deployments");
      if(viewName==="updates"&&!applications.hidden)readSection();
    }
  });
  function sourceParams(view){
    const selected=focus(),key=JSON.stringify(selected),entry=sourcePages.get(view);
    return new URLSearchParams({scope_kind:selected.kind,scope_id:selected.id||"",scope_ids:(selected.ids||[]).join(","),scope_selection_type:selected.selectionType||"agent",scope_host_ids:(selected.hostIds||[]).join(","),source_page:String(entry?.key===key?entry.page:1)});
  }
  function sourcePage(view,result){
    const owner=byId("view-"+view);if(!owner)return;
    let bar=byId("desk-pages-"+view);
    if(!bar){bar=text("nav",null,"desk-mode-note");bar.id="desk-pages-"+view;bar.setAttribute("aria-label","Workload sources");owner.prepend(bar);}
    const key=JSON.stringify(focus()),signature=key+":"+result.number+":"+result.sources;
    if(bar.dataset.rendered===signature)return;
    bar.dataset.rendered=signature;bar.hidden=result.sources<=result.size;bar.replaceChildren();
    if(bar.hidden)return;
    bar.append(text("span","Source workloads "+((result.number-1)*result.size+1)+"–"+Math.min(result.number*result.size,result.sources)+" of "+result.sources));
    for(const [label,delta,allowed] of [["Previous group",-1,result.has_previous],["Next group",1,result.has_next]]){
      const button=action(label,()=>{sourcePages.set(view,{key,page:result.number+delta});if(view==="app-logs")queryAppLogs();else hydrateFleetSurface(view,{force:true});});
      button.disabled=!allowed;bar.append(button);
    }
  }
// Restore only a still-authorized warning with the exact same observation.
  let dismissedAdvice=''
  byId('operator-advice-dismiss')?.addEventListener('click',()=>{dismissedAdvice=adviceNotice?.dataset.observation||''})
  function restoreAdvice(key) {
    if(!key || key===dismissedAdvice || !adviceNotice || window.ivDashboardAccess?.paused || window.ivWorkspace?.stale)return
    const match=issueRows(reportedIssues).find(row=>row[3]?.observation===key)
    if(!match||!available(match[2]))return
    const selected=focus()
    // An entity and its fleet share the overview route. The fleet notice
    // still belongs above the list when returning to that exact observation.
    const fleetNotice=document.body.classList.contains('iv-signed')&&selected.kind==='fleet'&&viewName==='overview'
    if(viewName===match[2]&&!fleetNotice)return
    if(selected.kind!=='fleet' && (selected.kind!==match[3].kind||selected.id!==match[3].id))return
    noticeTarget=match
    adviceNotice.dataset.observation=key
    updateReviewText(byId('operator-advice-text'),match[0]+' · '+match[1])
    updateReviewText(byId('operator-advice-open'),match[3].action)
    adviceNotice.hidden=false
  }
  window.ivDesk=Object.freeze({resources,logWindow,restoreAdvice,viewChanged,rememberView,restoreHistoryLink,findResources,initialView,observations,statusSnapshot,time,openScope,openRecommendations,setIssues,reviewServiceRestart,canRestartApplication,loadHistory,logBounds,clearLogWindow,sourceParams,sourcePage});
})();

(function startupSequence(){
  const byId = id => document.getElementById(id), list = byId("order-steps"), lane = byId("order-lane"), save = byId("order-save");
  if (!list) return;
  let original, draft, revision, names, dragged = null, busy = false;
  const writable = () => !window.ivWorkspace || window.ivWorkspace.allowed("fleet.manage");
  const sample = !!window.ivWorkspace?.context?.synthetic;
  const assignmentPending = () => !!window.ivPlacementPending?.();
  if (sample) save.textContent = "Review sample sequence";
  const note = value => byId("order-state").textContent = value;
  const key = row => row.agent_id || row.host_id;
  const label = row => row.agent_id ? names.workloads[key(row)] : names.servers[key(row)];
  const changed = () => draft && JSON.stringify(draft) !== JSON.stringify(original);
  const invalid = () => list.querySelector("input:invalid");
  const pending = () => busy || changed() || !!invalid();
  const identified = () => draft.launcher_order.every(label) && draft.api_order.every(row => label(row) && names.servers[row.launcher_host_id]);
  function update(){
    if (!draft) return;
    const blocked = assignmentPending();
    list.inert = blocked || busy;
    lane.disabled = blocked || busy;
    window.ivSyncPlacementControls?.();
    const total = draft[lane.value].length;
    save.disabled = busy || blocked || !writable() || !identified() || !!invalid() || !changed();
    note(blocked ? "Save or discard server settings and assignment edits before changing the startup sequence."
      : !identified() ? "Some names are unavailable. Reload the sequence before editing."
      : invalid() ? "Enter a whole delay from 0 to 86400 seconds before continuing."
      : (changed() ? "Unsaved startup sequence" : "Current saved sequence") + " · Entire workspace · " + total + (total === 1 ? " entry" : " entries"));
  }
  function move(from, to){
    if (busy || assignmentPending() || !draft || from === to || !writable() || !identified()) return;
    if (invalid()) return invalid().reportValidity();
    const rows = draft[lane.value];
    if (from < 0 || to < 0 || from >= rows.length || to >= rows.length) return;
    rows.splice(to, 0, rows.splice(from, 1)[0]);
    rows.forEach((row,i) => row.order = i+1);
    render();
    const moved = list.children[to];
    moved.querySelector("button:enabled")?.focus({preventScroll:true});
    moved.scrollIntoView({block:"nearest"});
    note(label(rows[to]) + " moved to position " + (to+1) + ". " + byId("order-state").textContent);
  }
  function render(){
    list.replaceChildren();
    if (!draft) return;
    const locked = !identified() || !writable();
    draft[lane.value].forEach((row,index) => {
      const li = document.createElement("li"), name = document.createElement("strong"), delay = document.createElement("input"), time = document.createElement("label");
      name.textContent = (index+1) + " · " + (label(row) || "Name unavailable");
      li.draggable = !locked;
      li.ondragstart = () => dragged = index;
      li.ondragover = e => e.preventDefault();
      li.ondrop = e => {e.preventDefault(); if (dragged !== null) move(dragged,index); dragged = null;};
      li.ondragend = () => dragged = null;
      time.textContent = "Delay (seconds) ";
      Object.assign(delay,{type:"number",min:0,max:86400,required:true,value:row.delay_seconds ?? 0,disabled:locked});
      delay.setAttribute("aria-label","Delay (seconds) · " + name.textContent);
      delay.oninput = () => {
        if (delay.validity.valid) row.delay_seconds = delay.valueAsNumber;
        delay.setAttribute("aria-invalid",String(!delay.validity.valid));
        update();
      };
      time.append(delay);
      li.append(name,time);
      const controls = document.createElement("div");
      for (const [offset,title] of [[-1,"Earlier"],[1,"Later"]]){
        const button = document.createElement("button");
        Object.assign(button,{type:"button",className:"btn-secondary",textContent:title,disabled:locked || index+offset < 0 || index+offset >= draft[lane.value].length});
        button.setAttribute("aria-label",title + " · " + name.textContent);
        button.onclick = () => move(index,index+offset);
        controls.append(button);
      }
      li.append(controls);
      list.append(li);
    });
    lane.dataset.active = lane.value;
    update();
  }
  lane.onchange = () => {
    if (invalid()) {lane.value = lane.dataset.active; return invalid().reportValidity();}
    render();
  };
  async function load(){
    if (busy) return;
    busy = true;
    byId("order-load").disabled = true;
    save.disabled = true;
    list.inert = true;
    lane.disabled = true;
    window.ivSyncPlacementControls?.();
    try {
      const response = await fetch("/client/api/rollout/order",{cache:"no-store"});
      if (!response.ok) throw Error("The current sequence could not be read.");
      const data = await response.json();
      if (!data.names || !data.revision || !data.rollout_plan) throw Error("Reload to retrieve the full sequence and names.");
      original = data.rollout_plan;
      draft = structuredClone(original);
      names = data.names;
      revision = data.revision;
      busy = false;
      render();
      window.dispatchEvent(new Event("infraveil:startup-order-read"));
      return true;
    } catch(e){window.ivResetSequence(); note(e.message + " Load the current sequence to try again.");}
    finally {
      busy = false;
      byId("order-load").disabled = false;
      list.inert = lane.disabled = assignmentPending();
      window.ivSyncPlacementControls?.();
    }
  }
  byId("order-load").onclick = async () => {if (!pending() || (window.ivNorthStar ? await window.ivNorthStar.confirmDiscard("Discard the unsaved sequence and reload?") : window.confirm("Discard the unsaved sequence and reload?"))) load();};
  window.ivSequencePending = pending;
  window.ivSyncSequenceControls = update;
  window.ivResetSequence = () => {
    original = draft = null;
    list.replaceChildren();
    save.disabled = true;
    note("Reload to see the updated order.");
    window.ivSyncPlacementControls?.();
  };
  window.addEventListener("iv:sequence-proposal",async ({detail}) => {
    if (busy || !writable()) return;
    if (assignmentPending()) return note("Save or discard server settings and assignment edits before changing the startup sequence.");
    if (invalid()) return invalid().reportValidity();
    if (!draft && !await load()) return;
    lane.value = detail.kind === "launcher" ? "launcher_order" : "api_order";
    render();
    const rows = draft[lane.value], from = rows.findIndex(row => key(row) === detail.from), to = rows.findIndex(row => key(row) === detail.to);
    if (from < 0 || to < 0) return note("The saved plan changed. Reload to review its current entries.");
    move(from,to);
  });
  save.onclick = () => {
    if (invalid()) return invalid().reportValidity();
    if (!changed() || busy || assignmentPending() || !identified() || !writable()) return;
    const body = {rollout_plan:structuredClone(draft),expected_revision:revision};
    const dialog = document.createElement("dialog"), title = document.createElement("h3"), changes = document.createElement("ol");
    dialog.className = "desk-order-dialog";
    title.id = "sequence-review-heading";
    title.textContent = sample ? "Review sample startup sequence" : "Save revised startup sequence?";
    dialog.setAttribute("aria-labelledby",title.id);
    for (const group of ["launcher_order","api_order"]){
      const old = new Map(original[group].map(row => [key(row),row]));
      for (const row of draft[group]){
        const prev = old.get(key(row));
        const diff = [];
        if (row.order !== prev.order) diff.push("position " + prev.order + "\u00a0→\u00a0" + row.order);
        if (row.delay_seconds !== prev.delay_seconds) diff.push("delay " + prev.delay_seconds + "\u00a0→\u00a0" + row.delay_seconds + "\u00a0seconds");
        if (!diff.length) continue;
        const li = document.createElement("li");
        li.textContent = label(row) + (row.agent_id ? " on " + names.servers[row.launcher_host_id] : "") + " · " + diff.join(", ");
        li.title = key(row);
        changes.append(li);
      }
    }
    const cancel = document.createElement("button"), confirm = document.createElement("button");
    Object.assign(cancel,{textContent:sample ? "Back to draft" : "Cancel",className:"btn-secondary",autofocus:true});
    Object.assign(confirm,{textContent:"Save sequence",className:"btn-primary"});
    cancel.onclick = () => dialog.close();
    confirm.onclick = async () => {
      if (sample || busy || assignmentPending() || !writable()) return;
      if (invalid() || revision !== body.expected_revision || JSON.stringify(draft) !== JSON.stringify(body.rollout_plan)){
        dialog.close(); note("The sequence changed. Review the current values again."); return;
      }
      busy = true;
      confirm.disabled = cancel.disabled = true;
      dialog.oncancel = event => event.preventDefault();
      try {
        const data = await ivTeamsUI.request("/client/api/rollout/order",{method:"POST",protectedAction:!APP_CONFIG.demo_mode,body});
        if (!data.success) throw Error("Save was not confirmed.");
        dialog.close();
        busy = false;
        window.ivResetSequence();
        if (await load()) note("Saved. Runtime execution is reported separately.");
        window.updateDashboardData?.();
      } catch(e){note(e.message); dialog.close();}
      finally {busy = false;}
    };
    dialog.append(title,changes);
    if (sample) {
      const limit = document.createElement("p");
      limit.textContent = "This preview keeps changes in this tab only. No server or workload will change.";
      dialog.append(limit,cancel);
    } else dialog.append(cancel,confirm);
    document.body.append(dialog);
    dialog.addEventListener("close",() => {
      dialog.remove();
      const target = save.disabled ? byId("order-load") : save;
      if (target.disabled || !target.getClientRects().length) return;
      target.focus(); target.scrollIntoView({block:"center"});
    },{once:true});
    dialog.showModal();
  };
})();

window.ivRenderProtectionTotals=function(summary,detailLimited){
  const line=document.getElementById("pipeline-received-summary"),counts=document.getElementById("pipeline-received-counts");
  if(!line||!counts)return;
  if(!summary?.available){line.textContent="Current evidence is unavailable.";counts.replaceChildren();return;}
  const requests=n=>n.toLocaleString()+" received "+(n===1?"request":"requests");
  line.textContent=(window.getFleetScopeLabel?.()||"Entire fleet")+" · "+requests(summary.requests)+" · "+summary.affected_workloads+" "+(summary.affected_workloads===1?"workload":"workloads")+" with security events · 15 minutes"+(detailLimited?" · Select one workload for retained stage executions.":"");
  const pipeline=summary.pipeline;
  const labels={allowed:"Allowed",limited:"Limited",blocked:"Blocked",decoy:"Decoy",unknown:"Unclassified"};
  const detail=document.getElementById("pipeline-coverage-detail");if(detail){
    detail.textContent=pipeline?.available?requests(pipeline.requests)+" reported pipeline execution · "+Object.entries(pipeline.outcomes).map(([key,n])=>key+" "+n).join(" · "):"No pipeline execution totals were received for this window.";
    if(pipeline?.stacks?.length){const ul=document.createElement("ul");ul.setAttribute("aria-label","Requests touching each policy stack");for(const row of pipeline.stacks){const li=document.createElement("li");li.textContent=row.id+" · "+row.requests+" requests";ul.append(li);}detail.append(ul);}
  }
  counts.replaceChildren(...Object.entries(labels).map(([key,label])=>{const el=document.createElement("span");el.textContent=label+" "+(summary.buckets||[]).reduce((sum,b)=>sum+(b[key]||0),0);return el;}));
};

(function protectionArchive(){
 const button=document.getElementById("protection-archive"),rows=document.getElementById("protection-archive-rows"),label=document.getElementById("protection-scope-title");
 if(!button)return;
 let generation=0;
 function scopeChanged(){generation++;const scope=window.getFleetScope?.()||{kind:"fleet",label:"Entire fleet"};button.hidden=scope.kind!=="agent";button.disabled=false;rows.replaceChildren();label.textContent=scope.label+" · received gateway activity";}
 window.addEventListener("iv:fleet-scope-change",scopeChanged);scopeChanged();
 button.onclick=async()=>{const s=window.getFleetScope?.(),current=generation;if(s?.kind!=="agent")return;button.disabled=true;
   try{const res=await fetch("/client/api/security/events?"+new URLSearchParams({archive:"1",scope_kind:"agent",scope_id:s.id,limit:"30"}),{cache:"no-store"});
     if(!res.ok)throw Error();const data=await res.json();if(current!==generation)return;
     rows.replaceChildren(...data.events.map(row=>{const li=document.createElement("li");li.textContent=[row.time||row.timestamp,row.type||row.event_type,row.message].filter(Boolean).join(" · ");return li;}));
     if(!data.events.length)rows.textContent="No retained workload events in this log window.";
   }catch{if(current===generation)rows.textContent="Retained log unavailable.";}finally{if(current===generation)button.disabled=false;}
 };
})();

// Only the grouped response is read on entry. A separate scoped read retrieves
// the selected group's example. A missing or purged row must never be replaced
// by the next most recent event from another trap.
(function trapActivity(){
  const by=id=>document.getElementById(id), panel=by('trap-activity');
  if(!panel)return;
  const rows=by('sec-hp-stats'), info=by('trap-coverage'), pages=by('trap-pages');
  const range=by('trap-window'), next=by('trap-next'), prev=by('trap-prev');
  let page=1, turn=0, controller, detail, active=false;
  const permitted=()=>active&&!window.ivDashboardAccess?.paused&&!window.ivWorkspace?.stale&&
    !!window.ivWorkspace?.allowed('logs.read')&&!!window.ivWorkspace?.canView('security');
  const query=()=>window.ivDesk.sourceParams('security');
  function reset(){
    ++turn;controller?.abort();detail?.abort();
    pages.hidden=true;rows.replaceChildren();info.textContent='';
  }
  function text(tag,value){
    const el=document.createElement(tag);
    el.textContent=value;
    return el;
  }
  const stamp=seconds=>new Date(seconds*1000).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'medium'});
  function group(g,seq,windowData){
    const item=document.createElement('div'), button=document.createElement('button'), card=document.createElement('div');
    item.className='trap-group';
    card.className='trap-examples'; card.hidden=true; card.id='trap-sample-'+g.example;
    button.type='button';button.setAttribute('aria-controls',card.id);
    button.setAttribute('aria-expanded','false');
    const label=g.hits.toLocaleString()+(g.hits===1?' hit':' hits');
    button.append(text('strong',g.path||'Path unavailable'),text('b',label),
      text('span',g.workload||g.agent_id||'Unknown workload'),text('small','Last hit · '+stamp(g.last)));
    item.append(button,card);
    button.onclick=async()=>{
      const show=card.hidden;
      detail?.abort();
      for(const el of rows.querySelectorAll('[aria-expanded=true]')){
        el.setAttribute('aria-expanded','false');
        const previous=by(el.getAttribute('aria-controls'));
        if(previous){previous.hidden=true;previous.replaceChildren();}
      }
      if(!show||!permitted()||turn!==seq)return;
      detail=new AbortController();
      const signal=detail.signal;
      button.setAttribute('aria-expanded','true');
      card.hidden=false;card.textContent='Loading saved requests…';
      const args=query();
      args.set('records_only','1');args.set('before_id',String(g.example+1));args.set('limit','1');
      args.set('from_epoch',String(windowData.start));args.set('until_epoch',String(windowData.end));
      const current=()=>!signal.aborted&&seq===turn&&permitted()&&item.isConnected;
      try{
        const res=await fetch('/client/api/security/events?'+args,{cache:'no-store',signal});
        if(!res.ok)throw Error();
        const record=(await res.json()).events?.[0];
        if(!current())return;
        if(!record||record.id!==g.example||record.type!=='honeypot'||record.agent_id!==g.agent_id||
            (record.path||'')!==g.path)throw Error();
        const examples=document.createElement('div');
        renderTrapSamples(examples,[record]);
        card.replaceChildren(text('p','Latest retained example · '+label+' in this window'),examples);
      }catch{if(current())card.textContent='This example is unavailable. Refresh the activity to check what remains.';}
    };
    return item;
  }
  async function refresh(){
    reset();
    if(!permitted()){info.textContent='Activity requires access to gateway reports.';return;}
    const seq=turn, args=query(), scope=window.getFleetScope?.();
    controller=new AbortController();
    args.set('trap_window',range.value);args.set('trap_page',String(page));
    info.textContent='Reading retained trap activity…';
    try{
      const response=await fetch('/client/api/security/events?'+args,{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error();
      const data=await response.json();
      if(turn!==seq||!permitted())return;
      if(!Array.isArray(data?.groups)||!Number.isSafeInteger(data.hits)||!Number.isFinite(data.start)||!Number.isFinite(data.end))throw Error();
      if(page>1&&!data.groups.length){page=1;return refresh();}
      info.textContent=(data.synthetic?'Sample · ':'')+(scope?.label||'Entire fleet')+' · '+
        (data.hits?data.hits.toLocaleString()+(data.hits===1?' retained hit':' retained hits'):'No retained hits')+
        ' · '+stamp(data.start)+' – '+stamp(data.end-1)+' '+Intl.DateTimeFormat().resolvedOptions().timeZone;
      rows.replaceChildren(...data.groups.map(g=>group(g,seq,data)));
      pages.hidden=page===1&&!data.has_more;prev.disabled=page===1;next.disabled=!data.has_more;
      by('trap-page').textContent='Page '+page+' · '+data.total_groups+(data.total_groups===1?' group':' groups');
    }catch{if(seq===turn)info.textContent='Trap activity unavailable. Refresh to retry.';}
  }
  range.onchange=()=>{page=1;refresh();};by('trap-refresh').onclick=()=>refresh();
  next.onclick=()=>{page++;refresh();};prev.onclick=()=>{if(page>1){page--;refresh();}};
  function setActive(on){active=on;page=1;if(on)refresh();else reset();}
  function viewChanged(view){
    const show=view==='security'&&by('view-security')?.dataset.policySection==='honeypot';
    if(show!==active)setActive(show);
  }
  window.ivTrapActivity={setActive,viewChanged};
  window.addEventListener('iv:fleet-scope-change',()=>{
    // Navigation publishes its new scope before disclosing the destination.
    // Remove old rows immediately, then read only if the panel is still open.
    page=1;reset();
    const token=turn;
    if(active)queueMicrotask(()=>{if(turn===token&&permitted())refresh();});
  });
  window.addEventListener('infraveil:access-resumed',()=>viewChanged(document.querySelector('.view-section.active')?.id.slice(5)));
  for(const event of ['infraveil:preview-role-changing','infraveil:session-expired','infraveil:access-paused','infraveil:workspace-stale'])
    window.addEventListener(event,()=>setActive(false));
})();

(function minuteRecords(){
  const panel=document.getElementById("gateway-minute-evidence");if(!panel)return;
  const get=id=>document.getElementById("minute-records-"+id), list=get("list"), more=get("more");
  let minute=null,cursor=null,active=null,request=0;
  function reset(){
    request++;active?.abort();active=null;minute=null;cursor=null;panel.hidden=true;list.replaceChildren();more.hidden=true;
    delete panel.dataset.minute;delete panel.dataset.readState;
  }
  async function load(append){
    if(minute===null)return;
    active?.abort();active=new AbortController();const version=++request;
    const params=window.ivDesk.sourceParams("security");params.set("from_epoch",String(minute));params.set("until_epoch",String(minute+60));
    params.set("records_only","1");params.set("limit","25");if(append&&cursor)params.set("before_id",String(cursor));
    more.disabled=true;panel.dataset.readState="loading";
    try{
      const reply=await fetch("/client/api/security/events?"+params,{cache:"no-store",signal:active.signal});
      if(!reply.ok)throw Error();const payload=await reply.json();if(request!==version)return;
      if(!Array.isArray(payload.events))throw Error();
      if(!append)list.replaceChildren();
      for(const row of payload.events||[]){const item=document.createElement("li"), name=document.createElement("strong"), detail=document.createElement("span");
        name.textContent=[row.type||row.event_type||"Event",row.method,row.path].filter(Boolean).join(" · ");
        detail.textContent=[row.time,(typeof agentNames!=="undefined"&&agentNames[row.agent_id])||row.agent_id,row.message].filter(Boolean).join(" · ");item.append(name,detail);list.append(item);}
      cursor=payload.next_cursor;more.hidden=!cursor;
      panel.dataset.readState="ready";
      get("status").textContent=list.children.length?list.children.length+(list.children.length===1?" retained security record shown.":" retained security records shown."):"No security event was retained in this minute. Gateway outcome totals are shown above.";
    }catch(error){if(version===request&&error.name!=="AbortError"){
      panel.dataset.readState="error";
      get("status").textContent="Records unavailable. Select the minute to retry.";
    }}
    finally{if(version===request){more.disabled=false;active=null;}}
  }
  window.addEventListener("iv:minute-expired",reset);
  window.addEventListener("infraveil:gateway-minute",event=>{
    reset();minute=event.detail.start;panel.hidden=false;panel.dataset.minute=String(minute);
    if(!event.detail.reported){
      panel.dataset.readState="gap";
      get("status").textContent="No sample was received for this minute. Pick a reported minute or send a request through the managed gateway and wait for its report.";
      return;
    }
    get("status").textContent="Reading recorded events…";load(false);
  });
  window.addEventListener("iv:fleet-scope-change",()=>{
    reset();window.__ivSecurityOverview=null;
    const chart=document.getElementById("sec-traffic-chart");
    if(chart){delete chart.dataset.selected;chart.textContent="Loading gateway totals…";}
    const caption=document.getElementById("protection-bucket-detail");
    if(caption)caption.textContent="Waiting for this scope.";
  });
  window.addEventListener("infraveil:access-paused",reset);
  more.addEventListener("click",()=>load(true));get("close").addEventListener("click",()=>{const current=minute;reset();document.querySelector('.protection-minute[data-start="'+current+'"]')?.focus();});
})();

(function policyTargets(){
  const by=id=>document.getElementById(id), menu=by('policy-target-picker');
  if(!menu)return;
  const select=by('sec-scope-select'), field=by('policy-target-search'), results=by('policy-target-results'),
    status=by('policy-target-status'), summary=menu.querySelector('summary'), previous=by('policy-target-prev'),next=by('policy-target-next');
  const signed=document.body.classList.contains('iv-signed');
  // In North Star the one Workload focus dialog owns selection. The native
  // select is still the revision-bound form value, never a second user picker.
  const shared=signed&&!!by('star-chrome');
  menu.hidden=shared;
  let timer, request=0, controller, page=1, pages=1, choice=0;
  const allowed=()=>!window.ivWorkspace?.stale && !!window.ivWorkspace?.canView('security') && !window.ivDashboardAccess?.paused;
  const selected=()=>window.getFleetScope?.()||{kind:'fleet',label:'Entire fleet'};
  function updateScope(){
    const target=selected(), name=select.selectedOptions[0]?.textContent||'Select a target';
    const different=target.kind==='agent'?target.id!==select.value:select.value!=='global'||target.kind!=='fleet';
    const label=by('policy-target-name');
    if(!label)return;
    label.textContent=select.value==='global'?'Workspace policy':name;
    const current=by('policy-current-target')
    if(current)current.textContent=', currently '+name;
    by('policy-target-description').textContent=different?
      'Activity shows '+(target.label||'the current selection')+'. Policy changes apply to '+name+'.':'';
    by('policy-target-warning').hidden=!different;
    by('policy-follow').hidden=!different||!(target.kind==='fleet'||target.kind==='agent'&&target.id);
  }
  async function choose(id,name,fromView=false){
    if(!id||menu.hasAttribute('inert')||shared&&!allowed())return false;
    const turn=++choice;
    if(id!==select.value){
      const old=select.value;
      // A clean change must reach the native select before view hydration starts.
      if(window.ivWafEditor && (typeof _securityPolicyDirty==='undefined'||_securityPolicyDirty) &&
         !(await window.ivWafEditor.leave())){updateScope();return false;}
      if(turn!==choice||old!==select.value||menu.hasAttribute('inert')||!allowed())return false;
      select.replaceChildren(new Option('Entire workspace','global'));
      if(id!=='global')select.add(new Option(name||id,id));
      select.value=id;
      updateScope();
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }else updateScope();
    menu.open=false;
    if(!fromView&&!shared)summary.focus({preventScroll:true});
    return true;
  }
  function follow(){
    const target=selected();
    if(target.kind==='agent'&&target.id)return choose(target.id,target.label||target.id,true);
    if(shared&&target.kind==='fleet')return choose('global','Entire workspace',true);
    updateScope();
  }
  if(signed){
    window.ivChoosePolicyTarget=choose;
    window.ivFocusPolicy=follow;
    window.addEventListener('iv:fleet-scope-change',updateScope);
    window.addEventListener('infraveil:preview-role-changing',()=>{
      choice++; request++;controller?.abort();clearTimeout(timer);menu.open=false;
      field.value='';page=1;results.replaceChildren();status.textContent='';
      select.replaceChildren(new Option('Entire workspace','global'));
      updateScope();
    });
  }
  by('policy-follow')?.addEventListener('click',async()=>{
    if(await follow())(shared?by('sec-tab-policy'):summary)?.focus({preventScroll:true});
  });
  updateScope();
  if(shared){
    // Nothing in the read-only policy summary fetches its own inventory.
    // Keep only the inert marker used by the shared-policy review guard.
    window.ivPolicyScopeMatches=id=>{
      const target=selected();
      return allowed()&&!!target&&(target.kind==='agent'?target.id===id:target.kind==='fleet'&&id==='global');
    };
    menu.replaceChildren();
    return;
  }
  async function search(){
    const version=++request;controller?.abort();controller=new AbortController();
    const query=new URLSearchParams({kinds:'agents',scope_kind:'fleet',page:String(page),limit:'20',q:field.value.trim(),sort:'name'});
    status.textContent='Finding workloads…';previous.disabled=next.disabled=true;
    try{
      const response=await fetch('/client/api/fleet/resources?'+query,{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error();
      const data=(await response.json()).resources?.agents;
      if(version!==request||!menu.open)return;
      if(!Array.isArray(data?.items))throw Error();
      const rows=data.items;
      results.replaceChildren(...rows.map(row=>{
        const b=document.createElement('button');b.type='button';b.className='iv-button';b.textContent=row.name||row.agent_id;
        b.setAttribute('aria-pressed',String(row.agent_id===select.value));b.onclick=()=>choose(row.agent_id,row.name||row.agent_id);return b;
      }));
      const total=data.page?.total_items||rows.length;pages=Math.max(1,Math.ceil(total/20));
      previous.disabled=page<=1;next.disabled=page>=pages;
      previous.parentElement.hidden=pages<=1;
      status.textContent=rows.length?(pages>1?total+' workloads · Page '+page+' of '+pages:''):'No matching workloads.';
    }catch(error){if(version===request&&error.name!=='AbortError'){results.replaceChildren();status.textContent='Inventory unavailable. Reopen to retry.';}}
  }
  by('policy-target-all').addEventListener('click',()=>choose('global','Entire workspace'));
  previous.onclick=()=>{if(page>1){page--;search();}};next.onclick=()=>{if(page<pages){page++;search();}};
  field.addEventListener('input',()=>{page=1;request++;controller?.abort();results.replaceChildren();clearTimeout(timer);timer=setTimeout(search,180);});
  menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){e.preventDefault();e.stopPropagation();menu.open=false;summary.focus();}});
  menu.addEventListener('toggle',()=>{if(menu.open)search();else{clearTimeout(timer);request++;controller?.abort();results.replaceChildren();}});
})();

/* Northstar: enhance the existing authenticated routes, controls and keyed
   content. All figures come from the current workspace's read models. */
(function installWorkspacePresentation() {
  "use strict";

  const get = id => document.getElementById(id);
  const query = selector => document.querySelector(selector);
  const node = (tag, cls, label) => {
    const result = document.createElement(tag);
    if (cls) result.className = cls;
    if (label != null) result.textContent = label;
    return result;
  };
  const button = (label, cls, handler) => {
    const control = node("button", cls, label);
    control.type = "button";
    control.addEventListener("click", handler);
    return control;
  };
  const glyph = name => {
    const holder = node("i", "ns-icon");
    holder.setAttribute("data-lucide", name);
    return holder;
  };
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const canRead = view => get("view-" + view) && window.ivWorkspace?.canView(view)
    && (view !== "api-reference" || window.APP_CONFIG?.demo_mode);
  const allowed = key => window.ivWorkspace?.allowed(key);
  const mayChange = () => {
    const access = window.APP_STATE || window.APP_CONFIG;
    return !window.ivWorkspace?.stale && !window.ivDashboardAccess?.paused &&
      !window.APP_CONFIG?.demo_mode && !access?.workspace_locked && !access?.payment_required;
  };
  const reduce = () => document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = get("dashboard-page-scroll");
  if (!page || !document.body.matches('[data-console-experience="customer"],[data-console-experience="evaluation"]')) return;

  // Secondary routes stay on the existing handlers. Grouping must never grant
  // access, including when a billing-only member lacks the fleet overview.
  const sections = [
    ["Apps", "layout-grid", ["overview"]],
    ["Manage apps", "boxes", ["deployments"]],
    ["App settings", "file-code", ["editor"]],
    ["Servers", "server", ["launcher","rollout","capacity-audit"]],
    ["Incidents", "triangle-alert", ["incidents"]],
    ["Releases", "git-branch", ["updates"], "Operations"],
    ["Activity", "history", ["trust-receipts"]],
    ["Protected Workloads", "cuboid", ["protected-workloads"]],
    ["Routes", "network", ["gateway-routes"]],
    ["Security", "shield-check", ["security"]],
    ["Pipelines", "workflow", ["pipelines","pipeline-logs"]],
    ["Logs", "square-terminal", ["app-logs","console","internal-network"], "Observe"],
    ["Requests", "route", ["network"]],
    ["Reliability", "activity", ["reliability","status-page"]],
    ["Workspace access", "users", ["teams"], "Workspace"],
    ["Integrations", "blocks", ["integrations"]],
    ["MCP connections", "plug-zap", ["remediation"]],
    ["Settings", "settings", ["auth-settings","billing","usage","scale","export-data","settings"]],
    ["Help & support", "circle-help", ["docs","api-reference","support","feedback"]]
  ];
  const labels = {
    deployments:"Manage apps", editor:"App settings",
    launcher:"Inventory", rollout:"Placement", "capacity-audit":"Capacity",
    "gateway-routes":"Routes", security:"Security policy", pipelines:"Pipeline builder",
    "pipeline-logs":"Analytics", "app-logs":"App logs", console:"Runtime logs",
    network:"Gateway requests", "internal-network":"What we send", reliability:"Endpoint health",
    "status-page":"Status page", integrations:"Event delivery", remediation:"MCP connections",
    "auth-settings":"Account & access", billing:"Billing & usage",
    "export-data":"Export data", docs:"Guides", "api-reference":"Starter API", support:"Support", feedback:"Feedback"
  };
  let activeView = "", currentSection, navigation, tabs, addMenu, addButton;
  const go = view => {
    if (canRead(view) && !window.ivWorkspace?.stale) window.switchView(view);
  };
  function populateRail(destinations,legacy) {
    // Keep the original route buttons and handlers, but derive group targets
    // afresh. For example, Integrations becomes MCP for a Viewer.
    legacy.append(...destinations.querySelectorAll(".ns-destination"));
    const groups = document.createDocumentFragment();
    const entries = new Map();
    let pendingLabel = "";
    for (const [name, icon, views, label] of sections) {
      if (label) pendingLabel = label;
      const target = views.find(canRead);
      if (!target) continue;
      if (pendingLabel) groups.append(node("div","ns-nav-label",pendingLabel));
      pendingLabel = "";
      const caption = target === "remediation" ? "MCP connections" : name;
      const control = get("nav-" + target) || button("", "", () => go(target));
      if (!control.id) control.id="nav-"+target;
      control.hidden=false;
      const updateDot = control.querySelector("#nav-updates-dot");
      control.className = "nav-item ns-destination";
      control.dataset.section = name;
      control.title = caption;
      control.setAttribute("aria-label",caption);
      control.replaceChildren(glyph(icon), node("span","ns-name",caption));
      if (updateDot) control.append(updateDot);
      if(target==="incidents"&&!control.dataset.openIncidents){
        control.dataset.openIncidents="true";
        control.addEventListener("click",()=>document.querySelector('[data-ns-incident="open"]')?.click());
      }
      if(target==="incidents"||target==="trust-receipts"){
        const count=node("span","ns-nav-count");
        count.id=target==="incidents"?"ns-fault-count":"ns-review-count";
        count.hidden=true;
        control.append(count);
      }
      groups.append(control);
      for (const view of views) entries.set(view, {control,views,name});
    }
    if (!entries.size) return false;
    navigation = entries;
    destinations.replaceChildren(groups);
    return true;
  }
  function buildRail() {
    if (document.body.classList.contains("iv-signed")) {
navigation=new Map();
      for(const [name,icon,views] of sections) {
        for(const view of views) {
          if(canRead(view)) navigation.set(view,{nameForPage:name,views,name});
        }
      }
      const context=node("div","star");
      context.id="star-context";
      context.hidden=true;
      const strip=node("div","ns-page-heading");
      tabs=node("nav","ns-tabs");
      tabs.setAttribute("aria-label","Section views");
      strip.append(node("h1","ns-current"),tabs);
      page.prepend(context,strip);
      return true;
    }
    const sidebar = query(".dashboard-sidebar");
    const host = sidebar?.querySelector(":scope > .flex-1");
    if (!host || !window.ivWorkspace || !get("iv-sidebar-toggle")) return false;
    const legacy = node("div","ns-legacy");
    legacy.hidden = true;
    const destinations = node("nav","ns-rail");
    destinations.setAttribute("aria-label","Workspace navigation");
    if(!populateRail(destinations,legacy))return false;
    legacy.append(...host.childNodes);
    host.replaceChildren(destinations,legacy);
    destinations.addEventListener("focusin",event=>{
      if (event.target.matches(".ns-destination")) event.target.scrollIntoView({block:"nearest",inline:"nearest"});
    });
    const showMore=()=>{
      const remaining=host.scrollHeight-host.clientHeight-host.scrollTop;
      host.classList.toggle("ns-more-below",remaining>2);
    };
    host.addEventListener("scroll",showMore,{passive:true});
    if (typeof ResizeObserver==="function") {
      const observer=new ResizeObserver(showMore);
      observer.observe(host);observer.observe(destinations);
    }
    host.classList.add("ns-scroll-nav");
    const masthead = sidebar.firstElementChild;
    masthead?.classList.add("ns-brand");
    const logo = sidebar.querySelector(".iv-brand-wordmark");
    if (logo) {
      logo.width=120;
      logo.height=24;
    }
    if (masthead) masthead.append(get("iv-sidebar-toggle"));
    const originalTitle = get("page-title");
    const workspace = node("a","ns-workspace");
    workspace.title=window.APP_CONFIG?.business_name || "Choose workspace";
    workspace.href = window.APP_CONFIG?.demo_mode ? "/client/demos" : "/client/workspaces";
    workspace.setAttribute("aria-label",window.APP_CONFIG?.demo_mode?"Choose demo":"Choose workspace");
    if(window.APP_CONFIG?.demo_mode && !window.ivWorkspace?.context?.synthetic){
      workspace.title="Choose another demo";
      workspace.setAttribute("aria-label","Choose another demo");
    }
    const caption=window.APP_CONFIG?.demo_mode ? window.ivWorkspace?.context?.synthetic ? "Normal preview" : "Evaluation" : window.APP_CONFIG?.business_name;
    const workspaceText=node("span", "", caption || "Workspace");
    workspace.append(glyph("layers"),workspaceText,glyph("chevrons-up-down"));
    originalTitle?.before(workspace);
    const scope = get("iv-global-fleet-scope");
    if (scope && canRead("overview")) {
      workspace.after(scope);
      scope.setAttribute("role","button");
      scope.tabIndex=0;
      scope.title="Open the fleet map to select a server or workload";
      scope.addEventListener("click", openMap);
      scope.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {e.preventDefault();openMap();}
      });
    }
    const search=query(".iv-command-button span");
    if (search) search.textContent="Search or jump to…";
    const accountButton=get("user-profile-btn");
    const actions=query(".dashboard-main>header .iv-header-actions");
    if(accountButton&&actions){
      const footer=accountButton.parentElement;
      const demo=window.APP_CONFIG?.demo_mode===true;
      const preview=window.ivWorkspace?.context?.synthetic;
      const pill=node(preview?"div":"a","ns-workspace-info");
      if(!preview)pill.href=demo?"/client/demos":"/client/workspaces";
      const caption=preview?"Demo preview":demo?"Evaluation":"Workspace";
      const info=node("span");
      info.append(node("strong",null,caption),node("small",null,preview?"Sample data":demo?"Connect a server":displayRole()||"Switch workspace"));
      pill.append(glyph(demo?"flask-conical":"layers"),info);
      if(!preview)pill.append(glyph("chevrons-up-down"));
      pill.title=preview?"Demo preview":demo?"Choose a demo":"Switch workspace";
      if(demo&&!preview){
        pill.href="#view-trust-receipts";
        pill.title="Connect this evaluation server";
        pill.onclick=event=>{
          event.preventDefault();
          const workspace=window.ivWorkspace;
          if(!canRead("trust-receipts") || workspace?.stale || !workspace?.allowed("release.manage"))return;
          go("trust-receipts");
          const setup=get("trust-console-download")?.closest("details");
          if(!setup)return;
          setup.open=true;
          requestAnimationFrame(()=>{
            if(activeView!=="trust-receipts" || !setup.open || workspace!==window.ivWorkspace ||
               workspace.stale || !workspace.allowed("release.manage") || document.querySelector("dialog[open]"))return;
            const heading=setup.querySelector("summary");
            heading?.focus({preventScroll:true});
            heading?.scrollIntoView({block:"center",behavior:"instant"});
          });
        };
      }
      footer.append(pill);
      const initials=accountButton.querySelector("span>span");
      if(initials)initials.textContent=(window.APP_CONFIG?.business_name||"IV").slice(0,1).toUpperCase();
      accountButton.classList.add("ns-avatar");
      actions.append(accountButton);
      const menu=get("user-menu");
      if(menu){
        document.body.append(menu);
        // At the narrowest widths the header cannot hold the book button
        // beside the wordmark. Preserve the current page as the tour context.
        const narrow=window.matchMedia("(max-width:374px)");
        const guide=node("button","menu-item","Workspace tour");
        guide.type="button";
        guide.id="ns-account-tour";
        const symbol=node("i");
        symbol.dataset.lucide="book-open";
        guide.prepend(symbol);
        guide.hidden=!narrow.matches;
        narrow.addEventListener("change",()=>{
          if(!narrow.matches && document.activeElement===guide)window.ivCloseUserMenu?.();
          guide.hidden=!narrow.matches;
        });
        guide.addEventListener("click",()=>{
          window.ivCloseUserMenu?.();
          accountButton.focus({preventScroll:true});
          window.ivWorkspaceTour?.open();
        });
        menu.insertBefore(guide,menu.querySelector(".menu-item.danger"));
        const placeUser=()=>{
          if(menu.hidden)return;
          const box=accountButton.getBoundingClientRect();
          menu.style.setProperty("--menu-anchor",Math.ceil(box.bottom+10)+"px");
          menu.style.setProperty("--menu-right",Math.max(12,innerWidth-box.right)+"px");
        };
        new MutationObserver(placeUser).observe(menu,{attributes:true,attributeFilter:["hidden"]});
        window.addEventListener("resize",placeUser);
        accountButton.addEventListener("keydown",event=>{
          if(event.key!=="ArrowDown")return;
          event.preventDefault();if(menu.hidden)accountButton.click();
          menu.querySelector(".menu-item:not([hidden]):not([disabled])")?.focus();
        });
      }
    }
    const strip=node("div","ns-page-heading");
    tabs=node("nav","ns-tabs");
    tabs.setAttribute("aria-label","Section views");
    strip.append(node("h2","ns-current"),tabs);
    page.prepend(strip);
    return true;
  }
  function openMap(){
    if(!canRead("overview")||window.ivWorkspace.stale||window.ivDashboardAccess?.paused)return;
    if (document.body.classList.contains("iv-signed")) return window.ivNorthStar?.openMap();
    go("overview");
    window.dispatchEvent(new Event("iv:show-map"));
    requestAnimationFrame(()=>{
      get("operations-fleet-navigator")?.scrollIntoView({block:"start"});
      get("iv-fleet-search")?.focus({preventScroll:true});
    });
  }
  function searchInventory(view,value){
    if(!["deployments","launcher"].includes(view)||!canRead(view)||window.ivWorkspace.stale||window.ivDashboardAccess?.paused)return;
    window.ivPrepareInventoryDestination?.(view);
    if(window.getFleetScope?.()?.kind!=="fleet")window.ivDesk.openScope("fleet","","Entire fleet","",view);
    else go(view);
    const field=ensureFleetSurfaceToolbar(view)?.querySelector("input");
    if(!field)return;
    if(view==="deployments")query('[data-ns-layout="list"]')?.click();
    field.value=value;
    field.dispatchEvent(new Event("input",{bubbles:true}));
    page.scrollTop=0;
    field.focus();
  }
  function selectAccountTab(key){
    if(activeView!=="auth-settings"||!tabs)return;
    for(const tab of tabs.children){
      if(tab.dataset.account===key)tab.setAttribute("aria-current","page");
      else tab.removeAttribute("aria-current");
    }
    const panel=query('#view-auth-settings [data-iv-settings-section].active:not(.hidden)');
    if(panel)arrive(panel);
  }
  const accountLabels={account:"General",authentication:"Access & security",appearance:"Appearance",trust:"Runtime reports"};
  function destinations(){
    return sections.flatMap(([section,icon,views])=>views.filter(view=>view!=="settings"&&canRead(view)).flatMap((view,index)=>{
      if(view==="auth-settings")return Object.entries(accountLabels).filter(([key])=>key!=="trust"||window.ivWorkspace.allowed("audit.read")).map(([settings,label])=>({view,settings,label,detail:section,icon,primary:settings==="account"}));
      const label=view==="usage"?"Usage":view==="scale"?"Capacity":labels[view]||section;
      return [{view,label,icon,detail:label===section?"Workspace":section,primary:index===0,
        aliases:view==="docs"?"Documentation":view==="scale"?"Scale":view==="billing"?"Plan & billing":""}];
    }));
  }
  function accountTabs(){
    const old=get("auth-settings-content")?.querySelector(".iv-settings-nav");
    if(!old || !old.querySelector("[data-settings-key]"))return [];
    const options=Object.entries(accountLabels).map(([key,title])=>{
      const original=old.querySelector(`[data-settings-key="${key}"]`);
      if(!original||original.hidden)return null;
      const item=button(title,"ns-tab",()=>{
        if(!canRead("auth-settings")||window.ivWorkspace.stale)return;
        if(activeView!=="auth-settings")go("auth-settings");
        original.click();
        if(activeView==="auth-settings")page.scrollTop=0;
      });
      item.dataset.destination="auth-settings";
      item.dataset.account=key;
      return item;
    }).filter(Boolean);
    if(options.length)old.hidden=true;
    return options;
  }
  function selectView(view) {
    if(!navigation || !canRead(view))return;
    const section=navigation.get(view);
    if(!section)return;
    closeAdd(false);
    const changed=activeView!==view;
    if(changed){endInspection(false);closeSheet();}
    activeView=view;
    if(changed && view!=="deployments")latestBatch?.request?.abort();
    const home=view==="overview";
    const heading=tabs.parentElement;
    heading.hidden=home||!!window.ivNorthStar?.isWorkloadPage(view);
    heading.firstElementChild.textContent=section.nameForPage || section.control.getAttribute("aria-label");
    for(const item of document.querySelectorAll(".ns-destination")){
      if(item===section.control)item.setAttribute("aria-current","page");
      else item.removeAttribute("aria-current");
    }
    const list=section.views.filter(id=>labels[id] && canRead(id) && (id!=="editor"||id===view));
    const account=list.includes("auth-settings")&&query('#auth-settings-content [data-settings-key]');
    const identity=list.join(",")+(account?":account":"");
    if(identity!==currentSection){
      currentSection=identity;
      tabs.replaceChildren(...list.flatMap(id=>{
        if(id==="auth-settings"&&account)return accountTabs();
        const item=button(labels[id],"ns-tab",()=>go(id));
        item.dataset.destination=id;
        return item;
      }));
    }
    tabs.hidden=tabs.children.length<2;
    const selectedAccount=account&&query('#auth-settings-content [data-settings-key].active')?.dataset.settingsKey||"account";
    for(const item of tabs.children){
      if(item.dataset.destination===view&&(!item.dataset.account||item.dataset.account===selectedAccount)){
        item.setAttribute("aria-current","page");
        if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=Math.max(0,item.offsetLeft-12);
      } else item.removeAttribute("aria-current");
    }
    if(!changed)return;
    window.ivCloseFleetMenu?.();
    closeBulk();closeAdd(false);
    const sectionNode=get("view-"+view);
    if (view==="trust-receipts") {
      const setup=get("ns-server-setup");
      if(setup){
        const viaApproval=document.activeElement?.closest('#nav-trust-receipts,#ns-open-approvals,#ns-release-pending,#ns-receipts');
        setup.open=!!window.ivWorkspace?.allowed('release.manage')&&!viaApproval&&!window.ivWorkspace?.context?.synthetic;
        sectionNode.classList.toggle("ns-connected-setup",setup.open);
        if(setup.open)requestAnimationFrame(()=>{
          if(setup.open&&activeView===view)setup.scrollIntoView({block:"nearest"});
        });
      }
      const configure=sectionNode.querySelector(window.ivWorkspace?.allowed('release.manage')?'[data-iv-local-key="configure"]':'[data-iv-local-key="evidence"]');
      if(configure && configure.getAttribute("aria-pressed")!=="true") configure.click();
    }
    closeSheet();
    requestAnimationFrame(()=>{if(activeView===view){if (!window.ivNorthStar)enter(sectionNode);fitLists();}});
  }
  // The lab's entrance is tied to navigation. Polls update existing rows in place.
  function arrive(element,delay=0){
    if(!element||!element.animate||reduce()||!element.getClientRects().length)return;
    element.animate([{opacity:.42,transform:"translateY(6px)"},{opacity:1,transform:"none"}],
      {duration:230,easing:"cubic-bezier(.2,.7,.2,1)",delay,fill:"backwards"});
  }
  function enter(section){
    if(!section||reduce())return;
    const shown=[...section.children].filter(n=>n.offsetHeight).slice(0,7);
    if(!shown.length)arrive(section);
    shown.forEach((child,index)=>arrive(child,Math.min(index,4)*30));
    for(const meter of section.querySelectorAll(".ns-ratio,.ns-gauge,.ns-plot svg,.ns-startup,.iv-rel-distribution")){
      if(meter.getClientRects().length&&meter.animate)meter.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],{duration:520,easing:"ease-out"});
    }
  }
  const scrollHosts={
    "app-log-feed":"Application output","console-feed":"Agent logs","network-feed":"Gateway requests","internal-network-feed":"Control traffic",
    "pipeline-log-feed":"Pipeline events","launcher-host-grid":"Server inventory","upd-changelog":"Release history",
    "order-steps":"Startup order","rollout-api-list":"Application assignments","rollout-launcher-list":"Server priority",
    "teams-members":"Workspace members","teams-invitations":"Outstanding invitations","pw-workloads":"Protected workloads",
    "sec-top-threats":"Workloads with gateway events","sec-attack-patterns":"Observed gateway events","sec-event-list":"Gateway event log",
    "pipeline-builder-content":"Pipeline settings","pipeline-visualization-workbench":"Traffic and decision charts",
    "incident-list":"Incident list","gateway-route-list":"Gateway routes","console-priority-feed":"Priority events",
    "trust-identity-list":"Server and workload identity","trust-receipt-list":"Action receipts",
    "capacity-audit-list":"Capacity details","pipeline-logs-feed":"Pipeline events","network-log-feed":"Gateway requests"
  };
  let fitFrame=0;
  function fitLists(){
    if(fitFrame)return;
    fitFrame=requestAnimationFrame(()=>{
      fitFrame=0;
      const view=query("#dashboard-page-scroll>.view-section.active");
      if(!view)return;
      const rect=page.getBoundingClientRect();
      const room=rect.bottom-page.scrollTop;
      const bottomSpace=(innerWidth<680?42:48)+(view.querySelector('.ns-log-pager')?.offsetHeight||0);
      const targets=view.querySelectorAll(".operator-log-feed,#ns-topology");
      for(const list of targets){
        if(list.id==="network-feed"||!list.getClientRects().length)continue;
        const footer=list.closest(".ns-panel")?.querySelector(":scope > .ns-foot");
        const foot=footer?.offsetHeight||0;
        const max=Math.max(innerWidth<680?280:220,Math.min(960,Math.floor(room-list.getBoundingClientRect().top-foot-bottomSpace)));
        if(list.style.getPropertyValue("--ns-limit")!==max+"px")list.style.setProperty("--ns-limit",max+"px");
      }
    });
  }
  function watchLayouts(){
    const resizer=new ResizeObserver(fitLists);
    for(const n of page.querySelectorAll(".ns-page-heading,.view-section,.iv-inventory-toolbar,.operator-log-shell,.ns-head,.ns-foot,.ns-tools,.ns-strip,.ns-demo-banner"))resizer.observe(n);
    resizer.observe(page);window.addEventListener("resize",fitLists);
    page.addEventListener("toggle",event=>{
      const el=event.target;
      if(el.open&&el.classList.contains("ns-item")){
        const panel=el.querySelector(".ns-reveal");if(panel)arrive(panel);
      }
      fitLists();
    },true);
    page.addEventListener("click",event=>{
      if(event.target.closest(".ns-segment,.ns-tools"))fitLists();
    });
    fitLists();
  }
  function placementTabs(){
    const tabs=[...page.querySelectorAll("[data-ns-placement]")];
    for(const tab of tabs)tab.onclick=()=>{
      for(const item of tabs){
        const section=get(item.getAttribute("aria-controls"));
        item.setAttribute("aria-pressed",String(item===tab));
        section.hidden=item!==tab;
        if(!section.hidden)arrive(section);
      }
      fitLists();
    };
  }
  function frameLists(){
    const riskPage=get("sec-panel-overview");
    if(riskPage)riskPage.tabIndex=0;
    for(const [id,label] of Object.entries(scrollHosts)){
      const area=get(id);
      if(!area)continue;
      area.classList.add("ns-scroll");
      if(!area.hasAttribute("tabindex"))area.tabIndex=0;
      if(!area.hasAttribute("aria-label"))area.setAttribute("aria-label",label);
      if(!area.hasAttribute("role")&&area.tagName!=="UL")area.setAttribute("role","region");
    }
  }
  let currentSheet=null;
  function closeSheet(restore=false){
    if(!currentSheet)return;
    const {details,body,trigger}=currentSheet;
    currentSheet=null;
    if(body.matches(":popover-open"))body.hidePopover();
    details.open=false;
    if(restore&&trigger.isConnected)trigger.focus({preventScroll:true});
  }
  function positionSheet(){
    if(!currentSheet)return;
    const {trigger,body,details}=currentSheet;
    const rect=trigger.getBoundingClientRect(),frame=details.closest(".ns-scroll")?.getBoundingClientRect();
    if(!trigger.isConnected||!rect.height||!details.open||rect.bottom<Math.max(0,frame?.top||0)||rect.top>Math.min(innerHeight,frame?.bottom||innerHeight)){
      closeSheet();return;
    }
    const top=rect.top-20,bottom=innerHeight-rect.bottom-20;
    const above=top>bottom&&bottom<Math.min(380,body.scrollHeight);
    body.style.maxHeight=Math.max(40,Math.floor(above?top:bottom))+"px";
    // offsetHeight rounds subpixels. Preserve both the trigger gap and the
    // viewport gutter at fractional scales by measuring the rendered sheet.
    const size=body.getBoundingClientRect();
    body.style.left=Math.max(12,Math.min(document.documentElement.clientWidth-size.width-12,rect.right-size.width))+"px";
    body.style.top=(above?rect.top-8-size.height:rect.bottom+8)+"px";
  }
  function overviewInteractions(){
    const map=get("operations-fleet-navigator"),home=get("ns-home-list"),tools=get("ns-home-tools");
    if(!map||!home||!tools)return;
    const controls=[...tools.querySelectorAll("button[data-ns-fleet]")];
    let keepMap=false;
    const setLayout=(mapped,scroll=false)=>{
      keepMap=mapped;
      home.hidden=mapped;
      for(const tab of controls)tab.setAttribute("aria-pressed",String(tab.dataset.nsFleet===(mapped?"map":"list")));
      map.hidden=!mapped;
      if(mapped){
        window.dispatchEvent(new Event("resize"));
        if(scroll)requestAnimationFrame(()=>{
          map.scrollIntoView({block:"nearest"});
          get("iv-fleet-search")?.focus({preventScroll:true});
        });
      }
      const target=mapped?map:home;
      if(!reduce()&&target.animate)target.animate([{opacity:.35,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:180});
    };
    for(const tab of controls)tab.onclick=()=>setLayout(tab.dataset.nsFleet==="map",true);
    const launch=get("ns-open-map");
    if(launch)launch.onclick=event=>{event.preventDefault();openMap();};
    const view=get("view-overview"),container=home.closest(".review-workloads");
    const marker=document.createComment("Scoped fleet map");
    map.before(marker);
    const update=()=>{
      const fleet=(window.getFleetScope?.()?.kind||"fleet")==="fleet";
      if(fleet){
        container.append(map);
        tools.hidden=!canRead("deployments");
        home.hidden=false;
        map.hidden=true;
        for(const tab of controls)tab.setAttribute("aria-pressed",String(tab.dataset.nsFleet==="list"));
        if(keepMap||location.hash==="#operations-fleet-navigator")setLayout(true,false);
      }else{
        marker.after(map);
        map.hidden=false;
      }
    };
    if(view){
      update();
      window.addEventListener("iv:fleet-scope-change",update);
      window.addEventListener("iv:show-map",()=>setLayout(true,false));
    }
    const find=get("ns-find-workload");
    const submit=filter=>{
      if(!canRead("deployments")||window.ivWorkspace.stale||window.ivDashboardAccess?.paused)return;
      const value=find.value.trim();
      go("deployments");
      const field=ensureFleetSurfaceToolbar("deployments")?.querySelector("input");
      if(!field)return;
      query('[data-ns-layout="list"]')?.click();
      field.value=value;
      field.dispatchEvent(new Event("input",{bubbles:true}));
      if(filter){
        if(get("ns-filters").hidden)get("ns-filter-button").click();
        get("ns-filter-state").focus();
      }else field.focus();
    };
    find.onkeydown=event=>{
      if(event.key==="Enter"){event.preventDefault();submit(false);}
      if(event.key==="Escape")find.value="";
    };
    find.placeholder="Search apps";
    find.title="Press Enter to search the entire inventory";
    get("ns-filter-jump").onclick=()=>submit(true);
  }
  // Inspecting an inventory row must leave navigation, selection and filters alone.
  // Only explicit destinations change the shared fleet scope.
  let inspection=null;
  function endInspection(restore=true) {
    const session=inspection;
    if(!session)return;
    inspection=null;
    session.pending?.abort();
    session.dialog.close();
    session.dialog.remove();
    if(restore){
      const el=session.trigger.isConnected ? session.trigger :
        [...document.querySelectorAll(session.selector)].find(e=>e.closest(session.row)?.getAttribute(session.key)===session.id);
      // A click outside the name button passes the server row, a non-focusable
      // group. Return to its named action, including after a live row refresh.
      const action=el?.matches?.("[data-launcher-host-id]")?el.querySelector(".iv-server-name"):el;
      (action||el)?.focus({preventScroll:true});
    }
  }
  function inspect(kind,id,label,hostId,trigger,initialTab,originWorkload) {
    const app=kind==="agent", route=app?"deployments":"launcher";
    const permitted=()=>canRead(route)&&allowed("workspace.read")&&!window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused;
    if(!id||!permitted())return true;
    if(app&&window.ivWorkspaceTour?.choosingWorkload?.())return false;
    endInspection(false);closeSheet();closeAdd(false);window.ivCloseUserMenu?.();
    if(document.body.classList.contains("iv-signed")&&window.ivDesk&&canRead("overview")){
      // Keep one app or server home, regardless of the list that opened it.
      window.ivDesk.openScope(kind,id,label,app?hostId:id,"overview");
      return true;
    }
    const dialog=node("dialog","ns-inspector"), head=node("header"),title=node("div"),nav=node("nav"),body=node("section"),foot=node("footer");
    const key=app?"data-workload-row":"data-launcher-host-id";
    const state=inspection={dialog,trigger,id,key,row:"["+key+"]",selector:app?'[data-row-action="inspect"]':'[data-launcher-host-id]'};
    const heading=node("h2","",label);
    heading.id="ns-detail-name";
    title.append(node("span","ns-eyebrow",app?"Workload":"Server"),heading);
    const close=button("","ns-close",()=>endInspection());
    close.setAttribute("aria-label","Close details");close.append(glyph("x"));
    head.append(title,close);
    nav.setAttribute("aria-label",app?"Workload details":"Server details");
    dialog.setAttribute("aria-labelledby",heading.id);
    body.setAttribute("tabindex","0");
    dialog.append(head,nav,body,foot);document.body.append(dialog);
    dialog.oncancel=e=>{e.preventDefault();endInspection();};
    dialog.onclick=e=>{if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left)endInspection();};
    const destination=(name,view,primary=false)=>{
      if(!canRead(view))return;
      foot.append(button(name,"iv-button"+(primary?" primary":""),()=>{
        if(!permitted()||!canRead(view))return;
        endInspection(false);
        window.ivDesk.openScope(kind,id,heading.textContent,hostId,view);
        if(!app && window.getFleetScope?.()?.id===id)selectLauncherHost(id);
      }));
    };
    const fact=(list,name,value)=>{
      const pair=node("div"),dd=node("dd","",value||"—");
      if(value && /hash| ID$/.test(name)){
        dd.className="ns-copy-value";
        dd.append(button("Copy "+name.toLowerCase(),"ns-link",()=>runtimeCopy(value,name)));
      }
      pair.append(node("dt","",name),dd);list.append(pair);
    };
    const facts=(name,pairs)=>{
      const list=node("dl","ns-detail-facts");
      for(const [key,value] of pairs)fact(list,key,value);
      body.append(node("h3","",name),list);
    };
    const section=(label,value,tone="idle")=>{
      const group=node("div","ns-detail-status"),badge=node("strong","ns-state",label);
      badge.dataset.tone=tone;
      group.append(badge,node("p","",value));body.append(group);
    };
    const reportTime=stamp=>stamp?formatDashboardReportTime(stamp):"No report";
    const tabs=app?["Overview",...(canRead("app-logs")?["Logs"]:[]),...(canRead("updates")?["Releases"]:[])]:["Overview","Workloads"];
    let currentTab;
    async function show(tab){
      if(!permitted()||inspection!==state)return;
      state.pending?.abort();
      const pending=state.pending=new AbortController();
      const valid=()=>inspection===state&&!pending.signal.aborted&&permitted();
      currentTab=tab;
      for(const el of nav.children)el.setAttribute("aria-pressed",String(el.textContent===tab));
      body.scrollTop=0;
      const message=node("p","ns-detail-note","Reading the latest report…");
      message.setAttribute("role","status");body.replaceChildren(message);
      const params=new URLSearchParams({scope_kind:kind,scope_id:id,scope_host_id:hostId||"",page:"1",limit:"50",kinds:"agents,hosts",include_host_names:"1"});
      if(tab==="Workloads")params.set("sort","attention");
      const logs=tab==="Logs";
      if(logs)params.set("limit","12");
      try{
        const response=await fetch((logs?"/client/api/app_logs?":"/client/api/fleet/resources?")+params,{cache:"no-store",signal:pending.signal});
        if(!response.ok)throw Error();
        const data=await response.json();
        if(!valid())return;
        body.replaceChildren();
        if(logs){
          if(!Array.isArray(data.logs))throw Error();
          const rows=data.logs.filter(r=>r.agent_id===id);
          body.append(node("h3","","Recent application output"));
          if(!rows.length)body.append(node("p","","No application output reported for this workload."));
          for(const row of rows){
            const el=node("div","ns-detail-log");
            const stamp=node("time","",reportTime(row.timestamp));
            const time=Date.parse(row.timestamp);
            if(Number.isFinite(time)){stamp.dateTime=new Date(time).toISOString();stamp.title=stamp.dateTime;stamp.setAttribute("aria-label",stamp.textContent+" · "+stamp.dateTime);}
            const meta=node("small");meta.append(stamp," · "+[row.service,row.stream].filter(Boolean).join(" · "));
            el.append(meta,node("pre","",row.message));body.append(el);
          }
          return;
        }
        const agents=data.resources?.agents?.items||[],hosts=data.resources?.hosts?.items||[];
        const target=app?agents.find(r=>r.agent_id===id):hosts.find(h=>h.host_id===id);
        if(!target || (app&&(target.launcher_host_id||"")!==(hostId||""))){
          for (const el of foot.children)el.disabled=true;
          body.append(node("p","","This item has changed. Close details and refresh the inventory."));return;
        }
        for (const el of foot.children)el.disabled=false;
        heading.textContent=target.name||label;
        const runtime=target.runtime_status||{};
        const host=app?hosts.find(h=>h.host_id===hostId):target;
        if(tab==="Workloads"){
          const rows=agents.filter(a=>a.launcher_host_id===id);
          const total=data.resources.agents?.page?.total_items??rows.length;
          body.append(node("h3","","Assigned workloads · "+total));
          if(originWorkload)body.append(node("p","ns-detail-note","Opened from "+originWorkload.name));
          if(!rows.length)body.append(node("p","","No assignments reported on this page."));
          const entries=rows.map(row=>({row,evidence:window.ivWorkloadRuntimeEvidence(row,host)}));
          const healthy=entries.filter(entry=>entry.evidence.healthy).length;
          const attention=entries.filter(entry=>entry.row.health==="unhealthy"||entry.row.startup_paused).length;
          const range=total>rows.length?"Showing "+rows.length+" of "+total+" · ":"";
          if(rows.length)body.append(node("p","ns-detail-note",range+attention+(attention===1?" needs attention · ":" need attention · ")+healthy+" healthy · "+(rows.length-healthy-attention)+" unconfirmed"));
          for(const {row,evidence} of entries){
            const item=button("","ns-assignment",()=>inspect("agent",row.agent_id,row.name||row.agent_id,id,trigger));
            if(originWorkload?.id===row.agent_id)item.setAttribute("aria-current","true");
            item.append(node("span","",row.name||"Unnamed workload"),node("small","",evidence.healthy?"Healthy":evidence.label));
            body.append(item);
          }
          return;
        }
        if(!app){
          const online=target.status==="online";
          section(online?"Online":"Offline","Last sync · "+reportTime(target.last_sync),online?"good":"idle");
          facts("Server details",[["Region",target.region],["Platform",runtime.platform?.system],["Assigned workloads",String(target.assigned_agent_ids?.length??"—")],["Placement limit",String(target.max_apis??"—")],["Rollout order",String(target.rollout_order??"—")]]);
          facts("Identity",[["Server ID",id]]);return;
        }
        if(tab==="Releases"){
          const equal=runtime.payload_hash&&target.payload_hash===runtime.payload_hash;
          section(equal?"Last report matches":"Release unconfirmed",equal?"The reported package matches the assigned package.":"Check the assigned and last reported versions before acting.",equal?"good":"warn");
          facts("Package details",[["Assigned hash",target.payload_hash],["Reported hash",runtime.payload_hash],["Reported at",reportTime(target.runtime_status_at)]]);
          if(canRead("updates"))body.append(button("Open releases","iv-button",()=>{if(valid()){endInspection(false);window.ivDesk.openScope("agent",id,label,hostId,"updates");}}));
          return;
        }
        const evidence=window.ivWorkloadRuntimeEvidence(target,host);
        const recovery=runtime.recovery;
        const summary=recovery?.cause && !evidence.stale && !evidence.staleRuntime && evidence.connected
          ? [recovery.cause,recovery.next_action].filter(Boolean).join(" · ")
          : evidence.explanation;
        const receipt=target.current_command_receipt || target.last_command_receipt;
        if(receipt?.status==="failed"&&receipt.error)section("Last command failed · "+reportTime(receipt.updated_at),receipt.error,"warn");
        section(evidence.label,summary,evidence.reports===3?"good":evidence.connected?"warn":"idle");
        const usage=target.reported_usage;
        const pct=k=>evidence.reports&&Number.isFinite(usage?.[k])?Math.round(usage[k])+"%":"—";
        const stats=node("div","ns-detail-stats");
        for(const [name,value] of [["Host CPU",pct("cpu")],["Host memory",pct("memory")],["Runtime version",runtime.agent_version||"Not reported"],["App version",runtime.payload_version||target.release_version||"No version label"]]){
          const tile=node("div");tile.append(node("small","",name),node("strong","",value));stats.append(tile);
        }
        body.append(stats);
        const stages=node("ol","ns-detail-steps");
        ["Agent connected","Processes running","Application healthy"].forEach((label,i)=>{
          const row=node("li","",label),ok=evidence.reports>i;
          row.append(node("span","",ok?"Confirmed":"Unconfirmed"));row.dataset.ok=String(ok);stages.append(row);
        });
        body.append(node("h3","","Startup"),stages);
        const server=host?.name||target.host_label||(hostId?"Assigned server":"Unassigned");
        facts("Runtime details",[["Server",server],["App runtime",window.ivWorkloadRuntimeLabel(target)],["Last report",reportTime(target.runtime_status_at)]]);
        if(hostId && canRead("launcher"))body.append(button("Workloads on "+server,"iv-button",()=>{
          if(valid())inspect("launcher",hostId,server,hostId,trigger,"Workloads",{id,name:heading.textContent});
        }));
        const processes=processSupervisorServices(target).map(service=>[service.name,processResidentMemory(service)]).filter(([,memory])=>memory);
        if(processes.length)facts("Process memory (RSS)",processes);
        const ids=node("details","ns-detail-identifiers");
        ids.append(node("summary","","Technical details"),node("code","","Workload ID · "+id),
          button("Copy workload ID","ns-link",()=>runtimeCopy(id,"Workload ID")));
        if(target.runtime_profile)ids.append(node("code","","Workload profile · "+target.runtime_profile));
        if(hostId)ids.append(node("code","","Server ID · "+hostId),button("Copy server ID","ns-link",()=>runtimeCopy(hostId,"Server ID")));
        if(target.payload_hash)ids.append(node("code","","Contract · "+target.payload_hash),
          button("Copy contract hash","ns-link",()=>runtimeCopy(target.payload_hash,"Contract hash")));
        body.append(ids);
      }catch(err){
        if(valid())body.replaceChildren(node("p","","Couldn’t load these details. The last report may be out of date."),button("Try again","iv-button",()=>show(tab)));
      }
    }
    for(const tab of tabs)nav.append(button(tab,"",()=>show(tab)));
    const refresh=button("","ns-close ns-detail-refresh",()=>show(currentTab));
    refresh.append(glyph("refresh-cw"));refresh.setAttribute("aria-label","Refresh details");head.insertBefore(refresh,close);
    destination(app?"View logs":"View workload inventory",app?"app-logs":"deployments");
    destination(app?"Open workload":"Focus this server",app?"overview":"launcher",true);
    window.lucide?.createIcons({root:dialog});
    body.setAttribute("aria-live","polite");dialog.showModal();close.focus({preventScroll:true});show(tabs.includes(initialTab)?initialTab:tabs[0]);
    return true;
  }
  for(const evt of ["iv:fleet-scope-change","infraveil:workspace-stale","infraveil:session-expired","infraveil:access-paused","pagehide","popstate"]){
    window.addEventListener(evt,()=>endInspection(false));
  }

  function closeBulk(restore=false){
    for(const toggle of document.querySelectorAll(".ns-bulk-toggle[aria-expanded=true]")){
      toggle.setAttribute("aria-expanded","false");
      const panel=get(toggle.getAttribute("aria-controls"));
      panel.hidden=true;
      panel.hidePopover?.();
      if(restore)toggle.focus({preventScroll:true});
    }
  }
  function compactBulk(){
    let openedAt;
    for(const id of ["workload","launcher"]){
      const bar=get(id+"-bulk-actions");
      if(!bar)continue;
      const panel=node("div","ns-command-menu");
      panel.id=id+"-command-menu";
      panel.hidden=true;
      panel.setAttribute("popover","manual");
      panel.append(...bar.querySelectorAll(":scope > button"));
      const toggle=button("Actions","ns-small ns-bulk-toggle",()=>{
        const next=toggle.getAttribute("aria-expanded")!=="true";
        window.ivCloseFleetMenu?.();
        closeBulk();closeSheet();closeAdd(false);
        if(!next || toggle.disabled)return;
        toggle.setAttribute("aria-expanded","true");
        openedAt=page.scrollTop;
        panel.hidden=false;
        panel.showPopover?.();
        const rect=toggle.getBoundingClientRect();
        const above=rect.top-20,below=innerHeight-rect.bottom-20;
        const down=below>=panel.scrollHeight || below>=above;
        panel.style.maxHeight=Math.max(44,down?below:above)+"px";
        panel.style.left=Math.max(12,Math.min(innerWidth-panel.offsetWidth-12,rect.right-panel.offsetWidth))+"px";
        panel.style.top=(down?rect.bottom+8:rect.top-panel.offsetHeight-8)+"px";
        panel.querySelector("button:not([hidden]):enabled")?.focus({preventScroll:true});
      });
      toggle.append(glyph("chevron-down"));
      toggle.setAttribute("aria-expanded","false");
      toggle.setAttribute("aria-controls",panel.id);
      const available = () => {
        const permission = id==="launcher" ? "fleet.manage" : "workloads.control";
        toggle.hidden = !!window.ivWorkspace && !window.ivWorkspace.allowed(permission) &&
          (id==="launcher" || !window.ivWorkspace.allowed("deployments.write"));
      };
      available();
      toggle.setAttribute("aria-label",id==="launcher"?"Selected server actions":"Selected workload actions");
      const clear=button("Clear selection","ns-link",()=>{
        closeBulk();
        const set=id==="workload"?fleetSelectionState.selectedWorkloadIds:fleetSelectionState.selectedLauncherHostIds;
        set.clear();
        if(id==="workload")updateWorkloadBulkActions();
        else {saveStoredLauncherSelection();applyLauncherSelectionDomState();updateLauncherBulkActions();}
        window.dispatchEvent(new Event("iv:fleet-checks-change"));
        const target=query(id==="workload"?"[data-workload-select]":"[data-launcher-select]");
        const fallback=query(id==="workload"?'[data-ns-layout="list"]':'#view-launcher input[type="search"]');
        (target?.getClientRects().length ? target : fallback)?.focus();
      });
      if(id==="workload"){
        clear.setAttribute("aria-label","Clear selection");
        clear.replaceChildren("Clear",node("span","ns-clear-label"," selection"));
        const find=button("","ns-small ns-find-workloads",()=>{
          closeBulk();
          const search=query("#view-deployments .iv-inventory-search input");
          if(search){
            search.focus({preventScroll:true});
            search.scrollIntoView({block:"center",behavior:"instant"});
          }
        });
        find.setAttribute("aria-label","Find and filter workloads");
        find.title="Find and filter workloads";
        find.append(glyph("search"));
        bar.append(find);
      }
      bar.append(clear,toggle,panel);
      // Close and focus the persistent trigger before a command opens its
      // review. A hidden menu button cannot receive focus after Escape.
      panel.addEventListener("click",event=>{if(event.target.closest("button"))closeBulk(true);},true);
      panel.addEventListener("focusout",event=>{if(event.relatedTarget&&event.relatedTarget!==toggle&&!panel.contains(event.relatedTarget))closeBulk();});
      const guard=new MutationObserver(()=>{
        if(!panel.hidden && (bar.classList.contains("hidden") || bar.inert || toggle.disabled || toggle.hidden)) closeBulk();
      });
      guard.observe(bar,{attributes:true,attributeFilter:["class","inert"]});
      guard.observe(toggle,{attributes:true,attributeFilter:["disabled","hidden"]});
    }
    document.addEventListener("click",event=>{if(!event.target.closest("#workload-bulk-actions,#launcher-bulk-actions"))closeBulk();});
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&query(".ns-bulk-toggle[aria-expanded=true]")){
        event.preventDefault();event.stopPropagation();closeBulk(true);
      }
    },true);
    // The scroll event that brought the trigger into view can arrive after
    // activation. Dismiss only when the anchor's scroll position has changed.
    page.addEventListener("scroll",()=>{if(page.scrollTop!==openedAt)closeBulk();},{passive:true});
    window.addEventListener("resize",()=>closeBulk());
    for(const event of ["iv:fleet-scope-change","infraveil:workspace-stale","infraveil:access-paused"]){
      window.addEventListener(event,()=>closeBulk());
    }
  }
  function inventoryInteractions(){
    const frame=query("#view-deployments .desk-inventory");
    if(!frame)return;
    const inventory=get("deployments-tbody");
    if(inventory)new MutationObserver(()=>{
      const panel=get("workload-batch-result");
      if(panel && latestBatch)refreshRetry(panel,latestBatch);
    }).observe(inventory,{attributes:true,attributeFilter:["inert"]});
    if(typeof HTMLElement.prototype.showPopover==="function"){
      frame.addEventListener("toggle",ev=>{
        const d=ev.target;
        if(!d.matches("details.desk-row-menu,details.ns-observation"))return;
        if(!d.open){
          if(currentSheet?.details===d)closeSheet();
          return;
        }
        closeSheet();
        const body=d.querySelector(".ns-action-sheet,.ns-observation-body");
        const trigger=d.querySelector("summary");
        if(!body||!body.isConnected)return;
        body.setAttribute("popover","manual");
        body.showPopover();currentSheet={details:d,body,trigger};positionSheet();
        if(!reduce())body.animate([{opacity:0,transform:"translateY(-3px)"},{opacity:1,transform:"none"}],{duration:145,easing:"ease-out"});
      },true);
      document.addEventListener("click",ev=>{if(currentSheet&&!currentSheet.details.contains(ev.target))closeSheet();},true);
      document.addEventListener("keydown",ev=>{
        if(currentSheet&&ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();closeSheet(true);}
      },true);
      document.addEventListener("focusin",ev=>{if(currentSheet&&!currentSheet.details.contains(ev.target))closeSheet();},true);
      for(const target of [frame,page,window])target.addEventListener("scroll",positionSheet,{passive:true});
      window.addEventListener("resize",positionSheet);
    }
    const btn=get("ns-filter-button"),filters=get("ns-filters");
    btn.onclick=()=>{
      const was=filters.hidden;
      filters.hidden=!was;btn.setAttribute("aria-expanded",String(was));
      if(was)arrive(filters);
    };
    const apply=()=>{
      const state=fleetSurfaceViewState("deployments");
      state.appHealth=get("ns-filter-health").value;
      state.status=get("ns-filter-state").value;
      state.runtime=get("ns-filter-runtime").value;
      state.sort=get("ns-workload-sort").value;
      btn.classList.toggle("ns-filtered",state.appHealth!=="all"||state.status!=="all"||state.runtime!=="all"||state.sort!=="state");
      ivQueueFleetInventoryQuery("deployments",state.query);
    };
    filters.addEventListener("change",apply);
    get("ns-filter-reset").onclick=()=>{
      get("ns-filter-health").value="all";get("ns-filter-state").value="all";get("ns-filter-runtime").value="all";get("ns-workload-sort").value="state";apply();
    };
    for(const mode of page.querySelectorAll("[data-ns-layout]")){
      mode.onclick=()=>{
        closeSheet();
        const mapping=mode.dataset.nsLayout==="map";
        const topo=get("ns-topology");
        for(const other of page.querySelectorAll("[data-ns-layout]"))other.setAttribute("aria-pressed",String(other===mode));
        frame.hidden=mapping;topo.hidden=!mapping;
        if(mapping)drawAssignments();
        arrive(mapping?topo:frame);
      };
    }
  }
  let visibleWorkloads=[];
  function assignments(rows){
    if(inspection && activeView==="deployments" && inspection.key==="data-workload-row" &&
        !rows.some(row=>row.agent.agent_id===inspection.id))endInspection(false);
    visibleWorkloads=rows;
    updateBatch(rows);
    refreshBatchOutcomes();
    if(!get("ns-topology")?.hidden)drawAssignments();
    if(currentSheet)positionSheet();
  }
  let latestBatch;
  window.ivTrackWorkloadBatch = (command,ids,commands) => {
    // issue_agent_command_batch returns one receipt per unique ID in order.
    const results = new Map(ids.map((id,index)=>[id,{name:agentNames[id]||id,expected:commands[index]}]));
    clearTimeout(latestBatch?.timer);
    latestBatch?.request?.abort();
    latestBatch = {command,results};
    const warning=get("workload-batch-result")?.querySelector("[data-batch-pending]");
    if(warning){warning.hidden=true;warning.replaceChildren();}
    updateBatch(visibleWorkloads);
  };
  window.ivRefreshWorkloadBatch = receipts => {
    updateBatch([],receipts);
    refreshBatchOutcomes();
  };
  async function refreshBatchOutcomes(){
    // A newer command can displace a reviewed receipt even in a visible row.
    // Read that exact pair, never infer the old outcome from the new action.
    const batch=latestBatch;
    const current=()=>batch===latestBatch && window.getCurrentViewId?.()==="deployments" &&
      window.ivWorkspace?.canView?.("deployments") && !window.ivWorkspace.stale &&
      window.ivWorkspace.allowed?.("workloads.control")!==false && !window.ivDashboardAccess?.paused;
    if(!batch || batch.request || !current())return;
    const status=get("workload-batch-result")?.querySelector("[data-batch-pending]");
    const clearWarning=()=>{
      if(!status || status.hidden)return;
      if(status.contains(document.activeElement))status.closest("details")?.querySelector("summary")?.focus();
      status.hidden=true;
      status.replaceChildren();
    };
    const shown=new Map(visibleWorkloads.map(({agent})=>[agent.agent_id,agent]));
    const ids=[...batch.results].filter(([id,item])=>{
      if(item.unavailable || ["completed","failed","cancelled"].includes(item.receipt?.status))return false;
      const agent=shown.get(id);
      return !agent || ![agent.current_command_receipt,agent.last_command_receipt,agent.last_download_receipt]
        .some(row=>row?.command_id===item.expected);
    }).map(([id])=>id);
    if(!ids.length){
      clearWarning();
      batch.readFailed=false;
      return;
    }
    if(batch.readFailed)return;
    const request=new AbortController();
    batch.request=request;
    let timeout,timedOut=false;
    try{
      for(let offset=0;offset<ids.length;offset+=40){
        if(!current() || request.signal.aborted)return;
        const chunk=ids.slice(offset,offset+40);
        const query=new URLSearchParams({kinds:"agents",scope_kind:"selection",scope_selection_type:"agent",
          scope_ids:chunk.join(","),batch_command_ids:chunk.map(id=>batch.results.get(id).expected).join(","),
          include_host_names:"1",limit:String(chunk.length)});
        timeout=setTimeout(()=>{timedOut=true;request.abort();},12000);
        const response=await fetch("/client/api/fleet/resources?"+query,{cache:"no-store",signal:request.signal});
        if(!response.ok)throw Error("Results unavailable");
        const data=await response.json(),rows=data?.resources?.agents?.items;
        clearTimeout(timeout);
        if(timedOut)throw Error("Result check timed out");
        if(!current() || request.signal.aborted)return;
        if(!Array.isArray(rows) || rows.length!==chunk.length || rows.some(agent=>!chunk.includes(agent?.agent_id)) ||
            new Set(rows.map(agent=>agent.agent_id)).size!==chunk.length)throw Error("Unexpected result set");
        const receipts=[],missing=[];
        for(const agent of rows){
          const id=agent.agent_id,item=batch.results.get(id);
          const exact=data.query_mode==="batch_outcomes";
          // An older API can return a normal page. Only accept a positive
          // match there. Only the exact read can confirm a missing pair.
          const result=exact ? agent.batch_receipt :
            [agent.current_command_receipt,agent.last_command_receipt,agent.last_download_receipt]
              .find(row=>row?.command_id===item.expected);
          if(exact && result===null){missing.push(item);continue;}
          if(!result || result.command_id!==item.expected || result.command!==batch.command ||
              result.agent_id!==id || (exact && (result.target_id!==id || result.target_type!=="agent" || !result.launcher_host_id)) ||
              !["queued","acknowledged","completed","failed","cancelled"].includes(result.status))
            throw Error("Unexpected command receipt");
          receipts.push(result);
        }
        for(const item of missing){
          if(!["completed","failed","cancelled"].includes(item.receipt?.status))item.unavailable=true;
        }
        updateBatch([],receipts);
      }
      if(current())clearWarning();
    }catch(error){
      if(status && current() && (!request.signal.aborted || timedOut)){
        batch.readFailed=true;
        const check=status.querySelector("button") || node("button","ns-small","Check results again");
        check.type="button";
        check.removeAttribute("aria-disabled");
        check.onclick=()=>{
          if(!current() || batch.request)return;
          check.setAttribute("aria-disabled","true");
          batch.readFailed=false;
          refreshBatchOutcomes();
        };
        if(!check.isConnected){
          const message=node("span","block mb-2","Some results could not be checked. No command was repeated.");
          status.replaceChildren(message,check);
        }
        status.hidden=false;
      }
    }finally{
      clearTimeout(timeout);
      if(batch.request===request)batch.request=null;
    }
  }
  function restartCandidates(batch){
    const table=get("deployments-tbody");
    if(batch!==latestBatch || !table || table.inert || window.ivWorkspace?.stale ||
        window.ivDashboardAccess?.paused || !window.ivWorkspace?.allowed("workloads.control") ||
        window.ivWorkspace.context?.synthetic)return [];
    const eligible=[];
    for(const {agent,evidence} of visibleWorkloads){
      const id=agent.agent_id, item=batch.results.get(id);
      const latest=agent.current_command_receipt||agent.last_command_receipt;
      const receipt=latest?.command==="doctor" && ["completed","failed"].includes(latest.status) ?
        agent.last_download_receipt : latest;
      if(item?.receipt?.status!=="failed" || item.superseded || item.receipt.outcome_unknown ||
          receipt?.command_id!==item.expected || receipt.command!=="restart" || receipt.status!=="failed" ||
          receipt.outcome_unknown || evidence?.healthy ||
          (receipt.agent_id && receipt.agent_id!==id) || (receipt.target_id && receipt.target_id!==id) ||
          (receipt.launcher_host_id && receipt.launcher_host_id!==agent.launcher_host_id) ||
          (receipt.expected_payload_hash && receipt.expected_payload_hash!==agent.payload_hash) ||
          workloadRetryAt(agent)>Date.now())continue;
      eligible.push(id);
    }
    return eligible;
  }
  function refreshRetry(panel,batch){
    const retry=panel.querySelector("[data-batch-retry]"),hint=panel.querySelector("[data-batch-hint]");
    if(!retry || !hint)return;
    clearTimeout(batch.timer);
    const failed=[...batch.results.values()].filter(item=>item.receipt?.status==="failed");
    const offered=batch.command==="restart" && failed.length &&
      window.ivWorkspace?.allowed("workloads.control") && !window.ivWorkspace.context?.synthetic;
    retry.hidden=hint.hidden=!offered;
    if(!offered)return;
    const ids=restartCandidates(batch);
    retry.disabled=!ids.length;
    retry.textContent=ids.length ? "Review "+ids.length+(ids.length===1?" failed restart":" failed restarts") : "Review failed restarts";
    hint.textContent="Only visible, unrecovered workloads whose latest command still matches this failure are eligible. Check the cause and any retry time first.";
    const deadlines=failed.map(item=>item.receipt.retry_at*1000);
    for(const {agent} of visibleWorkloads){
      if(batch.results.get(agent.agent_id)?.receipt?.status==="failed")deadlines.push(workloadRetryAt(agent));
    }
    const next=Math.min(...deadlines.filter(ms=>Number.isFinite(ms)&&ms>Date.now()));
    if(Number.isFinite(next))batch.timer=setTimeout(()=>{
      if(batch===latestBatch)refreshRetry(panel,batch);
    },Math.min(2147483647,Math.max(1,next-Date.now())));
    retry.onclick=()=>{
      const stillEligible=()=>{
        const now=restartCandidates(batch);
        return ids.length>0 && ids.length===now.length && ids.every(id=>now.includes(id));
      };
      if(!stillEligible())return refreshRetry(panel,batch);
      sendSelectedNodeCommand("restart",ids,stillEligible);
    };
  }
  function updateBatch(rows,receipts=[]){
    const panel = get("workload-batch-result");
    if(!latestBatch || !panel)return;
    const {command,results} = latestBatch;
    function accept(id,receipt){
      const result=results.get(id);
      if(!result || !receipt || receipt.command_id!==result.expected ||
          (receipt.agent_id && receipt.agent_id!==id) || (receipt.target_id && receipt.target_id!==id) ||
          (receipt.command && receipt.command!==command))return;
      const rank={queued:1,acknowledged:2,completed:3,failed:3,cancelled:3};
      const previous=rank[result.receipt?.status] || 0;
      if(!Object.hasOwn(rank,receipt.status) || previous===3 || rank[receipt.status]<previous)return;
      if(rank[receipt.status]===3)result.unavailable=false;
      result.receipt=receipt;
    }
    for(const receipt of receipts)accept(receipt?.agent_id||receipt?.target_id,receipt);
    for(const row of rows){
      const agent=row.agent;
      if(!results.has(agent.agent_id))continue;
      if(agent.name)results.get(agent.agent_id).name=agent.name;
      accept(agent.agent_id,agent.last_download_receipt);
      accept(agent.agent_id,agent.last_command_receipt);
      accept(agent.agent_id,agent.current_command_receipt);
    }
    for(const newer of receipts){
      const item=results.get(newer?.agent_id||newer?.target_id);
      if(item?.receipt && newer.command!=="doctor" && newer.command_id!==item.expected &&
          newer.issued_at>item.receipt.issued_at)item.superseded=true;
    }
    refreshRetry(panel,latestBatch);
    const all=[...results.values()];
    const signature=JSON.stringify(all.map(({name,receipt,unavailable})=>[name,receipt?.status,receipt?.error,receipt?.retry_at,receipt?.outcome_unknown,receipt?.last_source,unavailable]));
    if(latestBatch.signature===signature)return;
    latestBatch.signature=signature;
    const count = state => all.filter(item=>item.receipt?.status===state).length;
    panel.hidden = false;
    const unconfirmed=all.filter(item=>item.unavailable).length;
    const pending=all.length-count("completed")-count("failed")-count("cancelled")-unconfirmed;
    panel.querySelector("summary").textContent = command + " · " + all.length + " requested · " + count("completed") + (count("completed")===1?" command completed · ":" commands completed · ") + count("failed") + " failed" +
      (count("cancelled")?" · "+count("cancelled")+" cancelled":"") + (unconfirmed?" · "+unconfirmed+" unconfirmed":"") + (pending?" · "+pending+" awaiting results":"");
    const list=panel.querySelector("ul"), position=list.scrollTop;
    list.replaceChildren(...all.map(({name,receipt,unavailable})=>{
      if(unavailable)return node("li","",name+" · Outcome unconfirmed. The original receipt is unavailable for this assignment.");
      const time=new Date(receipt?.retry_at*1000);
      const earliest=receipt?.status==="failed" && receipt.retry_at>0 && Number.isFinite(time.getTime()) &&
        !/no earlier than/i.test(receipt.error||"") ? "Earliest retry "+time.toLocaleString() : "";
      const unknown=receipt?.outcome_unknown?"Execution unconfirmed":"";
      const reason=receipt?.status==="cancelled" && receipt.last_source==="command-superseded" ?
        "Replaced by a newer command." : receipt?.error;
      return node("li","",[name,receipt?.status||"Result not yet observed",reason,earliest,unknown].filter(Boolean).join(" · "));
    }));
    list.scrollTop=position;
  }
  window.addEventListener("infraveil:access-paused",()=>latestBatch?.request?.abort());
  // Retain the cancellation signal for an older controller still draining a batch.
  for(const event of ["infraveil:workspace-stale","infraveil:session-expired","infraveil:preview-role-changing"]){
    window.addEventListener(event,()=>{
      clearTimeout(latestBatch?.timer);
      latestBatch?.request?.abort();
      latestBatch=null;
      visibleWorkloads=[];
      const panel=get("workload-batch-result");
      if(panel){
        panel.hidden=true;
        panel.querySelector("ul").replaceChildren();
        panel.querySelector("summary").textContent="Latest batch";
        panel.querySelector("[data-batch-pending]")?.replaceChildren();
        const retry=panel.querySelector("[data-batch-retry]");
        if(retry)retry.onclick=null;
      }
    });
  }
  window.addEventListener("iv:fleet-checks-change",()=>{
    if(activeView==="deployments" && !get("ns-topology")?.hidden)drawAssignments();
  });
  function drawAssignments(){
    const area=get("ns-topology");if(!area)return;
    const groups=new Map();
    for(const row of visibleWorkloads){
      const key=row.agent.launcher_host_id||"";
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(row);
    }
    const stage=node("div");
    for(const [id,items] of groups){
      const card=node("section","ns-map-server");
      const head=node("h3","ns-title");
      head.append(glyph("server"),node("span",null,items[0].host?.name||(id?"Assigned server":"Unassigned")),node("span","ns-count",String(items.length)));
      card.append(head);
      for(const item of items.slice().sort((a,b)=>String(a.agent.name).localeCompare(String(b.agent.name),undefined,{numeric:true}))){
        const e=item.agent;
        const entry=node("button","ns-map-workload");entry.type="button";
        entry.dataset.target=e.agent_id;entry.dataset.host=id;entry.dataset.name=e.name||e.agent_id;
        const state=node("span","ns-state",item.evidence.label);state.dataset.tone=item.evidence.reports===3?"good":item.evidence.connected?"warn":"idle";
        const name=node("span",null,entry.dataset.name);
        if(fleetSelectionState.selectedWorkloadIds.has(e.agent_id))name.append(node("small","ns-checked-label","Selected"));
        entry.append(glyph("box"),name,state,glyph("chevron-right"));card.append(entry);
      }
      card.dataset.ivRowKey="host-"+id;stage.append(card);
    }
    if(!groups.size)stage.append(node("p","ns-empty","No assignments in this view."));
    window.lucide?.createIcons({root:stage});
    window.ivStableLogRows(area,stage);
    area.onclick=event=>{
      const row=event.target.closest(".ns-map-workload");
      if(row&&!inspect("agent",row.dataset.target,row.dataset.name,row.dataset.host,row))
        window.ivDesk.openScope("agent",row.dataset.target,row.dataset.name,row.dataset.host);
    };
  }
  function inventory(state,total){
    const label=get("ns-workload-total");
    if(label)label.textContent=String(total);
    const options=state.payloads?.agents?.facets;
    for(const [id,rows,title,selected] of [
      ["ns-filter-state",options?.statuses,"All states",state.status],
      ["ns-filter-runtime",options?.runtimes,"All runtimes",state.runtime]
    ]){
      const sel=get(id);if(!sel||document.activeElement===sel||!Array.isArray(rows))continue;
      const keys=[...new Set(rows.map(item=>item.key).filter(k=>k&&k!=="all"))];
      if(selected!=="all"&&!keys.includes(selected))keys.push(selected);
      const signature=JSON.stringify(keys);
      if(sel.dataset.values!==signature){
        sel.replaceChildren(new Option(title,"all"),...keys.map(k=>new Option(k,k)));
        sel.dataset.values=signature;
      }
      sel.value=selected;
    }
  }
  function requested(changes){
    const panel=get("ns-release-pending"),list=get("ns-release-request-list");
    if(!panel||!list)return;
    list.replaceChildren();
    const show=activeView==="updates"&&!get("ns-release-apps").hidden&&Array.isArray(changes)&&changes.length>0&&
      (window.getFleetScope?.()?.kind||"fleet")==="fleet"&&allowed("release.manage")&&canRead("trust-receipts")&&!window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused;
    panel.hidden=!show;
    if(!show)return;
    get("ns-release-count").textContent=String(changes.length);
    const entries=changes.flat();
    const apps=entries.filter(change=>change.kind==="App change");
    const targets=apps.slice(0,3).map(change=>[change.name,change.server].filter(Boolean).join(" on "));
    if(apps.length>targets.length)targets.push("and "+(apps.length-targets.length)+" more");
    const system=entries.length>apps.length;
    const copy=[targets.join(", "),system?"Server software also needs your review.":""].filter(Boolean).join(" · ");
    list.append(node("p","ns-pad",copy||"Review the names before approving these changes."));
    fitLists();
  }
  function closeAdd(restore){
    if(!addMenu||addMenu.hidden)return;
    addMenu.hidden=true;
    addButton.setAttribute("aria-expanded","false");
    if(restore)addButton.focus({preventScroll:true});
  }
  function positionAdd() {
    if(!addMenu||addMenu.hidden)return;
    const box=addButton.getBoundingClientRect();
    const roomBelow=innerHeight-box.bottom-20;
    const roomAbove=box.top-20;
    const above=roomBelow<addMenu.scrollHeight && roomAbove>roomBelow;
    if(box.bottom<=0||box.top>=innerHeight){closeAdd(false);return;}
    addMenu.style.maxHeight=Math.max(50,above?roomAbove:roomBelow)+"px";
    addMenu.style.top=(above?box.top-8-addMenu.offsetHeight:box.bottom+8)+"px";
    addMenu.style.left=Math.max(12,Math.min(innerWidth-addMenu.offsetWidth-12,box.right-addMenu.offsetWidth))+"px";
  }
  function installAddMenu() {
    if (document.body.classList.contains("iv-signed")) return;
    const actions=query("#view-overview .review-header-actions");
    if(addButton || !actions || !mayChange())return;
    const add=document.createElement("div");
    add.className="ns-add-wrap";
    addButton=button("Add new","iv-button ns-add",()=>{
      if(!mayChange())return;
      window.ivCloseFleetMenu?.();
      if(!addMenu.hidden){closeAdd(true);return;}
      window.ivCloseUserMenu?.();
      document.querySelectorAll(".desk-row-menu[open]").forEach(el=>{el.open=false;});
      addMenu.hidden=false;
      addButton.setAttribute("aria-expanded","true");
      positionAdd();
      addMenu.firstElementChild?.focus({preventScroll:true});
    });
    addButton.prepend(glyph("plus"));
    addButton.append(glyph("chevron-down"));
    addButton.setAttribute("aria-haspopup","menu");
    addButton.setAttribute("aria-expanded","false");
    addButton.setAttribute("aria-controls","ns-add-menu");
    addMenu=node("div","ns-add-menu");
    addMenu.id="ns-add-menu";
    addMenu.hidden=true;
    addMenu.setAttribute("role","menu");
    addMenu.setAttribute("aria-label","Add to workspace");
    function entry(permission,view,label,detail,icon,run) {
      if(!allowed(permission)||!canRead(view))return;
      const option=button("","ns-create-entry",()=>{
        closeAdd(true);
        if(mayChange() && allowed(permission) && canRead(view))run();
      });
      option.setAttribute("role","menuitem");
      const copy=node("span");
      copy.append(node("strong",null,label),node("small",null,detail));
      option.append(glyph(icon),copy);
      addMenu.append(option);
    }
    const focusDestination=(view,selector)=>{
      go(view);
      if(view==="launcher"&&get("ns-register")?.hidden)get("ns-new-server")?.click();
      requestAnimationFrame(()=>{
        const control=get("view-"+view)?.querySelector(selector);
        control?.scrollIntoView({block:"center"});
        control?.focus({preventScroll:true});
      });
    };
    entry("deployments.write","deployments","Add workload","Register an app in your fleet","boxes",()=>window.createAgentNode());
    entry("fleet.manage","launcher","Add server","Register another Linux server","server",()=>focusDestination("launcher","#launcher-host-name,button[onclick='createLauncherHost()']"));
    entry("release.manage","trust-receipts","Connect a server","Get setup for a registered server","terminal",()=>focusDestination("trust-receipts","#setup-target-server,#trust-console-download"));
    entry("fleet.manage","reliability","Add monitor","Set up an HTTPS check","activity",()=>focusDestination("reliability","#reliability-add"));
    if(!addMenu.childElementCount)return;
    add.append(addButton);
    actions.append(add);
    document.body.append(addMenu);
    addMenu.addEventListener("keydown",event=>{
      const items=[...addMenu.children];
      const index=items.indexOf(document.activeElement);
      const targets={ArrowUp:(index-1+items.length)%items.length,ArrowDown:(index+1)%items.length,Home:0,End:items.length-1};
      if(Object.hasOwn(targets,event.key)){
        event.preventDefault();
        items[targets[event.key]].focus();
      }
      if(event.key==="Escape"||event.key==="Tab"){
        if(event.key==="Escape")event.preventDefault();
        closeAdd(true);
      }
    });
    const dismiss=event=>{if(!add.contains(event.target)&&!addMenu.contains(event.target))closeAdd(false);};
    document.addEventListener("pointerdown",dismiss,true);
    document.addEventListener("focusin",dismiss,true);
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!addMenu.hidden)closeAdd(true);});
    window.addEventListener("resize",positionAdd);
    page.addEventListener("scroll",positionAdd,{passive:true});
  }
  function ratioMeter(id,part,total) {
    const field=get(id);
    if(!field)return;
    const box=field.parentElement;
    let meter=box.querySelector(".ns-ratio");
    if(!meter){
      meter=node("div","ns-ratio");
      meter.setAttribute("aria-hidden","true");
      meter.append(node("i"));
      box.append(meter);
    }
    meter.hidden=!(count(part)&&count(total)&&total>0&&part<=total);
    if(!meter.hidden){
      const width=(100*part/total).toFixed(2)+"%";
      if(meter.firstElementChild.style.width!==width)meter.firstElementChild.style.width=width;
    }
  }
  function snapshot(summary,total) {
    if(!summary)return;
    const values=[summary.healthy_services,summary.reported_unhealthy_services??summary.unhealthy_services,
      summary.unconfirmed_services??summary.unknown_services];
    ["review-healthy","review-unhealthy","review-unknown"].forEach((id,i)=>ratioMeter(id,values[i],total));
    const connected=count(summary.hosts)&&count(summary.offline_hosts)?summary.hosts-summary.offline_hosts:null;
    ratioMeter("review-servers",connected,summary.hosts);
    const healthNote=get('ns-health-note'),hostNote=get('ns-host-note');
    if(healthNote)healthNote.textContent=count(total)?total.toLocaleString()+' registered':'Awaiting reports';
    const health=get("review-healthy");
    if(health)health.dataset.total=count(total)&&count(values[0])?"/ "+total.toLocaleString():"";
    if(hostNote)hostNote.textContent=connected==null?'Waiting for sync':!summary.hosts?'No servers':summary.offline_hosts?summary.offline_hosts.toLocaleString()+' offline':'All connected';
    const countLabel=get("ns-total");
    if(countLabel)countLabel.textContent=count(total)?total.toLocaleString():"";
  }
  function reportMeter(parent,phase,labels,key,blocked=false) {
    if(!parent)return;
    let meter=parent.querySelector(":scope > .ns-report");
    if(!meter){
      meter=node("div","ns-report");
      for(const label of labels){
        const cell=node("span");
        cell.append(node("i"),node("span","",label));
        meter.append(cell);
      }
      meter.setAttribute("role","img");
      parent.append(meter);
    }
    const nextKey=String(key??"");
    const changed=meter.dataset.subject!==nextKey;
    meter.dataset.subject=nextKey;
    const stage=Math.max(0,Math.min(labels.length,phase));
    const caption=stage?labels.slice(0,stage).join(", "):"Awaiting a fresh report";
    meter.setAttribute("aria-label",`${stage} of ${labels.length} confirmed. ${caption}`);
    for(const [index,cell] of [...meter.children].entries()){
      const reported=index<stage;
      const text=cell.lastElementChild;
      if(text && text.textContent!==labels[index])text.textContent=labels[index];
      const state=reported?"confirmed":index===stage?(blocked?"blocked":"waiting"):"idle";
      if(changed || cell.dataset.step!==state) {
        cell.dataset.step=state;
        if(reported&&!changed&&!reduce()&&cell.firstElementChild.animate){
          cell.firstElementChild.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:380,easing:"cubic-bezier(.2,.65,.28,1)"});
        }
      }
    }
  }
  function restart(op) {
    const host=get("review-restart-state");
    if(!host)return;
    let holder=get("ns-restart-report");
    if(!holder) {
      holder=node("div","ns-restart-report");
      holder.id="ns-restart-report";
      host.after(holder);
    }
    holder.hidden=!op;
    if(!op)return;
    reportMeter(holder,op.confirmed||0,["Request queued","New process","Local HTTP check"],op.id,!op.pending);
  }
  function evaluation(phase,subject) {
    const holder=get("ns-evaluation-report");
    if(!holder)return;
    reportMeter(holder,phase,[phase>=1?"Server verified":"Connect server",phase>=2?"Starter healthy":"Check health",
      phase>=3?"Request verified":"Verify request"],subject);
  }
  function densityPreview(){
    const field=get("iv-theme-density"), inventory=get("deployments-tbody")?.closest("table");
    if(!field || get("ns-density-preview") || !inventory || !window.renderWorkloadInventoryRow)return;
    const sample=node("section","ns-density"), heading=node("strong",null,"Workload inventory preview");
    sample.id="ns-density-preview";
    heading.id="ns-density-title";
    sample.setAttribute("aria-labelledby",heading.id);
    const description=node("p","iv-caption"), frame=node("div","workload-table-shell desk-inventory");
    description.id="ns-density-amount";
    description.setAttribute("aria-live","polite");
    field.setAttribute("aria-describedby",description.id);
    // No live identifiers or delegated action hooks belong in Appearance.
    frame.inert=true;
    frame.setAttribute("aria-hidden","true");
    const table=node("table",inventory.className), header=inventory.tHead.cloneNode(true);
    header.querySelectorAll("input").forEach(input=>input.remove());
    table.append(header);
    const body=table.createTBody();
    body.className="text-sm";
    body.innerHTML=Array.from({length:6},(_,index)=>renderWorkloadInventoryRow({
      agent:{agent_id:"",name:"Sample API "+(index+1),runtime_profile:"Node.js",last_heartbeat:Date.now()/1000,
        reported_usage:{cpu:24,memory:38}},
      host:{name:"Sample server"},
      evidence:{connected:true,healthy:true,reports:3,label:"Healthy",detail:"Sample health",explanation:"",ageText:""},
    })).join("");
    for(const row of body.rows){
      row.setAttribute("data-density-row","");
      for(const name of ["data-workload-row","data-host-id","data-label","data-kind"])row.removeAttribute(name);
      row.querySelector("[data-workload-select]").removeAttribute("data-workload-select");
      row.querySelector(".desk-name").removeAttribute("data-row-action");
      row.querySelectorAll("[popover]").forEach(panel=>panel.remove());
    }
    frame.append(table);
    sample.append(heading,frame,description);
    field.closest(".iv-theme-geometry").after(sample);
    function measure(){
      const first=body.rows[0].getBoundingClientRect();
      if(!first.height)return;
      const fits=[...body.rows].filter(row=>row.getBoundingClientRect().bottom-first.top<=240);
      const bottom=(fits.at(-1)||body.rows[0]).getBoundingClientRect().bottom;
      frame.style.setProperty("--sample-height",Math.ceil(bottom-table.getBoundingClientRect().top)+"px");
      const kind=getComputedStyle(body.rows[0]).display==="grid"?"card":"row";
      const count=fits.length;
      const detail=count ? count+" sample "+kind+(count===1?" fits":"s fit")+" in 240 px" :
        "One sample "+kind+" needs "+Math.ceil(first.height)+" px";
      const text=field.selectedOptions[0].text+" · "+detail+(count?" ("+Math.ceil(first.height)+" px per "+kind+")":"")+". Larger text and longer status messages can increase the height.";
      if(description.textContent!==text)description.textContent=text;
    }
    new ResizeObserver(measure).observe(body);
    field.addEventListener("change",measure);
  }
  function displayTraffic(host,values,seconds,start) {
    if(!host || !Array.isArray(values))return;
    let figure=host.nextElementSibling;
    if(!figure?.classList.contains("ns-plot")){
      figure=node("div","ns-plot");
      host.after(figure);
    }
    const reported=values.filter(Number.isFinite);
    const valid=values.length>1 && !!reported.length && Number.isFinite(start) &&
      values.every(value=>value===null || (Number.isFinite(value)&&value>=0));
    const peak=valid?Math.max(...reported):0;
    const key=JSON.stringify([values,seconds,start]);
    if(figure.dataset.buckets===key)return;
    const initial=figure.hidden||!figure.dataset.buckets;
    figure.dataset.buckets=key;
    figure.replaceChildren();
    figure.hidden=!valid;
    host.classList.toggle("ns-chart-source",valid);
    if(!valid){
      figure.removeAttribute("aria-label");
      delete figure.dataset.selectedAt;
      figure.onpointermove=figure.onpointerleave=figure.onfocus=figure.onblur=figure.onkeydown=null;
      return;
    }
    const svgNS="http://www.w3.org/2000/svg";
    const svg=(tag,attributes={})=>{
      const el=document.createElementNS(svgNS,tag);
      for(const [key,value] of Object.entries(attributes))el.setAttribute(key,String(value));
      return el;
    };
    const plot=svg("svg",{viewBox:"0 0 660 160",preserveAspectRatio:"none","aria-hidden":"true"});
    const gradientId=host.id+"-fill";
    const gradient=svg("linearGradient",{id:gradientId,x1:0,y1:0,x2:0,y2:1});
    gradient.append(svg("stop",{offset:"0%","stop-color":"currentColor","stop-opacity":".42"}),svg("stop",{offset:"100%","stop-color":"currentColor","stop-opacity":".02"}));
    const defs=svg("defs");
    defs.append(gradient);
    plot.append(defs);
    const interval=peak<=4?1:Math.ceil(peak/4);
    const upper=interval*4;
    for(let j=0;j<=4;j++){
      const label=node("span","ns-axis-value",((4-j)*interval).toLocaleString());
      label.style.top=25*j+"%";
      figure.append(label);
      plot.append(svg("path",{d:"M0 "+40*j+" H660",stroke:"var(--table-border)","stroke-dasharray":"3 4","vector-effect":"non-scaling-stroke"}));
    }
    // Break the line at missing intervals. A lone reported point must remain
    // visible, and a missing final report must never draw a zero endpoint.
    const points=values.map((n,i)=>n===null?null:[(660*i/(values.length-1)).toFixed(2),(160-n*160/upper).toFixed(2)]);
    let run=[];
    for(const point of [...points,null]){
      if(point){run.push(point);continue;}
      if(!run.length)continue;
      const d=run.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
      if(run.length===1)plot.append(svg("circle",{cx:run[0][0],cy:run[0][1],r:4,fill:"currentColor"}));
      else plot.append(svg("path",{d:d+" L"+run.at(-1)[0]+" 160 H"+run[0][0]+"Z",fill:"url(#"+gradientId+")"}),
        svg("path",{d,fill:"none",stroke:"currentColor","stroke-width":2.3,"vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
      run=[];
    }
    figure.append(plot);
    const last=points.at(-1);
    if(last){
      const endpoint=node("span","ns-end-dot");endpoint.setAttribute("aria-hidden","true");
      endpoint.style.top=(Number(last[1])/1.6)+"%";
      figure.append(endpoint);
      if(initial&&!reduce()&&endpoint.animate)endpoint.animate([{opacity:0},{opacity:1}],{duration:160,delay:460,fill:"backwards"});
    }
    const caption="Gateway traffic, "+reported.length+" of "+values.length+" "+(seconds===60?"one-minute":"ten-second")+
      " intervals with records. Peak "+peak.toLocaleString()+(peak===1?" request.":" requests.")+" Use the arrow keys to inspect each interval.";
    figure.setAttribute("role","group");
    figure.tabIndex=0;
    figure.setAttribute("aria-label",caption);
    const label=node("span","ns-readout");
    label.hidden=true;
    figure.append(label);
    const clock=new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",
      ...(seconds<60?{second:"2-digit"}:{}),timeZoneName:"short"});
    const previous=Math.round((Number(figure.dataset.selectedAt)-start)/seconds);
    let selected=previous>=0 && previous<values.length?previous:values.findLastIndex(Number.isFinite);
    const inspect=index=>{
      const i=Math.max(0,Math.min(values.length-1,index));
      selected=i;
      const at=start+i*seconds;
      figure.dataset.selectedAt=String(at);
      label.textContent=clock.format(new Date(at*1000))+" · "+
        (values[i]===null?"No report":values[i].toLocaleString()+(values[i]===1?" request":" requests"));
      label.hidden=false;
      label.style.left=Math.max(0,Math.min(figure.clientWidth-label.offsetWidth,figure.clientWidth*i/(values.length-1)-label.offsetWidth/2))+"px";
      if(document.activeElement===figure)figure.setAttribute("aria-label",caption+" "+label.textContent);
    };
    figure.onpointermove=event=>{
      const box=figure.getBoundingClientRect();
      inspect(Math.round((event.clientX-box.left)/box.width*(values.length-1)));
    };
    figure.onpointerleave=()=>{label.hidden=true;};
    figure.onfocus=()=>inspect(selected);
    if(document.activeElement===figure)inspect(selected);
    figure.onblur=()=>{label.hidden=true;};
    figure.onkeydown=event=>{
      const positions={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:values.length-1};
      if(Object.hasOwn(positions,event.key)){event.preventDefault();inspect(positions[event.key]);}
      if(event.key==="Escape")label.hidden=true;
    };
    if(initial&&!reduce()&&plot.animate)plot.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],{duration:610,easing:"cubic-bezier(.25,.6,.25,1)"});
  }
  function registered(id,name,kind="agent"){
    if (kind==="launcher" && document.body.classList.contains("iv-signed") && window.ivNorthStar) return window.ivNorthStar.serverRegistered(id,name);
    if(!id || !name || !canRead("overview") || window.ivWorkspace.stale)return;
    const target=get("view-overview");
    get("ns-created")?.remove();
    const surface=target.querySelector("#star-surface"),legacy=target.querySelector(".review-page-head");
    const notice=node("section","ns-created");
    notice.id="ns-created";
    notice.setAttribute("role","status");
    const text=node("div");
    text.append(node("strong",null,name),node("p",null,kind==="agent"?
      "Registered in your fleet. Check its assignment and app report in Workloads.":
      "Registered in your fleet. Select this server during setup and wait for its first report."));
    notice.append(text,button(kind==="agent"?"Open workload":"Open server",surface?"btn primary":"iv-button",()=>{
      if(!notice.isConnected||window.ivWorkspace.stale||!canRead("overview"))return;
      notice.remove();
      window.ivDesk?.openScope(kind,id,name,kind==="launcher"?id:"",kind==="agent"?"overview":"launcher");
    }),button("Dismiss",surface?"btn plain":"desk-link",()=>notice.remove()));
    // This surface belongs to the fleet view, not the selected workload or
    // map. A roster refresh updates its children without replacing the notice.
    if(surface)surface.prepend(notice);
    else if(legacy)legacy.after(notice);
    else target.prepend(notice);
    window.ivDesk?.openScope("fleet","","Entire fleet");
  }
  function install(){
    if(!buildRail())return;
    document.body.classList.add("iv-northstar");
    const workloadTitle=get("review-workload-title");
    if(workloadTitle){
      const total=node("span","ns-total");
      total.id="ns-total";
      workloadTitle.append(total);
    }
    installAddMenu();
    const newServer=get("ns-new-server"),register=get("ns-register");
    if(register && !window.ivWorkspace?.context?.synthetic){
      const workspace=window.APP_CONFIG?.demo_mode ? "this connected evaluation" : window.APP_CONFIG?.business_name || "this workspace";
      register.querySelector("p").textContent = "Register a server in "+workspace+". It will appear in Fleet overview and Servers. Use Connect server to install its launcher.";
    }
    if (register && window.ivWorkspace?.context?.synthetic) {
      register.querySelector("p").textContent = "Sample form only. Use a connected or private workspace to register and connect a server.";
      register.querySelector("button[onclick='createLauncherHost()']").disabled = true;
    }
    if(newServer&&register)newServer.onclick=()=>{
      register.hidden=!register.hidden;newServer.setAttribute("aria-expanded",String(!register.hidden));
      newServer.lastChild.textContent=register.hidden?" Add server":" Cancel";
      if(register.hidden)newServer.focus();
      if(!register.hidden){arrive(register);get("launcher-host-name")?.focus();}
      fitLists();
    };
    register?.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!register.hidden){event.preventDefault();event.stopPropagation();newServer.click();}
    });
    frameLists();
    placementTabs();
    compactBulk();
    inventoryInteractions();
    if (!document.body.classList.contains("iv-signed")) overviewInteractions();
    watchLayouts();
    densityPreview();
    const initial=query(".view-section.active")||query(".view-section:not(.hidden)");
    if(initial)selectView(initial.id.replace(/^view-/,""));
    const guide=query(".review-tour");
    if(guide)guide.setAttribute("aria-label","Workspace tour");
    window.lucide?.createIcons();
  }
  for(const event of ["infraveil:access-paused","infraveil:workspace-stale","infraveil:session-expired"]){
    addEventListener(event,()=>{
      if(document.body.classList.contains("mobile-nav-open"))window.toggleMobileNav(false);
      window.ivCloseUserMenu?.();
      closeAdd(false);
      if(addButton)addButton.disabled=true;
      get("ns-created")?.remove();
      restart(null);
      evaluation(0,"");
    });
  }
  addEventListener("infraveil:access-resumed",()=>{
    // A document opened while locked has never installed these controls.
    if(!addButton)installAddMenu();
    if(addButton)addButton.disabled=!mayChange();
  });
  window.ivWorkspacePresentation=Object.freeze({inspect,destinations,openMap,searchInventory,selectView,snapshot,restart,evaluation,densityPreview,displayTraffic,registered,inventory,assignments,arrive,requested,selectAccountTab,settingsReady(){if(activeView)selectView(activeView);}});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});
  else install();
})();

;(function northStar() {
"use strict";
if (!document.body.classList.contains("iv-signed")) return;
// core
const by = id => document.getElementById(id)
const home = by('star-home'), page = by('dashboard-page-scroll'), modal = by('ns-modal')
if (!home || !page || !modal || !window.ivWorkspace || !window.ivDesk) return
const scope = () => window.getFleetScope?.() || {kind:'fleet',label:'Entire fleet'}
let ws = window.ivWorkspace
let owner = JSON.stringify([ws.id,ws.context.actor_id])
let workspace = ws.context.display_name || APP_CONFIG.business_name || 'Workspace'
const current = () => window.ivWorkspace===ws && !ws.stale && !ws.checkingAccess
const operating = () => current() && !window.ivDashboardAccess?.paused && !APP_STATE.payment_required && !APP_STATE.workspace_locked
const allowed = cap => current() && ws.allowed(cap)
function permitted(view) {
  return current() && !!by('view-'+view) && (view!=='api-reference'||!!APP_CONFIG.demo_mode) && ws.canView(view) &&
    (operating() || typeof isBillingAccessibleWhileLocked==='function' && isBillingAccessibleWhileLocked(view))
}
const e = value => escapeHtml(value==null?'':String(value))
const list = value => Array.isArray(value)?value:[]
const clean = value => typeof value==='string' && value.trim()!=='' ? value.trim() : ''
const validCount = n => Number.isSafeInteger(n) && n>=0
const num = n => validCount(n) ? n.toLocaleString() : '—'
const percent = (a,b) => validCount(a) && validCount(b) && a<=b && b>0 ? ((a/b)*100).toLocaleString(undefined,{maximumFractionDigits:1})+'%' : '—'
const epoch = value => {
  const n = typeof value==='number'?value:typeof value==='string'&&value.trim()?(/^\d+(\.\d+)?$/.test(value)?Number(value):Date.parse(value)/1000):null
  return Number.isFinite(n) && n>0 && n<8640000000000?n:null
}
const iso = value => epoch(value)?new Date(epoch(value)*1000).toISOString():''
// Keep epoch seconds for scopes and links. Render in the browser's local zone.
const localClock=seconds=>new Intl.DateTimeFormat('en-US',{hour12:true,hour:'numeric',minute:'2-digit',...(seconds?{second:'2-digit'}:{})})
const wallTime=localClock(true),minuteTime=localClock(false)
const dateStamp=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'})
const zoneFormat=new Intl.DateTimeFormat('en-US',{timeZoneName:'short'})
function zone(value){
  return zoneFormat.formatToParts(new Date((epoch(value)||Date.now()/1000)*1000)).find(part=>part.type==='timeZoneName')?.value||'local'
}
const clock=(value,seconds=true)=>epoch(value)?(seconds?wallTime:minuteTime).format(epoch(value)*1000).replaceAll('\u202f',' '):'—'
const stamp=value=>epoch(value)?dateStamp.format(epoch(value)*1000)+' · '+clock(value)+' '+zone(value):'Time unavailable'
const localWhen=(value,asOf=Date.now()/1000)=>{
  const d=epoch(value),ref=epoch(asOf)||Date.now()/1000
  return !d?'Time unavailable':dateStamp.format(d*1000)===dateStamp.format(ref*1000)&&zone(value)===zone(ref)?clock(d):stamp(d)
}
const icon = (name,size=16,cls='') => `<i data-lucide="${e(name)}" class="ic ${e(cls)}" width="${size}" height="${size}" aria-hidden="true"></i>`
const glyph = (name,color='',large=false) => `<span class="glyph ${color} ${large?'big':''}">${icon(name,large?23:18)}</span>`
const dot = tone => `<i class="dot ${tone}" aria-hidden="true"></i>`
const status = (label,tone='') => `<span class="state ${tone}">${dot(tone)}${e(label)}</span>`
const pill = (label,tone='') => `<span class="pill ${tone}">${e(label)}</span>`
const btn = (label,action,name='',cls='',attrs='') => `<button type="button" class="btn ${cls}" data-star="${e(action)}" ${attrs}>${name?icon(name):''}${e(label)}</button>`
const link = (label,view,name='',cls='plain small') => permitted(view)?btn(label,'go:'+view,name,cls):''
const plain = (label,action,name='',attrs='') => btn(label,action,name,'plain small',attrs)
const note = (message,tone='') => `<div class="note ${tone}">${icon(tone==='warn'?'triangle-alert':'info')}<span>${e(message)}</span></div>`
const empty = (title,body,action='') => `<div class="empty">${icon('inbox',22)}<h3>${e(title)}</h3><p>${e(body)}</p>${action}</div>`
const pairs = rows => `<div class="pairs">${rows.map(([key,value,code])=>`<div class="pair"><span>${e(key)}</span><strong class="${code?'mono':''}">${e(value??'Unavailable')}</strong></div>`).join('')}</div>`
const arrow = (label,action,cls='plain small',name='chevron-right') => `<button class="btn ${cls}" type="button" data-star="${e(action)}">${e(label)}${icon(name,15)}</button>`
const row = (label,detail,ic,action='',tail='') => {
  const tag=action?'button':'div'
  return `<${tag} class="item" ${action?'type="button" data-star="'+e(action)+'"':''}>${glyph(ic)}<span class="named"><b>${e(label)}</b><small>${e(detail)}</small></span>${tail?'<span class="tail">'+tail+'</span>':''}${action?icon('chevron-right',15,'dim'):''}</${tag}>`
}
const attr = value => encodeURIComponent(String(value??''))
const actionKey = (name,...values) => [name,...values.map(attr)].join(':')
function symbols(root=document) {
  if (!root.querySelector('i[data-lucide]')) return
  // The bundled icon renderer can replace SVG nodes on each call. Limit it
  // to new markers to protect focus and pointer targets during polling.
  for (const el of root.querySelectorAll('i[data-lucide]')) {
    const key = el.dataset.lucide.replace(/(^|-)([a-z])/g,(_,sep,c)=>c.toUpperCase())
    const definition = window.lucide?.icons?.[key]
    if (!definition || !window.lucide?.createElement) continue
    const svg = window.lucide.createElement(definition)
    for (const a of el.attributes) if(a.name!=='data-lucide') svg.setAttribute(a.name,a.value)
    svg.setAttribute('aria-hidden','true')
    el.replaceWith(svg)
  }
}
// Clear a prior query in the input event itself. The debounce belongs to
// the network read, never to the invalidation of selectable targets.
function searchChoices(field,rows,pages,message,selector){
  let focusFirst=false
  field.onkeydown=event=>{
    if(!['Enter','ArrowDown'].includes(event.key))return
    event.preventDefault()
    if(rows.getAttribute('aria-busy')==='true')focusFirst=true
    else rows.querySelector(selector)?.focus()
  }
  return {
    pending(changed=false){
      if(changed)focusFirst=false
      rows.setAttribute('aria-busy','true')
      draw(rows,'<p class="pad" role="status">'+e(message)+'</p>')
      draw(pages,'')
    },
    settled(){
      rows.setAttribute('aria-busy','false')
      if(focusFirst && document.activeElement===field && modal.open)rows.querySelector(selector)?.focus()
      focusFirst=false
    }
  }
}
const markup = new WeakMap()
function draw(node,html) {
  if (!node || markup.get(node)===html) return
  const active = node.contains(document.activeElement)?document.activeElement:null
  const key = active?.dataset.star, id = active?.id
  const disclosure = active?.matches('summary') ? active.closest('details')?.id : null
  const anchor = node.querySelector('.listtime')
  const scroll = anchor?.scrollTop
  const expanded = [...node.querySelectorAll('details[open][id]')].map(x=>x.id)
  const caret = active && ['search','text','url','tel','password'].includes(active.type)?[active.selectionStart,active.selectionEnd]:null
  const preserve = active?.value
  node.innerHTML=html
  markup.set(node,html)
  symbols(node)
  if (scroll) {const next=node.querySelector('.listtime'); if(next)next.scrollTop=scroll}
  for (const key of expanded) {const details=node.querySelector('#'+CSS.escape(key));if(details)details.open=true}
  if(active) {
    const next = id?node.querySelector('#'+CSS.escape(id)):key?node.querySelector('[data-star="'+CSS.escape(key)+'"]'):
      disclosure?node.querySelector('#'+CSS.escape(disclosure)+' > summary'):null
    if (next) {
      if (caret) {next.value=preserve;next.setSelectionRange(...caret)}
      next.focus({preventScroll:true})
    }
  }
}
const announce = message => { by('ns-announce').textContent=message }
function toast(message,kind='info') {
  if (modal.open && by('ns-modal-message')) {
    const box=by('ns-modal-message');box.hidden=false;box.textContent=message;return
  }
  showToast(message,kind)
}
let dialogOwner, dialogExit, modalBusy=false
// Release focus and cancel searches immediately. Only the inert pixels of
// the directory remain for the exit. Reopening interrupts the old exit.
let directoryExit=null
function leaveDirectory(){
  const animation=modal.getAnimations().find(a=>a.animationName==='ivStarfold')
  const finish=()=>{
    if(directoryExit!==finish)return
    clearTimeout(timer)
    directoryExit=null
    delete modal.dataset.leaving
    modal.removeAttribute('aria-hidden')
    for(const key of ['transform','opacity','filter'])modal.style.removeProperty('--from-'+key)
    modal.inert=false
    if(!modal.open)modal.replaceChildren()
  }
  const timer=setTimeout(finish,260)
  directoryExit=finish
  if(animation)animation.finished.then(finish,finish)
  else finish()
}
function dismiss(restore=true,animate=restore) {
  if (!modal.open || modalBusy) return false
  const leaving=animate && modal.matches('.directory') && !reduce() && !document.hidden && modal.getAnimations
  if(leaving){
    const style=getComputedStyle(modal)
    for(const key of ['transform','opacity','filter'])modal.style.setProperty('--from-'+key,style[key])
    modal.dataset.leaving=''
  }
  const trigger=dialogOwner
  const onExit=dialogExit
  dialogExit=dialogOwner=null
  modal.close()
  modal.onkeydown=null
  if(leaving){
    // The exit animation is decorative. Do not announce the old directory
    // next to the controls of the page it has just opened.
    modal.inert=true
    modal.setAttribute('aria-hidden','true')
    leaveDirectory()
  }
  else modal.replaceChildren()
  onExit?.()
  if(restore){
    // A polling refresh can replace the opener while the dialog is active.
    const controls=trigger?.id==='incident-controls'?by('incident-controls'):null
    const replacement=controls && controls.dataset.workloadId===trigger.dataset.workloadId?controls:null
    const opener=trigger?.dataset.star
    const peer=['pick-workload','controls','toggle-focus','model-report'].includes(opener)?[...document.querySelectorAll('[data-star="'+opener+'"]')].find(el=>el.getClientRects().length):null
    const target=[trigger,replacement,peer,by('work-view-title'),by('star-detail-title'),by('desk-focus-title')].find(el=>el?.isConnected&&el.getClientRects().length)
    ;(target||page).focus({preventScroll:true})
  }
  return true
}
function sheet(title,html,{kind='narrow',lead='',focus='',exit=null,trigger=document.activeElement}={}) {
  if(modalBusy)return
  directoryExit?.()
  hideWorkHint()
  if(modal.open){trigger=dialogOwner;dismiss(false)}
  window.ivCloseUserMenu?.()
  window.ivCloseFleetMenu?.()
  dialogExit=exit;dialogOwner=trigger
  modal.className=kind
  modal.innerHTML=`<header class="sheethead"><div>${lead?'<div class="eyebrow">'+e(lead)+'</div>':''}<h2 id="ns-modal-title">${e(title)}</h2></div>
     ${btn('','close','x','icon plain','aria-label="Close dialog"')}</header>
     <div class="sheetcontent">${html}<p hidden id="ns-modal-message" class="note warn mt" role="alert"></p></div>`
  symbols(modal)
  modal.showModal()
  ;(focus&&modal.querySelector(focus)||modal.querySelector('button'))?.focus({preventScroll:true})
  modal.scrollTop=0
}
function busy(active) {
  modalBusy=active
  for (const control of modal.querySelectorAll('button,input,select')) {
    if (active&&!control.disabled) {control.dataset.starBusy='';control.disabled=true}
    else if (!active&&control.hasAttribute('data-star-busy')) {control.disabled=false;delete control.dataset.starBusy}
  }
  modal.setAttribute('aria-busy',String(active))
}
modal.addEventListener('cancel',event=>{event.preventDefault();dismiss()})
modal.addEventListener('click',event=>{
  if (event.target!==modal || modalBusy || modal.matches('.draft'))return
  const b=modal.getBoundingClientRect()
  if (event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom) dismiss()
})
let version=0, latest={}, fleetData=null, records=null, ledger=null, selectedEvent='', selectedRequest='', activeView=''
let toMap=false, mapVisible=false, restoredScroll=null, restoring=false
let refreshError='', detailError='', activityError=''
let sourcePage=1, routePage=1, incidentLimit=5
let inFlight=null, readTimer=null, readNow=0, selectionToken='', recentlyRendered=''
const onOverview = () => activeView==='overview' && permitted('overview')
const identity = () => JSON.stringify([ws.revision,scope().kind,scope().id,scope().hostId,scope().ids,scope().hostIds])
const emptyList = () => ({items:[],has_more:false})
function apiError(status,msg) {
  const error = Error(msg||'The workspace API returned HTTP '+status+'.')
  error.status=status
  return error
}
async function readApi(path,signal,priority='auto') {
  const issuingWorkspace=ws
  const response = await fetch('/client/api/'+path,{priority,signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000),
    credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'}})
  const payload = await response.json().catch(()=>null)
  if(issuingWorkspace!==ws || !current())throw new DOMException('Authorization changed','AbortError')
  if(response.status===401&&current())pauseDashboardForAccess(401)
  if (!response.ok || !payload || typeof payload!=='object' || Array.isArray(payload)) throw apiError(response.status,clean(payload?.error))
  if (!operating())throw new DOMException('Authorization changed','AbortError')
  return payload
}
function refreshLater(delay) {
  clearTimeout(readTimer)
  if (!document.hidden && operating() && (onOverview()||activeView==='remediation'||activeView==='incidents'))readTimer=setTimeout(refresh,delay)
}
const reduce = () => document.documentElement.dataset.reducedMotion==='true' || matchMedia('(prefers-reduced-motion:reduce)').matches
// Inventory and request evidence belong to the views that load them.
// Offline and access changes still apply to the whole workspace.
let workspaceOffline=navigator.onLine===false, connectivityEpoch=0
function readsFleet() {
  return activeView==='overview'||activeView==='incidents'
}
function fleetWarning() {
  if(!operating())return
  if(workspaceOffline)return warn('Connection lost. Showing the last received reports. Check original receipts before retrying.')
  warn(readsFleet() ? [refreshError,detailError].filter(Boolean).join(' ') : '',readsFleet()&&allowed('workspace.read'))
}
function warn(message,retry=false) {
  const target=by('star-error')
  let region=by('star-feedback')
  if(!region){
    region=document.createElement('div')
    region.id='star-feedback';region.className='star'
    page.prepend(region)
  }
  if(target.parentElement!==region)region.append(target)
  region.hidden=!message
  target.hidden=!message
  const control=message&&retry ? plain('Refresh','refresh','rotate-cw') : ''
  draw(target,message?`<span>${e(message)}</span>${control}`:'')
}
function inaccessible() {
  showConnection(null)
  motion.reset()
  stopActivity()
  ++version
  clearTimeout(readTimer)
  inFlight?.abort()
  inFlight=null
  records=fleetData=ledger=null
  latest={}
  workReturn=null
  clearFocusState()
  directoryExit?.();busy(false);dismiss(false)
  for(const id of ['star-incidents','star-history','star-lens','star-chart','star-list','star-servers','star-description','star-snapshot','star-extra','star-context','star-scale','star-totals','star-agent-body','star-incident-list']){
    const node=by(id);if(node){markup.delete(node);node.replaceChildren()}
  }
  by('ns-progress').hidden=true
  by('star-surface').hidden=true;by('star-lens').hidden=true
  by('star-heading').hidden=true;by('star-empty').hidden=true
  by('star-context').hidden=true
  if(by('star-scale'))by('star-scale').hidden=true
  sourcePage=routePage=1;incidentLimit=5
  warn('Workspace access changed. Refresh or choose an authorized workspace.')
}

// motion
// A navigation owns exactly one entrance per region. The two overview reads
// can finish in either order. Polling and re-rendering never arm a new entrance.
const motion=(()=>{
  const running=new Set(),pending=new Set()
  const preference=matchMedia('(prefers-reduced-motion:reduce)')
  function cancel(){
    for(const animation of running)animation.cancel()
    running.clear()
  }
  preference.addEventListener('change',cancel)
  window.addEventListener('infraveil:themechange',()=>{if(reduce())cancel()})
  // A transform can change the containing block of a popup. End an entrance
  // on interaction before the control positions its menu or reads geometry.
  function finishEntry(event){
    for(const animation of running)
      if(animation.effect.target?.contains(event.target))animation.cancel()
  }
  document.addEventListener('click',finishEntry,true)
  document.addEventListener('keydown',finishEntry,true)
  function play(node,frames,duration,easing){
    if(!node?.animate||reduce()||document.hidden)return
    const animation=node.animate(frames,{duration,easing})
    running.add(animation)
    animation.onfinish=animation.oncancel=()=>running.delete(animation)
  }
  function arrive(node,local=false){
    if(node?.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable]'))return
    play(node,[
      {transform:local?'translateY(4px)':'translateY(5px)',opacity:local ? .35 : .36,filter:'blur(4px)'},
      {transform:'none',opacity:1,filter:'blur(0)'}
    ],local?230:300,local?'ease-out':'cubic-bezier(.15,.7,.27,1)')
  }
  function reset(){
    cancel()
    pending.clear()
    for(const box of home.querySelectorAll('[data-ns-waiting]')){
      box.removeAttribute('data-ns-waiting')
      box.setAttribute('aria-busy','false')
    }
  }
  function begin(){
    reset()
    if(activeView!=='overview'){
      arrive(page.querySelector('.ns-page-heading'))
      arrive(by('view-'+activeView))
      return
    }
    if(mapVisible){arrive(home);return}
    if(isFleetPage()){
      arrive(by('star-heading'))
      for(const key of ['servers','workloads','chart'])pending.add(key)
    }else pending.add('lens')
    ready()
  }
  function ready(){
    if(!pending.size||!onOverview()||mapVisible)return
    for(const key of pending){
      const box=by('star-'+key)
      const waiting=key==='lens'?!fleetData&&!records&&!refreshError&&!detailError:
        key==='chart'?awaitingRequests():
        !fleetData&&!refreshError&&!(key==='workloads'&&Array.isArray(latest.quickStatus?.overview?.rows))
      box.toggleAttribute('data-ns-waiting',waiting)
      box.setAttribute('aria-busy',String(waiting))
      if(waiting)continue
      pending.delete(key)
      // Loaded copy and all controls are already present and operable.
      // Keep reports of failed reads and alerts immediately sharp.
      if(refreshError||detailError)continue
      if(!box.querySelector('.alertbar'))arrive(box)
      if(key==='servers')arrive(by('star-history'))
      for(const meter of box.querySelectorAll('.track i'))
        play(meter,[{transformOrigin:'left',transform:'scaleX(0)'},{transformOrigin:'left',transform:'scaleX(1)'}],600,'ease')
      for(const line of box.querySelectorAll('.chartline'))
        play(line,{strokeDasharray:['1','1'],strokeDashoffset:['1','0']},800,'cubic-bezier(.19,.7,.15,1)')
      // Trace the recorded route once. A replaced row on the next poll
      // must not imply another request just passed through the gateway.
      for(const marker of box.querySelectorAll('.wire i')){
        if(marker.getClientRects().length)play(marker,[
          {left:'2%',opacity:0},{opacity:1,offset:.22},{opacity:1,offset:.79},{left:'92%',opacity:0}
        ],3000,'linear')
      }
    }
  }
  return {begin,ready,reset,local:node=>arrive(node,true)}
})()

// theme-contrast
// Preserve the user's palette in storage. Adjust only presentation roles
// where a chosen text color disappears against its actual surface.
function surfaceContrast(config) {
  const tokens=config?.tokens
  if(!tokens)return
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  const blend=(fg,bg,amount)=>fg.map((n,i)=>Math.round(n*amount+bg[i]*(1-amount)))
  const over=(hex,base)=>blend(rgb(hex),base,hex.length===9?parseInt(hex.slice(7,9),16)/255:1)
  const luminance=channels=>channels.map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0)
  const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05)
  // A minimally compliant gray on every label loses the distinction between
  // headings and supporting text. Restore that hierarchy on mixed palettes.
  // Reserve some headroom for the alert tint and translucent hover surfaces.
  const levels={ink:[7,13.5],sub:[6,8.5],dim:[5,5.9],blue:[5.3,7],green:[5.2,7.5],amber:[5.2,7.5],
    red:[5.2,7.4],ring:[3.4,5.8],edge:[3.15,3.5]}
  function legible(fg,bg,role){
    const initial=over(fg,bg),light=[255,255,255],dark=[0,0,0]
    const [minimum,preferred]=levels[role]
    if(ratio(initial,bg)>=minimum)return fg
    const choice=ratio(light,bg)>ratio(dark,bg)?light:dark
    const target=Math.min(preferred,ratio(choice,bg))
    for(let i=1;i<=64;i++) {
      const test=blend(choice,initial,i/64)
      if (ratio(test,bg)>=target)return 'rgb('+test.join(',')+')'
    }
    return 'rgb('+choice.join(',')+')'
  }
  const root=document.body,base=tokens.page
  const bg=over(base,config.mode==='light'?[255,255,255]:[0,0,0])
  const panel=over(tokens.panel,bg)
  const roles={ink:'text',sub:'mutedText',dim:'subtleText',blue:'info',green:'healthy',red:'critical',amber:'warning',ring:'focus',edge:'inputBorder'}
  const classic=document.documentElement.hasAttribute('data-northstar-black')
  for (const [name,source] of Object.entries(roles)) {
    const key='--star-page-'+name
    const inner='--star-panel-'+name
    if(classic){root.style.removeProperty(key);root.style.removeProperty(inner);continue}
    root.style.setProperty(key,legible(tokens[source],bg,name))
    root.style.setProperty(inner,legible(tokens[source],panel,name))
  }
  root.dataset.starLightLogo=String(luminance(bg)>.38)
  root.dataset.starMixedTheme=String((luminance(bg)>.185)!==(luminance(panel)>.185))
  const help=document.getElementById('iv-color-help')
  if(help&&!document.getElementById('star-color-note')){
    const note=document.createElement('p')
    note.id='star-color-note'
    note.textContent='Your selected colors stay saved. Text and focus adjust for readability on the canvas and panels.'
    help.after(note)
  }
}
window.addEventListener('infraveil:themechange',event=>surfaceContrast(event.detail))

// navigation
// One source for Browse, shortcuts and search. Only authorized entries are
// copied out of the inert template. Search results never duplicate a nav ID.
const directorySource=by('ns-destinations').content
const pageControls=new Map()
function directoryGroups(section){
  return [...directorySource.querySelectorAll('[data-menu="'+section+'"]')].map(group=>[
    group.getAttribute('aria-label'),
    [...group.querySelectorAll('button[data-entry]')].map(control=>{
      const key=control.dataset.star.slice(3)
      pageControls.set(key,control)
      return [key,control.textContent,control.dataset.icon,control.dataset.terms]
    })
  ])
}
const primary=directoryGroups('primary'),more=directoryGroups('more')
const specials = {'fleet-summary':'overview',map:'overview',layout:'overview',authentication:'auth-settings',appearance:'auth-settings',trust:'auth-settings',
  activity:'remediation',workspaces:'docs',tour:'docs'}
function availableItem(key) {
  return permitted(specials[key]||key) && (key!=='trust'||allowed('audit.read'))
}
// Account, billing and MCP tools share their underlying view. Resolve the
// visible panel after routing, including when Back restores a local tab.
function currentDestination() {
  if(activeView==='overview'&&mapVisible)return 'map'
  if(activeView==='remediation'&&activityTab)return 'activity'
  if(activeView==='billing'){
    const tab=by('view-billing')?.querySelector('[data-iv-local-key].active')?.dataset.ivLocalKey
    if(tab==='usage')return 'usage'
    if(tab==='capacity')return 'scale'
  }
  if(activeView==='auth-settings'){
    const tab=by('view-auth-settings')?.querySelector('[data-settings-key].active')?.dataset.settingsKey
    if(tab&&specials[tab]==='auth-settings')return tab
  }
  return activeView
}
function identifyDestination() {
  if(!current()||!permitted(activeView))return
  const key=currentDestination()
  const heading=page.querySelector('.ns-page-heading .ns-current')
  const label=workloadLinks.get(key)?.[1]||by('page-title')?.textContent||'Workspace'
  if(heading&&heading.textContent!==label)heading.textContent=label
  // Keep related-view tabs aligned with the signed Browse directory.
  for(const tab of page.querySelectorAll('.ns-tabs [data-destination]')){
    const id=tab.dataset.destination
    if(['app-logs','console','network','internal-network','gateway-routes','pipeline-logs'].includes(id)&&tab.textContent!==workLabel(id))tab.textContent=workLabel(id)
  }
  const title=isWorkloadPage(activeView)?label+' · '+(activeView==='editor'?contractLabel():scope().label):
    activeView==='overview'&&scope().kind==='agent'&&!mapVisible?(fleetPanel?'Fleet overview':'Overview')+' · '+scope().label:label
  document.title=title+' · North Star'
}
page.addEventListener('click',event=>{
  if(event.target.closest('#view-billing [data-iv-local-key],#view-auth-settings [data-settings-key],#star-agent .activity-nav button'))
    requestAnimationFrame(identifyDestination)
})
function focusDestination(view) {
  if(view!==activeView||!permitted(view)||document.querySelector('dialog[open],#iv-fleet-context-menu:not([hidden])'))return
  // The destination may already have received keyboard or pointer focus
  // while layout settled. Never steal it for the delayed heading transition.
  if(document.activeElement?.closest?.('.view-section.active button, .view-section.active :is(input,select,textarea,summary),#user-menu'))return
  if(view==='security'&&document.activeElement===by('ga-heading'))return
  const target=view==='overview'?(by('star-heading').hidden?by('star-detail-title'):by('desk-focus-title')):
    by('work-view-title')||page.querySelector('.ns-page-heading:not([hidden]) .ns-current')
  if(target){target.tabIndex=-1;target.focus({preventScroll:true})}
}
function locationFromUrl() {
  const url=new URL(location.href)
  const request=url.searchParams.get('request')||''
  return {request:/^[\w.:-]{1,200}$/.test(request)?request:'',map:url.searchParams.get('panel')==='map'||url.hash==='#operations-fleet-navigator',listing:url.searchParams.get('panel')==='fleet'}
}
let nextLocation, visited=false, wakeActivity=false, savedFilters={}, workReturn=null, incidentExitScroll=0
function remember() {
  if (!history.state?.desk || restoring)return
  const banner=by('operator-advice-notice')
  history.replaceState({...history.state,northStar:{owner,selectedEvent,selectedRequest,mapVisible,
    traffic:activeView==='network'?window.ivGatewayVisit?.remember(identity(),history.state?.northStar?.traffic):null,
    expandedCase:by('star-lens')?.querySelector('.incident-disclosure[open]')?.id||'',
    observation:banner&&!banner.hidden?banner.dataset.observation:'',sourcePage,routePage,incidentLimit,
    filterVisible:!by('star-filter').hidden,scroll:page.scrollTop}},'')
}
function restore(entry) {
  if (entry?.northStar?.owner!==owner)return
  const saved=entry.northStar
  window.ivDesk.restoreAdvice(saved.observation)
  if(activeView==='incidents'&&Number.isSafeInteger(saved.sourcePage)&&saved.sourcePage>0){
    sourcePage=saved.sourcePage;routePage=Number.isSafeInteger(saved.routePage)&&saved.routePage>0?saved.routePage:1
    incidentLimit=Number.isSafeInteger(saved.incidentLimit)?Math.max(5,Math.min(50,saved.incidentLimit)):5;refresh(true)
  }
  selectedEvent=String(saved.selectedEvent||'')
  by('star-filter').hidden=!saved.filterVisible
  const toggle=home.querySelector('[data-star="filter"]')
  toggle?.setAttribute('aria-expanded',String(!!saved.filterVisible))
  restoredScroll=Number(saved.scroll)||0
  render()
}
function destination(url,name) {
  if(name!=='trust-receipts')url.searchParams.delete('operation')
  if(name==='remediation' && activityTab)url.searchParams.set('panel','activity')
  else if(name==='overview' && mapVisible)url.searchParams.set('panel','map')
  else if(name==='overview' && fleetPanel)url.searchParams.set('panel','fleet')
  else url.searchParams.delete('panel')
  if(selectedRequest && scope().kind==='agent' && (name!=='network'||matchesOriginal(originalRequest)))url.searchParams.set('request',selectedRequest)
  else if(name!=='network'||!waitingForWorkload)url.searchParams.delete('request')
  if(url.hash==='#operations-fleet-navigator')url.hash=''
}
function renderContext() {
  const target=by('star-context')
  if (!target)return
  renderFocus()
  const s=scope()
  const show=activeView!=='overview'&&operating()&&allowed('workspace.read')&&permitted('overview')
  target.hidden=!show
  const scoped=show&&isWorkloadPage(activeView)
  target.toggleAttribute('data-work-header',scoped)
  const heading=page.querySelector('.ns-page-heading')
  if(heading)heading.hidden=activeView==='overview'||scoped
  if(!show){draw(target,'');return}
  draw(target,scoped?workContext(s):otherContext(s))
}
function viewChanged(name,historyNavigation) {
  const firstVisit=!visited,prior=identity(), historyEntry=history.state?.northStar
  const stale=historyEntry && historyEntry.owner!==owner
  const next = nextLocation||(!visited||historyNavigation?locationFromUrl():null)
  const enteringSecurity=name==='security'&&(firstVisit||name!==activeView)
  const changed=name!==activeView || prior!==selectionToken || !!nextLocation
  const resourceChanged=prior!==selectionToken
  if(resourceChanged||historyNavigation||nextLocation)workReturn=null
  else if(onOverview()&&name!=='overview'&&!mapVisible&&selectedRequest&&scope().kind==='agent'){
    // The destination has already replaced the layout here. Its clamped
    // scroll position doesn't describe the incident that was just closed.
    workReturn={token:prior,request:selectedRequest,expanded:!!by('star-lens')?.querySelector('.incident-disclosure[open]'),scroll:incidentExitScroll}
  }
  incidentExitScroll=0
  if(resourceChanged||name!=='incidents'){sourcePage=routePage=1;incidentLimit=5}
  restoring=historyNavigation
  const tests=by('app-response-tests')
  if(tests)tests.hidden=name!=='reliability'||scope().kind!=='agent'||!scope().hostId||!allowed('logs.read')
  const gatewayTests=by('network-response-tests')
  if(gatewayTests)gatewayTests.hidden=name!=='network'||scope().kind!=='agent'||!scope().hostId||!allowed('logs.read')
  visited=true;activeView=name;selectionToken=prior
  if (next||resourceChanged) {
    selectedRequest=scope().kind==='agent' && !stale ? next?.request||'' : ''
    selectedEvent=historyNavigation&&!stale?historyEntry?.selectedEvent||'':''
  }
  mapVisible=name==='overview' && !!next?.map
  if(name!=='overview')mapVisible=false
  fleetPanel=name==='overview'&&scope().kind==='agent'&&!mapVisible&&(next?!!next.listing:fleetPanel)
  if(fleetPanel)selectedRequest=selectedEvent=''
  if(name==='overview'&&next&&!historyNavigation)previousCase=null
  nextLocation=null
  if(firstVisit && !fleetPanel && scope().kind==='agent' && !selectedRequest)selectedRequest=locationFromUrl().request
  enterRequests({initial:firstVisit,historyNavigation,changed,stale,saved:historyEntry})
  if(name==='remediation') {
    activityNavigation(wakeActivity || (firstVisit||historyNavigation) && new URL(location.href).searchParams.get('panel')==='activity')
    wakeActivity=false
  }else stopActivity()
  // Reload, history and local tab navigation do not go through Browse.
  // Reuse the same draft check and revision-bound policy reader on entry.
  // Polling and changes to the independent assessment filter never retarget it.
  if(enteringSecurity&&permitted(name)){
    window.ivFocusPolicy?.()
  }
  if (changed) {
    hideWorkHint()
    ++version;inFlight?.abort();inFlight=null
    if(resourceChanged||name==='overview') {
      checkingAgents.clear();checkingHosts.clear()
      fleetData=records=null
      detailError=refreshError=''
    }
    clearTimeout(readTimer)
    if(modal.open&&!modalBusy)dismiss(false)
    if(!historyNavigation){
      page.scrollTop=0
      restoredScroll=name==='overview'&&workReturn?.revisit&&workReturn.token===prior&&workReturn.request===selectedRequest?workReturn.scroll:null
    }
    if(!checkingTarget)by('ns-progress').hidden=true
  }
  renderContext()
  render()
  if(changed)motion.begin()
  if(name==='incidents'||name==='remediation') refresh()
  if(name==='overview')refreshLater(0)
  // The original section renderer runs immediately after this callback.
  queueMicrotask(identifyDestination)
  exploration.changed()
  if (changed)requestAnimationFrame(()=>{
    if(!firstVisit&&!historyNavigation)focusDestination(name)
    if (activeView==='overview'&&mapVisible)window.dispatchEvent(new Event('resize'))
  })
  restoring=false
}
function toScope(kind,id,label,host,view='overview',request='',map=false,listing=false) {
  if (!permitted(view))return toast('Your current access does not include this destination.','error')
  dismiss(false)
  nextLocation={request,map,listing}
  window.ivDesk.openScope(kind,id,label,host,view)
  nextLocation=null
}
function openMap() {
  if(!permitted('overview'))return
  mapPage=1
  const selected=scope()
  if(selected.kind==='selection'){nextLocation={map:true};switchView('overview')}
  else toScope(selected.kind,selected.id||'',selected.label,selected.hostId,'overview','',true)
  requestAnimationFrame(()=>{
    if(!mapVisible||!onOverview())return
    if(matchMedia('(pointer:coarse)').matches)by('star-detail-title')?.focus({preventScroll:true})
    else by('iv-fleet-search')?.focus({preventScroll:true})
  })
}
function go(view) {
  if(!availableItem(view))return toast('This destination is unavailable with your current access.','error')
  if(modal.open)dismiss(false)
  if (view==='map')return openMap()
  if (view==='fleet-summary')return openFleetSummary()
  if(view==='workspaces')return openWorkspaceChooser()
  if(view==='tour')return openTour()
  if(view==='layout')return customize()
  if(view==='editor')return chooseContract()
  if(view==='overview')return openFleetOverview()
  if(view==='activity')wakeActivity=true
  const previous=activeView
  window.switchView(specials[view]||view)
  if (['auth-settings','authentication','appearance','trust'].includes(view)) {
    const section=view==='auth-settings'?'account':view
    const control=page.querySelector('#view-auth-settings [data-settings-key="'+section+'"]')
    if(control)control.click()
    else if(section!=='account')toast('Account sections are still loading. Try the section again after the account is ready.')
  }
  if(view==='trust-receipts')operationDestination('activity')
  if(previous===activeView&&currentDestination()===view){
    page.scrollTop=0
    requestAnimationFrame(()=>{if(currentDestination()===view)focusDestination(previous)})
  }
}
function openTour() {
  if (APP_CONFIG.demo_mode && window.ivNorthStarGuide) return window.ivNorthStarGuide.open()
  if(window.ivWorkspaceTour?.open)window.ivWorkspaceTour.open()
  else if(permitted('docs'))go('docs')
}
function openCase(agent,request,host,name) {
  if(!agent||!request)return toast('No request identifier was supplied for this observation.','error')
  toScope('agent',agent,name||agent,host,'overview',request)
}
let directorySearch=null, directoryCount=0
const directoryRows = () => [...modal.querySelectorAll('button[data-entry]')].filter(el=>el.getClientRects().length)
function directoryWorkloads() {
  if(!permitted('overview'))return []
  const s=scope()
  const quick=latest.quickStatus?.overview||latest.lastStatus?.overview
  const rows=s.kind==='fleet'&&fleetData?.agents?.items?list(fleetData.agents.items):list(quick?.rows)
  const focused=s.kind==='agent'?selectedAgent():null
  const unique=new Map()
  for(const agent of [focused,...rows,...list(fleetData?.agents?.items)]){
    if(!agent?.agent_id||unique.has(agent.agent_id))continue
    unique.set(agent.agent_id,agent)
  }
  return [...unique.values()].slice(0,5)
}
function quickLinks(rows,emptyLabel='No workloads registered') {
  const selected=dashboardFocus||fleetTarget()
  if(!rows.length)return `<p class="dir-empty">${e(emptyLabel)}</p>`
  return rows.map(a=>{
    const state=health(a),title=a.name||a.agent_id
    const focus=selected.kind==='agent'&&a.agent_id===selected.id
    const symbol=a.runtime_status?.payload_mode==='external-process'?'scan-eye':a.runtime_status?.gateway_alive?'app-window':'box'
    return `<button type="button" data-entry data-star="${e(actionKey('agent',a.agent_id,a.launcher_host_id,title))}" class="shortcut"
      ${focus?'aria-current="true"':''} aria-label="${e(title+' · '+state.label+(focus?' · Focused workload':''))}">
      ${icon(symbol)}<span class="named">${e(title)}</span>${dot(state.color)}</button>`
  }).join('')
}
async function fetchDirectoryWorkloads(host,controller) {
  const visible=()=>host.isConnected && modal.open && !controller.signal.aborted && permitted('overview')
  try {
    const data=await window.ivDesk.resources('agents',{kind:'fleet'},'',5,AbortSignal.any([controller.signal,AbortSignal.timeout(7000)]),'attention')
    if(!visible())return
    const rows=data?.agents?.items
    if(!Array.isArray(rows))throw Error('Inventory response missing')
    draw(host,quickLinks(rows.filter(a=>!!a.agent_id).slice(0,5)))
  }catch{
    if(visible())draw(host,quickLinks([],'Workload shortcuts unavailable. Open Workloads to check inventory.'))
  }finally{if(visible())host.setAttribute('aria-busy','false')}
}
function directory() {
  if(!current())return
  const groups=[...primary,...more].map(([label,items])=>[label,items.filter(([id])=>availableItem(id))]).filter(([,rows])=>rows.length)
  const destination=currentDestination()
  const item = ([id,label,ic],detail='') => {
    const button=pageControls.get(id).cloneNode(true)
    if(detail){button.removeAttribute('id');button.className='quickopt'}
    if(id===destination)button.setAttribute('aria-current','page')
    button.insertAdjacentHTML('afterbegin',icon(ic))
    button.insertAdjacentHTML('beforeend',detail?'<small>'+e(detail)+'</small>':icon('arrow-up-right',14,'last'))
    return button.outerHTML
  }
  const columns = rows => `<div class="dircolumns">${rows.map(([category,entries])=>`<section><h3 class="eyebrow">${e(category)}</h3>${entries.map(entry=>item(entry)).join('')}</section>`).join('')}</div>`
  const suggested=directoryWorkloads(),quickRequest=new AbortController()
  const shortcuts=permitted('overview')?`<div class="dirheads"><h3 class="eyebrow">Open an app</h3>${arrow('Manage apps','go:deployments')}</div>
    <div class="favapps" id="star-quicklinks" aria-label="Workload shortcuts" aria-busy="${!suggested.length}">
      ${suggested.length?quickLinks(suggested):'<p class="dir-empty" role="status">Reading workloads…</p>'}
    </div>`:''
  const first=groups.filter(([key])=>primary.some(([title])=>key===title))
  const other=groups.filter(([key])=>!primary.some(([title])=>key===title))
  const direct=first.length?['internal-network','editor'].flatMap(key=>other.flatMap(([,items])=>items.filter(([id])=>key===id))):[]
  const secondary=other.map(([label,rows])=>[label,rows.filter(entry=>!direct.includes(entry))]).filter(([,rows])=>rows.length)
  const twoPages=first.length>0 && secondary.length>0
  const moreTools=twoPages?`<button type="button" class="diropt more-tools" data-entry data-star="directory-more"
    aria-controls="ns-directory-more" aria-expanded="false">${icon('layout-grid')}<span>More tools</span>${icon('arrow-right')}</button>`:''
  sheet('Browse workspace',`<label class="quicksearch">${icon('search',19)}<span class="sr">Search destinations and resources</span><input id="star-search" type="search" placeholder="Find a destination…" autocomplete="off" aria-controls="ns-matches ns-directory"><button type="button" class="btn icon mini plain clear" aria-label="Clear search" data-star="clear-search" hidden>${icon('x')}</button><kbd>Esc</kbd></label>
    ${focusStatus(true)}
    <div id="ns-directory">
      <div id="ns-directory-main">${shortcuts}${columns(first.length?first:secondary)}</div>
      ${twoPages?`<div id="ns-directory-more" hidden>${columns(secondary)}</div>`:''}
      ${direct.length||twoPages?`<div class="dirbottom">${direct.map(entry=>item(entry)).join('')}${moreTools}</div>`:''}
    </div>
    <div id="ns-matches" hidden><div class="eyebrow" id="star-result-status" role="status"></div><div class="searchlist"><div id="star-pages"></div><div id="star-resources"></div></div></div>
    <div class="searchfooter"><span><kbd>↑</kbd><kbd>↓</kbd> Move</span><span><kbd>Enter</kbd> Open</span><span>${e(workspace)} · ${e(ws.context.role)}</span></div>`,
    {kind:'directory',focus:'#star-search',exit(){quickRequest.abort();directorySearch?.abort();++directoryCount}})
  const input=by('star-search')
  const links=by('star-quicklinks')
  if(links&&!suggested.length)void fetchDirectoryWorkloads(links,quickRequest)
  const moreButton=modal.querySelector('[data-star="directory-more"]')
  function changePage(showMore,focus=false){
    if(!moreButton)return
    const page=by(showMore?'ns-directory-more':'ns-directory-main')
    by('ns-directory-main').hidden=showMore
    by('ns-directory-more').hidden=!showMore
    moreButton.setAttribute('aria-expanded',String(showMore))
    moreButton.querySelector('span').textContent=showMore?'Back to fleet tools':'More tools'
    by('ns-modal-title').textContent=showMore?'More workspace tools':'Browse workspace'
    by('ns-directory').scrollTop=0
    page.scrollTop=0
    if(focus)motion.local(page)
    if(focus)(page.querySelector('button[data-entry]')||input).focus({preventScroll:true})
  }
  moreButton?.addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation()
    changePage(moreButton.getAttribute('aria-expanded')!=='true',true)
  })
  input.addEventListener('input',async()=>{
    const q=input.value.trim().toLowerCase(),seq=++directoryCount
    directorySearch?.abort()
    by('ns-directory').hidden=!!q
    by('ns-matches').hidden=!q
    modal.querySelector('.clear').hidden=!q
    if (!q){modal.scrollTop=0;changePage(false);by('ns-directory').scrollTop=0;return}
    by('ns-matches').scrollTop=0
    const hits = groups.flatMap(([category,entries])=>entries.filter(fields=>q.split(/\s+/).every(term=>[category,...fields].join(' ').toLowerCase().includes(term))).map(entry=>[entry,category]))
    draw(by('star-pages'),hits.map(([entry,category])=>item(entry,category)).join(''))
    draw(by('star-resources'),'')
    const message=by('star-result-status')
    message.textContent=hits.length?num(hits.length)+' matching destinations':permitted('overview')?'Searching your fleet…':'No matching destinations'
    if(!permitted('overview'))return
    directorySearch=new AbortController()
    try {
      const matches=await window.ivDesk.findResources(q,AbortSignal.any([directorySearch.signal,AbortSignal.timeout(7000)]))
      if (seq!==directoryCount||!modal.open)return
      const rows=matches.map(m=>{
        const action=m.entity?actionKey(m.entity[0],m.entity[1],m.entity[3],m.entity[2]):actionKey('inventory',m.view,q)
        return `<button type="button" class="quickopt" data-entry data-star="${e(action)}">${icon(m.icon||'search')}<span>${e(m.label)}</span><small>${e(m.detail)}</small></button>`
      })
      draw(by('star-resources'),rows.join(''))
      message.textContent=hits.length+rows.length?num(hits.length+rows.length)+' results':'No matches. Try a name, a port or a destination.'
    }catch{
      if(seq===directoryCount&&modal.open)message.textContent='Fleet search unavailable. You can still browse destinations.'
    }
  })
  modal.onkeydown=event=>{
    if(!modal.matches('.directory') || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)return
    // Keep Tab inside Browse even when a browser moves focus to its own
    // chrome after the last search result. Re-read the live results because
    // inventory replies can replace them while the dialog is open.
    if(event.key==='Tab'&&!event.defaultPrevented){
      const active=[...modal.querySelectorAll('button,a[href],input,select,textarea,[tabindex]')].filter(el=>
        el.tabIndex>=0&&!el.matches(':disabled')&&!el.closest('[hidden],[inert]')&&el.getClientRects().length&&
        getComputedStyle(el).visibility!=='hidden')
      const first=active[0],last=active.at(-1)
      const next=event.shiftKey?last:first
      if(next&&(document.activeElement===(event.shiftKey?first:last)||!active.includes(document.activeElement))){
        event.preventDefault()
        next.focus({preventScroll:true})
        next.scrollIntoView({block:'nearest'})
      }
      return
    }
    const rows=directoryRows()
    if(!rows.length)return
    const index=rows.indexOf(document.activeElement)
    if(event.key==='Enter' && document.activeElement===input) {event.preventDefault();rows[0].click();return}
    if(event.key==='ArrowDown'||event.key==='ArrowUp'||(index>=0&&['Home','End'].includes(event.key))) {
      event.preventDefault()
      const next=event.key==='Home'?0:event.key==='End'?rows.length-1:event.key==='ArrowDown'?(index+1)%rows.length:index<1?rows.length-1:index-1
      rows[next].focus({preventScroll:true})
      rows[next].scrollIntoView({block:'nearest'})
    }else if(index>=0&&event.key.length===1&&event.key!==' ') {
      event.preventDefault();input.focus();input.value+=event.key;input.dispatchEvent(new Event('input'))
    }
  }
}
function notifications() {
  const cases=list(records?.items)
  const problems=list(latest.reportedIssues)
  const lines=cases.slice(0,8).map(r=>row(r.name+' · HTTP '+r.status,requestLabel(r)+' · '+stamp(r.observed_at),'activity',actionKey('incident',r.agent_id,r.request_id,r.host_id,r.name))).join('')+
    problems.slice(0,8).map(x=>row(x.name||'Fleet observation',observationLabel(x),'triangle-alert',x.agent_id?actionKey('agent',x.agent_id,x.host_id,x.name):x.host_id?actionKey('launcher',x.host_id,'',x.name):'go:incidents')).join('')
  sheet('Notifications',`${lines||note(refreshError||'No current fleet warnings received. Check incidents for recorded observations.')}
    <div class="footactions">${link('Open incidents','incidents','activity') || ''}${link('Releases','updates','git-branch')}</div>`,{kind:'notifications'})
  return true
}

// workload-navigation
// Focus is the user's explicit default for Browse. The current page still
// owns its exact resource and request, including while an incident is open.
const focusViews=new Set(['overview','app-logs','console','network','internal-network','incidents',
  'pipeline-logs','updates','security','gateway-routes','trust-receipts','deployments'])
if(by('starter-boundary'))focusViews.add('protected-workloads')
const workloadLinks=new Map([...primary,...more].flatMap(([,items])=>items).map(item=>[item[0],item]))
const workLabel=id=>workloadLinks.get(id)?.[1]||'Workspace'
const fleetTarget=()=>({kind:'fleet',id:'',hostId:'',label:'Entire fleet'})
let focusKey='infraveil.northstar.focus.v1.'+owner+'.'+ws.context.role
let dashboardFocus=null,focusSequence=0,fleetPanel=false,previousCase=null,replacingFilter=false
const replacingFocus=()=>replacingFilter
const mayFocus=()=>operating()&&permitted('overview')&&allowed('workspace.read')
const isFleetPage=()=>onOverview()&&!mapVisible&&(scope().kind==='fleet'||fleetPanel)
// The contract editor supplies its own target before it enters the view.
// Changing a reporting filter never retargets an open configuration draft.
function contractLabel(){
  const name=clean(by('editor-target-node')?.textContent)
  const selected=scope()
  return selected.kind==='agent'&&name===selected.id?selected.label||name:name
}
const isWorkloadPage=view=>mayFocus()&&permitted(view)&&(view==='editor'?!!contractLabel():
  view!=='overview'&&focusViews.has(view)&&scope().kind==='agent')
const matchesFocus=s=>!!dashboardFocus&&s.kind==='agent'&&s.id===dashboardFocus.id
const focusMark=on=>`<span class="focus-mark" aria-hidden="true">${on?icon('check',14):''}</span>`
function focusToggle(s){
  if(!mayFocus()||s.kind!=='agent'||!s.id)return ''
  const active=matchesFocus(s)
  const tip=active?'Clear the dashboard filter. Stay on this page.':'Filter logs, requests and other views in Browse to '+s.label+'. Stay on this page.'
  return `<button type="button" class="btn focus-toggle" data-star="toggle-focus" data-workload-id="${e(s.id)}"
    aria-label="Focus on ${e(s.label)}" aria-pressed="${active}" data-work-hint="${e(tip)}">
    ${focusMark(active)}<span>${active?'Focused':'Focus'}</span></button>`
}
function focusChooser(label='Choose app'){
  return btn(label,'pick-workload','crosshair','focus-choose','aria-haspopup="dialog" aria-controls="ns-modal"')
}
function workPath(){
  return `<div class="crumb work-path">${plain('Apps','home','arrow-left')}</div>`
}
function focusStatus(inBrowser=false){
  if(!mayFocus())return ''
  const chosen=dashboardFocus
  if(!chosen)return inBrowser?`<div class="focus-summary"><span class="focus-label">${icon('layers')}Entire fleet</span>${focusChooser()}</div>`:''
  const s=scope()
  const wide=!focusViews.has(activeView)||mapVisible||s.kind==='launcher'||s.kind==='selection'
  const detail=activeView==='editor'?'Editing the contract for '+(contractLabel()||'the selected workload')+'.':
    onOverview()&&s.kind==='launcher'&&!mapVisible?'Server controls apply to '+s.label+'.':
    wide?'This page covers the workspace.':matchesFocus(s)?'':'This page shows '+(s.label||'the entire fleet')+'.'
  const context=!inBrowser&&detail?`<span class="focus-exception">${e(detail)}</span>`:''
  return `<div class="focus-summary">
    <span class="focus-label">${icon('crosshair',18,'blue')}<span>${context?'Browse focus · ':'Focused on '}<b>${e(chosen.label)}</b></span></span>${context}
    <div class="focus-actions">${focusChooser('Change')}${btn('Clear focus','clear-focus','x','plain focus-clear')}</div>
  </div>`
}
function renderFocus(){
  const bar=by('star-focus')
  if(!bar)return
  const show=mayFocus()&&!!dashboardFocus
  bar.hidden=!show
  draw(bar,show?focusStatus():'')
  const button=by('choose-workload')
  if(button)button.hidden=show||!mayFocus()
}
function rememberFocus(target){
  ++focusSequence
  dashboardFocus=target?.kind==='agent'?{kind:'agent',id:target.id,hostId:target.hostId||'',label:target.label||target.id}:null
  // Retain only the ID, in this tab and for this actor. Resolve it against
  // today's authorized inventory after reload, never use a stored display name.
  try{
    if(dashboardFocus)sessionStorage.setItem(focusKey,dashboardFocus.id)
    else sessionStorage.removeItem(focusKey)
  }catch{}
}
function focusStarter(id,host){
  const target=window.ivEvaluation?.starter?.()
  if(!mayFocus()||!ws.context.demo||ws.context.synthetic||!target?.verified||
     !id||!host||target.id!==id||target.hostId!==host)return false
  rememberFocus({kind:'agent',id,hostId:host,label:target.name})
  previousCase=null
  toScope('agent',id,target.name,host)
  renderFocus()
  return true
}
async function restoreFocus(){
  if(!mayFocus())return
  let id
  try{id=sessionStorage.getItem(focusKey)}catch{return}
  if(!id||id.length>160)return
  const sequence=++focusSequence
  try{
    const data=await window.ivDesk.resources('agents',{kind:'agent',id},'',1,AbortSignal.timeout(8000))
    if(sequence!==focusSequence||!mayFocus())return
    const row=list(data.agents?.items).find(a=>a.agent_id===id)
    if(!row){rememberFocus(null);renderContext();return}
    rememberFocus({kind:'agent',id,label:row.name||id,hostId:row.launcher_host_id})
    renderContext()
    if(onOverview()&&!mapVisible&&scope().kind==='agent'&&!fleetPanel)renderDetail(scope())
  }catch{
    if(sequence===focusSequence&&mayFocus())announce('Workload focus could not be restored. Choose the workload again.')
  }
}
function clearFocusState(){
  recentChoices=null
  ++focusSequence;dashboardFocus=null;previousCase=null
  hideWorkHint()
  renderFocus()
}
function workContext(s){
  const editor=activeView==='editor'
  const back=editor&&s.kind!=='agent'?plain('Apps','home','arrow-left'):plain('Back to '+(s.label||'app'),selectedRequest?'case':'work-overview','arrow-left')
  return `<div class="context-line">${back}
    ${!editor&&!matchesFocus(s)?plain('All apps','reset-scope','layers'):''}
  </div><div class="work-name"><h1 tabindex="-1" id="work-view-title">${e(workLabel(activeView))}</h1>
    <span class="context-workload">${icon('box',16)}${e(editor?contractLabel():s.label||s.id)}</span></div>`
}
function otherContext(s){
  const wide=!focusViews.has(activeView)
  const back=s.kind==='agent'?btn('Back to '+s.label,'work-overview','arrow-left','case-return'):
    previousCase?btn('Back to '+previousCase.label,'previous-case','arrow-left','case-return'):
    s.kind!=='fleet'?btn(s.label,'scope','crosshair','scope-place'):''
  const reset=!wide&&s.kind!=='fleet'?plain('Show entire fleet','reset-scope','layers'):''
  const choose=!dashboardFocus&&!wide&&s.kind==='fleet'?focusChooser('Choose app'):''
  return `<div class="context-line">${plain('Apps','home','arrow-left')}${back}
    ${reset}${choose}</div>`
}
function returnToWorkload(revisit=false){
  const s=scope()
  if(!permitted('overview')||s.kind!=='agent'||!s.id)return
  if(onOverview()&&!mapVisible&&!fleetPanel){
    page.scrollTop=0
    by('star-detail-title')?.focus({preventScroll:true})
    return
  }
  previousCase=null
  if(workReturn)workReturn.revisit=revisit
  window.switchView('overview')
}
function openFleetOverview(){
  const target=dashboardFocus||fleetTarget()
  return toScope(target.kind,target.id,target.label,target.hostId,'overview','',false,target.kind==='agent')
}
function browseDestination(view){
  if(!availableItem(view)||!mayFocus())return go(view)
  if(view==='overview')return openFleetOverview()
  if(view==='editor'&&dashboardFocus)return openContract(dashboardFocus.id,dashboardFocus.hostId,dashboardFocus.label)
  if(!focusViews.has(view))return go(view)
  const s=scope()
  const chosen=dashboardFocus||(s.kind==='agent'?fleetTarget():s)
  if(chosen.kind===s.kind&&chosen.id===s.id)return go(view)
  if(onOverview()&&s.kind==='agent'&&!fleetPanel&&!mapVisible&&chosen.kind==='fleet'){
    previousCase={...s,request:selectedRequest}
  }
  return applyWorkload(chosen,view,false)
}
async function applyWorkload(target,view,explicit=true){
  const origin=activeView,token=identity(),sequence=++focusSequence
  if(!mayFocus()||!permitted(view))return
  const overview=view==='overview'
  const inPlace=explicit&&(overview&&!isFleetPage()||!focusViews.has(view))
  if(view==='security'&&!inPlace){
    const id=target.kind==='agent'?target.id:'global'
    const policy=by('sec-scope-select')
    if(!policy||typeof window.ivChoosePolicyTarget!=='function')return toast('Open Security policy again to change workloads.','error')
    await window.ivChoosePolicyTarget(id,target.kind==='agent'?target.label:'Entire workspace',true)
    if(policy.value!==id)return
  }
  if(!mayFocus()||token!==identity()||activeView!==origin||sequence!==focusSequence)return
  if(explicit){
    rememberFocus(target)
    previousCase=null
  }
  if(inPlace||explicit&&target.kind===scope().kind&&target.id===scope().id){
    renderContext()
    if(overview&&!mapVisible&&!fleetPanel&&scope().kind==='agent')renderDetail(scope())
  }else{
    // Changing a filter in place must not create a detour in Back/Forward.
    replacingFilter=explicit&&origin===view
    try{toScope(target.kind,target.id,target.label,target.hostId,view,'',false,overview&&target.kind==='agent')}
    finally{replacingFilter=false}
    if(view==='trust-receipts')operationDestination('activity')
  }
  if(explicit)announce(target.kind==='agent'?'Focused on '+target.label+'. Browse now filters compatible views.':'Focus cleared. Browse now shows the entire fleet.')
  return true
}
async function setWorkloadFocus(target,fromBrowse=false){
  const applied=await applyWorkload(target,activeView)
  if(!applied||modal.open)return
  if(fromBrowse){directory();return}
  const next=onOverview()&&!isFleetPage()?by('star-lens').querySelector('[data-star="toggle-focus"]'):null
  const place=next||by('star-focus').querySelector('[data-star="pick-workload"]')||
    [...page.querySelectorAll('[data-star="pick-workload"]')].find(el=>el.getClientRects().length)
  place?.focus({preventScroll:true})
}

// Remember only names the signed-in operator has already received. Never use
// these choices to establish health, authorize a write or resolve a release.
let recentChoices=null
function rememberInventory(rows){
  if(!mayFocus()||!Array.isArray(rows))return
  const seen=new Map()
  for(const item of rows){
    const {agent_id:id,name,launcher_host_id:host}=item||{}
    if(typeof id==='string'&&id&&typeof name==='string'&&name)
      seen.set(id,{agent_id:id,name,launcher_host_id:host||''})
    if(seen.size===10)break
  }
  recentChoices={account:ws,actor:owner,revision:ws.revision,role:ws.context.role,at:performance.now(),rows:[...seen.values()]}
}
function knownChoices(){
  const c=recentChoices
  return mayFocus()&&c?.account===ws&&c.actor===owner&&c.revision===ws.revision&&c.role===ws.context.role&&
    performance.now()-c.at<30000?c.rows:[]
}
function chooseWorkload(fromBrowse=false){
  if(!mayFocus())return
  const selected=dashboardFocus||fleetTarget(),view=activeView,token=identity()
  const currentSelection=()=>mayFocus()&&token===identity()&&activeView===view
  const choice=(a,id,name,detail)=>{
    const active=a?selected.kind==='agent'&&selected.id===id:selected.kind==='fleet'
    const action=a?actionKey('pick-agent',id,a.launcher_host_id,name):'pick-fleet'
    return `<button type="button" class="item work-choice" data-star="${e(action)}" aria-pressed="${active}">
      ${glyph(a?'box':'layers')}<span class="named"><b>${e(name)}</b><small>${e(detail)}</small></span>
      <span class="chosen">${focusMark(active)}${active?(a?'Focused':'All'):(a?'Focus':'Clear focus')}</span></button>`
  }
  let sequence=0,controller,number=1,timer
  sheet('Choose an app',
    `<div class="work-picker"><p>Use the same app for logs, traffic and settings.</p>
    <label class="find-work"><span>Find an app</span><span>${icon('search',18)}<input id="work-search" type="search" placeholder="App name" autocomplete="off" aria-controls="work-results"></span></label>
    ${choice(null,'','Entire fleet','Show all workloads')}
    <div class="opts" id="work-known" hidden></div>
    <div class="work-count" role="status" id="work-count"></div>
    <div id="work-results" class="opts"></div><div id="work-pages" class="footactions"></div></div>`,
    {kind:'work-switch',lead:dashboardFocus?'Focused on '+selected.label:workspace,focus:'#work-search',exit(){sequence++;controller?.abort();clearTimeout(timer)}})
  const input=by('work-search'),results=by('work-results'),pages=by('work-pages'),count=by('work-count')
  const known=by('work-known')
  function showKnown(items){
    known.hidden=!items.length
    draw(known,items.map(a=>choice(a,a.agent_id,a.name,'Recently listed')).join(''))
  }
  const choices=searchChoices(input,results,pages,'Looking up apps…','.work-choice')
  function valid(){return modal.open && input.isConnected && currentSelection()}
  async function load(){
    const request=++sequence
    controller?.abort()
    controller=new AbortController()
    choices.pending()
    const q=input.value.trim()
    const recent=q||number!==1?[]:knownChoices()
    showKnown(recent)
    const params=new URLSearchParams({scope_kind:'fleet',kinds:'agents',limit:'10',page:String(number),q,sort:q?'match':'name',include_host_names:'1'})
    try{
      const response=await readApi('fleet/resources?'+params,controller.signal,'high')
      if(request!==sequence||!valid())return
      const agents=response.resources?.agents
      if(!Array.isArray(agents?.items)||!agents.page)throw Error('Inventory unavailable')
      if(!q&&number===1)rememberInventory(agents.items)
      const previous=known.contains(document.activeElement)?document.activeElement.dataset.star:''
      showKnown([])
      const total=agents.page.total_items
      count.textContent=validCount(total)?num(total)+(total===1?' app':' apps'):'Apps'
      draw(results,agents.items.filter(a=>a?.agent_id).map(a=>choice(a,a.agent_id,a.name||a.agent_id,
        a.host_label||(a.launcher_host_id?'Assigned server':'Unassigned'))).join('')||
        empty(q?'No matches':'No apps',q?'Try a different name or ID.':'No apps are available in this workspace.'))
      if(agents.page.has_next||agents.page.has_previous)draw(pages,
        plain('Previous','work-prev','chevron-left',agents.page.has_previous?'':'disabled')+`<span>Page ${num(number)}</span>`+
        plain('Next','work-next','chevron-right',agents.page.has_next?'':'disabled'))
      results.scrollTop=0
      if(previous)([...results.querySelectorAll('.work-choice')].find(el=>el.dataset.star===previous)||input).focus({preventScroll:true})
    }catch{
      if(request===sequence&&valid()){
        showKnown([]);count.textContent='Inventory unavailable'
        draw(results,empty('Could not read workloads','Check your connection and try again.',btn('Try again','work-retry','refresh-cw')))
      }
    }finally{if(request===sequence&&valid())choices.settled()}
  }
  input.oninput=()=>{
    controller?.abort();sequence++;clearTimeout(timer);number=1
    count.textContent='';showKnown([]);choices.pending(true)
    timer=setTimeout(load,150)
  }
  modal.querySelector('.work-picker').onclick=event=>{
    const control=event.target.closest('button[data-star]')
    if(!control||control.disabled)return
    event.preventDefault();event.stopPropagation()
    if(!valid()){dismiss();return}
    const [operation,id,host,name]=control.dataset.star.split(':').map(decodeURIComponent)
    if(['work-next','work-prev','work-retry'].includes(operation)){
      number+=operation==='work-next'?1:operation==='work-prev'?-1:0
      input.focus();load();return
    }
    if(operation==='pick-agent'||operation==='pick-fleet'){
      const clear=operation==='pick-fleet'||selected.id===id
      dismiss(false)
      void setWorkloadFocus(clear?fleetTarget():{kind:'agent',id,hostId:host,label:name},fromBrowse)
    }
  }
  modal.onkeydown=event=>{
    if(!valid()||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return
    const rows=[...modal.querySelectorAll('.work-choice')]
    const index=rows.indexOf(document.activeElement)
    if(index<0||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
    event.preventDefault()
    rows[event.key==='Home'?0:event.key==='End'?rows.length-1:event.key==='ArrowDown'?(index+1)%rows.length:(index+rows.length-1)%rows.length].focus()
  }
  load()
}

// workload-tools
// A process restart always runs through the existing review and approval flow.
function restartChoice(agent,r,name,service){
  if(!agent||!r||!name||!service||agent.agent_id!==r.agent_id||
    agent.launcher_host_id!==r.host_id||pendingFor(agent.agent_id)?.blocked||workloadActions.has(agent.agent_id)||
    r.receipt?.outcome_unknown||['queued','acknowledged'].includes(r.receipt?.status)||
    reportMissing(r,agent)||!mayControl()||agent.runtime_status?.payload_mode!=='process'||
    !window.ivDesk.canRestartApplication(agent,agent.runtime_status,service,agent.launcher_host_id))return null
  const exact=name===r.service&&r.target?.service===name&&!r.receipt&&eligibleForReview(agent,r.target)
  return {exact,token:exact?reviewToken(r):JSON.stringify([r.request_id,agent.agent_id,agent.launcher_host_id,agent.payload_hash,name,service.instance]),
    action:exact?'review':actionKey('service-review',name,service.instance)}
}
function actionsTrigger(agent,readOnly){
  const label=agent.name||agent.agent_id
  return `<button class="btn work-actions-trigger" type="button" id="incident-controls" data-star="controls"
    aria-label="Actions for ${e(label)}" data-workload-id="${e(agent.agent_id)}"
    aria-haspopup="dialog" aria-controls="ns-modal" ${readOnly?'aria-describedby="process-access"':''}
    data-work-hint="${e(readOnly?'View available actions and process access.':'Manage processes and settings for '+label+'.')}">
    ${icon('sliders-horizontal',17)}<span>More</span>${icon('chevron-down',15)}</button>`
}
// An MCP result is a distinct, user-opened report, never part of the status
// card. Its data comes from the actor-authorized investigation response.
function hasReport(r){
  return !!r&&operating()&&allowed('mcp.self')&&allowed('logs.read')&&!detailError&&!refreshError&&
    r?.agent_id===scope().id&&r?.request_id===selectedRequest&&!!clean(r.analysis?.connection_name)&&
    adviceState(r.analysis)==='ready'
}
function reportLink(r){
  return hasReport(r)?plain('MCP report','model-report','bot','aria-haspopup="dialog"'):''
}
function openReport(){
  const r=selectedReport()
  if(!r||!hasReport(r))return
  sheet('MCP report',modelAdvice(r.analysis,r.analysis.connection_name,true),{kind:'incident-report',lead:r.name})
}
function verificationFacts(r,info,agent){
  const facts=[]
  if(info.stale)facts.push('The current service report is unavailable or stale.')
  if(r.host_id&&r.observed_host_id&&r.host_id!==r.observed_host_id)facts.push('The current server differs from the server recorded for this request.')
  if(!r.service)facts.push('The current route has no reported service mapping.')
  if(r.upstream_status==null)facts.push('The gateway did not report an upstream HTTP status.')
  if(agent?.runtime_status?.payload_mode==='external-process')facts.push('The host manages this service with systemd.')
  if(agent?.runtime_status?.gateway_alive===false)facts.push('The gateway is not reporting as running.')
  if(agent?.runtime_status?.event_delivery_worker_alive===false)facts.push('Event delivery is interrupted. Traffic records may be incomplete.')
  if(info.local==='unknown')facts.push('No current local HTTP result is available.')
  if(info.traffic==='unknown')facts.push('No current response is recorded for this method and path.')
  if(!r.monitor_id)facts.push('This route has no linked HTTPS check.')
  else if(info.progress===1)facts.push('One of two consecutive HTTPS checks has passed.')
  else if(info.https==='unknown')facts.push('No current HTTPS result is available.')
  if(info.pending||info.receipt?.outcome_unknown)facts.push('A restart is awaiting a confirmed result.')
  if(list(r.gaps).length&&!facts.length)facts.push('The latest report has unresolved verification gaps.')
  return facts
}
let hintOwner=null,hintTimer=0
function hideWorkHint(){
  clearTimeout(hintTimer)
  const tip=by('work-tip')
  if(tip)tip.hidden=true
  if(hintOwner?.getAttribute('aria-describedby')==='work-tip')hintOwner.removeAttribute('aria-describedby')
  hintOwner=null
}
function installWorkloadHints(){
  const tip=by('work-tip')
  function place(){
    const trigger=hintOwner
    if(!trigger?.isConnected||!trigger.getClientRects().length||modal.open)return hideWorkHint()
    const anchor=trigger.getBoundingClientRect()
    tip.textContent=trigger.dataset.workHint
    tip.hidden=false
    if(!trigger.hasAttribute('aria-describedby'))trigger.setAttribute('aria-describedby','work-tip')
    const width=tip.offsetWidth,height=tip.offsetHeight
    const left=Math.max(12,Math.min(anchor.x+(anchor.width-width)/2,innerWidth-width-12))
    const top=anchor.top-height>=20?anchor.top-height-8:anchor.bottom+8
    tip.style.left=left+'px'
    tip.style.top=Math.max(12,Math.min(innerHeight-height-12,top))+'px'
  }
  function start(event){
    const trigger=event.target.closest?.('[data-work-hint]')
    if(!trigger||event.pointerType==='touch'||trigger===hintOwner||modal.open)return
    if(event.type==='focusin'&&!trigger.matches(':focus-visible'))return
    hideWorkHint()
    hintOwner=trigger
    hintTimer=setTimeout(place,event.type==='focusin'?0:200)
  }
  function leave(event){
    if(hintOwner&&hintOwner.contains(event.target)&&!hintOwner.contains(event.relatedTarget))hideWorkHint()
  }
  document.addEventListener('pointerover',start)
  document.addEventListener('pointerout',leave)
  document.addEventListener('focusin',start)
  document.addEventListener('focusout',leave)
  document.addEventListener('pointerdown',hideWorkHint,true)
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hideWorkHint()})
  window.addEventListener('resize',hideWorkHint)
  window.addEventListener('blur',hideWorkHint)
  page.addEventListener('scroll',hideWorkHint,{passive:true})
  new MutationObserver(()=>{if(hintOwner&&!hintOwner.isConnected)hideWorkHint()})
    .observe(by('star-lens'),{childList:true,subtree:true})
}

// server-actions
// The launcher belongs to the parent server. Focus is a reporting filter
// and is never consulted when deciding which server a command can reach.
const launcherActions={
  'restart':['Restart server connection','rotate-cw','Reconnecting also restarts the apps managed on this server. Requests may briefly fail.'],
  'stop':['Disconnect and stop apps','power','Stop the connection and all managed apps. Reconnecting may require access to the server.'],
  'restart-agents':['Restart all apps','rotate-cw','Restart all assigned apps. The server stays connected.'],
  'stop-agents':['Stop all apps','square','Stop all assigned apps. The server stays connected.'],
  'capacity-diagnostic':['Run capacity audit','gauge','Request a new capacity report from the server.'],
  'clear-workspace':['Clear local workspace','trash-2','Stop managed apps and remove local working files and runtime logs. This cannot be undone.']
}
const launcherBusy=new Set()
const serverPermission=()=>operating()&&allowed('fleet.manage')&&!APP_CONFIG.demo_mode&&!ws.context.demo&&!ws.context.synthetic
const serverPending=h=>h?.current_command_receipt?.outcome_unknown||['queued','acknowledged'].includes(h?.current_command_receipt?.status)
function hostMatches(s,h){
  return !!h?.host_id&&s.kind==='launcher'&&s.id===h.host_id
}
function serverSignature(h){
  return JSON.stringify([h.host_id,h.name||h.host_id,[...list(h.assigned_agent_ids)].sort()])
}
function assignmentText(h){
  if(!Array.isArray(h.assigned_agent_ids))return 'All assigned workloads'
  const n=h.assigned_agent_ids.length
  return num(n)+' assigned workload'+(n===1?'':'s')
}
function serverActionRows(h){
  const s=scope()
  if(!hostMatches(s,h)||!serverPermission())return ''
  const server=h.name||h.host_id
  const blocked=serverPending(h)||launcherBusy.has(h.host_id)||refreshError
  const why=refreshError?'Refresh the server report to use controls.':'Wait for the pending action to finish.'
  const action=verb=>{
    const [label,ic,hint]=launcherActions[verb]
    const offline=verb==='capacity-diagnostic'&&h.status!=='online'
    const none=verb.endsWith('-agents')&&h.assigned_agent_ids?.length===0
    const reason=blocked?why:offline?'Connect this server before requesting a capacity audit.':none?'There are no assigned workloads.':''
    const style=['stop','stop-agents','clear-workspace'].includes(verb)?'danger':''
    return btn(label,actionKey('launcher-command',verb,h.host_id),ic,style,
      'aria-haspopup="dialog" data-work-hint="'+e(reason||hint)+'"'+(reason?' aria-disabled="true"':''))
  }
  const line=(symbol,name,info,buttons,kind='')=>`<section class="action-line ${kind}">${glyph(symbol)}
    <div class="action-who"><h3>${e(name)}</h3><p>${e(info)}</p></div><div class="actions">${buttons}</div></section>`
  const more=btn('Diagnose','server-doctor','stethoscope','','aria-haspopup="dialog" data-work-hint="Check this server’s connection, local files and startup lock. No restart."')
  const status=(h.status==='online'?'':'Last report unavailable · ')+assignmentText(h)
  const primary=line('server','Connection to '+server,blocked?why:status,more+action('restart')+action('stop'),'launcher-controls')
  return primary+
    line('boxes','All apps','The server stays connected.',action('restart-agents')+action('stop-agents'),'assigned-controls')+
    line('wrench','Server maintenance','Clearing the workspace removes local working files and logs.',action('capacity-diagnostic')+action('clear-workspace'),'maintenance-controls')
}
async function reviewLauncherAction(verb,id){
  if(!Object.hasOwn(launcherActions,verb)||!id||!serverPermission()||launcherBusy.has(id)||modalBusy)return
  const initial=identity(),s=scope(),host=selectedHost(id)
  const current=()=>serverPermission()&&identity()===initial&&onOverview()&&!mapVisible&&!fleetPanel
  if(!current()||!hostMatches(s,host)||refreshError)return toast('Open the current server assignment before continuing.','error')
  const signature=serverSignature(host),name=host.name||id
  const roster=assignmentText(host)
  const changed='The server or its assigned workloads changed. Review the current assignment again.'
  const verify=async()=>{
    if(!current())throw Error(changed)
    const data=await window.ivDesk.resources('agents,hosts',{kind:'launcher',id,hostId:id},'',10,AbortSignal.timeout(8000))
    const latestHost=list(data.hosts?.items).find(item=>item.host_id===id)
    if(!current()||!latestHost||serverSignature(latestHost)!==signature||!hostMatches(s,latestHost))throw Error(changed)
    if(serverPending(latestHost))throw Error('A command is still pending. Check Recent operations before trying again.')
    if(verb==='capacity-diagnostic'&&latestHost.status!=='online')throw Error('Connect this server before requesting a capacity audit.')
    if(verb.endsWith('-agents')&&!latestHost.assigned_agent_ids?.length)throw Error('There are no workloads assigned to this launcher.')
    return latestHost
  }
  launcherBusy.add(id)
  let sent=false
  try{
    const verified=await verify()
    if(document.querySelector('dialog[open]')||!current())return
    const scopeText=name+' · '+roster+'. '+(verified.status==='online'?'':'This server is offline. Delivery may be delayed. ')
    const ok=await reviewFleetTargets(launcherActions[verb][0],'server',[id],{
      rowName:name,serverCommand:verb,serverSummary:scopeText,danger:['stop','stop-agents','clear-workspace'].includes(verb)
    })
    if(!ok||!current())return
    const response=await approvedWrite('launcher/command',{command:verb,launcher_host_id:id},verify,()=>{sent=true})
    const ticket=launcherResult(response,verb)
    if(!current())return
    if(ticket.launcherReceipt)markLauncherCommandPending([id],verb,ticket.launcherReceipt)
    const result=ticket.count===0?'No workloads were assigned.':ticket.launcherReceipt?
      'Request queued for '+name+'. Check Recent operations for the result.':
      num(ticket.count)+' workload command'+(ticket.count===1?'':'s')+' queued on '+name+'. Check Recent operations for individual results.'
    toast(result,'info')
    window.updateDashboardData?.()
  }catch(error){
    if(!operating())return
    const unknown=sent&&(!error.status||error.status>=500||[408,425,429].includes(error.status))
    toast(unknown?'Delivery unconfirmed. Check Recent operations before retrying.':
      ['NotAllowedError','AbortError'].includes(error.name)?'Approval cancelled. No launcher command was sent.':
      error.message||'The launcher could not be verified.','error')
  }finally{
    launcherBusy.delete(id)
    if(current()){
      if(sent)refresh(true)
      else renderDetail(scope())
    }
  }
}

// server-workspace
// Dedicated server and workspace workflows. These functions never issue a
// release or setup write: the existing signed controllers own those approvals.
let operationTab='activity', workspaceRequest=null, workspaceChoices=[]
const operationKeys=new Set(['activity','review','setup','identities'])
function operationDestination(key='activity',focus=false){
  if(!operationKeys.has(key))key='activity'
  if(['review','setup'].includes(key)&&!allowed('release.manage'))key='activity'
  const enteringReview=key==='review'&&(focus||operationTab!=='review')
  operationTab=key
  const panelKey=key==='identities'?'activity':key
  const view=by('view-trust-receipts')
  if(!view)return
  for(const panel of view.querySelectorAll('[data-server-operation-panel]'))panel.hidden=panel.dataset.serverOperationPanel!==panelKey
  for(const button of view.querySelectorAll('[data-star^="operations-tab:"]'))button.setAttribute('aria-pressed',String(button.dataset.star==='operations-tab:'+panelKey))
  by('ns-operation-access').hidden=allowed('release.manage')
  if(enteringReview&&activeView==='trust-receipts')window.ivApproval?.enterReview?.()
  if(key==='setup')by('ns-server-setup').open=true
  if(key==='identities')view.querySelector('.ns-identity-archive').open=true
  if(activeView==='trust-receipts'){
    const url=new URL(location.href)
    url.searchParams.set('operation',key)
    history.replaceState({...history.state},'',url)
    if(focus)requestAnimationFrame(()=>{
      if(activeView!=='trust-receipts'||operationTab!==key||!permitted('trust-receipts')||document.querySelector('dialog[open]'))return
      if((key==='setup'||key==='review')&&!allowed('release.manage'))return
      // A short screen can only fit the heading or the guide. During the
      // guided check, the decision and next action come first in page order.
      const guide=by('north-star-follow')
      if(key==='review'&&guide?.dataset.stage==='review'){
        guide.tabIndex=-1
        guide.focus({preventScroll:true})
        by('dashboard-page-scroll').scrollTop=0
        return
      }
      // The picker mounts separately and is disabled while the inventory loads.
      // Keep focus in setup and let Tab advance naturally when the read finishes.
      const picker=by('setup-target-server')
      const target=key==='setup'?(picker&&!picker.disabled?picker:by('ns-server-setup')?.querySelector('summary')):
        key==='review'?by('ra-approve-all-title'):key==='identities'?by('ns-identity-heading'):by('ns-activity-title')
      if(target){
        if(!target.matches('select,summary'))target.tabIndex=-1
        target.focus({preventScroll:true})
        target.scrollIntoView({block:'nearest',behavior:'instant'})
      }
    })
  }
}
function openOperations(key='activity'){
  if(!permitted('trust-receipts'))return
  go('trust-receipts')
  operationDestination(key,true)
}
function beginServerRegistration(){
  if(!allowed('fleet.manage')||!operating()||!permitted('launcher'))return
  toScope('fleet','','Entire fleet','','launcher')
  requestAnimationFrame(()=>{
    if(activeView!=='launcher'||!allowed('fleet.manage'))return
    if(by('ns-register')?.hidden)by('ns-new-server')?.click()
    by('ns-register')?.scrollIntoView({block:'nearest',behavior:'instant'})
    by('launcher-host-name')?.focus({preventScroll:true})
  })
}
function serverRegistered(id,name,result={}){
  if(!id||!name||!allowed('fleet.manage')||!permitted('launcher'))return
  toScope('launcher',id,name,id,'launcher')
  const notice=by('ns-server-created')
  if(!notice)return
  notice.hidden=false
  notice.replaceChildren()
  const text=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('p')
  title.textContent=name+' is registered'
  const starterCount=Number(result.starter_count),remaining=Number(result.requested_server_count)-Number(result.registered_server_count)
  detail.textContent=APP_CONFIG.demo_registration_version===1&&Number.isInteger(starterCount)
    ?(starterCount?starterCount+' starter app'+(starterCount===1?'':'s')+' assigned automatically. ':'No starter apps assigned to this server. ')+
      'Connect its launcher, then review the release in Trust Console.'+(remaining>0?' '+remaining+' more server'+(remaining===1?'':'s')+' to register.':'')
    :'Empty server · No launcher report yet. Registration has not installed software or created an application.'
  text.append(title,detail)
  const action=document.createElement('button')
  action.type='button';action.className='btn-primary';action.dataset.star=actionKey('connect-server',id,name)
  action.textContent='Connect this server';action.hidden=!allowed('release.manage')
  notice.append(text,action)
  requestAnimationFrame(()=>{notice.scrollIntoView({block:'nearest',behavior:'instant'});if(!action.hidden)action.focus({preventScroll:true})})
}
function connectServer(id='',name=''){
  if(!permitted('trust-receipts')||!allowed('release.manage')||!operating())return
  const selected=scope()
  // Setup resolves a workload's current owner through the inventory read.
  if(!id&&selected.kind==='agent')return openOperations('setup')
  const target=id||(selected.kind==='launcher'?selected.id:'')
  const reported=list(window.__launcherHosts).find(host=>host.host_id===target)
  if(target)toScope('launcher',target,name||(selected.id===target?selected.label:reported?.name)||target,target,'trust-receipts')
  else toScope('fleet','','Entire fleet','','trust-receipts')
  operationDestination('setup',true)
}
function connectionTarget(){
  const select=by('setup-target-server'),label=by('ns-connection-target')
  if(!label||!select)return
  const option=select.selectedOptions[0]?.textContent||''
  const includesId=option===select.value||option.endsWith(' ('+select.value+')')
  const text=select.getAttribute('aria-busy')==='true'?(by('trust-console-download-status')?.textContent||'Checking your selected server…'):select.value?'Setup target · '+option+
    (window.APP_CONFIG?.demo_mode||includesId?'':' · '+select.value):'Choose a registered server.'
  if(label.textContent!==text)label.textContent=text
}
async function openWorkspaceChooser(){
  if(!current()||modalBusy)return
  const opener=document.activeElement?.closest('#user-menu')?by('user-profile-btn'):document.activeElement
  if(modal.open&&!dismiss(false))return
  workspaceRequest?.abort()
  const request=workspaceRequest=new AbortController(),initial=owner
  sheet('Switch workspace',`<p>Each workspace has separate resources and permissions. Your current workspace stays open until you choose another.</p>
    <div id="ns-workspace-choices" class="ns-workspace-choices" aria-busy="true" role="status">Loading your workspaces…</div>
    <div class="footactions">${btn('Cancel','close','','plain')}</div>`,{kind:'workspace-switch',lead:workspace,trigger:opener,exit:()=>{request.abort();workspaceChoices=[]}})
  const target=by('ns-workspace-choices')
  const valid=()=>workspaceRequest===request&&current()&&owner===initial&&modal.open&&target?.isConnected
  if(APP_CONFIG.demo_mode||ws.context.demo||ws.context.synthetic){
    target.setAttribute('aria-busy','false')
    const mode=ws.context.synthetic?'Sample workspace':'Connected evaluation'
    const setup=!ws.context.synthetic&&allowed('release.manage')&&permitted('trust-receipts')?
      btn('Connect a server','setup','plug','primary'):''
    target.innerHTML=`<a class="ns-workspace-choice" href="${e(location.pathname+location.search)}" aria-current="true">
      ${glyph('layers')}<span><strong>${e(workspace)}</strong><small>${e(ws.context.role)} · ${mode} · Current workspace</small></span>${icon('check')}</a>
      ${setup}
      <a class="ns-workspace-choice" href="/client/demos">${glyph('layout-grid')}<span><strong>Choose another demo</strong><small>Open the demo workspace chooser</small></span>${icon('arrow-right')}</a>
      <a class="ns-workspace-choice" href="/client/login">${glyph('key-round')}<span><strong>Sign in to your workspaces</strong><small>Use your own passkey</small></span>${icon('arrow-right')}</a>`
    symbols(target)
    return
  }
  try{
    const response=await fetch('/client/account/workspaces',{signal:request.signal,cache:'no-store'})
    const data=await response.json().catch(()=>({}))
    if(!valid())return
    target.setAttribute('aria-busy','false')
    if(response.status===401){
      target.innerHTML='<p>Your personal session expired. Sign in with your passkey to choose a workspace.</p><a class="btn primary" href="/client/login">Sign in with a passkey</a>'
      return
    }
    if(!response.ok||!Array.isArray(data.workspaces))throw Error('Could not load your workspaces. Your current workspace is still open.')
    workspaceChoices=data.workspaces.filter(row=>typeof row.workspace_id==='string'&&row.workspace_id&&typeof row.display_name==='string'&&typeof row.role==='string')
    target.innerHTML=workspaceChoices.map(row=>`<a class="ns-workspace-choice" href="${e('/dashboard?'+new URLSearchParams({workspace:row.workspace_id}))}" ${row.workspace_id===ws.id?'aria-current="true"':''}>
      ${glyph('layers')}<span><strong>${e(row.display_name)}</strong><small>${e(row.role)} · ${e(row.experience==='standard'?'Normal':'Existing workspace')}${row.workspace_id===ws.id?' · Current workspace':''}</small></span>${icon(row.workspace_id===ws.id?'check':'arrow-right')}</a>`).join('')||'<p>No workspaces were returned. Refresh or check your access.</p>'
    const all = document.createElement('a')
    all.className='btn plain'
    all.href='/client/workspaces'
    all.id='ns-all-workspaces'
    all.textContent='Manage all workspaces'
    target.after(all)
    symbols(target)
  }catch(error){
    if(!valid()||request.signal.aborted)return
    target.setAttribute('aria-busy','false')
    target.innerHTML='<p>'+e(error.message||'Could not load your workspaces.')+'</p>'+btn('Retry','workspace-switch','refresh-cw')
    symbols(target)
  }
}
function installServerWorkspace(){
  if(APP_CONFIG.demo_mode&&APP_CONFIG.demo_registration_version===1){
    const register=by('ns-register'),help=register?.querySelector('p')
    register?.setAttribute('aria-label','Register your evaluation server')
    if(help)help.textContent='Name the server to assign its starter apps. Then connect it and review the release in Trust Console.'
  }
  if(ws.context.synthetic){
    const register=by('ns-register')
    const submit=register?.querySelector('[onclick="createLauncherHost()"]')
    if(submit)submit.disabled=true
    const help=register?.querySelector('p')
    if(help)help.textContent='Sample form only. A sample server is not connected to a machine. Use a connected evaluation or your own workspace to register a real server.'
  }
  const view=by('view-trust-receipts')
  if(view){
    // Do not expose the command panel until this view selects its destination.
    view.querySelector('[data-server-operation-panel="setup"]').hidden=true
    const sync=()=>{
      if(!view.classList.contains('active')){operationTab='activity';return}
      operationDestination(new URL(location.href).searchParams.get('operation')||'activity')
      connectionTarget()
    }
    new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['class']})
    new MutationObserver(connectionTarget).observe(view,{childList:true,subtree:true})
    view.addEventListener('change',connectionTarget)
    sync()
  }
  for(const type of ['infraveil:workspace-stale','infraveil:session-expired','infraveil:access-paused'])window.addEventListener(type,()=>{
    workspaceRequest?.abort();workspaceChoices=[]
    by('ns-server-created')?.setAttribute('hidden','')
  })
}

// contract
const initialEditorLink=new URL(location.href).searchParams.get('view')==='editor'
function confirmDiscard(message) {
  if(modal.open||!operating())return Promise.resolve(false)
  return new Promise(resolve=>{
    let approved=false
    sheet('Discard changes?',`<p class="bodycopy">${e(message)}</p>
       <div class="footactions">${btn('Keep editing','close')}${btn('Discard changes','confirm-discard','trash-2','danger')}</div>`,
       {kind:'narrow draft',lead:workspace,exit:()=>resolve(approved&&operating()),focus:'.footactions [data-star="close"]'})
    modal.querySelector('[data-star="confirm-discard"]').onclick=event=>{
      event.preventDefault();event.stopPropagation()
      approved=true
      dismiss()
    }
  })
}
async function openContract(id,host,label) {
  if(!id||!permitted('editor')||!operating())return toast('Workload source access is unavailable.','error')
  const identityBefore=identity()
  try{
    const result=await window.ivDesk.resources('agents',{kind:'agent',id,hostId:host},'',1,AbortSignal.timeout(8000))
    const match=result.agents?.items?.find(a=>a.agent_id===id)
    if(!match||identityBefore!==identity()||host&&match.launcher_host_id!==host||!operating()||!permitted('editor'))
      throw Error('The assignment or access changed. Choose the workload again.')
    // Direct entry may reach the editor before the paged inventory supplies names.
    if(match.name)agentNames[id]=match.name
    if(scope().kind!=='agent'||scope().id!==id)toScope('agent',id,match.name||label,match.launcher_host_id,'deployments')
    await requestEditorAccess(id)
  }catch(error){toast(error.message||'Could not open the current contract.','error')}
}
function chooseContract(){
  if(!permitted('editor')||!operating())return
  let sequence=0,controller,number=1,timer
  sheet('Choose an app',`<p class="bodycopy">Choose which app to configure. You may need your passkey to inspect its settings.</p>
    <label class="quicksearch mt">${icon('search')}<span class="sr">Find a workload</span><input type="search" id="contract-find" placeholder="Find a workload…" autocomplete="off"></label>
    <div id="contract-results" class="opts"></div><div id="contract-pages" class="footactions"></div>`,
    {kind:'',lead:'App settings',focus:'#contract-find',exit(){controller?.abort();clearTimeout(timer);sequence++}})
  const input=by('contract-find'),results=by('contract-results'),pager=by('contract-pages')
  const choices=searchChoices(input,results,pager,'Looking up apps…','[data-star^="contract-target:"]')
  async function load(){
    const token=++sequence
    controller?.abort();controller=new AbortController()
    choices.pending()
    const params=new URLSearchParams({scope_kind:'fleet',kinds:'agents',limit:'12',page:String(number),q:input.value.trim(),sort:input.value.trim()?'match':'name',include_host_names:'1'})
    try{
      const response=await readApi('fleet/resources?'+params,controller.signal)
      if(!permitted('editor') || token!==sequence || !modal.open)return
      const agents=response.resources?.agents
      if(!Array.isArray(agents?.items)||!agents.page)throw Error('The inventory could not be read.')
      draw(results,agents.items.map(a=>row(a.name||a.agent_id,a.host_label||a.launcher_host_id||'Unassigned','box',
        actionKey('contract-target',a.agent_id,a.launcher_host_id,a.name))).join('')||
        empty('No matching workloads','Try a different name or register a workload.',link('Open inventory','deployments','boxes')))
      if(agents.page.has_next||agents.page.has_previous){
        draw(pager,plain('Previous','contract-prev','chevron-left',agents.page.has_previous?'':'disabled')+'<span>Page '+num(number)+'</span>'+
          plain('Next','contract-next','chevron-right',agents.page.has_next?'':'disabled'))
      }
    }catch(error){if(token===sequence)draw(results,note('Could not read workloads. Reopen the picker to retry.','warn'))}
    finally{if(token===sequence)choices.settled()}
  }
  pager.onclick=event=>{
    const change=event.target.closest('[data-star]')?.dataset.star
    if(!change)return
    event.preventDefault();event.stopPropagation()
    number+=change==='contract-next'?1:-1
    input.focus();load()
  }
  input.oninput=()=>{
    clearTimeout(timer);sequence++;number=1;controller?.abort()
    choices.pending(true)
    timer=setTimeout(load,150)
  }
  load()
}

// http-profile
// Pure reader shared by Overview and Request history. A rate needs the
// denominator and the status counts for the same scope, time and buckets.
function httpProfile(input, volumes, start) {
  const ok=n=>Number.isSafeInteger(n)&&n>=0
  if(!input||input.start!==start||!Array.isArray(input.buckets)||!volumes.length||
     input.buckets.length!==volumes.length||volumes.length>90)return null
  let total=0,known=0,bad=0,ok2=0,client=0,unavailable=0
  const values=[]
  for(const [i,r] of input.buckets.entries()){
    if(!r||![volumes[i],r.known,r['2xx'],r['4xx'],r['5xx'],r['503']].every(ok)||
        r.known>volumes[i]||r['503']>r['5xx']||r['2xx']+r['4xx']+r['5xx']>r.known)return null
    total+=volumes[i]
    known+=r.known
    bad+=r['5xx']
    client+=r['4xx']
    ok2+=r['2xx']
    unavailable+=r['503']
    values.push({failed:r['5xx'],errors_503:r['503'],client:r['4xx']})
  }
  if(!ok(total)||!known)return null
  const times=input.success_timings,upper=input.p95_upper_ms,lower=input.p95_lower_ms
  let p95=''
  if(ok(times)&&times>0&&times<=ok2&&ok(lower)){
    const bounds=[0,10,25,50,100,250,500,1000,2500,5000,10000]
    const i=bounds.indexOf(lower)
    if(i>=0&&((i===bounds.length-1&&upper===null)||(ok(upper)&&bounds[i+1]===upper))){
      const ms=upper||lower
      p95=(upper?'≤ ':'> ')+(ms>=1000?(ms/1000).toLocaleString()+' s':ms.toLocaleString()+' ms')
    }
  }
  const complete=known===total
  const rate=complete?(bad===0?'0%':bad===total?'100%':bad/total<.0001?'<0.01%':bad/total>.9999?'>99.99%':
    (100*bad/total).toLocaleString(undefined,{maximumFractionDigits:2})+'%'):''
  return {values,total,known,bad,client,ok2,unavailable,complete,rate,p95,times}
}

// chart
// Only draw contiguous observed intervals. A single report gets a point.
function chartSeries() {
  const useFleet=scope().kind==='fleet' && !!fleetSnapshot()?.canReadActivity
  const t=records?.traffic
  const rows=list(t?.buckets)
  const seconds=t?.bucket_seconds
  const allErrors=rows.every(p=>p===null||validCount(p.errors_5xx)&&p.errors_5xx>=p.errors_503&&p.errors_5xx<=p.requests)
  const retained=rows.length && rows.length<=360 && validCount(seconds) && seconds>0 && epoch(t.start) &&
    rows.every(p=>p===null || validCount(p.requests)&&validCount(p.errors_503)&&p.errors_503<=p.requests) ?
    {rows:rows.map(p=>p&&({...p,failed:allErrors?p.errors_5xx:p.errors_503})),allErrors,start:t.start,seconds,partial:!t.complete||t.truncated||records.source_page?.has_next,errors:true}:null
  if(retained&&!useFleet)return retained
  const ops=latest.lastOperations, a=ops?.overview_activity
  const counts=list(a?.request_buckets), flags=list(a?.request_bucket_reported)
  if (a?.available!==true || a.stale || !epoch(a.request_bucket_start) || !counts.length || counts.length>90 || counts.length!==flags.length ||
      a.bucket_seconds!==a.source_bucket_seconds || ![10,60].includes(a.bucket_seconds) ||
      counts.some((n,i)=>!validCount(n) || !(flags[i]===true || !n && flags[i]===false)) ||
      counts.reduce((sum,n)=>sum+n,0)!==ops.summary?.requests_5m || scope().kind!=='fleet' || (!flags.some(Boolean)&&retained)) return retained
  const aggregate=a.request_source==='fleet_signal_rollups'
  const profile=aggregate?httpProfile(a.http,counts,a.request_bucket_start):null
  if(!aggregate && retained)return retained
  return {rows:counts.map((n,i)=>flags[i]?{requests:n,...profile?.values[i]}:null),start:a.request_bucket_start,
    seconds:a.bucket_seconds,partial:true,errors:false,profile,aggregate,through:epoch(ops.runtime_snapshot_at)}
}
function curved(points) {
  return points.map(([x,y],i)=>{
    if(!i)return 'M'+x+','+y
    const [prev,py]=points[i-1],dx=(x-prev)*.36
    return 'C'+(prev+dx).toFixed(1)+','+py+' '+(x-dx).toFixed(1)+','+y+' '+x+','+y
  }).join(' ')
}
function stroke(rows,field,max,color,id,width=900,height=160) {
  let active=[],segments=''
  const flush=()=>{
    if (!active.length)return
    const line=curved(active)
    if (active.length===1)segments+=`<circle cx="${active[0][0]}" cy="${active[0][1]}" r="4" fill="${color}"/>`
    else segments+=`<path d="${line}V${height}H${active[0][0]}Z" fill="url(#${id})"/><path class="chartline" fill="none" stroke="${color}" stroke-width="2.1" vector-effect="non-scaling-stroke" pathLength="1" d="${line}"/>`
    active=[]
  }
  rows.forEach((p,i)=>{
    if(!validCount(p?.[field])) {flush();return}
    active.push([+(width*i/Math.max(1,rows.length-1)).toFixed(2),+(height-(height-3)*p[field]/max).toFixed(2)])
  })
  flush()
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".33"/><stop offset=".76" stop-color="${color}" stop-opacity=".09"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs>${segments}`
}
let chartInterval=null
function renderChart() {
  const chart=by('star-chart'), range=by('star-range'), data=chartSeries()
  // Overview activity knows total requests before the investigation read
  // supplies their status. Keep that count, without drawing a different
  // time window or suggesting that incident checks are already complete.
  if(awaitingRequests() && data && !data.errors && !data.aggregate) {
    const observed=data.rows.filter(Boolean)
    const total=observed.reduce((sum,row)=>sum+row.requests,0)
    chart.setAttribute('aria-busy','true')
    range.textContent=''
    draw(chart,empty('Checking request outcomes…',observed.length?
      num(total)+' request'+(total===1?'':'s')+' reported in the last five minutes. Waiting for HTTP status details.':
      'Waiting for the first report from the gateway.',link('Open requests','network','network')))
    return
  }
  chart.setAttribute('aria-busy',String(!data && !refreshError && !latest.lastOperations))
  if (!data) {
    range.textContent=''
    draw(chart,empty(refreshError?'Traffic unavailable':'Waiting for gateway observations',
      'A missing interval has no confirmed request count.',link('Open security policy','security','shield-check')))
    return
  }
  const {rows,start,seconds,partial,errors,profile}=data
  const observed=rows.filter(Boolean), count=observed.length
  const end=Math.min(start+rows.length*seconds,data.through||Infinity)
  range.textContent=clock(start,false)+' – '+clock(end,false)+' '+zone(end)
  if (!count){
    draw(chart,empty('No gateway reports',ws.context.synthetic?'This chart has no reports for the selected window. Sample requests and the five-minute protection example are separate.':'No reports reached this chart in the selected window. Traffic may still have passed. Protection uses its own five-minute window.',link('Open security policy','security','shield-check')))
    return
  }
  const total=observed.reduce((sum,p)=>sum+p.requests,0)
  const bad=errors?observed.reduce((sum,p)=>sum+p.failed,0):null
  const step=Math.max(1,Math.ceil(Math.max(...observed.map(p=>p.requests))/4))
  const upper=step*4
  const ticks=[0,25,50,75,100].map(n=>`<span class="ticks ${n===0?'first':n===100?'last':''}" style="left:${n}%">${clock(start+(end-start)*n/100,false)}</span>`).join('')
  const axis=[0,1,2,3,4].map(i=>`<div class="axis" style="top:${i*25}%"><span>${(4-i)*step>=10000?new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format((4-i)*step):num((4-i)*step)}</span></div>`).join('')
  const code=profile?.complete||data.allErrors?'5xx':'503'
  const firstError=rows.findIndex(p=>p?.failed>0)
  const introduction=firstError<0?'':`<span class="onset" aria-hidden="true" style="left:${Math.min(98,Math.max(2,firstError*100/Math.max(1,rows.length-1)))}%"><span>${dot('red')}${code}</span></span>`
  const caption=`${num(total)} ${data.aggregate?'requests':'examples'}, ${profile?.complete?num(profile.bad)+' server errors':errors?num(bad)+' retained '+code+' responses':'Partial HTTP status coverage'}. ${count} of ${rows.length} intervals reported. Use arrow keys to inspect or Enter to open requests.`
  const counts=profile?.complete?`<button type="button" class="stat" data-star="go:network"><span class="legend"><i class="swatch blue"></i>Fleet requests</span><strong>${num(total)}</strong></button>
    <button type="button" class="stat" data-star="go:network"><span class="legend"><i class="swatch red"></i>Server errors</span><strong>${num(profile.bad)}</strong></button>
    <div class="stat"><span class="legend">5xx rate</span><strong>${profile.rate}</strong></div>
    ${profile.p95?`<div class="stat"><span class="legend" tabindex="0" data-work-hint="Based on timed successes. The value is the upper limit of the time bucket containing the 95th percentile, or the lower limit if the last bucket is open.">2xx p95</span><strong>${e(profile.p95)}</strong></div>`:''}`:
    errors?`<button type="button" class="stat" data-star="go:network"><span class="legend"><i class="swatch blue"></i>Retained requests</span><strong>${num(total)}</strong></button>
    <button type="button" class="stat" data-star="${bad?'go:incidents':'go:network'}"><span class="legend"><i class="swatch red"></i>HTTP ${code}</span><strong>${num(bad)}</strong></button>
    <div class="stat"><span class="legend">Intervals reported</span><strong>${num(count)} / ${num(rows.length)}</strong></div>`:
    `<button type="button" class="stat" data-star="go:network"><span class="legend"><i class="swatch blue"></i>${data.aggregate?'Fleet requests':'Reported requests'}</span><strong>${num(total)}</strong></button>
    <div class="stat"><span class="legend">Peak / ${seconds===60?'min':num(seconds)+'s'}</span><strong>${num(Math.max(...observed.map(p=>p.requests)))}</strong></div>
    <div class="stat"><span class="legend">Intervals reported</span><strong>${num(count)} / ${num(rows.length)}</strong></div>`
  const loss=data.aggregate?latest.lastOperations?.telemetry_drop_coverage?.recent_drops_known:0
  const gaps=count<rows.length?' Missing intervals have no report.':''
  const detail=data.aggregate?('Received by minute'+(profile?.p95?' · '+num(profile.times)+' timed successes':'')+
    (profile&&!profile.complete?' · Partial status coverage':'')+' · Boundary minutes may be partial'):
    partial?'Retained examples only, not total traffic':''
  const text=`<div class="chartstats">${counts}<span class="rangeunit micro">Requests / ${num(seconds)}s</span></div>
    <div class="plotwrap"><div id="star-plot" class="plot" role="group" tabindex="0" aria-label="${e(caption)}">
      ${axis}<svg class="graph" viewBox="0 0 900 160" preserveAspectRatio="none" aria-hidden="true">
      ${stroke(rows,'requests',upper,'var(--chart-one, #528fff)','ns-requests')}
      ${errors||profile?.complete?stroke(rows,'failed',upper,'var(--red)','ns-errors'):''}
      </svg>${ticks}${introduction}<div class="hair" hidden></div><div class="plot-tip" hidden></div>
    </div></div>
    <p class="plot-note">${num(count)} of ${num(rows.length)} intervals reported${detail?' · '+detail:''}.${gaps}${validCount(loss)&&loss>0?` <strong class="amber">${num(loss)} dropped reports in 5 min. Totals may be incomplete.</strong>`:''}</p>`
  // A background read must preserve an open inspection without reopening a
  // tooltip that the operator explicitly dismissed while keeping focus.
  const previous=by('star-plot')
  const inspecting=previous && previous===document.activeElement && previous.querySelector('.plot-tip')?.hidden===false
  draw(chart,text)
  const plot=by('star-plot'), hair=plot.querySelector('.hair'), tip=plot.querySelector('.plot-tip')
  let selected=chartInterval?Math.round((chartInterval-start)/seconds):rows.findLastIndex(Boolean)
  function display(i) {
    selected=Math.min(rows.length-1,Math.max(0,i))
    chartInterval=start+selected*seconds
    const p=rows[selected],x=plot.clientWidth*selected/Math.max(1,rows.length-1)
    const when=clock(chartInterval)+' – '+clock(Math.min(chartInterval+seconds,end))+' '+zone(end)
    const result=p?num(p.requests)+(data.aggregate?' requests':' examples')+(profile?.complete?', '+num(p.failed)+' server errors · '+num(p.client)+' client errors':errors?', '+num(p.failed)+' HTTP '+code:''):'No report'
    tip.innerHTML=`<b>${when}</b><div>${result}</div>`
    hair.hidden=tip.hidden=false
    hair.style.left=x+'px'
    tip.style.left=Math.max(-12,Math.min(plot.clientWidth-tip.offsetWidth+6,x>plot.clientWidth/2?x-tip.offsetWidth-8:x+8))+'px'
    if (document.activeElement===plot)plot.setAttribute('aria-label',caption+' '+when+' · '+result)
  }
  function locate(event){const rect=plot.getBoundingClientRect();display(Math.round((event.clientX-rect.left)/Math.max(1,rect.width)*(rows.length-1)))}
  function hide(){tip.hidden=hair.hidden=true;plot.setAttribute('aria-label',caption)}
  plot.onpointermove=locate;plot.onpointerdown=locate;plot.onpointerleave=event=>{if(event.pointerType!=='touch')hide()}
  plot.onblur=hide;plot.onfocus=()=>display(selected)
  plot.onkeydown=event=>{
    const positions={Home:0,End:rows.length-1,ArrowLeft:selected-1,ArrowRight:selected+1}
    if(Object.hasOwn(positions,event.key)){event.preventDefault();display(positions[event.key])}
    if(event.key==='Escape'&&!tip.hidden){event.preventDefault();event.stopPropagation();hide()}
    if(event.key==='Enter'){event.preventDefault();go('network')}
  }
  if(inspecting && document.activeElement===plot)display(selected)
}

// fleet
const checkingAgents=new Set(),checkingHosts=new Set()
function observationLabel(row){
  const labels=new Map([
    ['app_failed','The app failed its health check.'],['recovery_blocked','Automatic recovery is blocked.'],
    ['server_offline','The server connection is unavailable.'],['agent_offline','This app stopped reporting.'],
    ['no_app_report','No current app report.'],['no_agent_report','Waiting for an app report.'],
    ['server_warning','The server reported a warning.']
  ])
  return labels.get(row?.signal)||'A new observation was recorded.'
}
function newFleetSignals(previous,next){
  if(!onOverview()||scope().kind!=='fleet'||!fleetData || !Array.isArray(next))return false
  const signature=row=>[row.id,row.revision,row.signal,row.host_id,row.agent_id].join('/')
  const prior=new Set(list(previous).map(signature))
  const changed=next.filter(row=>!prior.has(signature(row)))
  if(!changed.length&&prior.size===next.length)return false
  const agents=list(fleetData.agents?.items),hosts=list(fleetData.hosts?.items)
  for(const issue of changed){
    if(issue.signal==='server_offline'&&hosts.some(row=>row.host_id===issue.host_id&&row.status==='online'))checkingHosts.add(issue.host_id)
    if(['app_failed','recovery_blocked','agent_offline','no_app_report','no_agent_report'].includes(issue.signal)&&
      agents.some(row=>row.agent_id===issue.agent_id&&row.health==='healthy'))checkingAgents.add(issue.agent_id)
  }
  return true
}
// Advance retained server clocks while a read is delayed. A failed refresh
// never renews the age of the last successful observation.
const reportClocks=new WeakMap()
function reportNow(source=records,field='server_now'){
  const at=epoch(source?.[field])
  if(!at)return Date.now()/1000
  if(!reportClocks.has(source))reportClocks.set(source,{at,received:performance.now()})
  const clock=reportClocks.get(source)
  return clock.at+Math.max(0,performance.now()-clock.received)/1000
}
function displayWorkload(item){
  const newer=list(latest.quickStatus?.overview?.rows).find(row=>row.agent_id===item?.agent_id&&
    row.launcher_host_id===item.launcher_host_id&&epoch(row.runtime_status_at)>epoch(item.runtime_status_at)&&row.runtime_summary)
  return newer?{...item,...newer,runtime_status:null}:item
}
const displayRuntime = item => item?.runtime_status||item?.runtime_summary||{}
const validPort = value => Number.isInteger(value)&&value>0&&value<=65535?value:null
function workloadPorts(item){
  return window.ivWorkloadReportedPorts(item)
}

function serverReportCurrent(host){
  const at=epoch(host?.last_sync),now=reportNow(fleetData,'server_time')
  return host?.status==='online'&&!!at&&now-at>=-5&&now-at<12
}
const health = item => {
  item=displayWorkload(item)
  if(checkingAgents.has(item?.agent_id))return {label:'Checking',color:'amber'}
  if(item?.status==='stopped'||item?.status==='stopping'||item?.operator_stopped)return {label:'Stopped',color:'dim'}
  if(item?.status==='offline'){
    // A compact first paint omits heartbeat history. Do not report a lost
    // connection until the detailed row contains evidence of a prior one.
    const prior=item.last_heartbeat||item.runtime_status_at
    return {label:prior?'Offline':Object.hasOwn(item,'last_heartbeat')?'Waiting for first report':'Unconfirmed',color:'amber'}
  }
  const at=epoch(item?.runtime_status_at),source=epoch(latest.quickStatus?.server_time)>epoch(fleetData?.server_time)?latest.quickStatus:fleetData
  const now=reportNow(source,'server_time')
  if(!at&&item?.health==='healthy')return {label:'Unconfirmed',color:'amber'}
  if(at&&(now-at>=70||at-now>5))return {label:'Report stale',color:'amber'}
  if(item?.health==='unhealthy')return {label:'Unhealthy',color:'red'}
  if(item?.health==='healthy'&&item.status==='online')return {label:'Healthy',color:'green'}
  return {label:'Unconfirmed',color:'amber'}
}
const requestLabel = r => [r.method,r.path].filter(Boolean).join(' ')||'Route unavailable'
const evidenceState = (r,key) => ['passed','failed'].includes(r?.evidence?.[key]?.state)?r.evidence[key].state:'unknown'
function reportMissing(r,agent,display=false){
  const source=display&&!r?fleetData:records,field=display&&!r?'server_time':'server_now'
  const now=epoch(source?.[field])?reportNow(source,field):null
  const reported=epoch(r?.report_at||agent?.runtime_status_at)
  if(!display&&(refreshError||detailError))return true
  if(agent && (agent.status==='offline'||checkingAgents.has(agent.agent_id)))return true
  if(!now||!reported||now-reported>=70||reported-now>5)return true
  if(!r)return false
  if(r.observed_host_id&&r.host_id&&r.observed_host_id!==r.host_id)return true
  if(agent&&r.host_id&&r.host_id!==agent.launcher_host_id)return true
  const reportedHash=agent?.runtime_status?.payload_hash
  return !!(reportedHash&&r.payload_hash&&reportedHash!==r.payload_hash)
}
function phaseOf(r) {
  if(r?.phase==='failing')return 'failing'
  if(r && reportMissing(r,null,true))return 'unknown'
  if(r?.phase==='observing')return r.monitor_id?'observing':'unknown'
  if(r?.phase==='recovered' && !list(r.gaps).length && ['local','public','traffic'].every(k=>evidenceState(r,k)==='passed'&&epoch(r.evidence[k].at)))return 'recovered'
  return 'unknown'
}
function observedErrors(r){
  return list(r.recent_errors||r.prior_failures).map(row=>({...row,status:row.status??r.status}))
}
function currentRequestFailures(){
  if(!allowed('logs.read'))return new Map()
  const affected=new Map()
  for(const r of list(records?.items)){
    const facts=routeStatus(r)
    if(facts.traffic==='failed'||(facts.intermittent&&!affected.has(r.agent_id)))affected.set(r.agent_id,facts)
  }
  return affected
}
function alertMarkup(r) {
  const facts=routeStatus(r)
  const recovered=facts.complete,observing=facts.tone==='blue',failing=facts.key==='failure'||facts.key==='still-failing'
  const name=r.name||'Workload'
  // Only the captured examples carry an exact route. Do not divide the
  // retained failures by selectively captured successful requests.
  const lastFailure=epoch(r.latest_failure_at)||epoch(r.observed_at)
  const stalled=facts.stale
  const description=r.synthetic?[(r.host_name||'Sample server'),requestLabel(r)+' returned HTTP '+r.status,'Practice recovery'].join(' · '):stalled?facts.hint:
    recovered?requestLabel(r)+(facts.publicComplete?' · App health, requests and both HTTPS checks passed.':' · App health and received route traffic passed. No public HTTPS check is linked.'):
    facts.progress===1 && facts.serving?'1 of 2 HTTPS checks passed.':
    failing?[requestLabel(r)+' · HTTP '+(r.latest_failure_status||r.status),facts.local==='passed'?'Local HTTP check passed':'',r.host_name?'Server '+r.host_name:'',lastFailure?'Last failure '+localWhen(lastFailure,records?.server_now):''].filter(Boolean).join(' · '):
    facts.hint
  const state=r.synthetic?(r.path==='/health'?' failed its health check':' had a failed request'):stalled?(r.receipt?' recovery unverified':' needs a fresh report'):failing&&facts.traffic==='failed'?(r.path==='/health'?' failed its health check':' had a failed request'):
    recovered?' is responding again':facts.serving && observing?' is responding again · Verifying recovery':
    ' · '+facts.title
  const tone=facts.tone
  return `<section class="alertbar ${tone}" aria-label="${e(name)} incident">
    <span class="liveicon">${icon(recovered?'circle-check':'activity',23)}</span>
    <div class="alertwords"><div class="inline"><h2>${e(name+state)}</h2></div>
    <p>${e(description)}</p></div>
    ${arrow(stalled?'View status':observing?'View progress':recovered?'Recovery details':'Investigate',actionKey('incident',r.agent_id,r.request_id,r.host_id,r.name),'primary large','arrow-right')}</section>`
}
function awaitingRequests(){
  return !records && !detailError && allowed('logs.read')
}
function alertList() {
  const items=list(records?.items)
  const box=by('star-incidents')
  box.setAttribute('aria-busy',String(awaitingRequests()))
  const issues=list(latest.reportedIssues)
  const focused=scope()
  const scoped=items.filter(item=>item.agent_id && item.request_id &&
    (focused.kind==='fleet'||focused.kind==='launcher'&&focused.id===item.host_id||focused.kind==='agent'&&focused.id===item.agent_id||focused.kind==='selection'))
  const historical=scoped.filter(historicalIncident),matches=scoped.filter(r=>!historicalIncident(r))
  const rollup=focused.kind==='fleet' && matches.length>1
  // Inventory totals are workspace-wide. The investigations reader can only
  // vouch for the workload and route page that came back with this response.
  const hot=rollup?matches.filter(r=>routeStatus(r).tone==='red'):[]
  let html=matches.slice(0,2).map(alertMarkup).join('')
  if(rollup){
    const affected=new Set(matches.map(item=>item.agent_id)).size
    const failures=matches.reduce((sum,r)=>sum+(validCount(r.errors_5xx)?r.errors_5xx:validCount(r.errors_503)?r.errors_503:0),0)
    const partial=records?.has_more||records?.traffic?.truncated||records?.source_page?.has_previous
    const lead=hot[0]||matches[0]
    const label=failures?num(failures)+' HTTP 5xx '+(failures===1?'response':'responses')+' in the last 15 minutes':num(matches.length)+' routes with past server errors'
    const detail='Retained records · '+num(matches.length)+' routes across '+num(affected)+' workload'+(affected===1?'':'s')+(partial?' in this group':'')+
      (hot.length?' · '+num(hot.length)+' still failing':' · Last reported failures')
    html=`<section class="alertbar ${hot.length?'red':'amber'}"><span class="liveicon">${icon('activity',23)}</span>
      <div class="alertwords"><h2>${e(label)}</h2><p>${e(detail)}</p></div>
      ${permitted('incidents')?arrow('View incidents','go:incidents','primary large','arrow-right'):arrow('View latest',caseButton(lead),'primary large','arrow-right')}</section>`
  }
  const offline=focused.kind==='fleet'?list(fleetData?.hosts?.items).filter(h=>h.status==='offline'&&h.host_id):[]
  const outage=offline[0]
  if(outage){
    const affected=list(fleetData?.agents?.items).filter(a=>a.launcher_host_id===outage.host_id)
    const names=affected.slice(0,2).map(a=>a.name).filter(Boolean)
    const total=Array.isArray(outage.assigned_agent_ids)?outage.assigned_agent_ids.length:affected.length
    const apps=names.length?names.join(' and ')+(total>names.length?' and '+num(total-names.length)+' more':''):total?num(total)+' assigned apps':'Assigned apps'
    const name=outage.name||'A server'
    const message=(outage.last_sync?'Last report '+localWhen(outage.last_sync,fleetData.server_time)+'. ':'')+
      apps+' may still be running. Remote actions are unconfirmed.'
    html+=`<section class="alertbar amber"><span class="liveicon">${icon('unplug')}</span><div class="alertwords">
      <h2>${e(name)} stopped reporting</h2><p>${e(message)}</p></div>
      ${arrow(offline.length>1?'Check servers':'Open server',offline.length>1?'go:launcher':actionKey('launcher',outage.host_id,'',name),'primary large','arrow-right')}</section>`
  }
  if(!html && issues.length && focused.kind==='fleet' && !awaitingRequests()){

    const first=issues[0]
    const notice=by('operator-advice-notice')
    if(notice?.dataset.observation===first.id+':'+first.revision)notice.hidden=true
    const target=first.agent_id?actionKey('agent',first.agent_id,first.host_id,first.name):first.host_id?actionKey('launcher',first.host_id,'',first.name):'go:incidents'
    html=`<section class="alertbar amber"><span class="liveicon">${icon('triangle-alert')}</span><div class="alertwords">
      <h2>${e(first.name||'Fleet observation')}</h2><p>${e(observationLabel(first))}</p></div>${arrow('Investigate',target,'primary large','arrow-right')}</section>`
  }
  // The primary incident and its secondary links arrive on independent
  // reads. Updating a count must not detach a button under a finger.
  const alerts=html
  html=historicalAlerts(historical)
  if(!rollup && (matches.length>2 || records?.has_more || records?.source_page?.has_next))html+=plain('All incidents','go:incidents','list')
  if(!rollup&&focused.kind==='fleet'&&issues.length&&matches.length) {
    const related=issues.filter(x=>!matches.some(r=>x.agent_id===r.agent_id)&&!(outage&&x.host_id===outage.host_id&&x.signal==='server_offline'))
    if(related.length)html+=plain(num(related.length)+' additional fleet observation'+(related.length===1?'':'s'),'notifications','bell')
  }
  box.hidden=!html&&!alerts
  const primary=by('star-alerts'),links=by('star-alert-links')
  primary.hidden=!alerts;links.hidden=!html
  draw(primary,alerts);draw(links,html)
  by('iv-issue-indicator').dataset.alert=String(matches.some(item=>phaseOf(item)!=='recovered'))
}
function meter(label,value) {
  const known=typeof value==='number' && Number.isFinite(value) && value>=0 && value<=100
  return `<div class="util"><div><span>${label}</span><b>${known?Math.round(value)+'%':'—'}</b></div>
    <div class="track">${known?'<i style="width:'+value+'%"></i>':''}</div></div>`
}
function renderServers() {
  const items=list(fleetData?.hosts?.items)
  // A compact status poll and a paged resource read can be several seconds
  // apart. Use the returned rows or their own same-response inventory only.
  const counts=fleetData?.hosts?.inventory,total=fleetData?.hosts?.page?.total_items
  const online=items.length===total?items.filter(h=>h.status==='online').length:
    validCount(counts?.online_hosts)&&counts?.hosts===total&&counts.online_hosts<=total?counts.online_hosts:null
  const intro=checkingHosts.size?'Checking servers':validCount(online)?num(online)+' of '+num(total)+' online':'View servers'
  const head=`<div class="sect"><h2>Servers</h2>${arrow(intro,'go:launcher')}</div>`
  const content=items.slice().sort((a,b)=>Number(b.status==='offline')-Number(a.status==='offline')).slice(0,2).map(h=>{
    const checking=checkingHosts.has(h.host_id),active=!checking&&serverReportCurrent(h)
    const summary=[h.region,Array.isArray(h.assigned_agent_ids)?num(h.assigned_agent_ids.length)+(h.assigned_agent_ids.length===1?' workload':' workloads'):''].filter(Boolean).join(' · ')
    const metrics=h.runtime_status?.system_metrics||h.runtime_status?.metrics||{}
    const cpu=metrics.cpu_percent??metrics.cpu
    const memory=metrics.memory_percent??metrics.memory
    const details=active&&(Number.isFinite(cpu)||Number.isFinite(memory))?
      `<div class="utils">${meter('CPU',cpu)}${meter('Memory',memory)}</div>`:
      `<p class="micro">Last sync · ${e(stamp(h.last_sync))}</p>`
    return `<button type="button" class="machine" data-star="${e(actionKey('launcher',h.host_id,'',h.name))}">
      <div class="row"><span class="flex">${glyph('server')}<span class="named"><b>${e(h.name||h.host_id)}</b><small>${e(summary)}</small></span></span>
      ${status(checking?'Checking':active?'Online':h.status==='online'?'Report stale':h.status==='offline'?'Offline':'Unknown',active?'green':'amber')}</div>${details}</button>`
  }).join('')
  draw(by('star-servers'),head+(content||empty(total===0?'No servers registered':refreshError?'Inventory delayed':'Loading servers',
    total===0?'Register a server to begin enrollment.':'Waiting for a server report.',total===0&&allowed('fleet.manage')?btn('Add server','add-server','plus'):'') ))
}
function renderWorkloads() {
  const search=by('star-find').value.trim().toLowerCase()
  const hosts=new Map(list(fleetData?.hosts?.items).map(h=>[h.host_id,h.name]))
  const quick=scope().kind==='fleet'?latest.quickStatus?.overview:null
  const source=fleetData?.agents?.items ?? quick?.rows
  const all=list(source).map(displayWorkload)
  const total=fleetData?.agents?.page?.total_items??quick?.total
  const nameOf=a=>a.host_name||hosts.get(a.launcher_host_id)||(a.launcher_host_id?'Assigned server':'Unassigned')
  const partial=validCount(total)&&total>all.length
  const prefix=by('star-count-prefix')
  if(prefix)prefix.hidden=!partial
  by('star-count').textContent=partial?num(all.length)+' of '+num(total):num(total)
  const unit=by('star-count-unit')
  if(unit)unit.textContent=validCount(total)?(total===1?'app':'apps'):''
  const preferences=layoutChoice()
  const fields=[
    ['host','Server','minmax(0,1.1fr)'],['cpu','Host CPU','minmax(0,.78fr)'],
    ['memory','Host memory','minmax(0,.91fr)'],['time','Last report · '+zone(records?.server_now),'minmax(0,1fr)'],
    ['release','Release','minmax(0,.7fr)']
  ].filter(([key])=>!Object.hasOwn(optionalColumns,key)||preferences.fields[key])
  const columns=['minmax(0,1.65fr)','minmax(0,1fr)',...fields.map(item=>item[2]),'18px'].join(' ')
  const host=by('star-list')
  if(host.style.getPropertyValue('--star-workload-grid')!==columns)host.style.setProperty('--star-workload-grid',columns)
  const heading=`<div class="workhead col"><span>App</span><span>Status</span>${fields.map(([key,label])=>`<span data-column="${key}">${label}</span>`).join('')}<span></span></div>`
  const measure=value=>Number.isFinite(value)&&value>=0&&value<=100?Math.round(value)+'%':'—'
  const failed=currentRequestFailures()
  const rows=all.filter(a=>[a.name,a.agent_id,nameOf(a),health(a).label,failed.has(a.agent_id)?'Requests failing':''].join(' ').toLowerCase().includes(search)).map(a=>{
    const h=health(a), runtime=displayRuntime(a), services=Object.keys(runtime.services||{})
    const whenOld=['Report stale','Offline','Stopped','Unconfirmed','Checking'].includes(h.label)
    const failures=list(runtime.failed_services).length?runtime.failed_services:services.filter(name=>{
      const row=runtime.services[name]
      return row?.alive===false||row?.healthy===false&&!window.ivAwaitingFirstHttpCheck?.(row)
    })
    const problem=failures.length&&services.length>1&&!whenOld?failures[0]+' needs attention':''
    const releaseMismatch=!whenOld&&runtime.payload_mode!=='external-process'&&a.payload_hash&&runtime.payload_hash&&a.payload_hash!==runtime.payload_hash
    const cmd=a.current_command_receipt
    const inProgress=cmd?.command==='restart'&&['queued','acknowledged'].includes(cmd.status)&&
      cmd.agent_id===a.agent_id&&cmd.launcher_host_id===a.launcher_host_id&&cmd.expected_payload_hash===a.payload_hash&&!ws.context.synthetic
    const progress=inProgress?(['starter-setup','demo-placement'].includes(cmd.issued_by)?'Confirming setup':'Restart pending'):''
    const detail=[progress,whenOld&&workloadPorts(a)?'Last reported':'',workloadPorts(a),problem,releaseMismatch?'Different release reported':''].filter(Boolean).join(' · ')
    const failing=failed.get(a.agent_id)
    const disconnected=list(fleetData?.hosts?.items).some(host=>host.host_id===a.launcher_host_id&&host.status==='offline')
    const requestHealth=failing?status(failing.intermittent?'Mixed responses':'Requests failing',failing.tone):problem?status('Service failed','red'):releaseMismatch?status('Check release','amber'):disconnected&&h.label==='Healthy'?status('App checks passed · server offline','amber'):status(h.label,h.color)
    const values={host:nameOf(a),cpu:measure(a.reported_usage?.cpu),memory:measure(a.reported_usage?.memory),
      time:epoch(a.runtime_status_at)?localWhen(a.runtime_status_at,records?.server_now):'—',release:whenOld?'Unconfirmed':releaseMismatch?'Check release':runtime.payload_hash&&runtime.payload_hash===a.payload_hash?(a.app_release?.label||'Assigned version'):'—'}
    const info=fields.map(([key,label])=>`<span class="work-field" data-column="${key}">
      <span class="field-caption">${label}</span><span class="field-value">${e(values[key])}${values[key]==='—'?'<span class="sr">Not reported</span>':''}</span>
    </span>`).join('')
    return `<button type="button" class="workrow col" data-star="${e(actionKey('agent',a.agent_id,a.launcher_host_id,a.name))}">
      <span class="flex work-identity">${glyph(runtime?.gateway_alive?'app-window':'box')}<span class="named"><b>${e(a.name||a.agent_id)}</b><small>${e(detail)}</small></span></span>
      <span class="work-health">${requestHealth}</span><span class="work-fields">${info}</span>${icon('chevron-right',15,'dim')}</button>`
  }).join('')
  draw(by('star-list'),rows?heading+rows:search?empty('No matching workloads','Try another name, health or server.',plain('Search full inventory','full-search','search')):
    total===0?empty('No workloads registered','Start with an application package or observe an existing service.',allowed('deployments.write')?btn('Add workload','add-workload','plus'):''):
    empty(refreshError?'Inventory delayed':'Loading workload reports','Health is unconfirmed until a current report arrives.'))
  const complete=Array.isArray(source)&&all.length===total
  const snapshot=fleetSnapshot()
  const aggregate=snapshot?.current&&snapshot.h?.total===total?snapshot.h:null
  const states=all.map(item=>health(item).label)
  const healthy=states.filter(name=>name==='Healthy').length
  const unhealthy=states.filter(name=>name==='Unhealthy').length
  const current=complete||checkingAgents.size>0
  const stats=current?{healthy,unhealthy,unknown:states.length-healthy-unhealthy}:
    aggregate&&{healthy:aggregate.healthy,unhealthy:aggregate.bad,unknown:aggregate.unknown}
  const summary=validCount(stats?.healthy)&&validCount(stats?.unhealthy)&&validCount(stats?.unknown)&&
    stats.healthy+stats.unhealthy+stats.unknown===(current?all.length:total)
  const totals=by('star-totals')
  totals.hidden=!summary
  if(summary)draw(totals,`<span>App checks · ${current&&!complete?'Shown here · ':search||!complete?'Whole fleet · ':''}${num(stats.healthy)} healthy · ${num(stats.unhealthy)} unhealthy · ${num(stats.unknown)} unconfirmed</span>`)
  const detail=by('home-breakdown')
  if(detail)detail.hidden=!summary
}
function reviewSetupReplies(){
  if(!APP_CONFIG.demo_mode||!operating()||!allowed('workspace.read'))return
  const rows=list(fleetData?.receipts?.items).filter(r=>r.command==='restart'&&r.outcome_unknown&&
    ['starter-setup','demo-placement'].includes(r.issued_by))
  if(!rows.length)return toast('No missing replies in the current report.','info')
  sheet('Setup history',note('These earlier commands did not return a final result in time. A later health check describes the running app.')+
    '<div class="opts">'+rows.map(r=>row(window.ivReceiptSummary(r).target||'Starter app',
      localWhen(r.issued_at,records?.server_now),'history',actionKey('receipt',r.command_id))).join('')+'</div>'+
    '<div class="footactions">'+link('View workloads','deployments','box')+btn('Done','close','','primary')+'</div>',{lead:workspace})
}
function historyRows() {
  const receipts=list(fleetData?.receipts?.items)
  const section=by('star-history')
  const preferred=layoutChoice().historyRows
  // The demo can queue starter setup, then replace it with the user's
  // placement choice. Collapse only a confirmed supersession for that same
  // workload. The full activity log and the individual receipts stay intact.
  const automatic=r=>APP_CONFIG.demo_mode&&r.command==='restart'&&
    (r.issued_by==='starter-setup'||r.issued_by==='demo-placement')
  const target=r=>r.agent_id||r.target_id
  const placements=new Map()
  for(const r of receipts)if(automatic(r)&&r.issued_by==='demo-placement'&&target(r))
    placements.set(target(r),Math.max(placements.get(target(r))||0,Number(r.issued_at)||0))
  const visibleReceipts=receipts.filter(r=>!(automatic(r)&&r.issued_by==='starter-setup'&&
    r.status==='cancelled'&&r.last_source==='command-superseded'&&!r.outcome_unknown&&
    !r.acked_at&&!r.first_offer_at&&r.issued_at>0&&placements.get(target(r))>=r.issued_at))
  const uncertain=visibleReceipts.filter(record=>automatic(record)&&record.outcome_unknown)
  // Preserve the original receipts. A later successful health check cannot
  // prove a particular setup command ran. Batch the missing replies once.
  const group=new Set(uncertain)
  const content=visibleReceipts.filter(record=>!group.has(record)).filter((record,index)=>index<preferred||record.outcome_unknown||['queued','acknowledged'].includes(record.status)).map(record=>{
    const info=window.ivReceiptSummary(record)
    let title=[actionName(record),info.target].filter(Boolean).join(' · ')
    let detail=[info.status,record.outcome_unknown?'Check the result before trying again.':record.status==='failed'?'Review the latest app status.':''].filter(Boolean).join(' · ')
    if(automatic(record)){
      const expired=record.status==='failed'&&!record.outcome_unknown&&!record.acked_at&&!record.first_offer_at&&
        record.error?.startsWith('Automatic starter setup expired before dispatch.')
      const state=record.outcome_unknown?'Setup unconfirmed':record.last_source==='sample-setup'?'Sample setup':expired?'Setup expired':
        ({queued:'Setup queued',acknowledged:'Setting up',cancelled:'Setup cancelled',
          completed:'Setup completed',failed:'Setup failed',expired:'Setup expired'})[record.status]||'Setup status unknown'
      title=info.target+' · '+state
      const agent=list(fleetData?.agents?.items).find(a=>a.agent_id===target(record))
      detail=expired?'No restart ran. Check the server connection and release approval.':
        laterSetupReport(agent,record)?'Earlier download failed (HTTP 429). App checks passed later.':
        record.status==='completed'?'Automatic setup':info.reason
    }
    return row(title,detail,'history',actionKey('receipt',record.command_id||info.id),
      `<time class="time">${localWhen(record.completed_at||record.issued_at,records?.server_now)}</time>`)
  }).join('')
  const setup=uncertain.length?row(uncertain.length===1?'One setup reply missing':num(uncertain.length)+' setup replies missing',
    'The launcher did not confirm these earlier commands in time. Check current app health in Workloads.',
    'history','missing-setup'):''
  section.hidden=(!uncertain.length&&!content)||!!ws.context.synthetic
  if(section.hidden)return
  draw(section,`<div class="sect"><h2>Recent changes</h2>${arrow('View all','go:trust-receipts')}</div>`+
    (setup+content||`<p class="pad padtop">${fleetData?'No recent actions for this selection.':'Loading recent activity…'}</p>`))
}
function renderFleet() {
  const inv=scope().kind==='fleet'?latest.quickStatus?.inventory||latest.lastStatus?.inventory:null
  const count=fleetData?.agents?.page?.total_items??inv?.agents,hosts=fleetData?.hosts?.page?.total_items??inv?.hosts
  const description=by('star-description')
  description.hidden=!fleetPanel||matchesFocus(scope())
  if(!description.hidden)draw(description,`<span class="inline">${icon('box',15)}${e(scope().label)} only ${plain('All apps','reset-scope','layers')}</span>`)
  const at=records?.server_now||latest.quickStatus?.server_time||latest.lastOperations?.generated_at
  draw(by('star-snapshot'),epoch(at)?`${icon('clock',14)} <time datetime="${iso(at)}">${clock(at)} ${zone(at)}</time>`:'')
  alertList();renderWorkloads();historyRows()
  const layout=layoutChoice()
  const showTraffic=layout.traffic===true
  const showServers=layout.servers===true||!!refreshError
  by('star-grid').hidden=!showTraffic&&!showServers
  by('star-traffic').hidden=!showTraffic
  by('star-servers').hidden=!showServers
  by('star-grid').classList.toggle('single-panel',!showTraffic||!showServers)
  if(showTraffic)renderChart()
  renderServers()
  motion.ready()
  const box=by('star-empty')
  box.hidden=hosts!==0||count!==0
  if(fleetPanel&&count===0){
    box.hidden=false
    draw(box,empty('Focused workload unavailable','Clear focus to see the current fleet.',btn('Clear focus','clear-focus','x')))
    return
  }
  if(!box.hidden) draw(box,`${glyph('server')}<h2>Connect your first server</h2><p>Name your Linux server and run setup there. Then add an app.</p>
    <div class="actions">${allowed('fleet.manage')?btn('Register server','add-server','plus','primary'):''}${allowed('release.manage')?btn('Open setup','setup','terminal'):''}${link('Read setup guide','docs','book-open')}</div>`)
}
function render() {
  if(!mapVisible)closeMap()
  if(!operating())return
  fleetWarning()
  const s=scope()
  if(activeView==='incidents'){renderIncidents();return}
  if(!onOverview())return
  const fleet=isFleetPage()
  by('star-extra').hidden=!fleet||!layoutDraft
  by('view-overview').dataset.focus=s.kind
  by('view-overview').setAttribute('aria-labelledby',fleet?'desk-focus-title':'star-detail-title')
  by('star-heading').hidden=!fleet
  by('star-surface').hidden=!fleet
  by('star-lens').hidden=fleet
  by('star-empty').hidden=true
  if(fleet)renderFleet()
  else if(mapVisible)renderMap()
  else {renderDetail(s);motion.ready()}
  if(restoredScroll!==null && fleetData){
    const top=restoredScroll;restoredScroll=null
    requestAnimationFrame(()=>{if(onOverview())page.scrollTop=top})
  }
}
function sourceNavigation(type){
  const sources=records?.[type+'_page']
  if(!sources||!sources.has_next&&!sources.has_previous)return ''
  const name=type==='source'?'Workloads':'Routes'
  return '<nav class="row source-nav" aria-label="'+name+'">'+
    btn('Previous',type+'-prev','chevron-left','small',sources.has_previous?'':'disabled')+
    '<span class="micro">'+name+' · Group '+num(sources.number)+' of '+num(Math.ceil(sources.sources/sources.size))+'</span>'+
    btn('Next',type+'-next','chevron-right','small',sources.has_next?'':'disabled')+'</nav>'
}
function renderIncidents() {
  let node=by('star-incident-list')
  if(!node) {
    node=document.createElement('div');node.id='star-incident-list';node.className='star'
    by('view-incidents').prepend(node)
  }
  const selected=scope()
  const incidents=list(records?.items).filter(item=>selected.kind==='fleet'||selected.kind==='agent'&&item.agent_id===selected.id||
    selected.kind==='launcher'&&item.host_id===selected.id||selected.kind==='selection'&&
      (selected.selectionType==='launcher'?list(selected.hostIds).includes(item.host_id):list(selected.ids).includes(item.agent_id)))
  const historical=incidents.filter(historicalIncident),active=incidents.filter(r=>!historicalIncident(r))
  const visible=active.slice(0,incidentLimit)
  const requests=JSON.stringify([...new Set(visible.filter(row=>row.agent_id&&row.host_id&&(row.synthetic||!reportMissing(row,null,true)))
    .map(row=>JSON.stringify([row.agent_id,row.host_id])))])
  if(requests!==node.dataset.appRequests){
    node.dataset.appRequests=requests
    window.renderIncidentCommand?.()
  }
  draw(node,`<div class="stack">${active.slice(0,incidentLimit).map(alertMarkup).join('')||
    (records?'':note('Checking recent requests…'))}
    ${historicalAlerts(historical)}
    ${active.length>incidentLimit?plain('Show more · '+num(incidentLimit)+' of '+num(active.length),'more-incidents','list'):''}
    ${sourceNavigation('route')}${sourceNavigation('source')}</div>`)
}
// Keep the toolbar node installed at startup. The shared fleet search binds
// directly to this input and invalidates previous matches before each read.
const mapPanel=by('operations-fleet-navigator'),mapViewport=by('star-map-viewport')
const mapContent=by('star-map-content'),mapField=by('iv-fleet-search')
let mapPage=1
function clearMapSearch() {
  mapField.value=''
  mapField.dispatchEvent(new Event('input'))
}
function closeMap() {
  if(mapPanel.hidden)return
  clearMapSearch()
  mapPanel.hidden=true
  by('star-lens').after(mapPanel)
  draw(mapContent,'')
  draw(by('star-map-summary'),'')
}
function mapRows(hosts,agents) {
  const selected=scope()
  const active=(kind,id)=>selected.kind===kind&&selected.id===id?' aria-current="true"':''
  const groups=new Map(hosts.map(host=>[host.host_id,{host,items:[]}]))
  for(const agent of agents) {
    const id=agent.launcher_host_id||''
    if(!groups.has(id))groups.set(id,{items:[],label:agent.host_label})
    groups.get(id).items.push(agent)
  }
  const rows=[]
  for(const [id,{host,items,label}] of groups) {
    const name=host?.name||label||id
    // The server determines sync freshness. A missing timestamp, a conflicting
    // signal or a failed refresh cannot establish a current connection.
    const online=serverReportCurrent(host)
    const sync=!host?'':checkingHosts.has(id)?status('Checking','amber'):
      online?status('Online','green'):status(host?.status==='online'?'Report stale':'No current sync','amber')
    const region=host?host.region||'Assigned workloads':'Server report outside this page'
    const parent=id?`<button type="button" class="maphost"${active('launcher',id)} data-star="${e(actionKey('launcher',id,'',name))}">
      ${glyph('server')}<span class="named"><b>${e(name)}</b><small>${e(region)}</small></span>${sync}</button>`:
      '<div class="maphost">No server assigned</div>'
    const children=items.map(a=>{
      const state=health(a)
      return `<button type="button" class="mapchild"${active('agent',a.agent_id)} data-star="${e(actionKey('agent',a.agent_id,id,a.name))}">
        ${glyph('box')}<span class="named"><b>${e(a.name||a.agent_id)}</b></span>${status(state.label,state.color)}</button>`
    }).join('')
    rows.push(`<div class="limb">${parent}<div class="mapchildren">${children}</div></div>`)
  }
  let branches=''
  for(let i=0;i<rows.length;i+=2)branches+='<div class="mapbranch">'+rows[i]+(rows[i+1]||'')+'</div>'
  return `<button type="button" class="maproot" data-star="home">${glyph('layers')}<span>${e(workspace)}</span></button>
    <div class="limbs">${branches}</div>`
}
function renderMap() {
  const lens=by('star-lens'),selected=scope()
  const detail=selected.kind==='fleet'?'Open a server or workload to see its details.':
    'Viewing the whole fleet · Current scope is '+(selected.label||selected.id||'Selected resources')
  if(mapPanel.parentElement!==lens) {
    draw(lens,`<div class="head maphead"><div class="titlebox">${plain('Fleet overview','home','chevron-left')}<h1 id="star-detail-title" tabindex="-1">Fleet map</h1><p id="star-map-description"></p></div></div>`)
    lens.append(mapPanel)
  }
  draw(by('star-map-description'),e(detail))
  mapPanel.hidden=false
  const hosts=list(fleetData?.hosts?.items),agents=list(fleetData?.agents?.items)
  const servers=fleetData?.hosts?.page,workloads=fleetData?.agents?.page
  const totalPages=Math.max(servers?.total_pages||1,workloads?.total_pages||1)
  const number=Math.max(servers?.number||1,workloads?.number||1)
  const hasData=!!(hosts.length||agents.length)
  mapViewport.setAttribute('aria-busy',String(!fleetData&&!refreshError))
  draw(mapContent,hasData?mapRows(hosts,agents):
    !fleetData?empty(refreshError?'Map unavailable':'Loading fleet map',refreshError?'Refresh the fleet to try again.':'Reading servers and workloads.'):
    empty('No servers or workloads','Register a server to start building your fleet.',allowed('fleet.manage')?btn('Add server','add-server','plus'):''))
  const summary=by('star-map-summary')
  summary.hidden=!hasData
  const count=(n,label)=>num(n)+' '+label+(n===1?'':'s')
  const pages=totalPages>1?`<nav aria-label="Fleet map pages">${btn('Previous','map-prev','chevron-left','plain',number>1?'':'disabled')}
    <span role="status">Page ${num(number)} of ${num(totalPages)}</span>${btn('Next','map-next','chevron-right','plain',number<totalPages?'':'disabled')}</nav>`:''
  draw(summary,`<span>${count(servers?.total_items,'server')} · ${count(workloads?.total_items,'workload')}${totalPages>1?' in fleet':''}</span>${pages}`)
}
function installMap() {
  const results=by('desk-matches'),search=mapField.closest('.iv-fleet-navigator-actions')
  const clear=by('star-map-clear'),minus=by('iv-fleet-zoom-out'),plus=by('iv-fleet-zoom-in')
  mapField.addEventListener('input',()=>{clear.hidden=!mapField.value})
  clear.addEventListener('click',()=>{clearMapSearch();mapField.focus()})
  const dismissResults=()=>mapField.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  search.addEventListener('focusout',event=>{
    if(!search.contains(event.relatedTarget)&&!results.hidden)dismissResults()
  })
  search.addEventListener('keydown',event=>{
    if(event.isComposing||event.defaultPrevented||results.hidden)return
    if(event.key==='Escape'){
      event.preventDefault();dismissResults();mapField.focus();return
    }
    const options=[...results.querySelectorAll('button')]
    if(!options.length)return
    const i=options.indexOf(event.target),key=event.key
    if(!['ArrowDown','ArrowUp'].includes(key)&&!(i>=0&&['Home','End'].includes(key)))return
    event.preventDefault()
    options[key==='Home'?0:key==='End'?options.length-1:key==='ArrowDown'?(i+1)%options.length:i<1?options.length-1:i-1].focus()
  })
  let zoom=100
  function scale(value,fit=false){
    const x=(mapViewport.scrollLeft+mapViewport.clientWidth/2)/zoom
    const y=(mapViewport.scrollTop+mapViewport.clientHeight/2)/zoom
    zoom=value
    mapContent.style.zoom=zoom+'%'
    mapContent.style.width=zoom+'%'
    by('star-map-scale').textContent=zoom+'%'
    minus.disabled=zoom<=80
    plus.disabled=zoom>=200
    mapViewport.scrollLeft=fit?0:x*zoom-mapViewport.clientWidth/2
    mapViewport.scrollTop=fit?0:y*zoom-mapViewport.clientHeight/2
  }
  minus.addEventListener('click',()=>scale(zoom-20))
  plus.addEventListener('click',()=>scale(zoom+20))
  by('iv-fleet-fit').addEventListener('click',()=>scale(100,true))
  // Touch and keyboard use native scrolling and retain browser pinch zoom.
  let drag
  mapViewport.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='mouse'||event.button!==0||event.target.closest('button'))return
    if(mapViewport.scrollWidth<=mapViewport.clientWidth&&mapViewport.scrollHeight<=mapViewport.clientHeight)return
    drag={id:event.pointerId,x:mapViewport.scrollLeft+event.clientX,y:mapViewport.scrollTop+event.clientY}
    mapViewport.setPointerCapture(event.pointerId)
    mapViewport.classList.add('dragging')
  })
  mapViewport.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return
    mapViewport.scrollTo(drag.x-event.clientX,drag.y-event.clientY)
  })
  mapViewport.addEventListener('lostpointercapture',()=>{drag=null;mapViewport.classList.remove('dragging')})
}

async function refresh(force=false) {
  if(!operating()||document.hidden||!allowed('workspace.read')||!readsFleet())return
  const selected=mapVisible?{kind:'fleet'}:scope()
  const key=identity()+':'+selectedRequest+':'+activeView+':'+(mapVisible?mapPage:0)
  if (inFlight && inFlight.key===key&&!force)return
  if (!force && !inFlight && fleetData && records && recentlyRendered===key && performance.now()-readNow<900){
    refreshLater(selectedRequest?7000:15000)
    return
  }
  const generation=++version
  inFlight?.abort()
  const ctl=inFlight=new AbortController(), connection=connectivityEpoch
  ctl.key=key
  const token=identity()
  const controller=AbortSignal.any([ctl.signal,AbortSignal.timeout(12500)])
  const active=()=>current()&&operating()&&generation===version&&identity()===token
  const params=new URLSearchParams({scope_kind:selected.kind,scope_id:selected.id||'',
    scope_ids:list(selected.ids).join(','),scope_host_ids:list(selected.hostIds).join(','),
    scope_selection_type:selected.selectionType||'agent'})
  if(activeView==='incidents'){params.set('source_page',String(sourcePage));params.set('route_page',String(routePage))}
  if(selected.kind==='agent'&&selected.id)params.set('agent_id',selected.id)
  if(selectedRequest && selected.kind==='agent' && activeView==='overview')params.set('request_id',selectedRequest)
  const operation=selected.kind==='agent'?pendingFor(selected.id):null
  if(!selectedRequest&&(!operation||operation.terminal)&&selected.kind==='agent'&&!fleetPanel&&activeView==='overview')
    params.set('focus_latest','1')
  // A service-level action can be unrelated to the GET being investigated.
  // Keep the selected request pinned and look up that action by its own scope.
  const separate=operation && selectedRequest && operation.request!==selectedRequest
  if(operation && !separate)params.set('client_request_id',operation.id)
  async function readOtherReceipt(){
    if(!separate || operation.terminal || !allowed('logs.read'))return null
    const q=new URLSearchParams({agent_id:operation.agent,client_request_id:operation.id})
    if(operation.request)q.set('request_id',operation.request)
    return (await readApi('investigations?'+q,controller)).receipt
  }
  if(!fleetData)by('ns-progress').hidden=false
  // Show each part of the first fleet read as soon as it is available.
  // Detail, pending commands and recovery still need their complete,
  // current responses before reconciliation.
  const firstFleetRead=()=>active() && !controller.aborted && onOverview() && !mapVisible &&
    (selected.kind==='fleet'||fleetPanel) && !operation && !selectedRequest
  const validInventory=value=>Array.isArray(value?.agents?.items) && Array.isArray(value?.hosts?.items)
  async function inventory(){
    if(mapVisible) {
      // Both lists use the same snapshot. A workload's server may be on a
      // different page, so request its current name along with the assignment.
      const query=new URLSearchParams({kinds:'agents,hosts',scope_kind:'fleet',sort:'name',include_host_names:'1',limit:'100',page:String(mapPage)})
      const payload=await readApi('fleet/resources?'+query,controller)
      return {...payload.resources,server_time:payload.server_time}
    }
    const result=await window.ivDesk.resources('agents,hosts,receipts',selected,'',selected.kind==='fleet'?8:24,controller,'attention',fleetData?'auto':'high')
    if(active()&&validInventory(result)&&selected.kind==='fleet')rememberInventory(result.agents.items)
    // An inventory response may paint the read-only header before slower logs.
    // Commands, incident matching and receipts still wait for both snapshots.
    if(active()&&!controller.aborted&&!fleetData&&!records&&!operation&&!selectedRequest&&onOverview()&&
        !mapVisible&&!fleetPanel&&selected.kind==='agent'&&validInventory(result)){
      const a=result.agents.items.find(r=>r.agent_id===selected.id&&(!selected.hostId||selected.hostId===r.launcher_host_id))
      if(a){
        draw(by('star-lens'),`<div class="head"><div class="titlebox">${workPath()}<h1 id="star-detail-title" tabindex="-1">${e(a.name||selected.label)}</h1></div></div>
          <div class="panel pad" role="status">${e(a.host_label||selected.label)} · ${e(health(a).label)}<p class="micro">Loading recent requests…</p></div>`)
      }
    }
    if(!fleetData && firstFleetRead() && validInventory(result)){
      fleetData=result
      reportNow(fleetData,'server_time')
      renderFleet()
    }
    return result
  }
  async function requests(){
    if(!allowed('logs.read'))return emptyList()
    const result=await readApi('investigations?'+params,controller,records?'auto':'high')
    if(active())await loadCheckProgress(result,controller)
    if(firstFleetRead() && awaitingRequests() && Array.isArray(result?.items)){
      records=result
      reportNow(records)
      alertList()
      renderChart()
      motion.ready()
    }
    return result
  }
  const [assets,events,otherReceipt]=await Promise.allSettled([inventory(),requests(),readOtherReceipt()])
  if (!active())return
  refreshError=detailError=''
  if (assets.status==='fulfilled' && validInventory(assets.value)) {
    // Browsers can report offline while the dashboard is reachable. Require
    // a successful in-scope read initiated since the last offline event.
    if(connection===connectivityEpoch&&events.status==='fulfilled'&&Array.isArray(events.value?.items))
      workspaceOffline=false
    fleetData=assets.value
    reportNow(fleetData,'server_time')
    if(mapVisible)mapPage=Math.max(fleetData.agents.page?.number||1,fleetData.hosts.page?.number||1)
    checkingAgents.clear();checkingHosts.clear()
  }
  else refreshError=fleetData?'Fleet refresh delayed. Last received inventory '+localWhen(fleetData.server_time)+'.':'Fleet inventory is unavailable. Refresh to try again.'
  if(separate && !operation.terminal && pendingFor(selected.id)===operation) {
    if(otherReceipt.status==='fulfilled' && otherReceipt.value)reconcile(operation,otherReceipt.value)
    else operation.message='The restart result is unavailable. Check its status before retrying.'
  }
  if(events.status==='fulfilled' && Array.isArray(events.value?.items)) {
    records=events.value
    reportNow(records)
    if(operation && !separate && pendingFor(selected.id)===operation)reconcile(operation,records.receipt)
    if(activeView==='overview'&&!fleetPanel&&selected.kind==='agent'&&!selectedRequest&&records.items.length){
      const candidate=records.items.find(r=>r.agent_id===selected.id && !!r.request_id)
      if(candidate && (!operation||operation.terminal)) {
        selectedRequest=candidate.request_id
        const url=new URL(location.href)
        url.searchParams.set('request',selectedRequest)
        history.replaceState({...history.state},'',url)
      }
    }
  } else detailError=records?'Request refresh delayed. Last received evidence '+localWhen(records.server_now)+'.':'Request evidence is unavailable. Workload reports are shown separately.'
  inFlight=null;by('ns-progress').hidden=true
  recentlyRendered=key;readNow=performance.now()
  if(modal.open&&modal.classList.contains('incident-report')&&!hasReport(selectedReport()))dismiss()
  render()
  const waitingForWorkload=selected.kind==='agent'&&operationWaiting(selectedAgent(),selectedReport())
  refreshLater(waitingForWorkload?1500:operation&&!operation.terminal?2200:selectedRequest?7000:15000)
}

// fleet-summary
// Only use received aggregates. An inventory page and a compact status snapshot
// have different meanings. Never compute totals from whichever rows are visible.
function fleetSnapshot(){
  if(!operating()||!allowed('workspace.read')||!permitted('overview'))return null
  const full=[latest.quickStatus,latest.lastStatus].filter(s=>s?.inventory&&!s.resource_page&&s.overview&&epoch(s.server_time))
    .sort((a,b)=>epoch(b.server_time)-epoch(a.server_time))[0]
  const ops=latest.lastOperations, at=epoch(ops?.runtime_snapshot_at||ops?.generated_at)
  const stats=ops?.summary||{}
  const age=value=>value?reportNow(full,'server_time')-epoch(value):Infinity
  const inTime=value=>age(value)>=-5&&age(value)<=120
  const freshOps=inTime(at)&&inTime(ops?.generated_at)
  const inv=full?.inventory, totals=full?.overview
  const good=(t,h,b,u)=>[t,h,b,u].every(validCount)&&h+b+u===t
  const health=full && inv.agents===totals.total && good(totals.total,totals.healthy,totals.unhealthy,totals.unknown)?
    {total:totals.total,healthy:totals.healthy,bad:totals.unhealthy,unknown:totals.unknown,at:epoch(full.server_time)}:null
  const fallback=good(stats.services,stats.healthy_services,stats.reported_unhealthy_services,stats.unconfirmed_services)?
    {total:stats.services,healthy:stats.healthy_services,bad:stats.reported_unhealthy_services,unknown:stats.unconfirmed_services,at}:null
  const h=health && (!fallback||health.at>=fallback.at)?health:fallback
  const useInventory=full && (!at||epoch(full.server_time)>=at)
  const hosts=useInventory?inv.hosts:stats.hosts
  const online=useInventory?inv.online_hosts:validCount(hosts)&&validCount(stats.offline_hosts)?hosts-stats.offline_hosts:null
  const servers=validCount(hosts)&&validCount(online)&&online<=hosts?{total:hosts,online,offline:hosts-online}:null
  const observations=ops?.overview_activity
  const activity=allowed('logs.read')&&freshOps&&observations?.available===true&&!observations.stale
  const canReadActivity=activity&&validCount(stats.requests_5m)
  return {h,servers,ops,stats,clock:h?.at||epoch(full?.server_time)||at,
    current:age(h?.at||full?.server_time||at)>=-5&&age(h?.at||full?.server_time||at)<70,inv:inTime(full?.server_time)?inv:null,
    inventoryAt:epoch(full?.server_time),activity,canReadActivity,freshOps}
}
function openFleetSummary(){
  const data=fleetSnapshot()
  if(!data)return toast('Fleet reports are not available yet.','info')
  const {h,servers,inv,stats,current,canReadActivity,activity}=data
  const value=(n,suffix='')=>validCount(n)?num(n)+suffix:'Unreported'
  const measure=(title,result,view,tone='')=>{
    const can=view&&permitted(view)
    return `<${can?'button type="button" data-star="fleet-go:'+e(view)+'"':'div'} class="fleet-measure">
      <span>${e(title)}</span><strong class="${tone}">${e(result)}</strong>${can?icon('chevron-right',14,'dim'):''}
      </${can?'button':'div'}>`
  }
  const sections=[]
  if(h)sections.push(`<section><h3>${value(h.total)} app${h.total===1?'':'s'}</h3>
    ${measure('Healthy',value(h.healthy),'deployments')}
    ${measure('Reported unhealthy',value(h.bad),'incidents',current&&h.bad?'red':'')}
    ${measure('Unconfirmed',value(h.unknown),'deployments',current&&h.unknown?'amber':'')}</section>`)
  if(servers)sections.push(`<section><h3>${value(servers.total)} server${servers.total===1?'':'s'}</h3>
    ${measure('Online',value(servers.online),'launcher')}
    ${measure('Offline',value(servers.offline),'launcher',current&&servers.offline?'amber':'')}
    ${measure('Capacity audited',value(inv?.audited_hosts),'capacity-audit')}</section>`)
  if(allowed('logs.read'))sections.push(`<section><h3>Received in 5 minutes</h3>
    ${measure('Gateway requests',canReadActivity?value(stats.requests_5m):'Unreported','network')}
    ${activity&&data.ops?.telemetry_drop_coverage?.recent_drops_known>0?measure('Dropped reports',value(data.ops.telemetry_drop_coverage.recent_drops_known),'console','amber'):''}
    ${measure('Security events',activity?value(stats.security_events_5m):'Unreported','security')}
    ${measure('App and runtime errors',activity?value(stats.runtime_errors_5m):'Unreported',null)}
    <div class="fleet-log-links">
      ${permitted('app-logs')?btn('Application logs','fleet-go:app-logs','terminal','plain small'):''}
      ${permitted('console')?btn('Runtime logs','fleet-go:console','list','plain small'):''}
    </div></section>`)
  const examples=list(latest.quickStatus?.overview?.rows).filter(r=>r.status==='online'&&r.health==='unhealthy'&&r.agent_id)
  const attention=current && examples.length && h?.bad && h.at===epoch(latest.quickStatus?.server_time)?
    `<section class="fleet-examples"><h3>Apps to inspect</h3>${examples.slice(0,3).map(r=>row(r.name||'Workload',r.host_name||'Server unconfirmed','box',actionKey('agent',r.agent_id,r.launcher_host_id||'',r.name||'Workload'))).join('')}</section>`:''
  const age=current?'':'Historical snapshot. Current health is unconfirmed. '
  const timings=[data.clock?'As of '+stamp(data.clock):'',
    canReadActivity&&Math.abs(epoch(data.ops.generated_at)-data.clock)>15?'Activity through '+stamp(data.ops.generated_at):''].filter(Boolean)
  sheet('Fleet summary',`<p class="bodycopy">${e(age+timings.join(' · '))}</p>
    <div class="fleet-summary-grid">${sections.join('')}</div>${attention}
    <div class="footactions">${permitted('incidents')?btn('Open incidents','fleet-go:incidents','activity'):''}${btn('Fleet overview','go:overview','layout-grid','primary')}</div>`,
    {kind:'',lead:workspace+' · Entire fleet'})
}

// incident-status
// One read model for the fleet and the selected request. An old request or a
// successful restart is never a substitute for fresh evidence about this route.
function wholeRestartCompletedAt(r){
  const cmd=r?.workload_restart
  return cmd?.status==='completed'&&!cmd.outcome_unknown?epoch(cmd.completed_at):null
}
function routeStatus(r,agent,op){
  const stale=reportMissing(r,agent,true)
  const bound=r.service_restart&&(!r.receipt||r.service_restart.issued_at>r.receipt.issued_at)?r.service_restart:r.receipt
  const receipt=op&&!op.terminal?op.receipt:!bound||op?.receipt?.issued_at>bound.issued_at?op?.receipt:bound
  const pending=op?.blocked || ['queued','acknowledged'].includes(receipt?.status)
  const later=epoch(r.latest_failure_at)>epoch(r.observed_at)
  const latest=later?observedErrors(r).find(row=>row.at===r.latest_failure_at):null
  const now=epoch(records?.server_now)?reportNow():null
  const interval=Number(r.public_interval_seconds||r.window_seconds)||60
  const workloadAt=wholeRestartCompletedAt(r)
  const threshold=Math.max(epoch(r.latest_failure_at)||0,epoch(r.observed_at)||0,
    epoch(r.replacement_at)||0,workloadAt||0,epoch(receipt?.issued_at)||0,epoch(receipt?.completed_at)||0,epoch(receipt?.late_result_at)||0)
  const current=(key,maxAge)=>{
    const at=epoch(r.evidence?.[key]?.at),state=evidenceState(r,key)
    if(!now||!at||at>now+5||now-at>maxAge)return 'unknown'
    // A newer command receipt can arrive before the next route snapshot.
    // Neither an earlier pass nor an earlier failure describes that restart.
    if(workloadAt&&at<=workloadAt)return 'unknown'
    if(state==='passed' && at<=threshold)return 'unknown'
    return state
  }
  const local=stale?'unknown':current('local',70)
  const traffic=current('traffic',90)
  const https=r.monitor_id?current('public',interval*2+10):'unknown'
  const intermittent=r.intermittent===true&&traffic!=='unknown'&&!stale
  const serving=local==='passed'&&traffic==='passed'&&!stale&&!intermittent
  const publicComplete=serving && https==='passed' && phaseOf(r)==='recovered'
  const localComplete=serving && r.route_recovery?.state==='passed' && !r.public_check_configured && !r.monitor_id
  const waitingForWorkload=r.workload_restart?.outcome_unknown||['queued','acknowledged'].includes(r.workload_restart?.status)
  const complete=!pending&&!waitingForWorkload&&!receipt?.outcome_unknown&&!op?.blocked&&(publicComplete||localComplete)
  const progress=https==='passed'?(complete?2:r.public_passes===1||r.publicProgress===1?1:null):null
  const req=requestLabel(r)
  const next=epoch(r.next_public_check_at)
  const expected=now&&next>now&&next<=now+interval?' Scheduled for '+localWhen(next,now)+'.':''
  const differentServer=!!(stale&&r.observed_host_id&&r.host_id&&r.observed_host_id!==r.host_id)
  const snapshot={local,traffic,https,progress,receipt,pending,latest,serving,complete,publicComplete,stale,differentServer,intermittent}
  // Summaries describe the observed state. They never select a control or a fix.
  const result=(key,tone,title,hint)=>({...snapshot,key,tone,title,hint})
  if(r.synthetic)return result('sample','red',r.path==='/health'?'The health check failed':'A request failed',
    req+' returned HTTP '+r.status+'. The cause is unknown.')
  if(differentServer)
    return result('stale','amber','Recovery unverified','A different server recorded this request. Check the current workload before restarting it.')
  if(stale)return result('stale','amber','Recovery unverified','No current report from '+(r.host_name||'the server')+'.')
  if(receipt?.outcome_unknown || (op?.blocked&&!receipt&&!op.command))
    return result('uncertain','amber','Restart unconfirmed','The last restart has no confirmed result.')
  if(pending){
    if(receipt?.status==='acknowledged')return result('offered','blue','Waiting for the server','The server has the restart request. It hasn’t reported the result yet.')
    return result('queued','blue','Restart requested','Waiting for '+(r.host_name||'the server')+' to receive the request.')
  }
  const afterRestart=epoch(r.replacement_at)&&epoch(r.evidence?.traffic?.at)>epoch(r.replacement_at)
  if(intermittent){
    const last=traffic==='passed'?'The latest request succeeded.':'The latest request returned HTTP '+(r.latest_failure_status||r.status)+'.'
    return result('intermittent',traffic==='failed'?'red':'amber',req+' has mixed results',
      last+(traffic==='passed'?' Other requests failed in the last minute.':' Failures resumed after a success in the last minute.'))
  }
  if(traffic==='failed'&&workloadAt&&workloadAt>=(epoch(r.replacement_at)||0)&&epoch(r.evidence?.traffic?.at)>workloadAt)
    return result('still-failing','red',req+' is still failing','The server reported a restart, but requests still return HTTP '+(r.latest_failure_status||r.status)+'.')
  if(traffic==='failed'&&afterRestart)return result('still-failing','red',req+' is still failing',
    'The replacement started. A later request returned HTTP '+(r.latest_failure_status||r.status)+' at '+localWhen(r.evidence.traffic.at,now)+'.')
  if(latest&&traffic==='failed')return result('newer','red',req+' is failing','A newer request returned HTTP '+latest.status+' at '+localWhen(latest.at,now)+'.'+(r.latest_gateway_observation?' '+r.latest_gateway_observation:''))
  if(complete)return result('recovered','green',publicComplete?'Recovery confirmed':'App and route recovered',
    publicComplete?req+' is responding again. Both HTTPS checks passed.':req+' is responding again. The local HTTP check and received route traffic passed. No public HTTPS check is linked.')
  if(receipt&&['failed','cancelled','expired'].includes(receipt.status)&&!serving)
    return result('unsuccessful',traffic==='failed'||local==='failed'?'red':'amber',
      traffic==='failed'?req+' is failing':local==='failed'?'The app failed its health check':'Current status unconfirmed',
      traffic==='failed'?'The last request returned HTTP '+(r.latest_failure_status||r.status)+' at '+localWhen(r.evidence.traffic.at,now)+'.':
      local==='failed'?'The server reported a failed check for this process.':'No fresh result confirms that this route is responding.')
  if(traffic==='failed'||local==='failed'){
    const code=r.latest_failure_status||r.status
    const direct=!latest&&r.upstream_status===code&&r.decision==='allow'
    const hint=traffic==='failed'?
      (direct?'The app returned HTTP '+code+'.':'The gateway returned HTTP '+code+'.'+(r.gateway_observation?' '+r.gateway_observation:''))+
        (local==='passed'?' The app passed its separate health check.':
          local==='failed'?' Its local health check also failed.':''):
      'The server reported that the process stopped or its local check failed.'
    return result('failure','red',traffic==='failed'?(r.path==='/health'?'The health check failed':'An app request failed'):'The app failed its health check',
      traffic==='failed'?req+' · '+hint:hint)
  }
  if(https==='failed')return result('https-failed','red','The HTTPS check failed',
    serving?'App health and recent traffic passed. The public check failed.':'The latest public check failed.')
  if(!serving){
    const message=local!=='passed'?'No fresh app health check has passed.':
      epoch(r.evidence?.traffic?.at)>(workloadAt||0)&&r.evidence.traffic.detail?r.evidence.traffic.detail:
      'No successful request to '+req+' has been reported since the last failure or restart.'
    return receipt?.status==='completed'?result('replacing','blue','Restart completed',message):
      result('incomplete','amber','Current status unconfirmed',message)
  }
  if(!r.monitor_id)return result('unlinked','amber','The latest request passed','Recovery is unconfirmed. No HTTPS check is linked.')
  if(progress===1)return result('confirming','blue','Requests are succeeding again','The first HTTPS check passed. The second is pending.'+expected)
  if(https==='unknown'){
    const overdue=now-threshold>interval*2+10
    return overdue?result('overdue','amber','Requests are succeeding','The HTTPS check is overdue.'):
      result('waiting','blue','Requests are succeeding again','Waiting for the first HTTPS check.'+expected)
  }
  return result('review','amber','Requests are succeeding','The latest HTTPS check passed. Recovery is still unconfirmed.')
}
// Only the backend determines full recovery. For an in-progress check, the
// monitor history can prove a single passing slot without parsing gap text.
// Unknown, stale, mismatched or unlinked samples never advance the count.
function singlePass(r,monitors,snapshot){
  const expected=list(monitors).find(m=>m?.id===r.monitor_id&&m.enabled)
  if(!expected||!validCount(expected.revision))return false
  const monitor=list(snapshot?.monitors).find(m=>m?.id===expected.id&&m.enabled&&m.revision===expected.revision)
  if(!monitor||!validCount(monitor.interval_seconds)||!monitor.interval_seconds||!validCount(monitor.expected_status)||monitor.latest_state!=='good'||r.evidence?.public?.state!=='passed')return false
  const [last,prior]=list(monitor.recent_checks)
  const threshold=Math.max(...[r.observed_at,r.latest_failure_at,r.receipt?.completed_at,r.receipt?.issued_at,r.receipt?.late_result_at].map(t=>epoch(t)||0))
  if(!last||!validCount(last.slot)||last.state!=='good'||last.status_code!==monitor.expected_status||
    !epoch(last.checked_at)||epoch(last.checked_at)!==epoch(r.evidence.public.at)||!(last.slot>threshold))return false
  if(!prior)return true
  if(!validCount(prior.slot)||prior.slot>=last.slot||!epoch(prior.checked_at))return false
  return prior.slot<=threshold||prior.state!=='good'||prior.status_code!==monitor.expected_status||
    last.slot-prior.slot!==monitor.interval_seconds
}
async function loadCheckProgress(result,signal){
  const items=list(result?.items).filter(r=>r.monitor_id&&r.phase==='observing'&&r.evidence?.public?.state==='passed'&&!validCount(r.public_passes))
  if(!items.length||!permitted('reliability'))return
  try{
    const snapshot=await readApi('reliability?window=3600',AbortSignal.any([signal,AbortSignal.timeout(2400)]))
    if(signal.aborted||!permitted('reliability'))return
    for(const item of items)if(singlePass(item,result.monitors,snapshot))item.publicProgress=1
  }catch{/* The individual check result remains usable without the optional history. */}
}
function checkSummary(r,info,agent) {
  const {local,traffic,https,progress}=info
  const service=!info.stale && agent?.launcher_host_id===r.host_id && agent?.runtime_status?.services?.[r.service]
  const probe=service?.health_check==='http'&&clean(service.health_path)
  const path=probe&&probe.startsWith('/')?probe.split(/[?#]/,1)[0]:''
  const checked=key=>epoch(r.evidence?.[key]?.at)
  const doneAt=wholeRestartCompletedAt(r)
  const when=key=>checked(key)?(doneAt&&checked(key)<=doneAt?'Earlier · ':'')+localWhen(checked(key),records?.server_now):''
  const recent=list(r.recent_responses).find(row=>row.at===checked('traffic'))
  const code=recent?.status??(traffic==='failed'?r.latest_failure_status||r.status:null)
  const trafficState=info.intermittent?(traffic==='passed'?'Mixed · Last passed':'Mixed · Last failed'):
    traffic==='passed'?'Succeeding':traffic==='failed'?'Failing':recent?'Unconfirmed':'No fresh request'
  const schedule=epoch(r.next_public_check_at)
  const next=schedule&&schedule>epoch(records?.server_now)?'Next at '+localWhen(schedule,records?.server_now):''
  const rows=[
    ['local','App on '+(r.host_name||'the server'),local==='passed'?'Passed':local==='failed'?service?.alive===false?'Stopped':'Failed':
      info.differentServer?'Different server':info.stale?'No fresh report':r.awaiting_local?'Awaiting next check':service&&service.health_check!=='http'?'No HTTP check':'No fresh report',
      local,['Local HTTP check',path,when('local')]],
    ['traffic','Requests',trafficState,info.intermittent&&traffic==='passed'?'mixed':traffic,
      [requestLabel(r),code&&'HTTP '+code,when('traffic')]],
    ['public','Public HTTPS',!r.monitor_id?'Not linked':progress?progress+' of 2 passed':
      https==='failed'?'Failed':https==='passed'?'Latest passed':info.key==='overdue'?'Overdue':info.key==='waiting'?'Waiting for 1 of 2':'No result yet',
      progress===1?'waiting':https,[!r.monitor_id?r.method==='GET'?'No monitor for this route':'Public monitors check GET routes':
        next&&(https==='unknown'||progress===1)?next:'External check',r.monitor_id&&when('public')]]
  ]
  return rows.map(([key,label,value,state,detail])=>{
    if(r.synthetic){
      // Describe the captured example. It is never a current health signal.
      state=key!=='public'&&checked(key)?evidenceState(r,key):'unknown'
      label=key==='local'?'Sample local check':key==='traffic'?'Sample request':'Public HTTPS'
      value=key==='public'?'Not included':state==='failed'?'Sample failed':state==='passed'?'Sample passed':'Sample unconfirmed'
      if(key==='local')detail=['Illustrative HTTP check',when('local')]
      if(key==='public')detail=['No public observation in this sample']
    }
    if(info.stale && key!=='local'){
      const last=evidenceState(r,key)
      if(checked(key) && last!=='unknown')value=last==='passed'?'Last pass':'Last failure'
      else if(key==='traffic'||r.monitor_id)value='No fresh report'
      state='unknown'
    }
    const [ic,color]=state==='passed'?['circle-check','green']:state==='failed'?['circle-alert','red']:
      state==='mixed'?['activity','amber']:state==='waiting'||(key==='public'&&info.key==='waiting')?['clock','blue']:['circle-dashed','dim']
    const history=key==='traffic'&&permitted('network')
    const description=detail.filter(Boolean).join(' · ')
    const hint=r.synthetic?'Illustrative evidence only. No live check or change is available here.':history?'Open request history for this workload.':key==='local'?
      'The server checks the app directly, separately from customer requests.':'View checks from outside the server for this route.'
    const action=history?'':'aria-haspopup="dialog"'
    const accessible=[label,value,description,history?'Open request history':'View details'].join(' · ')
    return `<button type="button" class="incident-check" data-signal="${color}" data-star="detail:${key}" ${action}
      aria-label="${e(accessible)}" data-work-hint="${e(hint)}">
      ${icon(ic,20,color)}<span><span class="micro">${e(label)}</span><strong>${e(value)}</strong>
      <span class="check-context" title="${e(description)}">${e(description)}</span></span>${icon('chevron-right',15,'dim')}</button>`
  }).join('')
}
// An app's words are untrusted output. Never mine them for request IDs,
// exception names, priority or causes. The API scopes by service and time.
function serviceOutput(r){
  if(!allowed('logs.read')||!r.service||!epoch(r.observed_at))return []
  return list(r.logs).filter(x=>epoch(x.at)&&clean(x.detail)&&Math.abs(epoch(x.at)-epoch(r.observed_at))<=300)
    .sort((a,b)=>epoch(b.at)-epoch(a.at))
}
function repeatBadge(row){
  return validCount(row?.occurrences)&&row.occurrences>1?
    `<span class="ns-repeats" aria-label="${num(row.occurrences)} occurrences">×${num(row.occurrences)}</span>`:''
}
function sharedPaths(r,stale){
  if(stale||!r?.service||!allowed('workspace.read')||!allowed('logs.read'))return ''
  const paths=list(r.request_context?.same_service_paths).filter(p=>clean(p)&&p!==r.path).slice(0,3)
  return paths.length?paths[0]+(paths.length>1?' and '+num(paths.length-1)+' more':''):''
}
function latestHostUsage(r,info){
  const sample=r.host_usage
  if(info.stale||!allowed('workspace.read')||!sample||sample.scope!=='agent_host'||
    !epoch(sample.sampled_at)||epoch(sample.sampled_at)!==epoch(r.report_at))return ''
  const values=[['CPU',sample.cpu],['Memory',sample.memory],
    ['App disk',sample.disk_scope==='agent_filesystem'?sample.disk:null]]
    .filter(([,value])=>Number.isFinite(value)&&value>=0&&value<=100)
  if(!values.length)return ''
  const tip='Space used on the server’s app filesystem. A database can use a separate volume.'
  return `<div class="host-usage"><span>${icon('server',14)} ${e(r.host_name||'Server')}</span>
    ${values.map(([label,n])=>`<span${label==='App disk'?' tabindex="0" data-work-hint="'+e(tip)+'"':''}>${label} <b>${n.toLocaleString(undefined,{maximumFractionDigits:1})}%</b>${label==='App disk'?icon('info',13):''}</span>`).join('')}</div>`
}
function incidentNow(r,info,agent){
  const simulation=r.synthetic?practiceHeadline(agent,r):null
  const headline=simulation||info
  const symbol={red:'circle-alert',amber:'triangle-alert',green:'circle-check',blue:'activity'}[headline.tone]
  const time=epoch(info.stale?r.report_at:r.last_checked_at)
  const label=simulation?'Original failure':r.synthetic?'Example':info.stale?'Last report':'Last check'
  const shared=sharedPaths(r,info.stale)
  const mapping=shared?`<span class="micro incident-mapping">${icon('route',14)} Process ${e(r.service)} also serves ${e(shared)}</span>`:''
  const caution=(info.receipt?.status==='completed'||r.workload_restart?.status==='completed'||epoch(r.replacement_at))&&info.serving?
    `<p class="recovery-limit">A restart can restore service temporarily. These checks can’t confirm a permanent fix.</p>`:''
  const checks=`<div class="incident-checks" role="group" aria-label="${r.synthetic?'Original sample checks':'Current checks'}">${checkSummary(r,info,agent)}</div>`
  return `<section class="incident-now panel" data-state="${e(info.key)}" aria-labelledby="incident-now-heading">
    <div class="incident-main"><div class="incident-meta"><span class="eyebrow">${simulation?'Simulation':r.synthetic?'Sample':'Now'}</span>${time?`<span>${label} · <time datetime="${e(iso(time))}">${e(localWhen(time,records?.server_now))}${localWhen(time,records?.server_now)===clock(time)?' '+e(zone(time)):''}</time></span>`:''}
      ${btn('','refresh','refresh-cw','icon plain','aria-label="Refresh status" data-work-hint="Refresh the latest reports. No process will restart."')}</div>
      <div class="incident-lead">${glyph(symbol,headline.tone,true)}<div class="incident-words">
        <h2 id="incident-now-heading">${e(headline.title)}</h2><p>${e(headline.hint)}</p>${mapping}${caution}</div></div>
    </div>
    ${incidentGuide(r,info,agent)}
    ${simulation?`<details class="original-checks" id="practice-original"><summary>Original sample · GET /health returned HTTP 503</summary>${checks}</details>`:
      `<details class="original-checks" id="incident-checks-${e(attr(r.request_id))}"><summary>${r.synthetic?'Sample checks':'Health and traffic checks'}</summary>${checks}${latestHostUsage(r,info)}</details>`}
  </section>`
}
// Show a bounded comparison of actual, redacted gateway examples from the
// affected workload and server. A sampled success count is never a denominator.
function nearbyRequests(r){
  const context=r.request_context
  if(!allowed('logs.read')||context?.coverage!=='retained_examples'||![60,900].includes(context.window_seconds))return ''
  const rows=list(context.items).slice(0,4).filter(row=>row?.method&&row.path&&row.statuses)
  if(!rows.length)return ''
  const outcomes=row=>{
    const statuses=Object.entries(row.statuses).filter(([code,count])=>
      (code==='unknown'||Number.isInteger(+code)&&+code>=100&&+code<=599)&&validCount(count)&&count>0)
    statuses.sort(([a,x],[b,y])=>Number(+b>=500)-Number(+a>=500)||y-x)
    const chips=statuses.slice(0,4).map(([code,n])=>{
      const tone=+code>=500?'red':+code>=200&&+code<300?'green':'dim'
      return `<span class="sample-status ${tone}">${dot(tone)}${code==='unknown'?'No status':'HTTP '+e(code)}<b>×${num(n)}</b></span>`
    })
    if(statuses.length>4)chips.push(`<span class="micro">+${num(statuses.length-4)} status codes</span>`)
    return `<div class="sample-route"><code>${e(requestLabel(row))}</code><span>${chips.join('')}</span></div>`
  }
  const more=context.routes>rows.length?' · Showing '+num(rows.length)+' of '+num(context.routes)+' routes':''
  return `<section class="sample-context" aria-label="Retained request examples">
    <div class="near-heading"><h3>${context.window_seconds===900?'Saved requests':'Requests around this failure'}</h3><span>${context.window_seconds===900?'Last 15 min':'Within 1 minute'} · Successes sampled${e(more)}</span></div>
    <div class="sample-routes">${rows.map(outcomes).join('')}</div></section>`
}
function recentOutcomes(r){
  if(!allowed('logs.read'))return ''
  const samples=list(r.recent_responses).filter(row=>validCount(row.status)&&epoch(row.at)).slice(0,8)
  if(!samples.length)return ''
  const dense=new Set(samples.map(row=>Math.floor(row.at))).size<samples.length
  const precise=dense?new Intl.DateTimeFormat('en-US',{hour12:true,hour:'numeric',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3}):null
  return `<section class="recent-outcomes" aria-label="Recent responses for this route">
    <div class="near-heading"><h3>${e(requestLabel(r))}</h3><span>Newest first · Read across, then down</span></div>
    <ol>${samples.map((row,index)=>{
      const tone=row.status>=500?'red':row.status>=200&&row.status<300?'green':'dim'
      const moment=precise&&localWhen(row.at,records?.server_now)===clock(row.at)?precise.format(row.at*1000):localWhen(row.at,records?.server_now)
      return `<li><span class="${tone}">${dot(tone)}HTTP ${row.status}</span><time datetime="${e(iso(row.at))}" title="${e(stamp(row.at))}">${e(moment)}</time>${index===0?'<b class="newest-label">Newest</b>':index===samples.length-1?'<b class="oldest-label">Oldest shown</b>':''}</li>`
    }).join('')}</ol></section>`
}
const workloadPhase=cmd=>cmd.outcome_unknown?'Unconfirmed':({
  queued:'Queued',acknowledged:'Acknowledged',completed:'Completed',failed:'Failed',cancelled:'Cancelled',expired:'Expired'
})[cmd.status]||'Unconfirmed'
function workloadRestart(agent,r,info){
  const cmd=r?.workload_restart
  if(!agent||!cmd||cmd.agent_id!==agent.agent_id||cmd.launcher_host_id!==agent.launcher_host_id)return ''
  const state=workloadPhase(cmd),done=state==='Completed',waiting=['Queued','Acknowledged'].includes(state)
  const last=list(r.recent_responses)[0]
  const doneAt=wholeRestartCompletedAt(r)
  const sample=doneAt&&epoch(last?.at)>doneAt&&validCount(last.status)&&last.status>=100&&last.status<=599
  // Checks cover the route. Saved examples can be missing or limited to
  // the current server. Never attach an older example's code to a newer check.
  const trafficAt=epoch(r.evidence?.traffic?.at)
  const newer=doneAt&&trafficAt>doneAt&&(!sample||trafficAt>epoch(last.at))
  const known=newer&&!info.stale&&['passed','failed'].includes(info.traffic)
  const result=known?'The traffic check for '+requestLabel(r)+' '+info.traffic+' after the restart. No matching response details are available.':
    newer?'We could not confirm the latest traffic result for '+requestLabel(r)+' after the restart.':
    sample?requestLabel(r)+' returned HTTP '+last.status+' at '+localWhen(last.at,records?.server_now)+' after the restart.':
    done?'No later response has been recorded for '+requestLabel(r)+'.':
    cmd.error|| (state==='Queued'?'Waiting for '+(r.host_name||'the server')+' to pick up the restart.':
    state==='Acknowledged'?'The server received the request. Completion is unconfirmed.':
    state==='Cancelled'?'The restart was cancelled.':state==='Failed'?'The server reported a failed restart.':'The restart outcome is unconfirmed.')
  const tone=waiting?'blue':!done?'red':info.complete?'green':''
  const resultTone=(newer?known&&info.traffic==='failed':sample&&last.status>=500)?'red':''
  const restarted=runningAfterRestart(agent,cmd)
  const progress=waiting?restartProgress(agent,cmd):null
  const heading=progress?progress.title:
    done?(restarted?resultTone?'The app restarted, but requests are still failing':'Your app restarted successfully':'The server reported a restart'):
    state==='Failed'?'The restart failed':state==='Cancelled'?'Restart cancelled':'Restart unconfirmed'
  const help=done&&!sample&&!newer?' Try a new request and refresh.':''
  return `<section class="panel recovery workload-restart ${tone}" aria-label="Workload restart">
    <div class="row"><div><h2 role="status">${e(heading)}</h2>
    <p class="${resultTone}">${e(progress?progress.detail:result+help)}</p></div><div class="actions">${plain('Details',actionKey('receipt',cmd.command_id),'list')}
    ${waiting||done&&!restarted?btn('Check status','refresh','refresh-cw'):''}</div></div>${workloadSteps(cmd,r,info)}</section>`
}
function incidentHistory(r,info,other){
  const received=info.receipt
  const item=(at,body,action='')=>({at,html:`<div class="incident-moment"><time datetime="${e(iso(at))}">${e(localWhen(at,records?.server_now))}</time><span>${e(body)}</span>${action}</div>`})
  const duration=Number.isFinite(r.duration_ms)&&r.duration_ms>=0?' in '+r.duration_ms.toLocaleString(undefined,{maximumFractionDigits:1})+' ms':''
  const events=[item(r.observed_at,requestLabel(r)+' returned HTTP '+r.status+duration+'.')]
  if(info.latest)events.push(item(info.latest.at,requestLabel(r)+' returned HTTP '+info.latest.status+'.',plain('Request details',actionKey('incident',r.agent_id,info.latest.request_id,r.host_id,r.name),'arrow-up-right')))
  const latestResponse=list(r.recent_responses)[0]
  if(info.traffic==='passed'&&latestResponse?.at===r.evidence.traffic.at&&latestResponse.status>=200&&latestResponse.status<300)
    events.push(item(latestResponse.at,requestLabel(r)+' returned HTTP '+latestResponse.status+'.'))
  const whole=r.workload_restart
  if(whole)events.push(item(whole.completed_at||whole.failed_at||whole.updated_at||whole.issued_at,
    'Workload restart · '+workloadPhase(whole)+'.'))
  const actions=[received,other?.receipt,r.service_restart,r.receipt].filter((cmd,i,all)=>cmd&&all.findIndex(x=>x?.command_id===cmd.command_id)===i).sort((a,b)=>a.updated_at-b.updated_at)
  if(epoch(r.replacement_at)&&!actions.some(cmd=>cmd.service===r.service&&cmd.status==='completed'&&cmd.completed_at===r.replacement_at))
    events.push(item(r.replacement_at,'Restarted '+r.service+' on '+(r.host_name||'the assigned server')+'.'))
  for(const cmd of actions){
    const name=cmd.service||'Process'
    const summary=cmd.outcome_unknown?'Restart result unconfirmed for '+name+'.':
      cmd.status==='completed'?'Restarted '+name+' on '+(cmd.launcher_host_id===r.host_id && r.host_name||'the assigned server')+'.':
      cmd.status==='acknowledged'?'Restart sent to the server for '+name+'.':
      cmd.status==='queued'?'Restart requested for '+name+'.':'Restart '+cmd.status+' for '+name+'.'
    events.push(item(cmd.completed_at||cmd.updated_at||cmd.issued_at,summary,
      cmd===received?'':plain('View receipt',actionKey('receipt',cmd.command_id),'receipt')))
  }
  events.sort((a,b)=>(epoch(a.at)||0)-(epoch(b.at)||0))
  const upstream=r.upstream_status?'HTTP '+r.upstream_status:'Unreported'
  const policy=r.decision==='allow'?'Allowed':clean(r.decision)||'Unreported'
  const logs=serviceOutput(r)
  const linked=permitted('app-logs')?plain('Application logs','logs-at','terminal'):''
  const evidence=`<div class="recorded-path" aria-label="Selected failure">
    <span>Selected failure · <time datetime="${e(iso(r.observed_at))}">${e(localWhen(r.observed_at,records?.server_now))}</time></span>
    <span>Gateway <b>${e(policy)}</b></span>
    <span>Upstream <b>${e(upstream)}</b></span>
    <span>Current service <b>${e(r.service||'Unconfirmed')}</b></span>${r.gateway_observation?`<span>${e(r.gateway_observation)}</span>`:''}
  </div>`
  // Rank by explicit severity, then distance. Keep the examples chronological.
  const distance=x=>Math.abs(epoch(x.at)-epoch(r.observed_at))
  const priority=x=>['error','stderr'].includes(x.level)?0:x.level==='warn'?1:2
  const recent=logs.filter(x=>distance(x)<=5)
  const alerts=recent.filter(x=>priority(x)<2)
  const nearby=(alerts.length?alerts:recent).sort((a,b)=>priority(a)-priority(b)||distance(a)-distance(b)).slice(0,4)
    .sort((a,b)=>epoch(b.at)-epoch(a.at))
  const clue=r.synthetic?sampleLogClue(r):''
  const output=nearby.length?`<section class="near-output" aria-label="Application output around the request">
    <div class="near-heading"><h3>Application output</h3><span>${e(r.service)} · Within 5 seconds of ${e(localWhen(r.observed_at,records?.server_now))}</span></div>
    ${clue?'<p class="bodycopy">'+e(clue)+'</p>':''}
    ${nearby.map(row=>`<div class="near-row" data-level="${priority(row)===0?'error':'other'}"><time datetime="${e(iso(row.at))}">${e(localWhen(row.at,records?.server_now))}</time><span class="near-message"><code>${e(row.display||row.detail)}</code>${repeatBadge(row)}</span></div>`).join('')}
    </section>`:''
  const missing=!output&&linked&&r.service?`<p class="no-nearby">No saved application output for ${e(r.service)} within 5 seconds of this request.</p>`:''
  return `<div class="incident-past"><div class="past-title"><h2>${r.synthetic?'Original sample failure':'What happened'}</h2><span>Oldest first · ${e(zone(records?.server_now))}${icon('arrow-down',13)}</span></div>
    ${events.map(row=>row.html).join('')}${evidence}${output||missing}
    <div class="evidence-links">${plain('Request details','request-detail','file-search')}${linked}${reportLink(r)}</div>
    ${r.synthetic?'':nearbyRequests(r)+recentOutcomes(r)}</div>`
}

// incident-guide
// Practice steps live only in this page. Never update an observation, receipt,
// release decision or health state, even in the synthetic workspace.
let practice=null,practiceReview=null
function workBinding(agent,r){
  return JSON.stringify([agent?.agent_id,agent?.launcher_host_id,agent?.payload_hash,r?.request_id,r?.service,agent?.operator_stopped])
}
function sampleCase(agent,r){
  return operating()&&allowed('logs.read')&&allowed('workloads.control')&&ws.context.synthetic===true&&
    records?.synthetic===true&&agent?.synthetic===true&&r?.synthetic===true&&r.demo_read_only===true&&
    r.method==='GET'&&r.path==='/health'&&r.status===503&&!!r.request_id&&r.request_id===selectedRequest&&
    r.agent_id===agent.agent_id&&r.host_id===agent.launcher_host_id&&r.observed_host_id===r.host_id&&
    !!r.host_id&&!!r.payload_hash&&r.payload_hash===agent.payload_hash&&!refreshError&&!detailError
}
function practiceState(agent,r){
  return practice?.binding===workBinding(agent,r)?practice.at:0
}
function practiceAction(agent,r,inline=false){
  const step=practiceState(agent,r)
  const [label,action,ic]=[
    ['Simulate restart','review','rotate-cw'],['Simulate restart','review','rotate-cw'],
    ['Read server report','report','server'],['Check new GET /health','check','activity'],['Repeat simulation','reset','rotate-ccw']
  ][step]
  const binding='data-binding="'+e(workBinding(agent,r))+'"'
  const main=btn(label,'practice:'+action,ic,inline?'primary':'',(inline?'id="practice-control" ':'')+binding+
    (action==='review'?' aria-haspopup="dialog"':''))
  const diagnose=step===0?btn('Diagnose','practice:diagnose','stethoscope','',binding):''
  return main+diagnose+(step&&step<4?plain('Reset','practice:reset','',binding):'')
}
function sampleActions(agent,r){
  const preview=(verb,label)=>btn(label,'preview-work:'+verb,'','','aria-haspopup="dialog" data-binding="'+e(workBinding(agent,r))+'"')
  return `<section class="work-settings"><h3>Practice recovery</h3>
    <p class="bodycopy">Simulated here only. Preview the controls or follow this example. The homepage story uses a different app.</p>
    <div class="actions">${practiceAction(agent,r)}${preview('doctor','Preview diagnosis')}${preview('restart','Preview restart')}</div></section>`
}
function previewWork(verb,binding){
  const agent=selectedAgent(),r=selectedReport()
  if(!sampleCase(agent,r)||binding!==workBinding(agent,r)||!['doctor','restart'].includes(verb))return
  // Open the same review used by Processes, without entering a command path.
  return reviewFleetTargets(verb==='doctor'?'Diagnose workload':'Restart workload','workload',[r.agent_id],
    {rowName:agent.name,reviewedWorkload:{...agent,host_label:r.host_name}})
}
function practiceStep(action,binding){
  const agent=selectedAgent(),r=selectedReport()
  if(!onOverview()||!sampleCase(agent,r)||binding!==workBinding(agent,r))
    return toast('This sample changed. Reopen the investigation.','error')
  const step=practiceState(agent,r)
  if(step<=1&&action==='review'){
    practiceReview={binding,step}
    const target=(agent.name||r.name)+' on '+r.host_name
    sheet('Simulate restart?',`<p class="bodycopy">Restarting ${e(target)} briefly interrupts all its services and routes. It runs the same release.${step===1?' This example reopens the database connections.':''}</p>
      ${note('Sample only. Nothing leaves this tab. Check the next request after the server reports back.')}
      <div class="footactions">${btn('Cancel','close')}${btn('Simulate restart request','practice:request','rotate-cw','primary','data-binding="'+e(binding)+'"')}</div>`,
      {lead:target,focus:'.footactions [data-star="close"]',trigger:by('practice-control')||by('incident-controls')})
    return
  }
  const requested=action==='request'
  if(requested){
    if(step>1||practiceReview?.binding!==binding||practiceReview.step!==step)return
  }else if(action!=='reset'&&action!==['diagnose',null,'report','check'][step])return
  practiceReview=null
  practice=action==='reset'?null:{binding,at:requested?2:step+1,diagnosed:action==='diagnose'||(!!step&&practice?.diagnosed===true)}
  renderDetail(scope())
  const next=by('practice-control')
  next?.focus({preventScroll:true})
  next?.scrollIntoView({block:'nearest'})
  const result=practiceHeadline(agent,r)
  announce(result?'Simulation · '+result.title+'. '+result.hint:'Simulation reset')
}
function sampleLogClue(r){
  return sampleCase(selectedAgent(),r)?'Simulated app log · All database connections are busy. The health check timed out waiting for one.':''
}
function practiceHeadline(agent,r){
  if(!sampleCase(agent,r))return null
  const stage=practiceState(agent,r)
  const next=[
    null,
    ['amber','The app ran out of database connections','The database responds. Restarting the app would reopen its connections.'],
    ['blue','Restart requested','No result yet. Wait for a server report before checking the route.'],
    ['blue','Restart complete','The local check passed. Look for a new request through the gateway.'],
    ['green','The new health check passed','A new GET /health returned HTTP 200. This simulation covers one route. Public HTTPS wasn’t checked.']
  ][stage]
  if(!next)return null
  const [tone,title,hint]=next
  return {stage,tone,title,hint}
}
function practiceStory(agent,r){
  const step=practiceState(agent,r)
  const entries=[
    sampleLogClue(r),
    'Diagnosis · The app kept stale connections after a disconnect. Its connection handling still needs review.',
    'Restart requested'+(step===2?' · Waiting for the server. No result yet.':'.'),
    'Server report · Restart complete. The local check passed.'+(step===3?' A new gateway request is still needed.':''),
    'Later request · A new GET /health returned HTTP 200 through the same gateway.'
  ]
  const history=step?'<ol>'+entries.slice(practice?.diagnosed?0:2,step+1).map(line=>'<li>'+e(line)+'</li>').join('')+'</ol>':''
  return `<div class="practice-story" id="practice-story">${step>1?
    `<details id="practice-history"><summary>Simulation steps · ${e(agent.name)} on ${e(r.host_name)}</summary>${history}</details>`:
    step?history:''}</div>`
}
function incidentRelease(id,host,request){
  const agent=selectedAgent(),r=selectedReport()
  if(!agent||!r||r.request_id!==request||agent.agent_id!==id||agent.launcher_host_id!==host||!permitted('updates'))
    return toast('The assignment changed. Reopen this workload.','error')
  toScope('agent',id,agent.name,host,'updates')
}
function appTools(agent,r,info={}){
  const s=scope(),sample=sampleCase(agent,r)
  const blocked=sample?'':workloadBlock(agent,s,r)
  const recovered=info.complete||info.serving
  const links=[]
  if(allowed('logs.read')&&permitted('app-logs')){
    if(r?.request_id&&r.request_id===selectedRequest)links.push(btn('App logs','logs-at','terminal'))
    else if(agent)links.push(link('App logs','app-logs','terminal',''))
  }
  if(agent&&permitted('updates')&&permitted('deployments'))
    links.push(r?plain('Release',actionKey('incident-release',agent.agent_id,agent.launcher_host_id,r.request_id),'package'):link('Releases','updates','package'))
  if(agent&&permitted('security')&&allowed('security.manage'))
    links.push(plain('Rate limits','app-rate','gauge'))
  const failing=r&&!recovered||!r&&agent?.health==='unhealthy'
  let controls='',message=''
  if(sample){
    controls=practiceAction(agent,r,true)
    message=practiceState(agent,r)?practiceStory(agent,r):'<p>Diagnose shows an example from app logs. Both actions are simulated.</p>'
  }else if(agent?.operator_stopped===true&&!workloadBlock(agent,s,r,fleetData,true)){
    controls=wholeButton('Start app','restart','play',agent,r,'primary')
    message='<p>Start all services on the assigned server using the same release.</p>'
  }else if(blocked){
    if(!recovered&&(failing||!ws.context.synthetic)){
      controls=pausedControls(agent,blocked)
      message='<p>'+e(blocked)+'</p>'
    }
  }else if(!recovered){
    const restart=wholeButton('Restart','restart','rotate-cw',agent,r,failing?'primary':'')
    const diagnose=wholeButton('Diagnose','doctor','stethoscope',agent,r)
    controls=restart+diagnose
    if(failing)message='<p>'+e((ws.context.demo?'Connected test · ':'')+
      'Restart briefly interrupts all services in '+(agent.name||'this app')+'.')+' Diagnose checks for stopped or crashing processes without interrupting traffic.</p>'
  }
  return `<div class="incident-next"><div class="actions">${controls}${links.join('')}</div>${message}</div>`
}
function incidentGuide(r,info,agent){
  return appTools(agent,r,info)
}

// app-releases
// App versions belong to assignments. A release label is a convenience,
// never the identity used to approve, compare or deliver a change.
function mayRelease(){
  return operating()&&allowed('deployments.write')&&allowed('source.read')&&
    !ws.context.synthetic&&!ws.context.demo&&!APP_STATE.demo_mode&&!APP_CONFIG.demo_mode
}
function releaseName(value){
  const text=clean(value)
  return text&&text.length<=80&&!/[a-f0-9]{16,}/i.test(text)&&!/[\x00-\x1f]/.test(text)?text:''
}
function appVersion(row,host,inventory){
  const release=row.app_release||{},runtime=row.runtime_status||{}
  const external=release.external||runtime.payload_mode==='external-process'
  const synthetic=ws.context.synthetic===true&&row.synthetic===true
  const desired=releaseName(release.label)||(synthetic?'Sample starter':ws.context.demo&&row.starter_service_name?'Test starter':'')
  const server=host?.name||row.host_label||(row.launcher_host_id?'Assigned server':'Unassigned')
  const now=epoch(inventory?.server_time)?reportNow(inventory,'server_time'):null
  const at=epoch(row.runtime_status_at),sync=epoch(host?.last_sync),since=epoch(release.assigned_at)
  const fresh=!!(now&&at&&at<=now+5&&now-at<70&&row.status==='online'&&sync&&sync<=now+5&&now-sync<12&&
    host.status==='online'&&row.launcher_host_id===host.host_id&&runtime.control_plane_online!==false&&
    (!runtime.app_restart_host||runtime.app_restart_host===host.host_id))
  const current=fresh&&!row.operator_stopped&&(!since||at>=since)
  const mismatch=!!(!external&&current&&row.payload_hash&&runtime.payload_hash&&row.payload_hash!==runtime.payload_hash)
  const matches=!!(!external&&current&&row.payload_hash&&row.payload_hash===runtime.payload_hash&&
    runtime.payload_detached_ok===true)
  const reported=releaseName(runtime.payload_version)
  const live=current&&Object.values(runtime.services||{}).some(service=>service?.alive===true)
  const version=matches?desired||reported:mismatch&&release.reported_previous?releaseName(release.previous?.label):''
  const running=live&&version&&!external?version:''
  const stopped=row.operator_stopped||row.status==='stopped'
  const reason=stopped?'Stopped':external?'Managed on '+server:!fresh?'Current version unconfirmed':
    mismatch?(running?'Running '+running+'. ':'')+server+' reported a different version'+(desired?' from '+desired:'')+'.':
    !row.payload_hash?'No app version assigned':!matches?'Waiting for a new version report':
    !live?'Version received · startup unconfirmed':running?(row.synthetic||ws.context.demo?running+' is running':'Running '+running):'Running the assigned version'
  const context=external?'Deploy on the server.':mismatch?'Check required approvals and app logs before restarting.':
    !fresh&&at?'Last app report '+localWhen(at,now):
    !matches&&row.payload_hash&&desired?'Requested '+desired:
    since?(release.restored?'Rollback requested ':'Assigned ')+stamp(since):''
  return {server,reason,context,mismatch,external,running,matches,fresh}
}
function releaseBlock(row,host,inventory){
  if(!row?.agent_id||!row.launcher_host_id||!host||host.host_id!==row.launcher_host_id||typeof row.payload_hash!=='string')
    return 'Check the assigned server before deploying.'
  if(row.control_locked)return 'This app is locked. Ask your workspace owner to check access.'
  if(row.operator_stopped)return 'Start the app before deploying.'
  const now=epoch(inventory?.server_time)?reportNow(inventory,'server_time'):null
  const sync=epoch(host.last_sync)
  if(host.status!=='online')return 'Reconnect the server before deploying.'
  if(!now||!sync||now-sync>=12||sync-now>5)return 'Refresh the server report before deploying.'
  if(awaitingResult(row.current_command_receipt)||row.current_command_receipt?.outcome_unknown||
     pendingFor(row.agent_id)?.blocked||workloadActions.has(row.agent_id))return 'Check the pending action before deploying.'
  return ''
}
function managedTarget(row){
  return !!row&&!row.synthetic&&!row.app_release?.external&&row.runtime_status?.payload_mode!=='external-process'
}
function releaseActions(row,host,{compact=false,inventory=fleetData}={}){
  if(!mayRelease()||!managedTarget(row))return ''
  const reason=releaseBlock(row,host,inventory)
  if(reason)return compact?'':'<span class="release-note">'+e(reason)+'</span>'
  const control=(label,action,ic)=>btn(label,actionKey('release-app',action,row.agent_id,row.launcher_host_id,row.payload_hash),ic,
    compact?'plain small':'small','aria-haspopup="dialog" aria-description="Use your passkey to review first. Making a change requires separate approval." aria-label="'+e(label+' '+row.name)+'"')
  return control('Deploy','deploy','upload')+(row.app_release?.previous?control('Roll back','rollback','undo-2'):'')
}
function releaseRow(row,host,inventory){
  const value=appVersion(row,host,inventory),title=clean(row.name)||'Unnamed app'
  const item=document.createElement('article')
  item.className='release-entry'
  const status=value.fresh?window.ivWorkloadRuntimeEvidence?.(row,host):null
  const failed=status?.healthy!==true&&row.health==='unhealthy'&&value.fresh
  const health=failed?'App needs attention':status?.healthy===true?'App checks passed':''
  const label=row.agent_id&&permitted('overview')?btn(title,actionKey('agent',row.agent_id,row.launcher_host_id||'',title),'box','plain release-open'):e(title)
  item.innerHTML='<div class="release-target">'+label+'<span>'+e(value.server)+'</span></div>'+
    '<div class="release-detail"><b'+(value.mismatch?' class="release-warning"':'')+'>'+e(value.reason)+'</b>'+
    (value.context?'<span>'+e(value.context)+'</span>':'')+(health?'<span'+(failed?' class="release-warning"':'')+'>'+e(health)+'</span>':'')+'</div>'+
    '<div class="actions">'+releaseActions(row,host,{inventory})+'</div>'
  return item
}
let releaseChecking=false
async function reviewAppRelease(action,id,hostId,digest,trigger){
  if(releaseChecking||!mayRelease()||!id||!hostId||!['deploy','rollback'].includes(action)||typeof digest!=='string')return
  const from=activeView,token=identity(),version=ws.revision,rollback=action==='rollback'
  const valid=()=>mayRelease()&&identity()===token&&version===ws.revision&&activeView===from&&
    (from==='updates'&&permitted('updates')||onOverview()&&scope().kind==='agent'&&scope().id===id)
  if(!valid())return
  const read=async()=>{
    if(!valid())throw Error('Review the current app again.')
    const data=await window.ivDesk.resources('agents,hosts',{kind:'agent',id,hostId},'',1,AbortSignal.timeout(8000))
    const agent=data.agents?.items?.find(a=>a.agent_id===id&&a.launcher_host_id===hostId&&a.payload_hash===digest)
    const host=data.hosts?.items?.find(h=>h.host_id===hostId)
    if(!valid()||!managedTarget(agent)||releaseBlock(agent,host,data)||rollback&&!agent.app_release?.previous)
      throw Error('The version, server or access changed. Refresh and review this app again.')
    return {agent,host}
  }
  releaseChecking=true
  let plan
  try{
    if(typeof hasContractDraft==='function'&&hasContractDraft())throw Error('Save or discard your settings draft before changing a release.')
    const {agent,host}=await read()
    const path=new URLSearchParams({agent_id:id,path:'infraveil.json',release_review:action})
    const response=await fetch('/client/api/source?'+path,{
      method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(90000),
      headers:{'X-Infraveil-Approval':PASSKEY_PENDING,Accept:'application/json'}})
    const result=await response.json().catch(()=>null)
    if(!valid()||modal.open)return
    if(!response.ok)throw Error(response.status===409?clean(result?.error)||'Refresh the current release.':'The release could not be reviewed. Check your access and try again.')
    plan=result?.release_review
    const target=plan?.target
    if(!target||plan.action!==action||target.agent_id!==id||target.host_id!==hostId||target.payload_hash!==digest||
      target.workload_name!==agent.name||target.host_name!==host.name||!releaseName(plan.proposed?.label)||
      (rollback?(!target.previous_hash||target.previous_hash===digest||plan.proposed.label!==agent.app_release.previous.label):
      (!plan.contract||plan.contract.agent_id!==id||plan.contract.host_id!==hostId||plan.contract.payload_hash!==digest||typeof plan.unchanged!=='boolean')))
      throw Error('The app or version changed. Review the assigned server and try again.')
  }catch(error){
    if(valid())toast(error?.name==='NotAllowedError'?'Review cancelled. No changes were sent.':error.message||'Release review unavailable.','error')
    return
  }finally{releaseChecking=false}
  const {target,proposed}=plan
  const app=target.workload_name,server=target.host_name
  const verb=rollback?'Roll back':'Deploy'
  if(plan.unchanged)return sheet('No saved changes',note('The saved source and settings already match the assigned release.')+
    '<div class="footactions">'+btn('Done','close')+'</div>',{lead:app+' · '+server,trigger})
  const change=rollback?'Restore the previous app version. Saved source and databases will stay as they are.':
    'Use the saved source and settings. '+(proposed.service_count===1?'One service':num(proposed.service_count)+' services')+
    (proposed.services?.length?' · '+proposed.services.join(', ')+(proposed.service_count>proposed.services.length?' and more':''):'')+'.'
  sheet(verb+' '+app+'?',pairs([['Server',server],['Assigned',target.release?.label||(epoch(target.release?.assigned_at)?
    stamp(target.release.assigned_at):digest?'Current release':'No release')],['Proposed',proposed.label]])+
    '<p class="bodycopy mt">'+e(change)+'</p>'+note('All services in '+app+' may restart. Requests can fail briefly. Any required owner approval still applies.','warn')+
    '<div class="footactions">'+btn('Cancel','close')+'<button type="button" class="btn primary" id="release-confirm">'+e(verb)+'</button></div>',
    {lead:'One app · '+server,trigger,focus:'.footactions [data-star="close"]'})
  const submit=by('release-confirm')
  const guard=async()=>{
    const {agent,host}=await read()
    if(!modal.open||!submit.isConnected||agent.name!==app||host.name!==server||
       (agent.app_release?.assigned_at??null)!==(target.release?.assigned_at??null))
       throw Error('The selection changed. Review the current app again.')
  }
  submit.onclick=async()=>{
    if(modalBusy||!valid())return
    busy(true)
    let sent=false
    try{
      const result=await approvedWrite('deploy',{agent_id:id,release_action:action,review:plan},guard,()=>{sent=true})
      const row=result?.deployed?.[0]
      if(result?.success!==true||result.deployed?.length!==1||row?.agent_id!==id||!/^[a-f0-9]{64}$/.test(row.payload_hash)||
         (rollback&&(result.action!=='rollback'||row.payload_hash!==target.previous_hash||row.launcher_host_id!==hostId)))
        throw Error('No matching confirmation.')
      if(!valid()||!submit.isConnected)return
      busy(false)
      sheet(rollback?'Rollback requested':'Deployment requested',pairs([['App',app],['Server',server],['Requested',proposed.label]])+
        '<p class="bodycopy mt">Complete any required approval. Check the version the server reports, then try a new request to your app.</p>'+
        '<div class="footactions">'+(allowed('release.manage')&&permitted('trust-receipts')?plain('Approvals','release-approvals','shield-check'):'')+
        btn('View app',actionKey('agent',id,hostId,app),'box','primary')+'</div>',{lead:workspace,trigger})
      if(from==='updates')by('ns-release-refresh')?.click()
      else refresh(true)
    }catch(error){
      if(!submit.isConnected||!valid())return
      busy(false)
      const rejected=Number(error?.status)>=400&&Number(error?.status)<500
      const msg=sent&&!rejected?'The outcome is unknown. Check the app and its assigned release before trying again.':
        sent?'The change was refused. Refresh Releases and review the current app, server and version.':
        'No change was sent. Check the app and your approval, then review again.'
      sheet('Check this release',note(msg,'warn')+'<div class="footactions">'+btn('Close','close')+'</div>',{lead:app+' · '+server,trigger})
    }finally{
      busy(false)
      if(!valid()&&submit.isConnected)dismiss(false)
    }
  }
}

// investigation
const selectedAgent = () => list(fleetData?.agents?.items).find(a=>a.agent_id===scope().id)
const selectedReport = () => {
  const report=list(records?.items).find(r=>r.agent_id===scope().id && (!selectedRequest || r.request_id===selectedRequest))
  return report?.workload_restart ? withCurrentRestart(selectedAgent(),report) : report
}
const selectedHost = id => list(fleetData?.hosts?.items).find(h=>h.host_id===id)
const serviceRows = agent => Object.entries(agent?.runtime_status?.services||{}).filter(([,s])=>s&&typeof s==='object')
const serviceState = service => service?.alive!==true ? service?.alive===false?'Stopped':'Unknown' :
  window.ivAwaitingFirstHttpCheck?.(service)?'Awaiting check':service.healthy===false?'Unhealthy':
  service.healthy===true&&service.health_check==='http'?'Healthy':'Running'
const stateTone = state => ['Healthy','Online','Passed'].includes(state)?'green':['Stopped','Unhealthy','Failed'].includes(state)?'red':'amber'
const caseButton = r => actionKey('incident',r.agent_id,r.request_id,r.host_id,r.name)
function detailHead(s,agent,r,info) {
  const h=health(agent)
  const {cmd,tracked}=agent&&!r?currentOperation(agent,r):{}
  const awaitingLaunch=tracked?.command==='restart'||cmd?.command==='restart'&&awaitingResult(cmd)&&!replacementReported(agent,cmd)
  const badge=awaitingLaunch&&h.label==='Healthy'?{color:'dim',label:'Last check passed'}:h
  const hostName=r?.host_name||selectedHost(agent?.launcher_host_id)?.name||'Assigned server'
  const title=agent?.name||r?.name||s.label||'Workload'
  const observing=agent?.runtime_status?.payload_mode==='external-process'
  const viewOnly=observing||!allowed('workloads.control')
  const processAccess=viewOnly?'<span id="process-access" class="process-access">Read only</span>':''
  const ports=agent&&workloadPorts(agent)
  const version=agent&&appVersion(agent,selectedHost(agent.launcher_host_id),fleetData)
  const location=[version?.running||'',observing?'Managed on the server':'',ports?(reportMissing(r,agent,true)?'Last report · ':'')+ports:''].filter(Boolean).join(' · ')
  return `<div class="head workload-head${r?' incident-title':''}"><div class="titlebox">
    ${workPath()}
    <div class="titlerow">${glyph('box','',true)}<h1 id="star-detail-title" tabindex="-1">${e(title)}</h1>
    </div>
    <div class="work-action-slot">${agent?actionsTrigger(agent,viewOnly):''}</div>
    <div class="incident-place">${r?'':`<span class="pill ${badge.color}">${dot(badge.color)}${e(badge.label)}</span>`}${hostContext(agent,r,hostName)}${location?'<span>'+e(location)+'</span>':''}
      ${!r&&agent?.runtime_status_at?'<span>Reported '+e(localWhen(agent.runtime_status_at,records?.server_now))+'</span>':''}${processAccess}</div>
  </div></div>`
}
function hostContext(agent,r,name) {
  if(!agent?.launcher_host_id)return '<span>Server assignment unconfirmed</span>'
  const host=selectedHost(agent.launcher_host_id)
  const missing=reportMissing(r,agent,true)
  const issue=host?.status==='offline'?'Server disconnected':missing&&agent?.runtime_status_at?'Current status unknown':''
  const label=missing?'Assigned to':'On'
  return `<button type="button" class="host-context" data-star="hosting">${icon('server',15)}<span>${label} <b>${e(host?.name||name||'Assigned server')}</b></span>${icon('arrow-up-right',14)}</button>
    ${issue?status(issue,'amber'):''}`
}
function hostingDetail(){
  const agent=selectedAgent(),id=agent?.launcher_host_id,host=selectedHost(id)
  if(!agent||!host||scope().id!==agent.agent_id||!id||!permitted('overview'))
    return toast('The server assignment is unavailable. Refresh the app.')
  return toScope('launcher',id,host.name||'Assigned server',id,'overview')
}
function pathRail(r) {
  const decision=clean(r.decision)
  const statusCode=validCount(r.upstream_status)?'HTTP '+r.upstream_status:'No status'
  const nodes=[
    ['route','Route',requestLabel(r),num(r.requests)+(r.synthetic?' illustrative example':' retained in 15 min'),'detail:request',''],
    ['shield-check','Gateway',decision==='allow'?'Allowed':decision||'Unknown',decision==='allow'?'Policy allowed request':'See recorded decision','detail:gateway',decision==='allow'?'green':'amber'],
    ['terminal',reportMissing(r,null,true)?'Last service':'Current service',r.service||'Unconfirmed',r.service?(reportMissing(r,null,true)?'Last reported mapping':'Current route mapping'):'No route binding','detail:service',r.service?'':'amber'],
    ['circle-alert','Upstream',statusCode,'Gateway response '+(r.status??'unknown'),'detail:upstream',r.upstream_status>=500?'red':'amber']
  ]
  const boxes=nodes.map(([ic,label,value,info,action,tone])=>`<button class="pathbox" data-star="${action}" type="button">${glyph(ic,tone)}<span class="pathtext"><span class="micro">${e(label)}</span><b>${e(value)}</b><small class="${tone}">${e(info)}</small></span>${icon('chevron-right',15,'dim')}</button>`)
  return `<section class="panel routing"><div class="pathhead"><h2>${r.synthetic?'Sample request path':'Failed request path'}</h2><span class="micro">${e(stamp(r.observed_at))}</span></div><div class="rail">${boxes.join('<span class="wire" aria-hidden="true"><i></i>'+icon('chevron-right',13)+'</span>')}</div></section>`
}
function timelineEvents(r,agent) {
  const observed=[['Request',requestLabel(r),true],['Gateway decision',r.decision||'Not reported'],['Gateway response','HTTP '+r.status],
    ...(validCount(r.duration_ms)?[['Duration',num(r.duration_ms)+' ms']]:[]),
    ['Upstream status',r.upstream_status?'HTTP '+r.upstream_status:'Not reported'],['Request ID',r.request_id,true]]
  const allowed=clean(r.decision)==='allow', upstream=r.upstream_status===r.status&&r.status>=500&&r.status<=599
  const rows=[
    {id:'request',time:r.observed_at,source:'Gateway',label:'HTTP '+r.status+' received',tone:'red',ic:'activity',
      title:allowed&&upstream?'The upstream returned '+r.status:'The gateway returned HTTP '+r.status,
      detail:allowed&&upstream?'The gateway allowed '+requestLabel(r)+'. The upstream responded with HTTP '+r.status+'.':
        r.gateway_observation||'The gateway did not confirm an upstream response.',pairs:observed,view:'network',action:'Request history'},
    {id:'service',time:r.report_at,source:'Runtime',label:r.service?(reportMissing(r,agent,true)?'Last reported mapping to ':'Current mapping to ')+r.service:'Current route unconfirmed',tone:'blue',ic:'cpu',
      title:reportMissing(r,agent,true)?'Last reported service and host':'Current service and host',detail:'The latest report describes the present assignment. It cannot identify the exact process or package that served an earlier request.',
      pairs:[['Current server',r.host_name||r.host_id||'Unknown'],['Current server ID',r.host_id||'Unavailable',true],['Observed host ID',r.observed_host_id||'Unavailable',true],['Current service',r.service||'Unavailable'],['Current package',r.payload_hash||'Unavailable',true],
        ['Current instance',agent?.runtime_status?.services?.[r.service]?.instance||'Unavailable',true]],view:'app-logs',action:'Open app logs'},
  ]
  for (const [key,source,label,ic,view,action] of [
    ['local','App','Local HTTP check','heart-pulse','app-logs','Open app logs'],
    ['public','HTTPS','Public endpoint check','globe','reliability','HTTPS checks'],
    ['traffic','Gateway','Latest route traffic','network','network','Request history']
  ]) {
    const evidence=r.evidence?.[key],state=evidenceState(r,key)
    const missing=key==='public'?!r.monitor_id?'No monitor linked':'Awaiting check':
      key==='local'?reportMissing(r,agent,true)?'Report unavailable':'Awaiting check':'No fresh request'
    const partial=key==='public' && routeStatus(r,agent).progress===1
    const checkState=partial?'1 of 2 passed':state==='unknown'?key==='traffic'&&epoch(evidence?.at)?'Unconfirmed':missing:state
    const process=agent?.runtime_status?.services?.[r.service]
    const probe=clean(process?.health_path).split(/[?#]/,1)[0]
    const scopeFields=key==='local'?
      [['Server',r.host_name||'Unknown'],['Current process',r.service||'Unconfirmed',true],
       ['Local check',process?.health_check==='http'&&probe.startsWith('/')?probe:'No reported path',true]]:
      [['Route',requestLabel(r),true]]
    rows.push({id:key,time:evidence?.at,source,label:label+' · '+checkState,ic,missing,checkLabel:label,tone:partial?'blue':state==='passed'?'green':state==='failed'?'red':'amber',
      title:label,detail:evidence?.detail||'No observation was returned for this check.',view,action,
      pairs:[['State',checkState],...(epoch(evidence?.at)?[['When',stamp(evidence.at)]]:[]),...scopeFields,
        ...(key==='public'?[['Linked monitor',list(records?.monitors).find(m=>m.id===r.monitor_id)?.name||'No matching link']]:[])]})
  }
  const shown=new Set()
  function operationEvent(cmd,id){
    if(!cmd?.command_id||shown.has(cmd.command_id))return
    shown.add(cmd.command_id)
    const stage=cmd.command==='restart-app'&&cmd.status==='acknowledged'?'Offered to agent':workloadPhase(cmd)
    const label=actionName(cmd)+' · '+stage
    const detail=cmd.error||(cmd.outcome_unknown?'The original command has no confirmed result.':
      cmd.command==='restart'?'This action covers the workload and its managed processes. Request results are verified separately.':
      'Command status, process status and route checks are recorded separately.')
    rows.push({id,time:cmd.updated_at||cmd.failed_at||cmd.completed_at||cmd.issued_at,source:'Control',label,
      tone:cmd.status==='failed'?'red':cmd.outcome_unknown?'amber':'blue',ic:'history',
      title:label,detail,pairs:receiptPairs(cmd),view:'trust-receipts',action:'Review history',command:cmd.command_id})
  }
  operationEvent(r.receipt,'receipt')
  if(r.service_restart)operationEvent(r.service_restart,'process-'+r.service_restart.command_id)
  if(r.workload_restart)operationEvent(r.workload_restart,'workload-'+r.workload_restart.command_id)
  for(const [source,items,name,ic,view,action] of [['Application',r.logs,'log','terminal','app-logs','Open application output'],['Change',r.changes,'change','history','trust-receipts','View history']]){
    list(items).slice(0,12).forEach((item,index)=>{
      if(item.receipt)return operationEvent(item.receipt,'command-'+item.receipt.command_id)
      rows.push({id:name+'-'+String(item.at||index)+'-'+index,time:item.at,source,
        label:(item.display||item.detail)+(validCount(item.occurrences)&&item.occurrences>1?' ×'+num(item.occurrences):''),
        tone:name==='log'?(['error','stderr'].includes(item.level)?'red':'dim'):'blue',ic,
        title:name==='log'?'Application output':'Recent change',detail:item.detail,
        pairs:[['Workload',agent?.name||r.name],...(item.occurrences>1?[['Occurrences',num(item.occurrences)],['First seen',stamp(item.first_at)]]:[]),['Observed',stamp(item.at)],['Relationship','Same workload and time range. Cause unconfirmed.']],view,action})
    })
  }
  const earlier=observedErrors(r).filter(item=>item.request_id!==r.request_id&&epoch(item.at)).slice(0,12)
  if(earlier.length){
    const other=earlier[0]
    const group=earlier.every(x=>x.status===other.status)?String(other.status):'5xx'
    rows.push({id:'prior-'+other.request_id,time:other.at,source:'Gateway',
      label:earlier.length>1?'Other HTTP '+group+' responses ×'+num(earlier.length):'Another HTTP '+group+' on this route',
      tone:'red',ic:'activity',title:'Other observed requests',
      detail:earlier.length===1?'This request has its own time and evidence.':'Retained examples for '+requestLabel(r)+'. Each has its own request ID.',
      pairs:earlier.map(item=>[localWhen(item.at,records?.server_now)+' · HTTP '+item.status,item.request_id,true]),
      related:other.request_id,examples:earlier})
  }
  return rows.sort((a,b)=>(epoch(b.time)||0)-(epoch(a.time)||0))
}
function eventPanel(r,pick) {
  const request=pick.id==='request'
  const jump=pick.command?plain('View receipt',actionKey('receipt',pick.command),'receipt'):pick.related?arrow('Open related request',actionKey('incident',r.agent_id,pick.related,r.host_id,r.name),'primary'):
    request&&permitted('app-logs')?btn('Application logs','logs-at','terminal'):link(pick.action,pick.view,'arrow-up-right')
  return `<section id="star-evidence" class="event-panel" tabindex="-1" aria-label="Selected event">
    <div class="evsource">${icon(pick.ic,16,pick.tone)}${e(pick.source)} · ${epoch(pick.time)?`<time datetime="${e(iso(pick.time))}">${e(stamp(pick.time))}</time>`:e(pick.missing||'No report')}</div>
    <h3>${e(pick.title)}</h3><p>${e(pick.detail)}</p>
    ${request?pathRail(r):`<details class="event-fold"><summary>${icon('chevron-right',15)}More details</summary>${pairs(pick.pairs)}</details>`}
    ${pick.examples?.length>1?`<div class="event-samples">${pick.examples.slice(1).map(item=>plain('HTTP '+item.status+' at '+localWhen(item.at,records?.server_now)+' · '+String(item.request_id).slice(0,8),actionKey('incident',r.agent_id,item.request_id,r.host_id,r.name),'arrow-up-right')).join('')}</div>`:''}
    <div class="footactions">${request?btn('Request detail','request-detail','file-search'):''}${jump}</div>
  </section>`
}
function inspectCheck(key){
  if(key==='service')return hostingDetail()
  const r=selectedReport()
  if(!r)return
  const pick=timelineEvents(r,selectedAgent()).find(item=>item.id===key)
  if(!pick||!['local','traffic','public'].includes(key))return
  const facts=routeStatus(r,selectedAgent())
  const earlier=epoch(pick.time)&&pick.time<=(wholeRestartCompletedAt(r)||0)
  const info=earlier?'Waiting for a check taken after the workload restart. The last result is shown below.':
    facts.stale?'Last known result. Current recovery is unverified.':
    key==='public'&&facts.progress===1?'Waiting for the second scheduled HTTPS check.':
    key==='local'?pick.detail+' This check runs on the server, separately from requests to '+requestLabel(r)+'.':pick.detail
  sheet(pick.title,`<div id="star-check-detail"><p class="bodycopy">${e(info)}</p><div class="reviewbox">${pairs(pick.pairs)}</div>
    <div class="footactions">${link(pick.action,pick.view,'arrow-up-right')}</div></div>`,
    {lead:r.name||scope().label})
}
function timeline(r,agent) {
  const observed=timelineEvents(r,agent)
  const events=observed.filter(item=>epoch(item.time)&&item.id!=='service'&&
    !(item.id==='traffic'&&item.time===r.observed_at))
  const row=item=>{
    const isOpen=selectedEvent===item.id
    const label=item.id==='request'?requestLabel(r)+' returned HTTP '+r.status:item.label
    return `<div class="event-entry"><button type="button" class="event" data-star="${e(actionKey('event',item.id))}" aria-expanded="${isOpen}" ${isOpen?'aria-controls="star-evidence"':''}>
        <time datetime="${e(iso(item.time))}">${e(localWhen(item.time,records?.server_now))}</time>
        <span class="evdot ${item.tone}"></span><span class="evlabel">${e(label)}</span><small>${e(item.source)}</small>${icon('chevron-right',15,'dim')}</button>
      ${isOpen?eventPanel(r,item):''}</div>`
  }
  const first=events.slice(0,5),older=events.slice(5)
  const remembered=older.some(item=>item.id===selectedEvent)
  return `<section class="incident-events" aria-label="Event timeline, newest first">
    <div class="event-intro"><span>${num(events.length)} recorded event${events.length===1?'':'s'} · Newest first · ${e(zone(records?.server_now))}</span><div class="actions">${link('All app logs','app-logs','terminal')}</div></div>
    <div class="listtime">${first.map(row).join('')}
    ${older.length?`<details class="event-fold" id="previous-${e(incidentDisclosureId(r))}" ${remembered?'open':''}>
      <summary>${icon('chevron-right',15)}Older events (${num(older.length)})</summary>${older.map(row).join('')}</details>`:''}</div>
  </section>`
}

function serviceList(agent,r,controlsOnly=false) {
  const stale=reportMissing(r,agent,true)||reportMissing(null,agent,true)
  const services=serviceRows(agent)
  const rows=services.map(([name,service])=>{
    const state=stale?'Unconfirmed':serviceState(service)
    const failed=state==='Unhealthy'||state==='Stopped'
    const observed=agent.runtime_status?.payload_mode==='external-process'||service.manager==='systemd'
    const choice=r?restartChoice(agent,r,name,service):null
    const eligible=!r&&!selectedRequest&&!stale&&!observed&&!reportMissing(null,agent)&&mayControl()&&
      !pendingFor(agent.agent_id)?.blocked&&!workloadActions.has(agent.agent_id)&&
      window.ivDesk.canRestartApplication(agent,agent.runtime_status,service,agent.launcher_host_id)
    const binding=choice?.exact?'data-reviewed-target="'+e(choice.token)+'"':'data-binding="'+e(workBinding(agent,r))+'"'
    const restart=(choice||eligible)&&!stale?btn('Restart service',choice?.action||actionKey('service-review',name,service.instance),'rotate-cw','',
      'aria-label="Restart '+e(name)+'" aria-haspopup="dialog" '+binding):''
    const port=validPort(agent.runtime_status.port_allocation?.ports?.['service:'+name]?.assigned)||validPort(service.port)
    const facts=[state,port?(stale?'Last local port ':'Local port ')+port:'',r?.service===name?'Handles '+requestLabel(r):'',
      failed&&!restart?(observed?'Managed by the server':ws.context.demo?'Individual restarts unavailable in this demo':'Check app access and version'):''].filter(Boolean)
    return {failed,otherFailed:failed&&r&&r.service!==name,html:`<div class="item app-service">${glyph('cpu',failed?'red':'')}<span class="named"><b>${e(name)}</b><small>${e(facts.join(' · '))}</small></span>${restart}</div>`}
  })
  if(controlsOnly)return rows.map(row=>row.html).join('')||note('Waiting for services from this server.')
  const attention=rows.filter(row=>row.failed)
  const rest=rows.filter(row=>!row.failed)
  const urgent=attention.length?`<section class="panel app-fault"><div class="sect"><h2>${attention.length===1?'Service needs attention':'Services need attention'}</h2></div>${attention.map(x=>x.html).join('')}</section>`:''
  const links=gatewaySummary(agent)
  const other=(rest.length||links)?`<details class="app-services" id="app-services-${e(attr(agent.agent_id))}"><summary>${attention.length?'Other services and routes':'Services and routes'}</summary>${rest.map(x=>x.html).join('')}${links}</details>`:''
  return {urgent,other,otherFailed:attention.some(row=>row.otherFailed)}
}
function gatewaySummary(agent){
  if(!permitted('gateway-routes')||!window.ivGatewayRouteReport)return ''
  const report=window.ivGatewayRouteReport(agent,undefined,reportNow())
  const route=report.routes[0]
  const rest=report.routes.length-1
  const target=route?route.path+(rest>0?' + '+num(rest)+' more':''):'Route unreported'
  const internal=route&&report.servicePort(route.service)
  const description=report.enabled?[target,internal?'Internal app port '+internal:'Internal app port unreported'].join(' · '):'No managed listener for this workload.'
  return `<section class="gateway-line"><div><strong>${e(report.state)}</strong><p>${e(description)}</p></div>${link('Gateway routes','gateway-routes','route')}</section>`
}
function renderStarterProof(){
  const holder=by('star-response-proof')
  if(!holder)return
  const app=selectedAgent()
  const result=onOverview()&&operating()&&allowed('logs.read')&&app&&!reportMissing(null,app,true)&&
    !refreshError&&!detailError&&window.ivEvaluation?.appObservation?.(app)
  holder.hidden=!result
  draw(holder,result?'<span>'+e(result.label)+'</span>'+
    (result.linked&&permitted('network')?plain('View request','starter-match','arrow-up-right'):''):'')
}
function renderDetail(s) {
  const target=by('star-lens')
  if(!fleetData&&!records) {
    const single=s.kind==='agent'
    const path=single?workPath():plain('Fleet overview','home','chevron-left')
    draw(target,`<div class="head"><div class="titlebox">${path}<h1 id="star-detail-title" tabindex="-1">${e(s.label)}</h1></div></div>
      ${empty(refreshError?'Scope unavailable':'Reading observations…',refreshError||'Checking the selected workspace, server and workload.',plain('Refresh','refresh','rotate-cw'))}`)
    return
  }
  if(s.kind!=='agent') {renderServer(s);return}
  const agent=selectedAgent(),r=selectedReport(),last=pendingFor(s.id)
  const bound=agent&&(!s.hostId||s.hostId===agent.launcher_host_id)
  const sameTarget=bound&&last&&last.host===agent.launcher_host_id&&last.hash===agent.payload_hash
  const op=sameTarget&&(!r||onRoute(last,r,agent))?last:null
  const warnings=[]
  if(!bound)warnings.push('The selected workload or server assignment could not be verified.')
  if(selectedRequest&&!r)warnings.push('This request was not returned. It may be outside retention. No other request has been substituted.')
  const info=r?routeStatus(r,bound?agent:null,op):null
  const html=[detailHead(s,bound?agent:null,r,info),warnings.map(x=>note(x,'warn')).join('')]
  if(r) {
    const other=sameTarget&&last!==op?last:null
    html.push(incidentNow(r,info,bound?agent:null))
    if(bound)html.push(operationPanel(agent,r,info,op,other))
    const id=incidentDisclosureId(r)
    const revisit=workReturn?.revisit&&workReturn.token===identity()&&workReturn.request===r.request_id
    const expanded=revisit?workReturn.expanded:history.state?.northStar?.expandedCase===id&&history.state?.northStar?.owner===owner
    if(revisit)workReturn=null
    const logs=verificationFacts(r,info,bound?agent:null)
    const extras=[recoveredHistory(r,info,other),timeline(r,agent)]
    if(logs.length)extras.push(`<details class="evidence-gaps" id="star-missing-checks"><summary>${icon('chevron-right',15)} Verification details (${num(logs.length)})</summary><ul>${logs.map(g=>`<li>${e(g)}</li>`).join('')}</ul></details>`)
    html.push(`<section class="incident-history panel">
      <details id="${e(id)}" class="incident-disclosure"${expanded?' open':''}>
        <summary>${icon('history')} ${r.synthetic?'Original request and logs':'What happened'} ${icon('chevron-down')}</summary>
        <div class="incident-extra stack">${extras.join('')}</div>
      </details></section>`)
  }else {
    if(bound)html.push(operationPanel(agent,null,null,op,null))
    if(bound)html.push(`<section class="panel app-daily">${appTools(agent,r)}
      ${ws.context.demo&&!ws.context.synthetic&&agent.starter_service_name?'<div id="star-response-proof" class="inline" role="status" hidden></div>':''}</section>`)
  }
  if(bound){
    const services=serviceList(agent,r)
    const issues=appExceptions(agent)
    if(issues)html.splice(1,0,issues)
    if(services.urgent&&(!r||services.otherFailed))html.splice(html.length-(r?1:0),0,services.urgent)
    const configure=permitted('editor')?plain('Configure','contract','sliders-horizontal','aria-haspopup="dialog"'):''
    const requests=allowed('logs.read')?link('Requests','network','route'):''
    const tests=allowed('logs.read')?plain('Test endpoints','test-endpoints','activity','aria-haspopup="dialog"'):''
    const deploy=releaseActions(agent,selectedHost(agent.launcher_host_id),{compact:true})
    const stop=mayControl()&&!workloadBlock(agent,s,r)?wholeButton('Stop','stop','square',agent,r,'plain small'):''
    html.push(`<section class="app-links"><div class="actions">${configure}${deploy}${requests}${tests}${stop}${historyAction(s.id)}</div>
      ${services.urgent&&r&&!services.otherFailed?'<details class="app-services" id="app-service-detail"><summary>Service and routes</summary>'+serviceList(agent,r,true)+gatewaySummary(agent)+'</details>':services.other}</section>`)
  }
  const prior=target.querySelector('.incident-now')?.dataset.state
  draw(target,html.join(''))
  renderStarterProof()
  if(info && prior && prior!==info.key && !modal.open)announce(info.title+'. '+info.hint)
}
function appExceptions(agent){
  const runtime=agent.runtime_status||{}
  if(reportMissing(null,agent,true))return ''
  const issues=[]
  if(agent.payload_hash&&runtime.payload_hash&&runtime.payload_hash!==agent.payload_hash&&
      (!epoch(agent.app_release?.assigned_at)||epoch(agent.runtime_status_at)>=epoch(agent.app_release.assigned_at)))
    issues.push((selectedHost(agent.launcher_host_id)?.name||'The server')+' reported a different version of '+agent.name+'. Check approvals and app logs before restarting.')
  if(!agent.synthetic&&runtime.recovery?.phase==='blocked'&&clean(runtime.recovery.cause)){
    const next=clean(runtime.recovery.next_action)
    issues.push([clean(runtime.recovery.cause),next].filter(Boolean).join(' '))
  }
  if(runtime.event_delivery_worker_alive===false||runtime.event_delivery_consecutive_failures>0&&runtime.event_queue_size>0)
    issues.push('Recent logs may be incomplete. New reports are delayed.')
  else if(runtime.event_drop_count>0&&runtime.event_delivery_last_failure_ts>=runtime.event_delivery_last_success_ts)issues.push('Some reports were dropped. Log history may have gaps.')
  return issues.length?note(issues.join(' '),'warn'):''
}
function assignmentSummary(page,visible) {
  const total=page?.total_items
  if(!Number.isSafeInteger(total)||total<visible)return 'Assignment count unavailable'
  const label=num(total)+(total===1?' workload':' workloads')
  return visible<total?num(visible)+' shown of '+label:label
}
function renderServer(s) {
  const server=selectedHost(s.id), agents=list(fleetData?.agents?.items)
  const matching=agents.filter(a=>s.kind==='selection'||a.launcher_host_id===s.id)
  const title=server?.name||s.label||'Selected resources'
  const reports=list(records?.items).filter(r=>matching.some(a=>a.agent_id===r.agent_id))
  const disconnected=server&&!serverReportCurrent(server)
  const content=matching.map(a=>row(a.name||'Unnamed app',[disconnected&&health(a).label==='Healthy'?'App check passed '+localWhen(a.runtime_status_at,fleetData.server_time):health(a).label,workloadPorts(a)].filter(Boolean).join(' · '),'box',actionKey('agent',a.agent_id,a.launcher_host_id,a.name))).join('')
  const reconnect=disconnected&&allowed('release.manage')&&!ws.context.synthetic?btn('Reconnect server',actionKey('connect-server',s.id,title),'plug','primary'):''
  const actions=link('Servers','launcher','server')+link('Capacity','capacity-audit','gauge')+link('Placement','rollout','list-ordered')
  draw(by('star-lens'),`<div class="head"><div class="titlebox">${plain('Fleet overview','home','chevron-left')}
    <h1 id="star-detail-title" tabindex="-1">${e(title)}</h1><p>${server?'Last report · '+e(stamp(server.last_sync)):'Filtered fleet · Checked rows for commands remain separate.'}</p></div></div>
    ${disconnected?note('No recent connection to '+title+'. Apps can still report separately. Check the server and its network before retrying an action.','warn'):''}
    ${server?`<div class="actions">${reconnect}${validCount(server.max_apis)?'<span class="micro">Placement limit · '+num(server.max_apis)+' apps</span>':''}</div>`:''}
    ${server?serverDiagnostic(server):''}
    <div class="actions">${actions}</div>${reports.filter(r=>!historicalIncident(r)).slice(0,2).map(alertMarkup).join('')}${historicalAlerts(reports.filter(historicalIncident))}
    <section class="panel"><div class="sect"><h2>Apps on this server</h2>${link('Manage apps','deployments','arrow-up-right')}</div>
    <p class="pad">${e(assignmentSummary(fleetData?.agents?.page,matching.length))}</p>
    ${content||empty('No apps listed','Check the server’s assignments in Placement.')}</section>
    ${s.kind==='launcher'&&server&&serverPermission()?`<details class="panel app-maintenance" id="server-actions-${e(attr(s.id))}"><summary>Server actions and maintenance</summary><div class="scope-actions">${serverActionRows(server)}</div></details>`:''}`)
}
function incidentDisclosureId(r){return 'ns-history-'+attr(r.agent_id)+'-'+attr(r.request_id)}
const reviewToken=r=>r?.target?JSON.stringify([r.request_id,r.target.agent_id,r.target.host_id,r.target.service,r.target.instance,r.target.payload_hash]):''
function incidentControls(agent,r){
  if(!agent || !r || agent.agent_id!==r.agent_id || agent.launcher_host_id!==r.host_id)return ''
  const pending=pendingFor(agent.agent_id)
  const stale=reportMissing(r,agent),busy=pending?.blocked||workloadActions.has(agent.agent_id)
  const services=serviceRows(agent)
  const serviceRow=([name,service])=>{
    const route=name===r.service
    const choice=restartChoice(agent,r,name,service)
    const label=stale?'No recent report':serviceState(service)
    const shared=route&&sharedPaths(r,stale)
    const detail=route?(stale?'Last mapped to ':'Handles ')+requestLabel(r)+(shared?' · Also serves '+shared:''):'Also runs in '+(agent.name||'this workload')
    const binding=choice?.exact?' data-reviewed-target="'+e(choice.token)+'"':' data-binding="'+e(workBinding(agent,r))+'"'
    const button=choice?btn('Restart',choice.action,'rotate-cw','','aria-label="Restart '+e(name)+'" aria-haspopup="dialog" aria-describedby="action-scope"'+binding):''
    return `<div class="item process-target">${glyph('cpu')}<span class="named"><b>${e(name)} <span class="process-state">${e(label)}</span></b><small>${e(detail)}</small></span>${button}</div>`
  }
  const match=services.find(([name])=>name===r.service)
  const related=services.filter(row=>row!==match)
  const rows=match?serviceRow(match):'<p class="bodycopy">No current route assignment is available.</p>'
  const noun=agent.name||'this workload'
  const rest=related.length?`<details class="other-processes"><summary>${icon('chevron-right',15)}${match?'Other processes in ':'Processes in '}${e(noun)} (${num(related.length)})</summary>${related.map(serviceRow).join('')}</details>`:''
  const help=agent.runtime_status?.payload_mode==='external-process'?'Read-only. This server uses systemd to manage restarts.':
    stale?'Current process information is unavailable.':
    busy?'A change to '+(pending?.service||noun)+' is pending.':
    r.synthetic?'Sample process only. Use the simulation to practice recovery without sending commands.':
    r.demo_read_only?'A single process can’t be restarted in this test. Whole-workload actions affect the connected server.':
    !mayControl()?'Your role can inspect processes. An operator can restart managed processes.':
    !services.some(([name,service])=>restartChoice(agent,r,name,service))?'No managed process is currently available to restart.':
    'Only the selected process restarts. It uses the deployed code and briefly interrupts the routes it serves.'
  const pendingAction=busy?`<div class="actions">${pending?.receipt?plain('View receipt',actionKey('review-command',pending.receipt.command_id),'receipt'):''}${btn('Check status','pending-status','refresh-cw')}</div>`:''
  return `<section class="process-choices"><h3>One process</h3>${rows}<p class="bodycopy" id="action-scope">${e(help)}</p>${pendingAction}${rest}</section>`
}
// Existing whole-workload commands have a larger impact than replacing one
// process. Never offer them for an observed service or an uncertain assignment.
function workloadBlock(agent,s,r,inventory=fleetData,restart=false){
  if(!operating()||!allowed('workloads.control'))return 'Read only. Ask someone with workload control to review a restart.'
  if(ws.context.synthetic||r?.synthetic||agent?.synthetic)return 'Sample only. No commands can be sent.'
  const connected=ws.context.demo===true && APP_CONFIG.demo_mode && APP_STATE.demo_mode
  if(r?.demo_read_only ? !(connected&&r.demo_read_only===true) : !mayControl()&&!(connected&&!r&&agent?.starter_service_name))
    return 'Restart is unavailable here. Check the app in your own workspace.'
  const host=list(inventory?.hosts?.items).find(h=>h.host_id===agent?.launcher_host_id)
  if(s.kind!=='agent'||!s.id||agent?.agent_id!==s.id||!agent.launcher_host_id||
    (s.hostId&&s.hostId!==agent.launcher_host_id)||!host||!clean(agent.payload_hash)||
    agent.payload_hash!==agent.runtime_status?.payload_hash||
    (selectedRequest&&!r)||(r&&(r.agent_id!==s.id||r.host_id!==agent.launcher_host_id||
    r.observed_host_id!==r.host_id||r.payload_hash!==agent.payload_hash)))
    return 'Restart unavailable. Check the current server and release, then refresh the app.'
  const now=reportNow(inventory,'server_time'),at=epoch(agent.runtime_status_at),sync=epoch(host.last_sync)
  const stopped=restart&&mayControl()&&agent.status==='stopped'&&agent.operator_stopped===true&&
    !agent.control_locked&&!agent.app_release?.external&&!refreshError&&!detailError
  if(!epoch(inventory.server_time)||!sync||host.status!=='online'||now-sync>=12||sync-now>5||
     !stopped&&(!at||agent.status!=='online'||now-at>=70||at-now>5||reportMissing(r,agent)))
    return 'Restart unavailable. Refresh after the app and server report again.'
  if(agent.control_locked)return 'App controls are locked. Contact your workspace owner.'
  if(agent.runtime_status?.payload_mode!=='process'||serviceRows(agent).some(([,row])=>row.manager==='systemd'))
    return 'Observation only. The host owner manages restarts.'
  if(!stopped&&!serviceRows(agent).length)return 'Restart unavailable until the server reports the app’s services.'
  const pending=[agent.current_command_receipt,agent.last_command_receipt,r?.receipt,r?.workload_restart,r?.service_restart]
  if(pending.some(cmd=>cmd?.outcome_unknown))return 'The last result is unconfirmed. Check its status before trying again.'
  if(pendingFor(s.id)?.blocked||workloadActions.has(s.id)||pending.some(awaitingResult))
    return 'Wait for the current action to finish, then check its result.'
  if(typeof window.sendNodeCommand!=='function')return 'Workload controls are unavailable. Reload and review again.'
  return ''
}
function wholeButton(label,verb,ic,agent,r,cls=''){
  return btn(label,actionKey('work-command',verb,agent.agent_id,agent.launcher_host_id),ic,cls,
    'aria-haspopup="dialog" data-binding="'+e(workBinding(agent,r))+'"'+
      (verb==='doctor'?' data-work-hint="Check whether this app is running, crashed or paused. No restart or test requests."':''))
}
// Keep the position and reason visible without exposing a dispatch binding.
function pausedControls(agent,reason,full=false){
  if(!agent||!operating()||!allowed('workloads.control')||ws.context.synthetic||agent.synthetic||
      agent.runtime_status?.payload_mode==='external-process')return ''
  const pause=(verb,ic)=>`<button type="button" class="btn" disabled title="${e(reason)}" aria-label="${e(verb+' · '+reason)}">${icon(ic)}${e(verb)}</button>`
  const restart=pause(agent.operator_stopped?'Start app':full?'Restart app':'Restart',agent.operator_stopped?'play':'rotate-cw')
  const diagnose=pause('Diagnose','stethoscope')
  return full?diagnose+restart:restart+diagnose
}
function workloadCommands(agent,s,r){
  const reason=workloadBlock(agent,s,r)
  if(reason){
    const controls=pausedControls(agent,reason,true)
    return r?.synthetic?'':(controls?'<div class="actions">'+controls+'</div>':'')+note(reason)
  }
  const command=(label,verb,ic,cls)=>wholeButton(label,verb,ic,agent,r,cls)
  const total=serviceRows(agent).length
  const gateway=agent.runtime_status?.gateway_alive||agent.runtime_status?.manifest?.gateway_enabled
  const detail=(ws.context.demo?'Connected test · ':'')+'Restart affects '+num(total)+' service'+(total===1?'':'s')+(gateway?' and gateway traffic':'')+'.'
  return `<section class="action-line whole-workload">${glyph('box')}
    <div class="action-who"><h3>All services</h3><p>${e(detail)} Diagnose checks for stopped or crashing processes.</p></div>
    <div class="actions">${command('Diagnose','doctor','stethoscope')}${command('Restart app','restart','rotate-cw')}${mayControl()?command('Stop app','stop','square','danger'):''}</div>
  </section>`
}
// A row menu may outlive a poll. Resolve it at the app's normal home,
// never against whichever app the dashboard happens to focus next.
async function reviewInventoryAction(row,verb){
  if(!['restart','stop'].includes(verb)||!operating()||!allowed('workloads.control')||
      !permitted('overview')||activeView!=='deployments')return
  const {workloadRow:id,hostId,assigned,label}=row.dataset
  if(!id||!hostId||!assigned)return toast('Check the app and server before continuing.','error')
  toScope('agent',id,label,hostId)
  const before=identity()
  await refresh(true)
  const agent=selectedAgent(),r=selectedReport()
  if(!operating()||before!==identity()||!onOverview()||!allowed('workloads.control'))return
  if(!agent||agent.agent_id!==id||agent.name!==label||agent.launcher_host_id!==hostId||agent.payload_hash!==assigned)
    return toast('The selected app changed. Review its current release and server.','error')
  if(verb==='restart'&&sampleCase(agent,r))return practiceStep('review',workBinding(agent,r))
  const blocked=workloadBlock(agent,scope(),r,fleetData,verb==='restart')
  if(blocked||verb==='stop'&&!mayControl())return toast(blocked||'Stop requires an authorized private workspace.','info')
  return reviewWorkloadCommand(verb,id,hostId,workBinding(agent,r))
}
async function reviewWorkloadCommand(verb,id,hostId,binding){
  if(!['restart','stop','doctor'].includes(verb)||typeof window.sendNodeCommand!=='function')return
  if(verb==='stop'&&!mayControl())return
  const token=identity(),original=selectedAgent(),revision=ws.revision
  const current=()=>token===identity() && onOverview() && !mapVisible && scope().id===id &&
    revision===ws.revision && binding===workBinding(selectedAgent(),selectedReport()) &&
    selectedAgent()?.launcher_host_id===hostId && !workloadBlock(selectedAgent(),scope(),selectedReport(),fleetData,verb==='restart')
  if(!current())return toast('The selected workload changed. Review it again.','error')
  let workload=null
  const valid=async()=>{
    if(!current()){
      if(operating())toast('The selected workload changed. Review it again.','error')
      return false
    }
    try{
      const plans=await window.ivDesk.resources('agents,hosts',{kind:'agent',id,hostId},'',1,AbortSignal.timeout(8000))
      const agent=plans.agents?.items?.find(a=>a.agent_id===id&&a.launcher_host_id===hostId)
      const host=plans.hosts?.items?.find(h=>h.host_id===hostId)
      const hostLabel=host?.name||hostId
      if(current()&&agent&&agent.name===original.name && agent.payload_hash===original.payload_hash &&
          agent.operator_stopped===original.operator_stopped&&host&&!workloadBlock(agent,scope(),selectedReport(),plans,verb==='restart')&&(!workload||workload.host_label===hostLabel)){
        workload={...agent,host_label:hostLabel}
        return true
      }
    }catch{}
    if(operating())toast('The workload, server or release changed or could not be verified. Refresh and review again.','error')
    return false
  }
  const onReceipt=commandId=>{
    if(token!==identity()||!onOverview()||!operating())return
    trackWorkloadAction(commandId,verb,workload)
    announce(({doctor:'Diagnostics',restart:'App restart',stop:'App stop'})[verb]+' requested for '+workload.name+'.')
    render()
    void refresh(true)
  }
  if(!await valid()||document.querySelector('dialog[open]'))return
  const body={agent_id:id,command:verb,expected_host_id:hostId,expected_payload_hash:original.payload_hash}
  const guard=async()=>{if(!await valid())throw Error('Target unavailable. Refresh and review again.')}
  const send=async()=>{
    if(!ws.context.demo)return approvedWrite('agent/command',body,guard)
    await guard()
    const response=await fetch('/client/api/agent/command',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    const result=await response.json().catch(()=>null)
    if(!response.ok)throw apiError(response.status,clean(result?.error))
    return result
  }
  await window.sendNodeCommand(id,verb,original.name,{workload,send,onReceipt})
}
function controls() {
  const agent=selectedAgent()
  const r=selectedReport()
  const s=scope()
  const bound=agent&&s.kind==='agent'&&(!s.hostId||s.hostId===agent.launcher_host_id)
  const available=bound&&(r?incidentControls(agent,r):serviceList(agent,null,true))
  const body=available||note('Process controls are unavailable until the workload and its server can be verified.','warn')
  const entire=bound&&(sampleCase(agent,r)?sampleActions(agent,r):workloadCommands(agent,s,r))
  const contract=bound&&permitted('editor')?btn('Configure','contract','file-code','','aria-haspopup="dialog"'):''
  const linked=bound&&r&&mayLink(r)?btn(r.monitor_id?'Manage HTTPS check':'Link HTTPS check','monitor','link','','aria-haspopup="dialog"'):''
  const logs=allowed('logs.read')?link('Runtime logs','console','terminal','')+link('What we send','internal-network','file-search',''):''
  const settings=contract||linked||logs?`<section class="work-settings"><h3>Settings and inspection</h3><div class="actions">${contract}${linked}${logs}</div></section>`:''
  const server=bound&&(selectedHost(agent.launcher_host_id)?.name||r?.host_name)
  const focus=bound?focusToggle({...s,label:agent.name||s.label}):''
  sheet('App actions',`${entire||''}${r?.synthetic||r?.demo_read_only?'':body}${settings}${focus?'<div class="actions">'+focus+'</div>':''}`,
    {kind:'process-actions',lead:[agent?.name||s.label,server].filter(Boolean).join(' · ')})
}
function requestDetail(r){
  if(!r)return toast('This request is unavailable. Refresh evidence.','error')
  sheet('Request detail',`<p class="bodycopy">${r.synthetic?'Illustrative gateway observation from this sample workspace. No live request or process action occurred.':'The recorded response and current assignment are separate observations.'}</p>
    <div class="reviewbox">${pairs([['Workload',r.name],['Observed',stamp(r.observed_at)],['Request',requestLabel(r),true],['Request ID',r.request_id,true],
      ['Policy',r.decision||'Unknown'],['HTTP status',r.status],['Upstream',r.upstream_status??'Unknown'],...(r.gateway_observation?[['Gateway report',r.gateway_observation]]:[]),['Observed host',r.observed_host_id||'Unknown',true],
      ['Current host',r.host_name||'Unassigned'],['Current server ID',r.host_id||'Unknown',true],['Current route service',r.service||'Unknown']])}</div>
    <div class="footactions">${permitted('network')&&allowed('logs.read')?btn('Open gateway requests',actionKey('original-request',r.agent_id,r.request_id),'route','primary'):''}</div>`,{kind:''})
}

// original-request
// Incident links keep the failed request separate from the recent examples.
// A retained incident is a summary, never a new request or a volume sample.
let originalRequest=null, requestJump='', browsingRequests=false, waitingForWorkload=null
const originalHost=()=>by('gt-original')
function closeOriginalRequest(){
  waitingForWorkload=null
  originalRequest?.pending?.abort()
  originalRequest=null
  const host=originalHost()
  if(host){host.hidden=true;host.removeAttribute('aria-busy');draw(host,'')}
}
function matchesOriginal(origin){
  return !!origin && origin===originalRequest && activeView==='network' &&
    identity()===origin.scope && selectedRequest===origin.id && scope().kind==='agent' &&
    scope().id===origin.agent && operating() && allowed('logs.read') && permitted('network')
}
function openOriginalRequest(agent,id){
  const r=selectedReport()
  if(!agent||!id||r?.request_id!==id||r.agent_id!==agent||scope().kind!=='agent'||scope().id!==agent||
      !allowed('logs.read')||!permitted('network'))return toast('The request or workload changed. Open the incident again.','error')
  requestJump=id
  try{go('network')}finally{requestJump=''}
}
function enterRequests({initial,historyNavigation,changed,stale,saved}){
  const s=scope()
  const restore=historyNavigation&&!stale?saved?.traffic:null
  if(activeView!=='network'){closeOriginalRequest();return}
  if(!initial&&!historyNavigation&&!changed&&!browsingRequests&&!requestJump)return
  closeOriginalRequest()
  const url=new URL(location.href)
  // A fresh document selects the page before the authorized workload is restored.
  // Preserve its intent only. Never look up that request against the fleet.
  if(initial&&!stale&&(s.kind!=='agent'||s.id!==url.searchParams.get('target'))&&url.searchParams.get('focus')==='agent'&&
     url.searchParams.get('view')==='network'&&url.searchParams.get('target')&&locationFromUrl().request){
    selectedRequest=''
    waitingForWorkload={agent:url.searchParams.get('target'),id:locationFromUrl().request,ws,revision:ws.revision}
    return
  }
  const fromURL=(initial||historyNavigation)&&!stale&&url.searchParams.get('target')===s.id&&
    url.searchParams.get('view')==='network'?locationFromUrl().request:''
  const id=browsingRequests?'':requestJump||fromURL
  const exact=!!(id&&s.kind==='agent'&&allowed('logs.read')&&permitted('network')&&originalHost())
  if(browsingRequests){selectedRequest=selectedEvent='';workReturn=null}
  if(exact)selectedRequest=id
  if(browsingRequests||exact||historyNavigation||initial)
    window.ivGatewayVisit?.enter(identity(),restore)
  if(!exact)return
  const origin=originalRequest={id,agent:s.id,scope:identity(),ws,revision:ws.revision,pending:null,nextRead:0}
  showOriginal(origin,'Looking for the original request…','',true)
}
function showOriginal(origin,label,body='',busy=false){
  if(!matchesOriginal(origin))return
  const host=originalHost()
  host.hidden=false
  host.setAttribute('aria-busy',String(busy))
  draw(host,'<div class="gt-origin-title"><h2>Original request</h2><span role="status">'+e(label)+'</span></div>'+body)
}
function restoreOriginalScope(url){
  const s=scope()
  const pending=waitingForWorkload
  waitingForWorkload=null
  if(!pending||ws!==pending.ws||ws.revision!==pending.revision||
    s.kind!=='agent'||s.id!==pending.agent||activeView!=='network'||
    url.searchParams.get('view')!=='network'||url.searchParams.get('target')!==pending.agent||
    url.searchParams.get('request')!==pending.id)return false
  enterRequests({initial:true})
  if(!matchesOriginal(originalRequest))return false
  if(s.hostId)url.searchParams.set('host',s.hostId)
  else url.searchParams.delete('host')
  return true
}
function originalFacts(origin,r,detail,stale=false){
  if(!matchesOriginal(origin))return
  const code=r.status
  const policy=String(r.decision||'').toLowerCase()
  const forwarded=policy==='allow'&&r.upstream_status===code
  const explanation=forwarded?'The gateway allowed the request. The app returned HTTP '+code+'.':
    clean(r.gateway_observation)||(
    policy==='allow'?'The gateway allowed the request. No matching app response was confirmed.':
    policy==='block'?'The gateway blocked the request.':policy==='ratelimit'||policy==='rate_limit'?'The gateway limited the request.':'')
  const recorded=epoch(r.observed_at)?stamp(r.observed_at):'Time unavailable'
  const title=(r.synthetic?'Sample · ':'')+(stale?'Previous summary · refresh failed':detail?'Saved request':'Retained incident summary')
  // Never substitute the current server for the one that observed this request.
  const fields='<p class="gt-origin-meta">'+e(recorded)+'</p>'
  const server=r.observed_host_id?'<details id="gt-origin-server"><summary>Observed server</summary><span class="gt-origin-meta">'+e(r.observed_host_id)+'</span></details>':''
  const extras=detail?'<details id="gt-origin-details"><summary>Request details</summary><div class="gt-details">'+detail+'</div></details>':
    '<p class="gt-origin-meta">The full request isn’t in the loaded examples. This summary comes from the incident.</p>'+server
  showOriginal(origin,title,'<div class="gt-origin-title"><strong class="gt-origin-status">HTTP '+e(code)+'</strong>'+
    '<span class="gt-origin-path">'+e(requestLabel(r))+'</span></div>'+(explanation?'<p>'+e(explanation)+'</p>':'')+
    fields+'<p class="gt-origin-meta">Request ID '+e(origin.id)+'</p>'+extras)
}
function originalNotice(origin,message){
  showOriginal(origin,'Details unavailable','<p>'+e(message)+'</p><p class="gt-origin-meta">Request ID '+e(origin.id)+'</p>')
}
async function lookupOriginal(origin){
  if(!matchesOriginal(origin)||origin.pending||performance.now()<origin.nextRead)return
  const ctl=origin.pending=new AbortController()
  const stillHere=()=>matchesOriginal(origin)&&origin.pending===ctl&&!ctl.signal.aborted
  try{
    const data=await readApi('investigations?'+new URLSearchParams({agent_id:origin.agent,request_id:origin.id}),ctl.signal)
    if(!stillHere())return
    const entries=list(data.items),r=entries[0]
    if(entries.length===1&&r?.agent_id===origin.agent&&r.request_id===origin.id&&
        Number.isInteger(r.status)&&r.status>=500&&r.status<=599){
      // Keep only the display fields for a failed refresh, never incident logs or actions.
      origin.summary={method:r.method,path:r.path,observed_at:r.observed_at,observed_host_id:r.observed_host_id,
        decision:r.decision,upstream_status:r.upstream_status,status:r.status,gateway_observation:r.gateway_observation,
        synthetic:!!(data.synthetic||r.synthetic)}
      originalFacts(origin,origin.summary,'')
    }else if(!Array.isArray(data.items)||entries.length||data.retention?.read_failures||data.retention?.malformed_rows||data.retention?.scan_truncated){
      origin.summary=null
      originalNotice(origin,'The saved evidence was incomplete. Return to the investigation and refresh it.')
    }else{
      origin.summary=null
      originalNotice(origin,'No saved summary matched this request. It may have expired or been cleared. The routes below show other traffic.')
    }
  }catch(error){
    if(!stillHere())return
    if([401,402,403,404,423].includes(error.status)){
      origin.summary=null
      origin.nextRead=Infinity
    }
    if(origin.summary)return originalFacts(origin,origin.summary,'',true)
    originalNotice(origin,error.status===403?'You no longer have permission to read this request.':
      error.status===404?'This workload is unavailable. Return to the investigation to check the target.':
      'Couldn’t load the original request. Return to the investigation and try again.')
  }finally{
    if(origin.pending===ctl){
      origin.pending=null
      // Reuse the visible gateway poll. Never run a separate refresh loop.
      if(Number.isFinite(origin.nextRead))origin.nextRead=performance.now()+15000
    }
  }
}
function gatewaySample(find){
  const origin=originalRequest
  if(!matchesOriginal(origin))return
  const result=find?.(origin.agent,origin.id)
  if(result){
    origin.pending?.abort()
    origin.pending=null
    origin.nextRead=0
    origin.summary=null
    originalFacts(origin,result.row,result.detail)
  }else{
    if(!origin.nextRead&&!origin.pending)showOriginal(origin,'Checking the saved incident…','',true)
    void lookupOriginal(origin)
  }
}
window.addEventListener('iv:fleet-scope-change',()=>{
  // Label refreshes for the same identity do not invalidate the evidence.
  if(originalRequest&&!matchesOriginal(originalRequest)){
    const old=originalRequest,s=scope()
    closeOriginalRequest()
    // Inventory can correct the host hint after a deep link. Discard the prior
    // read but keep the workload/request pair for a new authorized read.
    if(activeView==='network'&&s.kind==='agent'&&s.id===old.agent&&old.ws===ws&&
        old.revision===ws.revision&&operating()&&allowed('logs.read')&&selectedRequest===old.id){
      waitingForWorkload={agent:old.agent,id:old.id,ws,revision:ws.revision}
    }
  }
})
for(const event of ['infraveil:workspace-stale','infraveil:access-paused','infraveil:session-expired'])
  window.addEventListener(event,closeOriginalRequest)

// intervention
// Pending writes are not a command queue. Only explicit approval may send one
// request. Stale, missing and ambiguous responses always lead to a read.
const pending = new Map()
const pendingKey = agent => 'infraveil.northstar.restart.v1.'+owner+'.'+agent
function pendingFor(agent) {
  if(!agent)return null
  if(!pending.has(agent))try{
    const op=JSON.parse(sessionStorage.getItem(pendingKey(agent))||'null')
    if(op?.agent===agent && /^[a-f0-9-]{32,64}$/.test(op.id))pending.set(agent,{...op,blocked:true})
  }catch{}
  return pending.get(agent)
}
function retain(op) {
  pending.set(op.agent,op)
  const {id,agent,request,command,instance,service,host,hash}=op
  try {sessionStorage.setItem(pendingKey(agent),JSON.stringify({id,agent,request,command,instance,service,host,hash}))}catch{}
}
function forget(op) {
  if(pending.get(op.agent)?.id===op.id)pending.delete(op.agent)
  try{sessionStorage.removeItem(pendingKey(op.agent))}catch{}
}
function reconcile(op,receipt) {
  if(!receipt || receipt.command!=='restart-app' || receipt.client_request_id!==op.id ||
     receipt.agent_id!==op.agent || receipt.launcher_host_id!==op.host || receipt.service!==op.service ||
     receipt.instance!==op.instance || receipt.expected_payload_hash!==op.hash || (receipt.request_id||'')!==op.request ||
     !receipt.command_id || (op.command&&op.command!==receipt.command_id))return
  op.receipt=receipt
  op.command=receipt.command_id
  op.terminal=!receipt.outcome_unknown && ['completed','failed','cancelled'].includes(receipt.status)
  op.blocked=!op.terminal
  op.message=''
  if (op.terminal) {
    try{sessionStorage.removeItem(pendingKey(op.agent))}catch{}
  }else retain(op)
}
function mayControl() {
  return operating() && allowed('workloads.control') && !APP_CONFIG.demo_mode && !ws.context.demo && !ws.context.synthetic
}
function eligibleForReview(agent,target) {
  if(!mayControl()||!target||!agent||!target.host_id||!target.service||!target.agent_id)return false
  const runtime=agent.runtime_status,svc=runtime?.services?.[target.service]
  return agent.agent_id===target.agent_id && agent.launcher_host_id===target.host_id &&
    agent.payload_hash===target.payload_hash && !!target.payload_hash && svc?.instance===target.instance &&
    !!window.ivDesk.canRestartApplication(agent,runtime,svc,target.host_id)
}
async function checkTarget(target,request) {
  if(!mayControl())throw Error('Workspace access changed. Review the target again.')
  const selected={kind:'agent',id:target.agent_id,hostId:target.host_id}
  const [plans,investigation]=await Promise.all([
    window.ivDesk.resources('agents,hosts',selected,'',1,AbortSignal.timeout(8000)),
    request?readApi('investigations?'+new URLSearchParams({agent_id:target.agent_id,request_id:request})):null
  ])
  const agent=plans.agents?.items?.find(a=>a.agent_id===target.agent_id&&a.launcher_host_id===target.host_id)
  const host=plans.hosts?.items?.find(h=>h.host_id===target.host_id)
  const binding={...target,payload_hash:target.payload_hash||agent?.payload_hash}
  const evidence=investigation?.items?.find(item=>item.request_id===request && item.agent_id===target.agent_id)
  if(!host || !eligibleForReview(agent,binding) || (request && (!evidence?.target || evidence.receipt ||
      ['service','host_id','agent_id','instance','payload_hash'].some(k=>evidence.target[k]!==binding[k]))))
    throw Error('The process, server assignment, release or evidence changed. Refresh and review the current target.')
  return {agent,host,binding,evidence}
}
function approvedWrite(path,body,guard,onSend=()=>{}) {
  // Use the same serialized action queue, exact request digest and transport
  // as identity/approved-fetch.js. Re-check the reviewed target AFTER an
  // authenticator returns, before forwarding the same frozen request bytes.
  const request=new Request(new URL('/client/api/'+path,location.href),{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
    signal:AbortSignal.timeout(90000),headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const task=async()=>{
    if(!operating())throw Error('Workspace access changed.')
    await guard()
    const approval=await actionPasskeys.approveRequest(request)
    if(request.signal.aborted||!operating())throw Error('Approval expired or workspace access changed.')
    await guard()
    if(request.signal.aborted||!operating())throw Error('Approval expired or workspace access changed.')
    const headers=new Headers(request.headers)
    headers.set('X-Infraveil-Approval',approval)
    onSend()
    const response=await fetch(new Request(request,{headers}))
    const result=await response.json().catch(()=>null)
    if(!response.ok)throw apiError(response.status,clean(result?.error))
    if(!result||typeof result!=='object')throw Error('The API returned no confirmation.')
    return result
  }
  const result=passkeyRequestQueue.then(task)
  passkeyRequestQueue=result.catch(()=>undefined)
  return result
}
let review=null, checkingTarget=false
async function refreshProcessChoices(choice,reason='The request or process changed.'){
  // A newer request invalidates the original review. Only re-read Actions.
  // The operator must select a process again before any new approval.
  if(!choice){
    toast(reason+' No command was sent.','error')
    return refreshReviewTarget()
  }
  if(!choice.isConnected||choice.disabled||!modal.open)return
  const before=identity(),revision=ws.revision,request=selectedRequest
  choice.disabled=true
  toast('Checking the latest process report…')
  await refresh(true)
  if(!modal.open||!choice.isConnected)return
  if(!mayControl()||!onOverview()||identity()!==before||ws.revision!==revision||request!==selectedRequest){
    dismiss()
    return
  }
  controls()
  const message=by('ns-modal-message')
  if(message){
    message.textContent=(refreshError||detailError?'The latest report is unavailable.':reason)+' No command was sent.'
    message.hidden=false
    message.parentElement.prepend(message)
    modal.scrollTop=0
  }
}
async function reviewProcess(target,label,request='',choice=null) {
  if(checkingTarget||modalBusy)return
  if(!mayControl())return toast('You need workload control in the current workspace to restart a process.','error')
  const saved=pendingFor(target?.agent_id)
  if(saved?.blocked) {
    toScope('agent',saved.agent,label||saved.agent,saved.host,'overview',saved.request)
    return toast('Check the original receipt before submitting another restart.')
  }
  const initial=identity(),view=activeView,revision=ws.revision,invoker=document.activeElement
  const valid=()=>current()&&initial===identity()&&view===activeView&&revision===window.ivWorkspace.revision
  checkingTarget=true;by('ns-progress').hidden=false
  try {
    const {agent,host,binding}=await checkTarget(target,request)
    if(!valid()||(choice&&(!choice.isConnected||!modal.open)))return
    const remaining=serviceRows(agent).filter(([name])=>name!==binding.service).map(([name])=>name)
    const details=[['Workspace',workspace],['Workload',agent.name||binding.agent_id],['Server',host.name||binding.host_id],
      ['Server ID',binding.host_id,true],
      ['Service',binding.service,true],['Current instance',binding.instance,true],['Package SHA-256',binding.payload_hash,true],['Last report',stamp(agent.runtime_status_at)]]
    const manifest=agent.runtime_status?.manifest
    const routes=manifest?.gateway_enabled===true?list(manifest.routes).filter(route=>route?.service===binding.service&&clean(route.path)):[]
    if(routes.length){
      const examples=routes.slice(0,3).map(route=>String(route.path).split(/[?#]/,1)[0].slice(0,160)).join(', ')
      details.splice(5,0,['Mapped paths',examples+(routes.length>3?' and '+num(routes.length-3)+' more':''),true])
    }
    if(request)details.push(['Observed request',request,true])
    const copy='Only the '+binding.service+' process in '+(agent.name||binding.agent_id)+' on '+(host.name||binding.host_id)+
      ' will restart. Requests to it may briefly fail. The deployed version stays the same.'+
      (remaining.length?' Unchanged services include '+remaining.slice(0,4).join(', ')+'.':'')
    review={binding,request,label:agent.name||label||binding.agent_id,valid}
    sheet('Restart '+binding.service+'?',`<p class="bodycopy">${e(copy)}</p><div class="reviewbox">${pairs(details.filter(row=>!row[2]||['Service','Mapped paths'].includes(row[0])))}
      <details><summary>Process and package identifiers</summary>${pairs(details.filter(row=>row[2]&&!['Service','Mapped paths'].includes(row[0])))}</details></div>
      ${note('Your passkey approves this exact change. The service, host, release, instance and freshness will be checked again.')}
      <div class="footactions">${btn('Cancel','close')}${btn('Approve restart','approve-restart','rotate-cw','primary')}</div>`,
      {lead:agent.name||binding.agent_id,kind:'narrow',focus:'[data-star="close"].btn:not(.icon)',trigger:invoker,exit(){review=null}})
  }catch(error){
    if(valid())await refreshProcessChoices(choice,error.message||'Could not confirm the current assignment.')
  }
  finally{checkingTarget=false;by('ns-progress').hidden=true}
}
function refreshReviewTarget() {
  if(!operating()||!permitted(activeView))return
  if(activeView==='process-supervisor')return window.hydrateFleetSurface(activeView,{force:true})
  return refresh(true)
}
async function confirmRestart() {
  if(!review || modalBusy || !review.valid() || !mayControl())return
  const proposal=review,{binding,request,label}=proposal
  if(pendingFor(binding.agent_id)?.blocked)return toast('An earlier command still needs reconciliation.','error')
  const op={agent:binding.agent_id,host:binding.host_id,instance:binding.instance,service:binding.service,hash:binding.payload_hash,
    request,id:crypto.randomUUID(),blocked:true,message:'Awaiting receipt. No command has been confirmed.'}
  const guard=async()=>{
    if(review!==proposal||!proposal.valid()||!mayControl())throw Error('Workspace or target changed. Review the current process.')
    await checkTarget(binding,request)
    if(review!==proposal||!proposal.valid()||!mayControl())throw Error('The selected target changed. No command was sent.')
  }
  busy(true)
  toast('Checking the target and requesting passkey approval…')
  let sent=false
  try {
    const payload={command:'restart-app',agent_id:binding.agent_id,host_id:binding.host_id,service:binding.service,instance:binding.instance,
      payload_hash:binding.payload_hash,client_request_id:op.id,...(request?{request_id:request}:{})}
    const result=await approvedWrite('agent/command',payload,guard,()=>{sent=true;retain(op)})
    if (!clean(result.command_id))throw Error('No receipt ID was returned.')
    op.command=result.command_id
    op.message='Command queued. Waiting for a delivery offer and a signed result.'
    retain(op)
  }catch(error){
    if(!sent || error.status>=400&&error.status<500&&![408,425,429].includes(error.status)) {
      if(sent)forget(op)
      if(!proposal.valid()||!current())return
      busy(false)
      const why=['NotAllowedError','AbortError'].includes(error.name)?'Passkey approval cancelled. The command was not sent.':error.message||'The command was not accepted.'
      toast(why,'error')
      modal.querySelector('[data-star="approve-restart"]')?.remove()
      const close=modal.querySelector('.footactions button')
      if(close) {
        close.textContent='Close and refresh'
        close.dataset.star='refresh-restart-target'
        close.focus()
      }
      // Keep the rejection readable. Refresh the originating list when closed,
      // even if a background poll hasn't delivered a new revision.
      return
    }
    op.message='Delivery unconfirmed. No retry was sent.'
    retain(op)
  }finally{busy(false)}
  if(!proposal.valid())return
  dismiss(false)
  if(!onOverview()||scope().kind!=='agent'||scope().id!==binding.agent_id)
    toScope('agent',binding.agent_id,label,binding.host_id,'overview',request)
  selectedEvent='receipt'
  render()
  refresh(true)
  announce(op.message)
}
function receiptPairs(receipt) {
  const process=receipt.command==='restart-app'
  const state=receipt.outcome_unknown?'Outcome unknown':process&&receipt.status==='acknowledged'?'Waiting for a server result':workloadPhase(receipt)
  const fields=[['Receipt ID',receipt.command_id,true],['Action',actionName(receipt)],['State',state]]
  if(receipt.error)fields.push(['Original result',receipt.error])
  fields.push(['Requested',stamp(receipt.issued_at)])
  if(process||epoch(receipt.first_offer_at))fields.push(['Delivery offered',epoch(receipt.first_offer_at||receipt.acked_at)?stamp(receipt.first_offer_at||receipt.acked_at):'Not reported'])
  if(!process)fields.push(['Acknowledged',epoch(receipt.acked_at)?stamp(receipt.acked_at):'Not confirmed'])
  if(process)fields.push(['Service',receipt.service||'Unavailable',true],['Previous instance',receipt.instance||'Not reported',true],
    ['Replacement',receipt.replacement_instance||'Not reported',true])
  fields.push(['Completed',epoch(receipt.completed_at)?stamp(receipt.completed_at):'Not confirmed'])
  if(epoch(receipt.failed_at))fields.push(['Failed',stamp(receipt.failed_at)])
  if(receipt.late_result==='started')fields.push(['Late report','The server reported a replacement after the original outcome.'],['Reported',stamp(receipt.late_result_at)])
  if(process&&receipt.late_result==='failed'&&receipt.late_error)
    fields.push(['Late report',receipt.late_error],['Reported',stamp(receipt.late_result_at)])
  if(!process&&receipt.last_source==='timeout'&&receipt.late_launcher_state)
    fields.push(['Late server report',receipt.late_launcher_state],['Reported',epoch(receipt.late_launcher_at)?stamp(receipt.late_launcher_at):'Time unavailable'])
  if(receipt.expected_payload_hash)fields.push(['Requested package SHA-256',receipt.expected_payload_hash,true])
  if(receipt.request_id)fields.push(['Original request',receipt.request_id,true])
  return fields
}
function showReceipt(id) {
  const agent=selectedAgent(),r=selectedReport()
  const receipt=operationReceipts(agent,r).find(x=>x.command_id===id)||
    list(fleetData?.receipts?.items).find(x=>x?.command_id===id&&(!agent||assignedAction(x,agent)))
  if(!receipt)return toast('These details are unavailable. Refresh recent activity.','error')
  const details=receiptPairs(receipt)
  if(agent&&assignedAction(receipt,agent)){
    details.unshift(['App',agent.name||agent.agent_id],['Server',selectedHost(agent.launcher_host_id)?.name||agent.launcher_host_id])
    if(!reportMissing(r,agent)&&agent.runtime_status?.payload_hash)
      details.push(['Reported package SHA-256',agent.runtime_status.payload_hash,true])
  }
  const subject=agent||list(fleetData?.agents?.items).find(a=>a.agent_id===receipt.agent_id)
  const currentSetup=laterSetupReport(subject,receipt)
  const lead=currentSetup?note((subject.name||'This app')+' passed its app checks at '+stamp(subject.runtime_status_at)+
    '. The failed setup attempt below is earlier.'):receipt.error?note(receipt.error,'warn'):''
  if(lead&&!currentSetup)details.splice(details.findIndex(([label])=>label==='Original result'),1)
  const facts=details.filter(([name,,code])=>!code&&!/hash| ID|identity|instance|revision|signature|reference/i.test(name))
  const technical=details.filter(pair=>!facts.includes(pair))
  sheet('Action details',lead+`<div class="reviewbox">${pairs(facts)}</div>
    ${technical.length?'<details class="action-progress"><summary>Verification details</summary>'+pairs(technical)+'</details>':''}
    <div class="footactions">${link('Open history','trust-receipts','history')+btn('Done','close','','primary')}</div>`,{kind:'',lead:workspace})
}
function receiptProgress(r,op,agent) {
  const receipt=op?op.receipt:r?.receipt
  const phase=phaseOf(r),known=receipt?.status,offered=!!epoch(receipt?.first_offer_at||receipt?.acked_at)
  const now=epoch(records?.server_now)
  const late=receipt?.late_result==='started'
  const lateFailure=receipt?.late_result==='failed'&&receipt.late_error
  const later=late||lateFailure
  const replaced=!!receipt?.replacement_instance && (receipt.status==='completed'||late) &&
    receipt.replacement_instance!==receipt.instance && receipt.replacement_instance===agent?.runtime_status?.services?.[receipt.service]?.instance &&
    agent?.runtime_status?.services?.[receipt.service]?.alive===true && agent?.runtime_status?.payload_hash===receipt.expected_payload_hash &&
    receipt.launcher_host_id===agent?.launcher_host_id && agent?.status==='online' && now && epoch(agent.runtime_status_at) &&
    now-agent.runtime_status_at>=-5 && now-agent.runtime_status_at<70 && agent.runtime_status_at>=receipt.issued_at
  const error=receipt?.outcome_unknown||['failed','cancelled','expired'].includes(known)
  const result=late||known==='completed'?'passed':lateFailure||known==='failed'&&receipt?.last_source==='application-restart'&&offered&&!receipt.outcome_unknown?'failed':
    known==='acknowledged'?'pending':'unknown'
  const execution=[['Requested',op?.command||receipt?.command_id?'passed':'unknown',receipt?.issued_at],
    ['Sent to server',offered?'passed':known==='queued'?'pending':'unknown',receipt?.first_offer_at||receipt?.acked_at],
    ['Server result',result,later?receipt.late_result_at:receipt?.completed_at||receipt?.failed_at],['Replacement',replaced?'passed':'unknown',agent?.runtime_status_at]]
  const lateReport=later?`<p>Late report · ${e(stamp(receipt.late_result_at))}. ${e(lateFailure||'The server reported a new process after the original action ended.')} The original outcome remains ${e(known)}.</p>`:''
  const cancellation=known==='cancelled'?(receipt.last_source==='command-superseded'?'Cancelled by a newer command.':'The restart was cancelled.'):''
  if(!r && op){
    const what=op.service||'Process'
    const title=error?(receipt.outcome_unknown?'Restart unconfirmed':'Restart '+known):
      !receipt&&!op.command?'Delivery unconfirmed':known==='acknowledged'?'Restarting…':
      known==='completed'?'Restart completed': 'Restart requested'
    const explanation=receipt?.error||cancellation||op.message||(known==='completed'?
      'Try a new request to check the service.':known==='acknowledged'?
      'The server has not reported a result yet.':'Waiting for the server to confirm the restart.')
    return `<section class="panel recovery ${error?'red':op.terminal?'':'amber'}" aria-label="Process restart"><div class="row"><div>
      <h2 role="status">${e(what)} · ${e(title)}</h2><p>${e(explanation)}</p>${lateReport}</div><div class="actions">
      ${receipt?plain('View receipt',actionKey('receipt',receipt.command_id),'receipt'):''}${op.terminal?'':btn('Check status','refresh','refresh-cw')}</div></div>${commandSteps(execution)}</section>`
  }
  const facts=routeStatus(r,agent,op)
  const quiet=facts.stale
  const signal=quiet?'amber':facts.complete&&!error&&!op?.blocked?'green':error||phase==='failing'?'red':'amber'
  const title=error?(receipt.outcome_unknown?'Command outcome unknown':'Restart '+known):quiet?'Recovery unverified':op&&!receipt?op.command?'Command queued':'Delivery unconfirmed':
    known==='queued'?'Restart requested':known==='acknowledged'?'Restarting…':facts.complete?'Route responding again':
    phase==='failing'?evidenceState(r,'traffic')==='failed'?'Route still failing':'A health check failed':
    r && !r.monitor_id?replaced?'Replacement running · Public recovery unverified':'Public recovery unverified':
    replaced?'Replacement running':'Checking recovery'
  const after=late?epoch(receipt.late_result_at):known==='completed'&&epoch(receipt.completed_at)
  const body=commandSteps([...execution,...afterCommandSteps(r,facts,after)])
  const status=receipt?.error||cancellation|| (quiet?facts.hint+(epoch(r.report_at)?' Last service report '+stamp(r.report_at)+'.':'')+(known==='acknowledged'?' A signed result has not arrived.':''):
    known==='acknowledged'?'Waiting for the server to confirm the restart.':op?.message||
      (replaced && known==='completed'?evidenceSummary():facts.complete?'The route passed all three checks.':facts.hint))
  function evidenceSummary(){
    const name=receipt.service||'The process'
    const where=r.host_name?' on '+r.host_name:''
    const when=epoch(receipt.completed_at)?' at '+localWhen(receipt.completed_at,records?.server_now):''
    return name+' restarted'+where+when+'.'
  }
  const heading=(receipt?.service||op?.service||'Process')+' · '+(known==='completed'?'Restart completed':title)
  const explanation=known==='completed'?title+' · '+status:status
  const reference=op&&!receipt?`<details><summary>Request reference</summary><code>${e(op.id)}</code></details>`:lateReport
  return `<section class="panel recovery ${signal}" aria-label="Recovery evidence"><div class="row"><div>
    <h2 role="status">${e(heading)}</h2><p>${e(explanation)}</p>${reference}</div><div class="actions">
    ${receipt?plain('View receipt',actionKey('receipt',receipt.command_id),'receipt'):''}
    ${awaitingResult(receipt)||op?.blocked?btn('Check status','refresh','refresh-cw'):''}</div></div>
    ${body}</section>`
}
const mayLink = r => r && !r.demo_read_only && !r.synthetic && !ws.context.demo && !APP_CONFIG.demo_mode && !detailError && !refreshError && allowed('fleet.manage') && operating() && r.method==='GET' && !!r.service && !!r.host_id && !!r.payload_hash
function monitorReview() {
  const r=selectedReport()
  if(!mayLink(r))return toast('Current route and fleet-management access are required.','error')
  const eligible=list(records?.monitors).filter(m=>{
    try{return m.enabled===true&&new URL(m.url).protocol==='https:'&&new URL(m.url).pathname===r.path&&Number.isSafeInteger(m.revision)}catch{return false}
  })
  const choices=eligible.map(m=>`<button class="item" type="button" data-star="${e(actionKey('link-check',m.id))}">
    ${glyph('globe')}<span class="named"><b>${e(m.name)}</b><small>${e(m.url)}</small></span>${m.id===r.monitor_id?pill('Linked','green'):icon('chevron-right')}</button>`).join('')
  sheet('Public HTTPS check',`<p class="bodycopy">Select an enabled GET monitor for this exact path. Confirm that its public hostname routes to this workload.</p>
    <div class="opts">${choices||empty('No matching monitor','Choose an enabled HTTPS check for '+requestLabel(r)+'.')}</div>
    <div class="footactions">${r.monitor_id?btn('Remove link','link-check:','unlink','danger'):''}${link('Manage HTTPS checks','reliability','heart-pulse','primary')}</div>`,{kind:'',lead:r.name})
}
function linkCheck(id) {
  const r=selectedReport(),m=list(records?.monitors).find(x=>x.id===id)
  if (!mayLink(r)||id&&!m)return toast('The current monitor or route is unavailable.','error')
  const payload={agent_id:r.agent_id,host_id:r.host_id,service:r.service,payload_hash:r.payload_hash,method:r.method,path:r.path,monitor_id:id,revision:m?.revision||0,confirm:true}
  const context=identity()
  sheet(id?'Link this public check?':'Remove this public check?',`<p class="bodycopy">${id?'Confirm the hostname serves this workload and route. Future observations use this monitor to assess public recovery.':'Public recovery for this route will remain unverified until another monitor is linked.'}</p>
    <div class="reviewbox">${pairs([['Workspace',workspace],['Workload',r.name],['Server',r.host_name],['Service',r.service],['Route',requestLabel(r)],['Monitor',m?.url||'Remove link']])}</div>
    <div class="footactions">${btn('Cancel','close')}${btn(id?'Approve link':'Remove link','apply-link','link','primary')}</div>`)
  const apply=modal.querySelector('[data-star="apply-link"]')
  apply.onclick=async()=>{
    if(modalBusy)return
    busy(true)
    try{
      const result=await approvedWrite('investigations/monitor',payload,()=>{
        if(!mayLink(r)||identity()!==context||selectedReport()?.request_id!==r.request_id)throw Error('The selected request changed. Review it again.')
      })
      if(result.success!==true||result.monitor_id!==id)throw Error('The change was not confirmed. Refresh the current link.')
      // The write was accepted. Keep this review locked until its new
      // state arrives so reopening Actions cannot offer the previous link.
      if(!apply.isConnected||identity()!==context||!operating())return
      toast('Saved. Checking the current HTTPS link…')
      await refresh(true)
      if(!apply.isConnected||identity()!==context||!operating())return
      const latest=selectedReport()
      const matched=!detailError&&latest?.request_id===r.request_id&&latest?.agent_id===r.agent_id&&
        latest?.host_id===r.host_id&&latest?.service===r.service&&latest?.payload_hash===r.payload_hash&&latest.monitor_id===id
      busy(false)
      dismiss()
      if(matched)toast(id?'Monitor linked. Waiting for scheduled checks.':'Monitor link removed.','success')
      else toast('Saved. The latest report has not confirmed this link yet.')
    }catch(err){toast(err.message||'Monitor link not confirmed. Refresh before trying again.','error')}
    finally{busy(false)}
  }
}

// command-state
// Receipts are facts about a command. Only the route's own observations
// can establish whether a request succeeded after that command.
const workloadActions = new Map()
const awaitingResult = cmd => !!cmd && ['queued','acknowledged'].includes(cmd.status)
const actionTime = cmd => epoch(cmd?.updated_at)||epoch(cmd?.issued_at)||0
const isSetupAction=cmd=>cmd?.command==='restart'&&['starter-setup','demo-placement'].includes(cmd.issued_by)
const actionName = cmd => isSetupAction(cmd)?'Starter setup':({
  'restart-app':'Restart '+(cmd.service||'service'),restart:'App restart',
  doctor:'Diagnostics',stop:'App stop',update:'App update',maintain:'Resume app'
})[cmd?.command]||clean(cmd?.command)||'Workload action'
function trackWorkloadAction(id,command,agent){
  if(!id||!agent?.agent_id||!agent.launcher_host_id)return
  workloadActions.set(agent.agent_id,{id,command,host:agent.launcher_host_id,hash:agent.payload_hash,started:performance.now()})
}
function assignedAction(cmd,agent){
  return !!(cmd?.command_id&&agent?.agent_id&&cmd.target_type==='agent'&&cmd.target_id===agent.agent_id&&
    cmd.agent_id===agent.agent_id&&agent.launcher_host_id&&cmd.launcher_host_id===agent.launcher_host_id)
}
function onRoute(op,r,agent){
  if(!r||!op||!agent||!r.service||r.observed_host_id!==r.host_id||!r.payload_hash)return false
  return op.agent===r.agent_id&&op.agent===agent.agent_id&&op.service===r.service&&
    op.host===r.host_id&&agent.launcher_host_id===op.host&&op.hash===agent.payload_hash&&op.hash===r.payload_hash&&
    (!op.request||op.request===r.request_id)
}
// Inventory and the investigation are separate reads. They can straddle
// completion of the same command. Keep the investigation's original binding.
function incidentRestart(agent,r){
  const cmd=r?.workload_restart
  return cmd?.command==='restart' && assignedAction(cmd,agent) && r.agent_id===agent.agent_id &&
    r.host_id===agent.launcher_host_id && agent.payload_hash && agent.payload_hash===r.payload_hash &&
    cmd.expected_payload_hash===r.payload_hash ? cmd : null
}
function withCurrentRestart(agent,r){
  const bound=incidentRestart(agent,r)
  if(!bound)return r
  const result=operationReceipts(agent,r).find(cmd=>cmd.command_id===bound.command_id)
  return result && result!==bound ? {...r,workload_restart:result} : r
}
function operationReceipts(agent,r){
  if(!agent||!allowed('workspace.read'))return []
  const bound=incidentRestart(agent,r)
  const unique=new Map()
  for(const cmd of [pendingFor(agent.agent_id)?.receipt,r?.receipt,r?.service_restart,r?.workload_restart,
    ...list(r?.changes).map(row=>row?.receipt),...list(fleetData?.receipts?.items),
    agent.current_command_receipt,agent.last_command_receipt]){
    if(!assignedAction(cmd,agent))continue
    if(bound && cmd.command_id===bound.command_id &&
      (cmd.command!==bound.command || cmd.expected_payload_hash!==bound.expected_payload_hash))continue
    const old=unique.get(cmd.command_id)
    // Equal timestamps may have different precision. Prefer a terminal
    // result over a concurrent delivery offer. Never merge two receipts.
    if(!old||actionTime(cmd)>actionTime(old)||actionTime(cmd)===actionTime(old)&&(
      awaitingResult(old)&&!awaitingResult(cmd)||
      !old.late_result&&!old.late_launcher_state&&(cmd.late_result||cmd.late_launcher_state)))
      unique.set(cmd.command_id,cmd)
  }
  // Use the assignment's own receipt to break an issuance tie. A late
  // observation can improve one receipt but never reorder two commands.
  const latestId=agent.last_command_receipt?.command_id||agent.current_command_receipt?.command_id
  return [...unique.values()].sort((a,b)=>epoch(b.issued_at)-epoch(a.issued_at)||
    Number(b.command_id===latestId)-Number(a.command_id===latestId)||actionTime(b)-actionTime(a))
}
function currentOperation(agent,r){
  if(!agent||!allowed('workspace.read'))return {}
  const tracked=workloadActions.get(agent.agent_id)
  const receipts=operationReceipts(agent,r)
  if(tracked){
    const found=receipts.find(cmd=>cmd.command_id===tracked.id&&cmd.command===tracked.command)
    if(found||tracked.host!==agent.launcher_host_id||tracked.hash!==agent.payload_hash)
      workloadActions.delete(agent.agent_id)
    else return {tracked}
  }
  const now=epoch(records?.server_now)||Date.now()/1000
  const cmd=receipts.find(cmd=>(awaitingResult(cmd)||actionTime(cmd)>now-900||cmd.command_id===r?.receipt?.command_id)
    &&(!cmd.expected_payload_hash||cmd.expected_payload_hash===agent.payload_hash))
  // Keep automatic setup receipts in activity. No server can acknowledge
  // them in a synthetic workspace or restart its illustrative workload.
  if(ws.context.synthetic===true&&isSetupAction(cmd))return {}
  return {cmd}
}
function operationWaiting(agent,r){
  const {tracked,cmd}=currentOperation(agent,r)
  if(tracked)return performance.now()-tracked.started<30000
  // The server can confirm the operation just after the last health sample.
  // Keep the fast read cadence until the next sample, for at most one
  // normal inventory interval. This never changes the command result.
  const completed=epoch(cmd?.completed_at)
  return awaitingResult(cmd)||!!(completed&&epoch(agent?.runtime_status_at)<completed&&
    replacementReported(agent,cmd)&&cmd.status==='completed'&&reportNow(records)-completed<15)
}
function commandSteps(steps){
  return `<details class="action-progress"><summary>Action history</summary><div class="steps" aria-label="Action progress">${steps.map(([name,state,time])=>{
    const confirmed=state==='passed',failed=state==='failed',waiting=state==='pending'
    const tone=confirmed?'green':failed?'red':waiting?'blue':'dim'
    const symbol=confirmed?'circle-check':failed?'circle-alert':waiting?'clock':'circle-dashed'
    return `<div class="${tone}" data-step="${e(state)}"${epoch(time)?' title="'+e(stamp(time))+'"':''}>${icon(symbol)}<span>${e(name)}<small class="sr"> · ${e(state)}</small></span></div>`
  }).join('')}</div></details>`
}
function afterCommandSteps(r,facts,doneAt){
  const observed=(key,state)=>doneAt&&!facts.stale&&epoch(r.evidence?.[key]?.at)>doneAt?state:'unknown'
  return [['Local HTTP',observed('local',facts.local),r.evidence?.local?.at],
    [!r.monitor_id?'HTTPS · Unlinked':facts.progress===1?'HTTPS · 1 of 2':'HTTPS check',
      observed('public',facts.progress===1?'pending':facts.https),r.evidence?.public?.at],
    ['Fresh traffic',observed('traffic',facts.traffic),r.evidence?.traffic?.at]]
}
function workloadSteps(cmd,r,info){
  const done=cmd.status==='completed'&&!cmd.outcome_unknown
  const outcome=cmd.outcome_unknown?'unknown':done?'passed':cmd.status==='failed'?'failed':awaitingResult(cmd)?'pending':'unknown'
  const steps=[['Requested','passed',cmd.issued_at],['Sent to server',epoch(cmd.first_offer_at)?'passed':'unknown',cmd.first_offer_at],
    ['Acknowledged',epoch(cmd.acked_at)?'passed':'unknown',cmd.acked_at],
    ['Result',outcome,cmd.completed_at||cmd.failed_at]]
  if(r&&info&&cmd.command==='restart')steps.push(...afterCommandSteps(r,info,done&&epoch(cmd.completed_at)))
  return commandSteps(steps)
}
// A running process and a completed restart are independent observations.
// Only the server can confirm the command. Never credit the old process,
// a sibling, a later attempt or a successful HTTP check for that result.
function activeAppReport(agent,cmd){
  const runtime=agent?.runtime_status,at=epoch(agent?.runtime_status_at)
  const now=epoch(records?.server_now)&&reportNow(records)
  return !!(assignedAction(cmd,agent)&&agent.status==='online'&&at&&now&&now-at<70&&at<=now+5&&
    agent.payload_hash&&agent.payload_hash===cmd.expected_payload_hash&&runtime?.payload_hash===agent.payload_hash&&
    runtime.payload_detached_ok===true&&Object.values(runtime.services||{}).some(s=>s?.alive===true))
}
function replacementReported(agent,cmd){
  if(cmd?.command!=='restart'||cmd.outcome_unknown||!activeAppReport(agent,cmd))return false
  const runtime=agent.runtime_status,at=epoch(agent.runtime_status_at)
  const issued=epoch(cmd.issued_at),started=epoch(runtime.payload_started_at)
  if(!issued||at<=issued||!started||started<=issued||started>at+5)return false
  if('launch_command_id' in runtime||'replacement_agent_pid' in cmd){
    if(runtime.launch_command_id!==cmd.command_id||!Number.isSafeInteger(runtime.pid)||runtime.pid<=0||
      'replacement_agent_pid' in cmd&&cmd.replacement_agent_pid!==runtime.pid)return false
  }else if(cmd.status!=='completed')return false
  return true
}
function runningAfterRestart(agent,cmd){
  const after=epoch(cmd?.completed_at)
  return !!(cmd?.status==='completed'&&after&&epoch(agent?.runtime_status_at)>=after&&replacementReported(agent,cmd))
}
function restartProgress(agent,cmd){
  const name=agent.name||'the app'
  const now=epoch(records?.server_now)&&reportNow(records),issued=epoch(cmd.issued_at)
  const elapsed=now&&issued&&now>=issued?' · '+Math.floor(now-issued)+'s since request':''
  const setup=isSetupAction(cmd)
  if(replacementReported(agent,cmd))return {
    title:name+' is running · confirming '+(setup?'setup':'restart'),
    detail:'The server checks stability for about a minute before confirming'+elapsed+'.'
  }
  return {title:setup?'Setting up '+name+'…':'Restarting '+name+'…',
    detail:(cmd.status==='queued'?'Waiting for the server to pick up the request.':
      'The server received the request. Completion is unconfirmed. Waiting for the new process.')+elapsed}
}
function laterSetupReport(agent,cmd){
  return isSetupAction(cmd)&&cmd.status==='failed'&&!cmd.outcome_unknown&&/\b429\b/.test(cmd.error||'')&&
    !!actionTime(cmd)&&epoch(agent?.runtime_status_at)>actionTime(cmd)&&agent?.health==='healthy'&&activeAppReport(agent,cmd)
}
// A successful diagnostic action does not establish app or route health.
// Only a report with the same command, assignment and release can explain it.
function diagnosticPanel(target,cmd,server=false){
  const name=target.name||(server?'Server':'App')
  const id=server?target.host_id:target.launcher_host_id
  const report=target.diagnostic
  const state=workloadPhase(cmd),waiting=awaitingResult(cmd)
  const now=epoch(fleetData?.server_time)||epoch(records?.server_now)||Date.now()/1000
  const done=epoch(cmd.completed_at)
  const matches=state==='Completed'&&!cmd.outcome_unknown&&cmd.command_id&&cmd.command_id===report?.command_id&&
    cmd.launcher_host_id===id&&report.host_id===id&&!!done&&done===epoch(report.at)&&now>=done&&now-done<900&&
    (server?cmd.target_type==='launcher'&&cmd.target_id===id:
      assignedAction(cmd,target)&&report.agent_id===target.agent_id&&cmd.expected_payload_hash===target.payload_hash)
  let tone=waiting?'blue':'amber',title='Diagnostic report unavailable'
  let detail=state==='Completed'?'The check finished without a matching report. Check runtime logs before retrying.':
    'The server did not confirm a result. Check its connection before trying again.'
  let facts=''
  if(waiting){
    title='Checking '+name+'…'
    detail='Waiting for the server report. No restart or test traffic was requested.'
  }else if(matches&&server){
    const checks=[['Connection',report.control_plane_online],['Local writes',report.state_writable],
      ['Process lock',report.lock_present],['Installed version',report.source_hash_present],['Server identity',report.host_fingerprint_present]]
    const missing=checks.filter(([,ok])=>ok!==true)
    tone=missing.length?'amber':''
    title=missing.length?name+' needs attention':name+' passed its local checks'
    detail=missing.length?'Check '+missing.map(([label])=>label.toLowerCase()).join(', ')+' on this server.':
      'The connection and local files were available. Check each app separately.'
    facts=checks.map(([label,ok])=>label+' · '+(ok?'Available':'Not confirmed')).join(' / ')
  }else if(matches&&typeof report.running==='boolean'&&Number.isSafeInteger(report.crashes)&&report.crashes>=0){
    const paused=epoch(report.suspended_until)>now
    const crashed=report.crashes>0
    title=paused?'Automatic starts paused':!report.running?'No running process found for '+name:
      crashed?name+' · '+num(report.crashes)+' process crash'+(report.crashes===1?'':'es')+' reported':'A process was running for '+name
    detail=paused?'Check the crash log before the next attempt at '+stamp(report.suspended_until)+'.':
      !report.running?'Check app logs for a startup error before restarting.':
      crashed?'The server found a running process. Check app logs for repeated exits, then test the route.':
      'No recent process crashes were reported. Check a new request to verify the route.'
    facts='Process · '+(report.running?'Running':'Stopped')+' / Crashes · '+num(report.crashes)+
      ' / Local copy · '+(report.cached?'Present':'Not found')+'. A saved copy cannot verify a request.'
    tone=!report.running||crashed||paused?'amber':''
  }
  const controls=(waiting||!matches?btn('Check status','refresh','refresh-cw'):'')+
    (!waiting&&allowed('logs.read')&&permitted('console')?link('Runtime logs','console','terminal'):'')
  return `<section class="panel recovery ${tone}" aria-label="Diagnostic report">
    <div class="row"><div><h2 role="status">${e(title)}</h2><p>${e(detail)}</p></div>
    <div class="actions">${controls}</div></div>
    ${facts?'<details class="action-progress"><summary>What was checked · '+e(stamp(done))+'</summary><p>'+e(facts)+'</p></details>':''}
    ${workloadSteps(cmd)}</section>`
}
function serverDiagnostic(server){
  if(!server?.host_id||!allowed('workspace.read'))return ''
  const cmd=[server.current_command_receipt,...list(fleetData?.receipts?.items)].filter(command=>
    command?.target_type==='launcher'&&command.target_id===server.host_id&&command.launcher_host_id===server.host_id)
    .sort((a,b)=>epoch(b.issued_at)-epoch(a.issued_at))[0]
  if(cmd?.command!=='doctor'||(!awaitingResult(cmd)&&actionTime(cmd)<(epoch(fleetData?.server_time)||Date.now()/1000)-900))return ''
  return diagnosticPanel(server,cmd,true)
}
function operationPanel(agent,r,info,op,other){
  const {tracked,cmd}=currentOperation(agent,r)
  if(tracked){
    const delayed=performance.now()-tracked.started>=30000||refreshError||detailError
    return `<section class="panel recovery ${delayed?'amber':'blue'}" aria-label="Workload action"><div class="row"><div>
      <h2 role="status">${e(actionName(tracked))} · ${delayed?'Result unavailable':'Requested'}</h2>
      <p>${delayed?'No result yet. Check again before retrying.':'Waiting for a status update from the server.'}</p>
      <details><summary>Request reference</summary><code>${e(tracked.id)}</code></details></div>${btn('Check status','refresh','refresh-cw')}</div></section>`
  }
  if(op&&!op.terminal)return receiptProgress(r,op,agent)
  if(other&&!other.terminal)return receiptProgress(null,other,agent)
  if(cmd?.command==='restart'&&!isSetupAction(cmd)&&r?.workload_restart?.command_id===cmd.command_id)
    return workloadRestart(agent,r,info)
  if(cmd?.command==='doctor')return diagnosticPanel(agent,cmd)
  if(cmd&&cmd.command!=='restart-app'){
    const state=workloadPhase(cmd),waiting=awaitingResult(cmd)
    const setup=isSetupAction(cmd),restart=cmd.command==='restart'&&!setup
    const restarted=restart&&runningAfterRestart(agent,cmd)
    const done=state==='Completed'
    const later=laterSetupReport(agent,cmd)
    const progress=(restart||setup)&&waiting?restartProgress(agent,cmd):null
    const tone=waiting?'blue':done||later?'':state==='Unconfirmed'?'amber':'red'
    const name=agent.name||'The app'
    const title=progress?progress.title:later?name+' is healthy now':
      restart&&done?(restarted?name+' restarted':'Restart reported'):actionName(cmd)+' · '+state
    const message=progress?progress.detail:later?
      (/unverified/i.test(cmd.error)?'An earlier setup download was rejected (HTTP 429).':'An earlier setup download was rate limited (HTTP 429).')+
        ' A later report confirms the app is running.':
      cmd.outcome_unknown?'The server has not confirmed the result. Check again before retrying.':
      waiting?'Waiting for the server to report the result.':
      restart&&done?(restarted?'Try a new request to verify the route.':'Waiting for a current report that the app started.'):
      done?'Updated '+stamp(actionTime(cmd))+'.':setup&&/\b429\b/.test(cmd.error||'')?
        'An earlier download failed (HTTP 429). Check current app health and server activity before retrying.':
        'Check app logs and server connectivity before retrying.'
    return `<section class="panel recovery ${tone}" aria-label="Workload action"><div class="row"><div>
      <h2 role="status">${e(title)}</h2><p>${e(message)}</p></div>
      <div class="actions">${plain('Details',actionKey('receipt',cmd.command_id),'list')}
      ${waiting||restart&&done&&!restarted?btn('Check status','refresh','refresh-cw'):''}</div></div>${workloadSteps(cmd)}</section>`
  }
  const process=info?.receipt||op?.receipt
  if(r&&process&&(!cmd||cmd.command_id===process.command_id||cmd.service!==r.service))
    return receiptProgress(r,op?.receipt?.command_id===process.command_id?op:{receipt:process,terminal:!awaitingResult(process)},agent)
  if(!r&&cmd?.command==='restart-app'&&cmd.service)
    return receiptProgress(null,{receipt:cmd,service:cmd.service,terminal:!awaitingResult(cmd)},agent)
  if(!r&&op)return receiptProgress(null,op,agent)
  return ''
}

// response-checks
// Review the server-owned list. Never turn a discovered URL into a browser request.
const checkRuns=new Map()
const checkReason={
  parameters:'Needs a path value. Tests never guess parameters.',
  access_or_effects:'May require sign-in or change data.',
  intentional_error:'Intentionally triggers an error.',
  read_only_required:'May change data. Only approved reads can run.',
  unconfirmed_path:'Private, incomplete or ambiguous path.',
  link_required:'Link an authorized read-only HTTPS check for this path.',
  link_changed:'Check the current HTTPS link, service and release.',
  starter_unconfirmed:'Waiting for a verified starter, running process and gateway port.',
  starter_not_supported:'This server has not reported support for on-demand checks. Use the terminal test and check recent requests.',
  report_required:'Refresh the app and server. The running release is unconfirmed.',
  paused:'Checks paused. Check app and workspace access before trying again.',
  action_pending:'An app action is still pending. Wait for the server to finish, then review the endpoints.',
  assignment_changed:'This app moved to another server or service.',
  release_changed:'The running version changed during this check.',
  process_changed:'The app restarted during this check.',
  port_changed:'The app or gateway port changed.',
  identity_changed:'The server could no longer verify the reviewed app.',
  delivery_timeout:'The server did not collect the test in time.',
  report_timeout:'The server did not return all the results in time.',
  inconsistent_results:'The server returned conflicting results.',
  awaiting_report:'Waiting for a current app and server report.',
  access_required:'Ask an owner or admin to run these checks.',
  unexpected_status:'Check app logs and the expected status.',
  response_too_slow:'Check slow dependencies and the response time limit.',
  unexpected_body:'The reply did not match the starter. Check the app logs.',
  destination_or_redirect_refused:'Destination or redirect refused. Review the HTTPS monitor.',
  observer_capacity:'Check capacity is busy. Try again later.',
  no_response:'No response. Check the server and gateway.',
  connection_failed:'Connection failed. Check the HTTPS monitor and certificate.',
  observer_error:'Result unavailable. Review the monitor before retrying.'
}
function responseTarget(control,observing=false){
  if(!operating()||!allowed('workspace.read')||!allowed('logs.read'))return
  const selected=scope()
  const starter=window.ivEvaluation?.starter?.()
  if(activeView==='gateway-routes'&&control.dataset.endpointApp){
    const app=control.dataset.endpointApp,host=control.dataset.endpointHost
    const live=[...document.querySelectorAll('#gateway-route-list [data-endpoint-app]')].find(item=>
      item.dataset.endpointApp===app&&item.dataset.endpointHost===host)
    if(!live||!host||live.dataset.endpointHash!==control.dataset.endpointHash)return
    return {id:app,host,hash:live.dataset.endpointHash,name:live.dataset.endpointName,server:live.dataset.endpointServer,
      sample:live.dataset.endpointSample==='true'}
  }
  const app=selected.kind==='agent'&&onOverview()&&!isFleetPage()?selectedAgent():null
  if(app){
    if(app.agent_id!==selected.id||app.launcher_host_id!==selected.hostId||!observing&&(refreshError||detailError))return
    return {id:app.agent_id,host:app.launcher_host_id,name:app.name,hash:app.payload_hash,
      server:selectedHost(app.launcher_host_id)?.name||app.host_label,sample:app.synthetic===true}
  }
  if(control.id==='evaluation-responses'&&onOverview()&&starter&&(observing||starter.verified))
    return {id:starter.id,host:starter.hostId,name:starter.name,hash:starter.release}
  if(['network','reliability','api-reference'].includes(activeView)){
    if(selected.kind==='agent'&&selected.hostId)return {id:selected.id,host:selected.hostId,name:selected.label}
    if(activeView==='api-reference'&&starter?.verified)return {id:starter.id,host:starter.hostId,name:starter.name,hash:starter.release}
  }
}
function sampleChecks(target){
  const checks=['/api/status','/health','/api/products','/api/slow'].map(path=>({path,method:'GET',expected:200,limit_ms:500,skip:''}))
  return {name:target.name,server:target.server,agent_id:target.id,host_id:target.host,source:'sample',review:'sample',
    routes:[...checks,{method:'POST',path:'/api/orders',skip:'read_only_required'},
      {method:'GET',path:'/api/users/:id',skip:'parameters'},{method:'GET',path:'/private',skip:'access_or_effects'}]}
}
function showResponseTests(control){
  const target=responseTarget(control)
  if(!target?.host||!target.id){
    toast('Open one app to check its endpoints. Refresh if the assignment changed.','info')
    return
  }
  const sample=ws.context.synthetic===true
  const local=ws.context.demo===true&&!sample
  const active=activeView,token=identity(),workspaceId=ws.id
  const key=JSON.stringify([workspaceId,ws.revision,target.id,target.host])
  const query=new URLSearchParams({agent_id:target.id,host_id:target.host})
  const path='reliability/responses'
  const controller=new AbortController()
  let timer,plan,run,busyRead=false,writing=false
  const currentTarget=(observing=false)=>{
    const now=responseTarget(control,observing)
    return !controller.signal.aborted&&modal.open&&token===identity()&&active===activeView&&ws.id===workspaceId&&
      now?.id===target.id&&now.host===target.host&&now.hash===target.hash&&
      sample===(ws.context.synthetic===true)&&local===(ws.context.demo===true&&!sample)
  }
  const mayRun=()=>currentTarget()&&allowed('workloads.control')&&allowed('fleet.manage')&&
    (!sample||target.sample&&(records?.synthetic===true||active==='gateway-routes'))
  sheet('Test endpoints',`
    <div id="response-checks">
      <h3 id="response-target">${e(target.name||'Selected app')}</h3>
      <p id="response-scope" class="bodycopy"></p>
      <p id="response-status" tabindex="-1" role="status" aria-live="polite">Reading the available checks…</p>
      <div class="actions">
        <button type="button" class="btn primary" id="response-run" hidden></button>
        <button type="button" class="btn" id="response-refresh" hidden>Refresh results</button>
        <button type="button" class="btn" id="response-review" hidden>Review again</button>
        <button type="button" class="btn primary" id="response-history" hidden>Check recent requests</button>
        <button type="button" class="btn" data-star="close" id="response-close">Cancel</button>
      </div>
      <div id="response-list"></div>
    </div>`,{kind:'response-check-sheet',lead:sample?'Simulation only':local?'Connected test':'Private workspace',
        trigger:control,focus:'#response-close',exit(){controller.abort();clearTimeout(timer)}})
  const status=by('response-status'),description=by('response-scope'),rows=by('response-list')
  const launch=by('response-run'),again=by('response-review'),update=by('response-refresh'),close=by('response-close')
  const history=by('response-history')
  const scoped=()=>readApi(path+'?'+query,controller.signal,'high')
  const count=()=>plan.routes.filter(row=>!row.skip).length
  function unavailable(message){
    if(controller.signal.aborted)return
    clearTimeout(timer)
    status.textContent=message
    launch.hidden=true;update.hidden=true;again.hidden=true;history.hidden=true
    rows.replaceChildren()
    close.textContent='Close'
  }
  function stopped(reason,offered){
    clearTimeout(timer)
    if(checkRuns.get(key)===run)checkRuns.delete(key)
    launch.hidden=update.hidden=history.hidden=true
    again.hidden=false;again.textContent='Review current endpoints'
    close.textContent='Close'
    paint([],offered===false?'not-sent':'unconfirmed')
    const cause=checkReason[reason]||'The server could not confirm this run for the selected app.'
    status.textContent=cause+(offered===false?' No tests were sent.':' No results can be verified for this version.')+' Review again before sending a new test.'
    description.textContent='Reviewing the list sends no requests to your app.'
  }
  function paint(items=[],state='ready',reason=''){
    const checked=Boolean(run?.at)&&!sample?' Requested '+new Date(run.at*1000).toLocaleTimeString()+'.':''
    const results=new Map(items.map(entry=>[entry.path,entry]))
    const waiting=state==='waiting'||state==='running'
    const complete=state==='complete'
    const order=row=>row.skip?2:results.get(row.path)?.reason==='expected_response'?1:0
    const ordered=complete?[...plan.routes].sort((a,b)=>order(a)-order(b)):plan.routes
    let passedCount=0
    const outcomes=ordered.map(row=>{
      const result=!row.skip&&results.get(row.path)
      const measured=Number.isFinite(result?.latency_ms)&&result.latency_ms>=0
      const code=result?.status_code
      const passed=result?.reason==='expected_response'&&code===row.expected&&measured&&result.latency_ms<=row.limit_ms
      if(passed)passedCount++
      const line=(row.method||'')+' '+row.path+(local&&row.path==='/api/slow'?'?ms=50':'')
      const address=row.destination||line
      const label=row.skip?'Skipped':!result?(waiting?'Waiting':state==='ready'?'Ready':state==='not-sent'?'Not sent':'Unconfirmed'):
        result.reason==='response_too_slow'?'Slow':passed?'Passed':!code?'No result':'Failed'
      const metric=result?[(Number.isInteger(code)?'HTTP '+code:''),measured?Math.round(result.latency_ms)+' ms':''].filter(Boolean).join(' · '):''
      const help=row.skip&&row.skip===plan.blocked?'':row.skip?checkReason[row.skip]||'Not authorized for a safe read.':result?
        passed?'':result.reason==='response_too_slow'?'Over '+row.limit_ms+' ms. Check slow dependencies.':
        checkReason[result.reason]||'Check app logs.':state==='ready'?
        row.destination?'GET · Expect HTTP '+row.expected+' within '+row.limit_ms+' ms':'':''
      const tone=row.skip?'dim':!result?'':passed?'green':!code||result.reason==='response_too_slow'?'amber':'red'
      const options=state==='ready'&&!local&&!sample&&mayRun()&&list(row.options).length?
        `<details><summary>Link an existing check</summary>
        <p>Confirm this address serves ${e(plan.name)} on ${e(plan.server)}. Its scheduled results will also inform recovery. Linking sends no new request.</p>
        ${row.options.map((m,index)=>`<button type="button" class="btn" data-check-link="${plan.routes.indexOf(row)}" data-option="${index}">Approve link to ${e(m.url)}</button>`).join('')}</details>`:''
      return `<li><div><strong>${e(address)}</strong>${metric?'<p>'+e(metric)+'</p>':''}${help?'<small>'+e(help)+'</small>':''}${options}</div><span class="${tone}">${e(label)}</span></li>`
    })
    const summary=complete?passedCount+' of '+count()+' checks passed.':''
    const skipped=plan.routes.length-count()
    const additional=skipped?' '+skipped+' skipped.':''
    if(complete){
      const prior=local&&reason==='previous_report'
      status.textContent=(prior?'Earlier results · ':'')+summary+additional+(sample?' Simulated results.':
        prior?' The current app and server are unconfirmed.':local?' Check recent requests separately.':' From one HTTPS location.')+checked
      description.textContent=sample?'Example only. No requests were sent.':local?
        'Local gateway on port '+plan.gateway_port+' · HTTP 200 expected within 2 seconds.':
        'One GET per linked monitor. Scheduled history is unchanged.'
    }
    else if(waiting)status.textContent=(reason==='awaiting_report'?checkReason.awaiting_report+' ':
      state==='waiting'?'Waiting for '+plan.server+' to collect the test. ':
      local&&!items.length?'Test offered to '+plan.server+'. Waiting for results. ':'Tests in progress. ')+
      items.length+' of '+count()+' results. Updates automatically.'
    else if(state==='ready')status.textContent=plan.blocked?checkReason[plan.blocked]||'Checks are unavailable.':
      !count()?(plan.routes.length?'No eligible endpoints. Review the skipped paths.':'No known app routes. Review the gateway configuration.'):
      plan.retry_after?'Wait '+plan.retry_after+' seconds before another run.':count()+' safe reads.'+additional
    else status.textContent=(checkReason[reason]||'Some results are unconfirmed.')+' '+items.length+' of '+count()+' results received. Refresh results before trying again.'
    draw(rows,'<ul>'+outcomes.join('')+'</ul>')
    if(state!=='ready')close.textContent='Close'
  }
  async function observe(){
    if(busyRead||!run||sample||controller.signal.aborted)return
    clearTimeout(timer)
    if(!currentTarget(true))return unavailable('The selection or access changed. Reopen the current app.')
    busyRead=true;update.disabled=true
    try{
      const answer=await readApi(path+'?'+query+'&request_id='+run.id,controller.signal)
      if(!currentTarget(true))return unavailable('Your selection or access changed. Reopen the app you want to check.')
      if(answer.request_id!==run.id||answer.review!==plan.review)return stopped('identity_changed')
      if(answer.state==='changed')return stopped(answer.reason,local?answer.offered:undefined)
      if(local&&answer.reason==='delivery_timeout'&&answer.offered===false)return stopped(answer.reason,false)
      if(!Array.isArray(answer.results)||!Number.isFinite(answer.at)||answer.at<=0||
          !['waiting','running','unconfirmed','complete'].includes(answer.state)||
          new Set(answer.results.map(row=>row?.path)).size!==answer.results.length||
          answer.state==='complete'&&answer.results.length!==count()||
          !answer.results.every(item=>plan.routes.some(row=>!row.skip&&item?.path===row.path)))throw Error()
      run.at=answer.at
      paint(answer.results,answer.state,answer.reason)
      if(local&&Number.isFinite(answer.at)){
        window.ivEvaluation?.requested?.(target,answer.at)
        const starter=window.ivEvaluation?.starter?.()
        history.hidden=answer.state!=='complete'||answer.reason==='previous_report'||!starter?.verified||starter.id!==target.id||
          starter.hostId!==target.host||starter.release!==target.hash
        if(!history.hidden)history.textContent='Check GET /api/status in recent requests'
      }
      if(['waiting','running'].includes(answer.state)){
        if(Date.now()-run.started<55000)timer=setTimeout(observe,1400)
        else paint(answer.results,'unconfirmed')
        update.hidden=false
      }else{
        again.hidden=false
        update.hidden=answer.state==='complete'
      }
    }catch(error){
      if(controller.signal.aborted)return
      status.textContent='Results are unavailable. Refresh to look for this run without sending more tests.'
      update.hidden=false
      again.hidden=false
      if(error.status===404&&checkRuns.get(key)===run)checkRuns.delete(key)
    }finally{busyRead=false;update.disabled=false}
  }
  async function reviewPlan(reset=false){
    clearTimeout(timer)
    if(reset)run=null
    launch.hidden=again.hidden=update.hidden=history.hidden=true
    again.textContent='Review again'
    rows.replaceChildren()
    status.textContent='Checking this app and its safe reads…'
    try{
      plan=sample?sampleChecks(target):await scoped()
      if(!currentTarget()||plan.agent_id!==target.id||plan.host_id!==target.host||
        !plan.review||!Array.isArray(plan.routes)||plan.source!==(sample?'sample':local?'starter':'https')||
        target.hash&&!sample&&plan.payload_hash!==target.hash)
        return unavailable('The app, server or release changed. Reopen the app before testing.')
      by('response-target').textContent=[plan.name,plan.server].filter(Boolean).join(' on ')
      description.textContent=sample?'Simulation only. No requests will be sent. Expect HTTP 200 within 500 ms.':
        local?'Send new GET requests through this server’s local gateway'+(plan.gateway_port?' on port '+plan.gateway_port:'')+'. Expect HTTP 200 within 2 seconds.':
        'Send one new GET per authorized HTTPS check linked to this app. No credentials or redirects. Scheduled history stays separate.'
      const previous=!reset&&!sample&&checkRuns.get(key)
      if(previous&&previous.review===plan.review&&Date.now()-previous.started<900000){
        run=previous
        return observe()
      }
      paint()
      if(plan.blocked){
        description.textContent='No requests sent. Review again after the current status changes.'
      }else if(local){
        description.textContent='Each test asks '+plan.server+' to open a path on '+plan.name+' through gateway port '+plan.gateway_port+
          '. A pass means the expected response arrived within 2 seconds. This checks local access only.'
      }
      if(!mayRun()){
        description.textContent='Read-only review. No requests have been sent.'
        status.textContent=checkReason.access_required
        close.textContent='Close'
        return
      }
      launch.hidden=!!plan.blocked||!count()||!!plan.retry_after
      launch.disabled=false
      launch.textContent=sample?'Simulate checks':'Send '+count()+(count()===1?' test request':' test requests')
      again.hidden=!launch.hidden
      if(plan.retry_after&&!plan.blocked){
        again.textContent='Refresh availability'
        timer=setTimeout(()=>{if(currentTarget()&&!writing&&!busyRead)reviewPlan(true)},plan.retry_after*1000+250)
      }
      close.textContent=launch.hidden?'Close':'Cancel'
    }catch{
      unavailable('Could not load current endpoints. Close and reopen the app to try again.')
    }
  }
  rows.addEventListener('click',async event=>{
    const link=event.target.closest('[data-check-link]')
    if(!link||writing||!mayRun()||sample||local||plan?.blocked)return
    const row=plan.routes[Number(link.dataset.checkLink)]
    const monitor=row?.options?.[Number(link.dataset.option)]
    if(!monitor||row.method!=='GET'||!row.skip)return
    const guard=async()=>{
      if(!mayRun()||(await scoped()).review!==plan.review||!mayRun())throw Error()
    }
    const body={agent_id:target.id,host_id:target.host,service:monitor.service,payload_hash:plan.payload_hash,
      method:'GET',path:row.path,monitor_id:monitor.id,revision:monitor.revision,confirm:true}
    writing=true;launch.disabled=true;link.disabled=true
    status.textContent='Confirm this link with your passkey.'
    try{
      const reply=await approvedWrite('investigations/monitor',body,guard)
      if(!mayRun()||reply?.success!==true||reply.monitor_id!==monitor.id)throw Error()
      await reviewPlan(true)
      if(currentTarget()){
        status.focus({preventScroll:true})
        modal.scrollTop=0
      }
    }catch{
      if(!controller.signal.aborted){
        unavailable('Link unconfirmed. Check the current monitor before trying again.')
        again.hidden=false
      }
    }finally{writing=false}
  })
  history.onclick=()=>{
    if(history.hidden||!local)return
    const starter=window.ivEvaluation?.starter?.()
    if(!currentTarget()||!starter?.verified||starter.id!==target.id||starter.hostId!==target.host||
        starter.release!==target.hash||!by('evaluation-check')||by('evaluation-check').disabled){
      status.textContent='The current app report is unavailable. Refresh the app before checking request history.'
      return
    }
    dismiss()
    by('evaluation-check').click()
  }
  launch.onclick=async()=>{
    if(writing||launch.hidden||launch.disabled||!mayRun()||plan.blocked||!count()||plan.retry_after)return
    launch.disabled=true
    writing=true
    let sent=false
    const guard=async()=>{
      if(!mayRun())throw Error()
      const current=await scoped()
      if(!mayRun()||current.review!==plan.review||current.blocked||current.retry_after)throw Error()
    }
    const begin=()=>{
      sent=true
      launch.hidden=true
      paint([],'waiting')
      modal.scrollTop=0
      close.focus({preventScroll:true})
      if(!sample){
        checkRuns.set(key,run)
        if(checkRuns.size>16)checkRuns.delete(checkRuns.keys().next().value)
        timer=setTimeout(observe,1200)
      }
    }
    try{
      if(sample){
        begin()
        const items=[]
        for(const row of plan.routes.filter(row=>!row.skip)){
          await new Promise(done=>setTimeout(done,220))
          if(!mayRun())return unavailable('The sample selection changed.')
          const slow=row.path==='/api/slow',failed=row.path==='/health'&&practiceState(selectedAgent(),selectedReport())!==4
          items.push({path:row.path,status_code:failed?503:200,latency_ms:slow?920:failed?48:26,
            reason:failed?'unexpected_status':slow?'response_too_slow':'expected_response'})
          paint(items,items.length===count()?'complete':'running')
        }
        again.hidden=false
        return
      }
      run={review:plan.review,id:crypto.randomUUID().replaceAll('-',''),started:Date.now()}
      const body={agent_id:target.id,host_id:target.host,confirm:true,review:plan.review,request_id:run.id}
      status.textContent=local?'Checking the selected starter…':'Confirm this action with your passkey.'
      let answer
      if(local){
        await guard()
        begin()
        const response=await fetch('/client/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
          redirect:'error',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),body:JSON.stringify(body)})
        if(!response.ok)throw apiError(response.status,'Check refused')
        answer=await response.json()
      }else answer=await approvedWrite(path,body,guard,begin)
      if(!currentTarget(true)||answer?.accepted!==true||answer.request_id!==run.id||answer.review!==plan.review)throw Error()
      if(local&&Number.isFinite(answer.at))window.ivEvaluation?.requested?.(target,answer.at)
      await observe()
    }catch(error){
      if(controller.signal.aborted)return
      clearTimeout(timer)
      launch.hidden=true
      if(sent&&![400,401,402,403,404,409,423,429].includes(error.status)){
        status.textContent='Sending is unconfirmed. Check this run before trying again.'
        update.hidden=false
      }else{
        if(sent)checkRuns.delete(key)
        again.hidden=false
        status.textContent=error.name==='NotAllowedError'?'Approval cancelled. No tests were sent.':
          error.status===429?'Please wait before requesting another check.':
          [401,402,403,423].includes(error.status)?'Access was refused. Check your role and workspace.':
          'The app, access or endpoints changed. Review again before sending.'
      }
    }finally{writing=false}
  }
  again.onclick=()=>{
    if(writing||busyRead)return
    if(checkRuns.get(key)===run)checkRuns.delete(key)
    reviewPlan(true)
  }
  update.onclick=observe
  reviewPlan()
}

// route-review
// Route suggestions never enter a deployment, policy or probe plan. The
// source reader requires normal source access and its own passkey approval.
const routeReview=(()=>{
  const methods=new Set(['GET','HEAD','OPTIONS','POST','PUT','PATCH','DELETE','TRACE','CONNECT'])
  const manual=new Map()
  let session=null
  function pathFor(value){
    if(typeof value!=='string'||!value.startsWith('/')||value.length>240||value.includes('//')||
      !/^\/[A-Za-z0-9._/{}<>:*-]*$/.test(value)||/[A-Za-z0-9_-]{32,}/.test(value)||
      /\/(?:access[-_]?(?:token|code)|credentials?|invite|magic-link|nonce|password-reset|private-key|recovery-code|reset|secret|signature|token|totp|verification-code|verify)(?:[.:=_-]|\/[^{}])/i.test(value))return ''
    const path=[]
    for(const segment of value.split('/')){
      if(segment==='.'||segment==='..')return ''
      const variable=segment.match(/^(?:<(?:\w+:)?(\w+)>|:(\w+)|\{(\w+)(?::\w+)?\})$/)
      if(variable)path.push('{'+(variable[1]||variable[2]||variable[3])+'}')
      else if(/^(?:[\w.-]*|\*\w*)$/.test(segment))path.push(segment)
      else return ''
    }
    return path.join('/')
  }
  function parse(input){
    if(!input||input.length>131072)throw Error('Enter a list or an OpenAPI JSON document up to 128 KB.')
    const rows=[]
    let ignored=0
    const add=(verb,name)=>{
      const path=pathFor(name),method=String(verb).toUpperCase()
      if(!methods.has(method)||!path){ignored++;return}
      rows.push({method,path,framework:'Added here'})
      if(rows.length>250)throw Error('Review up to 250 routes at a time.')
    }
    if(input.trimStart().startsWith('{')){
      let data
      try{data=JSON.parse(input)}catch{throw Error('Check the OpenAPI JSON syntax or enter one method and path per line.')}
      if(!data||(!data.openapi&&!data.swagger)||!data.paths||Array.isArray(data.paths)||typeof data.paths!=='object')
        throw Error('Choose an OpenAPI or Swagger document with a paths object.')
      const base=data.swagger&&data.basePath!==undefined?data.basePath:''
      if(typeof base!=='string'||(base&&!pathFor(base)))throw Error('Use a local Swagger basePath or supply the full app paths as a list.')
      for(const [name,spec] of Object.entries(data.paths)){
        if(!pathFor(name)||!spec||Array.isArray(spec)||typeof spec!=='object'||Object.hasOwn(spec,'$ref')){ignored++;continue}
        const keys=Object.keys(spec).filter(key=>methods.has(key.toUpperCase()))
        if(!keys.length)ignored++
        for(const method of keys){
          const route=spec[method]
          if(!route||typeof route!=='object'||Array.isArray(route)||Object.hasOwn(route,'$ref')){ignored++;continue}
          add(method,base.replace(/\/$/,'')+name)
        }
      }
    }else for(const line of input.split(/\r?\n/)){
      if(!line.trim())continue
      const row=line.trim().match(/^([a-z]+)[ \t]+(\/\S*)$/i)
      if(!row){ignored++;continue}
      add(row[1],row[2])
    }
    if(!rows.length)throw Error('No paths added. Use GET /orders/{id} without a host, query or credentials.')
    return {rows,ignored}
  }
  const keyOf=row=>row.method+' '+row.path
  const mayRead=()=>operating()&&permitted('gateway-routes')&&allowed('workspace.read')&&allowed('logs.read')
  function bound(data){
    const {id,host,hash}=data
    return data.workspace===ws&&data.version===ws.revision&&data.scope===identity()&&mayRead()&&
      activeView==='gateway-routes'&&[...document.querySelectorAll('#gateway-route-list [data-route-app]')].some(el=>
        el.dataset.routeApp===id&&el.dataset.routeHost===host&&el.dataset.routeHash===hash)
  }
  function cancel(clear=false){
    if(clear)manual.clear()
    if(session){
      session.controller.abort()
      session=null
      if(modal.open&&modal.classList.contains('route-review'))dismiss(false)
    }
  }
  function updated(){
    if(!session||bound(session))return
    cancel()
    if(mayRead()&&activeView==='gateway-routes')toast('The app or assignment changed. Open the current route list to review it.','info')
  }
  function open(trigger){
    const {routeApp:id,routeHost:host,routeHash:hash}=trigger.dataset
    const data={id,host,hash,scope:identity(),workspace:ws,version:ws.revision,controller:new AbortController()}
    if(!id||!host||typeof hash!=='string'||!bound(data))return
    cancel()
    session=data
    const current=()=>session===data&&bound(data)&&modal.open&&!data.controller.signal.aborted
    const key=JSON.stringify([ws.id,ws.context.actor_id,ws.revision,id,host,hash])
    let local=manual.get(key)||[],source=[],gateway=[],app,reviewBlocked=false
    const sample=ws.context.synthetic===true
    const sourceAllowed=()=>current()&&!reviewBlocked&&allowed('source.read')&&!ws.context.demo&&!sample&&app?.app_release?.managed===true&&
      !app.app_release.external&&app.runtime_status?.payload_mode!=='external-process'
    const reset=()=>{
      data.controller.abort()
      if(session===data)session=null
      if(trigger.isConnected||activeView!=='gateway-routes'||!bound(data))return
      const peer=[...document.querySelectorAll('#gateway-route-list [data-route-app]')].find(b=>b.dataset.routeApp===id)
      requestAnimationFrame(()=>{
        if(!modal.open&&bound(data)&&document.activeElement===page)peer?.focus({preventScroll:true})
      })
    }
    sheet('Review endpoints',`<div class="path-review">
      <h3 id="routes-app">Reading the selected app…</h3>
      <p id="routes-coverage" class="bodycopy">Checking the gateway report.</p>
      <div class="actions"><button type="button" class="btn" id="routes-read" hidden>Scan saved source</button>
        <button type="button" class="btn" id="routes-add" aria-controls="routes-entry" aria-expanded="false" hidden>Add missing paths</button></div>
      <div id="routes-entry" hidden>
        <label for="routes-local">Method and path per line, or OpenAPI JSON</label>
        <textarea rows="4" id="routes-local" class="ink-input" autocomplete="off" maxlength="131072" spellcheck="false" placeholder="GET /orders/{id}&#10;POST /orders"></textarea>
        <p class="micro">Use path templates only. Omit credentials and private data. JSON imports use paths and Swagger basePath. Check prefixes yourself. Servers and references are ignored.</p>
        <div class="actions"><button type="button" class="btn primary" id="routes-apply">Add to this review</button>
          <button type="button" class="btn" id="routes-reset" hidden>Clear added paths</button></div>
      </div>
      <p role="status" id="routes-message"></p>
      <label id="routes-filter-label" for="routes-filter" hidden>Find a method or path</label>
      <input type="search" placeholder="Search methods and paths" class="ink-input" id="routes-filter" aria-labelledby="routes-filter-label" autocomplete="off" hidden>
      <p class="micro" role="status" id="routes-count"></p>
      <ul id="routes-list"></ul>
      <p class="micro" id="routes-notice">Review only. Nothing here changes routing or sends test traffic. Added paths stay in this tab until reload.</p>
      <div class="footactions">${btn('Done','close','','primary')}</div>
    </div>`,{kind:'route-review',lead:sample?'Sample only':ws.context.demo?'Connected starter':'Read only',trigger,exit:reset})
    const message=by('routes-message'),coverage=by('routes-coverage'),scan=by('routes-read'),add=by('routes-add')
    const entry=by('routes-entry'),field=by('routes-local'),filter=by('routes-filter'),clear=by('routes-reset')
    const report=text=>{message.textContent=text}
    function paint(){
      if(!current()||reviewBlocked)return
      const rows=new Map()
      for(const row of [...local,...source,...gateway]){
        const key=keyOf(row)
        const item=rows.get(key)||{...row,labels:new Set()}
        item.labels.add(row.framework)
        rows.set(key,item)
      }
      const query=filter.value.toLowerCase().trim()
      const shown=[...rows.values()].filter(item=>keyOf(item).toLowerCase().includes(query))
      clear.hidden=!local.length
      filter.hidden=by('routes-filter-label').hidden=!rows.size&&!query
      const caption=rows.size===1?'entry':'entries'
      by('routes-count').textContent=rows.size?(query?shown.length+' of ':'')+rows.size+' '+caption:
        'No gateway rules reported yet. Add a path from your app documentation to review it here.'
      draw(by('routes-list'),shown.map(item=>{
        const detail=[...item.labels]
        if(/[{}*]/.test(item.path))detail.push('Pattern')
        if(item.method==='UNKNOWN')detail.push('Method not declared')
        return '<li><span><strong>'+e(item.method==='UNKNOWN'?'—':item.method)+'</strong> <code>'+e(item.path)+'</code></span><small>'+e(detail.join(' · '))+'</small></li>'
      }).join(''))
    }
    const read=async()=>{
      const result=await window.ivDesk.resources('agents,hosts',{kind:'agent',id,hostId:host},'',1,
        AbortSignal.any([data.controller.signal,AbortSignal.timeout(10000)]))
      if(!current())throw Error()
      const agent=result.agents?.items?.find(a=>a.agent_id===id&&a.launcher_host_id===host&&a.payload_hash===hash)
      if(!agent)throw Error()
      return {agent,server:result.hosts?.items?.find(h=>h.host_id===host)?.name||agent.host_label||'Assigned server'}
    }
    function invalidate(access=false){
      reviewBlocked=true
      scan.disabled=true
      add.hidden=entry.hidden=filter.hidden=by('routes-filter-label').hidden=true
      field.value=filter.value=''
      source=[];gateway=[];local=[]
      by('routes-list').replaceChildren()
      by('routes-count').textContent=''
      coverage.textContent='Reopen Routes and check the current app and server.'
      report(access?'Source access could not be confirmed. Check your permission and passkey.':
        'The app or release changed. This review is no longer current.')
    }
    filter.oninput=paint
    add.onclick=()=>{
      if(!current())return
      entry.hidden=!entry.hidden
      add.setAttribute('aria-expanded',String(!entry.hidden))
      if(!entry.hidden)field.focus()
    }
    by('routes-apply').onclick=()=>{
      if(!current())return
      try{
        const {rows,ignored}=parse(field.value)
        const combined=new Map([...local,...rows].map(row=>[keyOf(row),row]))
        if(combined.size>250)throw Error('Keep at most 250 added paths per app.')
        const count=combined.size-local.length
        local=[...combined.values()]
        manual.set(key,local)
        if(manual.size>10)manual.delete(manual.keys().next().value)
        report(count+' added to this tab.'+(ignored?' '+ignored+' incomplete or private entries skipped.':''))
        field.value='';filter.value=''
        paint()
      }catch(error){report(error.message)}
    }
    clear.onclick=()=>{
      if(!current())return
      manual.delete(key);local=[];filter.value=''
      paint();report('Added paths cleared. Your app is unchanged.')
      field.focus()
    }
    scan.onclick=async()=>{
      if(scan.disabled||scan.hidden||!sourceAllowed())return
      scan.disabled=true
      scan.setAttribute('aria-busy','true')
      report('Confirm access to read the saved source. This does not run your app.')
      try{
        const query=new URLSearchParams({agent_id:id,route_review:'1',expected_host_id:host,expected_payload_hash:hash})
        const result=await fetch('/client/api/source/list?'+query,{method:'GET',credentials:'same-origin',
          cache:'no-store',redirect:'error',signal:AbortSignal.any([data.controller.signal,AbortSignal.timeout(90000)]),
          headers:{'X-Infraveil-Approval':PASSKEY_PENDING,Accept:'application/json'}})
        const payload=await result.json().catch(()=>null)
        if(!sourceAllowed())return
        if(!result.ok){
          if([401,403,404,409].includes(result.status))return invalidate(result.status===401||result.status===403)
          source=[]
          paint()
          report(result.status===413?'The workspace file list is too large. Add missing paths to this review.':
            'The source read was refused or unavailable. Check your access before trying again.')
          return
        }
        if(payload?.agent_id!==id||payload.host_id!==host||payload.payload_hash!==hash)return invalidate()
        if(!validCount(payload.scanned)||!validCount(payload.skipped)||!Array.isArray(payload.routes)||
            payload.routes.length>250||!Array.isArray(payload.warnings)||payload.complete!==false)throw Error()
        const latest=await read()
        if(!current())return
        if(!sourceAllowed()||latest.agent.app_release?.managed!==true||latest.agent.name!==app.name)return invalidate()
        source=payload.routes.filter(r=>r&&typeof r.framework==='string'&&r.framework.length<50&&
          (methods.has(r.method)||['UNKNOWN','ANY'].includes(r.method))&&pathFor(r.path)===r.path&&r.path)
        const warnings=new Set(payload.warnings)
        const notes=[payload.scanned+(payload.scanned===1?' file checked':' files checked'),source.length+(source.length===1?' declaration':' declarations')]
        if(payload.skipped)notes.push(payload.skipped+(payload.skipped===1?' file skipped':' files skipped'))
        if(warnings.has('dynamic')||warnings.has('mount'))notes.push('Some paths or mounts could not be resolved.')
        if(warnings.has('syntax')||warnings.has('unsupported'))notes.push('Some declarations could not be read.')
        if(warnings.has('limit'))notes.push('Review limit reached.')
        if(warnings.has('private')||source.length!==payload.routes.length)notes.push('Some paths were withheld.')
        if(warnings.has('base'))notes.push('Check server prefixes in the API document.')
        report(notes.join(' · '))
        coverage.textContent='Saved source can differ from the running release. Dynamic routes may be missing. Confirm each method and prefix before using it.'
        scan.textContent='Scan again'
        paint()
      }catch(error){
        if(current()){
          source=[]
          paint()
          report(error?.name==='NotAllowedError'?'Source review cancelled.':'Could not confirm this source read. Reopen the current app.')
        }
      }finally{
        if(current()){scan.disabled=reviewBlocked;scan.setAttribute('aria-busy','false')}
      }
    }
    read().then(({agent,server})=>{
      if(!current())return
      app=agent
      by('routes-app').textContent=(app.name||'Selected app')+' on '+server
      const manifest=app.runtime_status?.manifest
      const declared=list(manifest?.routes)
      gateway=declared.slice(0,250).flatMap(rule=>{
        const path=pathFor(rule?.path)
        if(!path)return []
        const method=String(rule.method||'').toUpperCase()
        return [{method:methods.has(method)?method:'UNKNOWN',path,framework:'Gateway rule'}]
      })
      add.hidden=false
      scan.hidden=!sourceAllowed()
      if(ws.context.demo&&declared.length&&app.starter_service_name&&
         declared.some(rule=>rule.service===app.starter_service_name)){
        for(const row of document.querySelectorAll('#view-api-reference [data-starter-route]')){
          const [method,path]=row.dataset.starterRoute.split(' ')
          if(methods.has(method)&&pathFor(path)===path)source.push({method,path,framework:'Starter reference'})
        }
      }
      const short=manifest?.route_count>declared.length||gateway.length!==declared.length
      coverage.textContent=(short?'Only part of the gateway list is available. ':'')+
        (sourceAllowed()?'Gateway rules can cover many endpoints. Use your passkey to review declarations in saved code. Dynamic routes may be missing.':
          sample||ws.context.demo?'Starter examples are for reference only. Check actual responses separately. No customer code is read.':
          app.app_release?.external?'This service runs outside managed source. Add paths from your own documentation.':
          'Only reported gateway rules are shown. Source review requires an app with saved code and source access.')
      paint()
    }).catch(()=>{
      if(current()){
        by('routes-app').textContent='The app could not be confirmed'
        coverage.textContent='Check the selected server and release, then reopen Routes.'
      }
    })
  }
  for(const event of ['infraveil:access-paused','infraveil:workspace-stale','infraveil:session-expired',
    'infraveil:preview-role-changing','infraveil:demo-deadline','pagehide'])window.addEventListener(event,()=>cancel(true))
  window.addEventListener('iv:fleet-scope-change',()=>cancel())
  return Object.freeze({open,updated})
})()

// doctor
// A server-scoped diagnostic must not depend on the last page of the Servers
// table. Resolve the explicit target again after review and passkey approval.
let doctorBusy=false
function chooseDoctorHost(selected) {
  let sequence=0,request,pageNumber=1,timer
  return new Promise(resolve=>{
    let picked=''
    sheet('Choose a server',`<p class="bodycopy">Choose the server that should report its diagnostics. You’ll see its identity again before approval.</p>
      <label class="quicksearch mt">${icon('search')}<span class="sr">Find a server</span><input type="search" id="star-doctor-search" placeholder="Find a server…" autocomplete="off"></label>
      <div class="opts" id="star-doctor-servers"></div><div class="footactions" id="star-doctor-pages"></div>`,
      {kind:'',lead:workspace,focus:'#star-doctor-search',exit(){sequence++;clearTimeout(timer);request?.abort();resolve(picked)}})
    const field=by('star-doctor-search'),rows=by('star-doctor-servers'),pages=by('star-doctor-pages')
    const choices=searchChoices(field,rows,pages,'Reading servers…','[data-star^="doctor-select:"]')
    async function loadServers(){
      const token=++sequence
      request?.abort();request=new AbortController()
      const params=new URLSearchParams({scope_kind:selected.kind,scope_id:selected.id||'',scope_selection_type:selected.selectionType||'agent',
        scope_ids:list(selected.ids).join(','),scope_host_ids:list(selected.hostIds).join(','),
        kinds:'hosts',q:field.value.trim(),page:String(pageNumber),limit:'12',sort:field.value.trim()?'match':'name'})
      choices.pending()
      try{
        const data=await readApi('fleet/resources?'+params,request.signal)
        if(token!==sequence||!modal.open||!allowed('fleet.manage'))return
        const hosts=data.resources?.hosts
        if(!Array.isArray(hosts?.items)||!hosts.page)throw Error('No server list was returned.')
        draw(rows,hosts.items.map(host=>row(host.name||host.host_id,host.host_id,'server',actionKey('doctor-select',host.host_id))).join('')||
          empty('No matching servers','Check the current fleet scope or choose another server.'))
        rows.onclick=event=>{
          const hit=event.target.closest('[data-star^="doctor-select:"]')
          if(!hit||token!==sequence)return
          event.preventDefault();event.stopPropagation()
          picked=decodeURIComponent(hit.dataset.star.split(':')[1]);dismiss()
        }
        if(hosts.page.has_next||hosts.page.has_previous){
          draw(pages,plain('Previous','doctor-prev','chevron-left',hosts.page.has_previous?'':'disabled')+
            '<span>Page '+num(hosts.page.number)+'</span>'+plain('Next','doctor-next','chevron-right',hosts.page.has_next?'':'disabled'))
        }
      }catch{if(token===sequence)draw(rows,note('Could not verify the server list. Reopen the picker to try again.','warn'))}
      finally{if(token===sequence)choices.settled()}
    }
    pages.onclick=event=>{
      const action=event.target.closest('[data-star]')?.dataset.star
      if(!action)return
      event.preventDefault();event.stopPropagation()
      pageNumber=Math.max(1,pageNumber+(action==='doctor-next'?1:-1))
      field.focus();loadServers()
    }
    field.oninput=()=>{
      clearTimeout(timer);sequence++;request?.abort();pageNumber=1
      choices.pending(true)
      timer=setTimeout(loadServers,150)
    }
    loadServers()
  })
}
async function reviewDoctor() {
  if(doctorBusy||modalBusy||modal.open)return
  const selected=scope(),origin=identity(),view=activeView
  const currentTarget=()=>operating() && allowed('fleet.manage') && !ws.context.demo && !ws.context.synthetic &&
    identity()===origin && view===activeView
  if(!currentTarget())return toast('Server management access is required for diagnostics.','error')
  doctorBusy=true
  let sent=false
  try{
    let hostId=selected.kind==='launcher'?selected.id:selected.kind==='agent'?selected.hostId:''
    if(!hostId&&selected.kind!=='agent')hostId=await chooseDoctorHost(selected)
    if(!hostId&&selected.kind!=='agent')return
    let reviewedName=''
    const verify=async()=>{
      if(!currentTarget())throw Error('The selected server or your permissions changed. Reopen diagnostics.')
      const scoped=selected.kind==='agent'?selected:{kind:'launcher',id:hostId}
      const data=await window.ivDesk.resources(selected.kind==='agent'?'agents,hosts':'hosts',scoped,'',1,AbortSignal.timeout(8000))
      if(!currentTarget())throw Error('The selected server changed. Review it again.')
      if(selected.kind==='agent'){
        const target=list(data?.agents?.items).find(item=>item.agent_id===selected.id)
        if(!target?.launcher_host_id||hostId&&target.launcher_host_id!==hostId)
          throw Error('This workload’s current server could not be confirmed. Review its assignment.')
        hostId=target.launcher_host_id
      }
      const host=list(data?.hosts?.items).find(item=>item.host_id===hostId)
      if(!host||!hostId||reviewedName&&reviewedName!==(host.name||hostId))
        throw Error('The reviewed server is unavailable or changed. Select it again from Servers.')
      if(host.current_command_receipt?.outcome_unknown||['queued','acknowledged'].includes(host.current_command_receipt?.status))
        throw Error('Another command is pending or unconfirmed on this server. Check its receipt before requesting diagnostics.')
      reviewedName=host.name||hostId
      return host
    }
    const host=await verify()
    const context=selected.kind==='agent'?'Assigned workload · '+(selected.label||selected.id)+'\n':''
    const review=`${workspace}\n${context}Server · ${reviewedName}\n${hostId}\n\nCheck the connection, local files and startup lock. This does not restart apps or send test traffic. ${host.status==='online'?'The diagnostic result will arrive separately.':'This server has no current online report. Delivery may be delayed.'}`
    if(!await ivConfirm(review,{title:'Run server diagnostics',confirmText:'Request diagnostic'}))return
    const result=await approvedWrite('launcher/command',{command:'doctor',launcher_host_id:hostId},verify,()=>{sent=true})
    if(result.success!==true||result.command!=='doctor'||!clean(result.command_ids?.[0]))throw Error('Missing diagnostic receipt.')
    if(!currentTarget())return
    toast('Checking '+reviewedName+'. Open the server for results.','success')
    window.updateDashboardData?.()
  }catch(error){
    if(!current())return
    const unknown=sent&&(!error.status||error.status>=500||[408,425,429].includes(error.status))
    toast(unknown?'Diagnostic delivery is unconfirmed. Check the original receipt before making another request.':
      ['AbortError','NotAllowedError'].includes(error.name)?'Approval cancelled. No diagnostic was requested.':
      error.message||'Could not verify the selected server.','error')
  }finally{doctorBusy=false}
}

// addresses
// Address lists are workspace-wide. Workload overrides and network matches
// belong to the WAF editor. A server response is required before any success.
const addressActions=new Map([
  ['block',['Block address','block','Requests from this address may be denied at managed gateways.']],
  ['unblock',['Unblock address','unblock','Remove the workspace block. Other gateway rules can still deny requests.']],
  ['allow',['Allow address','whitelist','Add this address to the workspace allowlist and remove any existing block for it.']],
  ['remove',['Remove allowed address','whitelist','The address will lose its workspace allowlist entry. Other gateway rules still apply.']]
])
let addressPending=false
function addressText(value){
  const text=clean(value)
  if(!text || text.length>64 || !/^[a-fA-F0-9:.]+$/.test(text))return ''
  if(text.includes(':')){
    // Parsing a bracketed literal is local. No URL or host is contacted.
    try{return new URL('http://['+text+']/').hostname.slice(1,-1)}catch{return ''}
  }
  const parts=text.split('.')
  return parts.length===4 && parts.every(part=>/^(0|[1-9]\d{0,2})$/.test(part) && +part<=255)?text:''
}
function addressForm(kind,draft={},error='') {
  if(!operating()||!permitted('security')||addressPending||!['allow','block'].includes(kind))return
  const block=kind==='block',label=block?'Block an IP address':'Allow an IP address',id=block?'ip-block-input':'ip-wl-input'
  const control=block?'executeBlockIp()':'executeWhitelistIp()'
  const dialog=createModal(`<div class="address-form">
    <h2>${label}</h2><p>Applies to the entire workspace · <strong>${e(workspace)}</strong></p>
    <label for="${id}">IPv4 or IPv6 address</label><input type="text" id="${id}" class="ink-input" autocomplete="off" maxlength="64" spellcheck="false" aria-describedby="star-address-help star-address-error">
    <small id="star-address-help">For a network, choose a WAF rule with Client address and Address network (CIDR).</small>
    ${block?'<label for="ip-block-reason">Reason</label><input type="text" id="ip-block-reason" class="ink-input" maxlength="512" placeholder="Why should this address be blocked?">':''}
    <p id="star-address-error" class="star-invalid" role="alert" hidden></p>
    <div class="address-actions"><button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn-primary" onclick="${control}">Review workspace change</button></div>
  </div>`,'w-full max-w-md')
  const input=dialog.querySelector('#'+id)
  input.value=draft.ip||''
  if(block)by('ip-block-reason').value=draft.reason||''
  if(error){by('star-address-error').hidden=false;by('star-address-error').textContent=error}
  input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');by('star-address-error').hidden=true})
  input.focus()
}
function submitAddress(kind){
  const field=by(kind==='block'?'ip-block-input':'ip-wl-input')
  if(!field||addressPending)return
  const ip=addressText(field.value)
  if(!ip){
    const notice=by('star-address-error')
    notice.textContent=field.value.includes('/')?'Use a WAF Client address rule with Address network (CIDR) to match a network. This list accepts single addresses only.':
      'Enter one valid IPv4 or IPv6 address without a port, range or zone.'
    notice.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return
  }
  const draft={ip,reason:clean(by('ip-block-reason')?.value)}
  closeModal()
  return changeAddress(kind,ip,draft.reason,draft)
}
async function changeAddress(kind,raw,reason='',draft=null){
  if(addressPending||!addressActions.has(kind))return
  if(!operating()||!permitted('security'))return toast('Access changed. Check your workspace permissions.','error')
  const ip=addressText(raw),[label,route,effect]=addressActions.get(kind)
  if(!ip)return toast('A single valid address is required. Use a WAF Client address rule for CIDR networks.','error')
  const start=identity(),origin=activeView,target=by('sec-scope-select')?.value
  const active=()=>current()&&operating()&&identity()===start&&activeView===origin&&
    by('sec-scope-select')?.value===target&&permitted('security')
  addressPending=true
  let sent=false
  const action=kind==='allow'?'add':'remove'
  const body=kind==='block'?{ip,reason:reason||'Manual block'}:kind==='unblock'?{ip}:{ip,action}
  try{
    const context=`${label} · ${ip}\nScope · Entire workspace (${workspace})\n\n${effect}${body.reason?'\nReason · '+body.reason:''}\n\nThis changes the workspace address list, including when you are inspecting one workload.`
    const ok=await ivConfirm(context,{title:'Review workspace address change',confirmText:label,danger:kind==='block'})
    if(!ok) {
      if(draft&&active()){addressPending=false;addressForm(kind,draft)}
      return
    }
    const guard=()=>{if(!active())throw Error('Workspace or policy scope changed. Review the address again.')}
    const result=await approvedWrite('security/ip/'+route,body,guard,()=>{sent=true})
    if(result.success!==true)throw Error('No update confirmation was returned.')
    const [snapshot]=await Promise.all([readApi('security/global'),fetchSecuritySettings()])
    if(!active())return
    const policy=snapshot.policy
    if(!Array.isArray(policy?.blocked_ips)||!Array.isArray(policy.whitelisted_ips))throw Error('Address list unavailable.')
    const blocked=policy.blocked_ips.some(row=>addressText(typeof row==='string'?row:row?.ip)===ip)
    const permittedNow=policy.whitelisted_ips.some(row=>addressText(row)===ip)
    const verified=kind==='block'?blocked:kind==='unblock'?!blocked:kind==='allow'?permittedNow&&!blocked:!permittedNow
    if(!verified)throw Error('Address state changed.')
    // A separate unsaved workload-policy draft must not be replaced by this read.
    renderIpTable(policy.blocked_ips,policy.whitelisted_ips)
    by('sec-stat-blocked').textContent=num(policy.blocked_ips.length)
    by('sec-stat-whitelisted').textContent=num(policy.whitelisted_ips.length)
    toast('Workspace address list updated for '+ip+'. Check the gateway for enforcement.','success')
  }catch(error){
    if(!active())return
    const unknown=sent&&(!error.status||error.status>=500||[408,425,429].includes(error.status))
    const message=unknown?'Could not verify the current address list. Refresh it before submitting another request.':
      ['AbortError','NotAllowedError'].includes(error.name)?'Permission was not granted. No address change was sent.':
      error.message||'The workspace address change could not be confirmed.'
    if(draft&&!unknown){addressPending=false;addressForm(kind,draft,message)}
    else toast(message,'error')
  }finally{addressPending=false}
}

// layout
// Store only this user's ordering and presentation choices, never readings,
// authority, incident state, file contents or confirmation information.
let layoutKey='infraveil.northstar.layout.v1.'+owner
const blocks={grid:'Traffic and servers',workloads:'Apps',history:'Recent changes'}
const optionalColumns={cpu:'Host CPU',memory:'Host memory',release:'Release status'}
const chartSizes={compact:'Compact',standard:'Standard',tall:'Tall'}
const defaults=()=>({order:['workloads','history','grid'],first:'traffic',chart:'standard',historyRows:2,traffic:false,servers:false,
  fields:{cpu:false,memory:false,release:false}})
function loadLayout() {
  try{
    const value=JSON.parse(localStorage.getItem(layoutKey))
    if(value && Array.isArray(value.order) && value.order.length===3 && new Set(value.order).size===3 &&
      value.order.every(key=>Object.hasOwn(blocks,key)) && ['traffic','servers'].includes(value.first)){
      // Preserve existing panel ordering when upgrading earlier saved layouts.
      const saved=defaults()
      saved.order=[...value.order];saved.first=value.first
      saved.traffic=value.traffic!==false;saved.servers=value.servers!==false
      if(Object.hasOwn(chartSizes,value.chart))saved.chart=value.chart
      if([2,4,8].includes(value.historyRows))saved.historyRows=value.historyRows
      for(const key of Object.keys(optionalColumns))if(typeof value.fields?.[key]==='boolean')saved.fields[key]=value.fields[key]
      return saved
    }
  }catch{}
  return defaults()
}
let savedLayout=loadLayout(), layoutDraft=null
const layoutChoice=()=>layoutDraft||savedLayout
function arrange(value) {
  const host=by('star-layout'),grid=by('star-grid')
  for(const [i,key] of value.order.entries()){
    const section=by('star-'+key)
    if(host.children[i]!==section)host.insertBefore(section,host.children[i])
  }
  const first=by('star-'+value.first)
  if(grid.firstElementChild!==first)grid.prepend(first)
  grid.classList.toggle('servers-first',value.first==='servers')
  by('star-chart').dataset.height=value.chart
  by('star-history').dataset.rows=String(value.historyRows)
  if(isFleetPage())renderFleet()
}
function endPreview(save) {
  if(save && layoutDraft) {
    try{
      localStorage.setItem(layoutKey,JSON.stringify(layoutDraft))
      savedLayout=structuredClone(layoutDraft)
    }catch{
      toast('The layout could not be saved on this device. Keep previewing or cancel.','error')
      return
    }
  }
  layoutDraft=null;arrange(savedLayout)
  by('star-extra').hidden=true
  if(modal.open)dismiss(false)
  by('star-heading').querySelector('[data-star="layout"]')?.focus({preventScroll:true})
  announce(save?'Layout saved for this workspace on this device.':'Saved layout restored.')
}
function customize() {
  if(!permitted('overview'))return
  if(!isFleetPage())openFleetOverview()
  const proposal=structuredClone(layoutDraft||savedLayout)
  const controls=()=>proposal.order.map((key,i)=>`<div class="layout-row">
    <span class="named"><b>${e(blocks[key])}</b><small>Position ${i+1} of 3</small></span>
    ${btn('',actionKey('move',key,'up'),'arrow-up','icon','aria-label="Move '+e(blocks[key])+' up" '+(i?'':'disabled'))}
    ${btn('',actionKey('move',key,'down'),'arrow-down','icon','aria-label="Move '+e(blocks[key])+' down" '+(i===2?'disabled':''))}</div>`).join('')
  const orderSelect=()=>['traffic','servers'].map(value=>btn(value==='traffic'?'Traffic first':'Servers first','layout-first:'+value,
    value==='traffic'?'activity':'server','',`aria-pressed="${value===proposal.first}"`)).join('')
  const sizes=()=>Object.entries(chartSizes).map(([id,label])=>btn(label,'layout-chart:'+id,'','','aria-pressed="'+(id===proposal.chart)+'"')).join('')
  const counts=()=>[2,4,8].map(n=>btn(String(n),'layout-history:'+n,'','','aria-pressed="'+(n===proposal.historyRows)+'"')).join('')
  const columns=Object.entries(optionalColumns).map(([id,label])=>`<label class="layout-field">
    <input type="checkbox" data-layout-field="${id}" ${proposal.fields[id]?'checked':''}><span>${label}</span></label>`).join('')
  sheet('Customize layout',`<div class="layout-body">
    <p class="bodycopy">Choose what to show on this device. Apps needing attention always appear first.</p>
    <section class="layout-group" aria-labelledby="layout-sections-label"><h3 id="layout-sections-label">Panel order</h3>
      <div class="layout-fields">
        <label class="layout-field"><input type="checkbox" data-home-panel="traffic" ${proposal.traffic?'checked':''}>Gateway traffic</label>
        <label class="layout-field"><input type="checkbox" data-home-panel="servers" ${proposal.servers?'checked':''}>Server list</label>
      </div><div class="layout-list" id="star-order">${controls()}</div>
      <div class="actions" role="group" aria-label="Panel shown first" id="star-layout-first">${orderSelect()}</div></section>
    <section class="layout-group" aria-labelledby="layout-fields-label"><h3 id="layout-fields-label">App columns</h3>
      <p class="subcopy">Health, assigned server and report time always stay visible.</p>
      <div class="layout-fields">${columns}</div></section>
    <div class="layout-options"><section class="layout-group"><h3>Chart height</h3>
      <div class="actions" role="group" aria-label="Chart height" id="layout-height">${sizes()}</div></section>
      <section class="layout-group"><h3>Recent operations</h3>
      <div class="actions" role="group" aria-label="Number of recent operations" id="layout-rows">${counts()}</div></section></div>
    <p class="subcopy">Pending and uncertain operations stay visible in the returned history.</p>
    <span class="sr" id="layout-change" role="status"></span>
    </div>
    <div class="footactions">${plain('Restore defaults','default-layout','rotate-ccw')}${btn('Cancel','close')}${btn('Preview','preview-layout','eye','primary')}</div>`,
    {kind:'layout-editor draft',lead:workspace})
  const order=by('star-order'),first=by('star-layout-first')
  const refreshControls=()=>{
    draw(order,controls());draw(first,orderSelect());draw(by('layout-height'),sizes());draw(by('layout-rows'),counts())
    for(const item of modal.querySelectorAll('[data-layout-field]'))item.checked=proposal.fields[item.dataset.layoutField]
    for(const item of modal.querySelectorAll('[data-home-panel]'))item.checked=proposal[item.dataset.homePanel]
  }
  modal.querySelector('.layout-body').addEventListener('change',event=>{
    const panel=event.target.dataset.homePanel
    if(['traffic','servers'].includes(panel))proposal[panel]=event.target.checked
    const key=event.target.dataset.layoutField
    if(Object.hasOwn(optionalColumns,key))proposal.fields[key]=event.target.checked
  })
  modal.querySelector('.sheetcontent').addEventListener('click',event=>{
    const sender=event.target.closest('[data-star]')
    if (!sender)return
    const [action,key,move]=sender.dataset.star.split(':')
    if (action==='close')return
    event.preventDefault();event.stopPropagation()
    if(action==='move') {
      const index=proposal.order.indexOf(key),to=index+(move==='up'?-1:1)
      if(index<0||to<0||to>2)return
      proposal.order.splice(index,1);proposal.order.splice(to,0,key)
      refreshControls()
      const next=[...order.querySelectorAll('[data-star^="move:'+key+':"]')].filter(el=>!el.disabled)
      ;(next.find(el=>el.dataset.star===sender.dataset.star)||next[0])?.focus()
      by('layout-change').textContent=blocks[key]+' moved to position '+(to+1)
    } else if (action==='layout-first') {proposal.first=key;refreshControls()}
    else if(action==='layout-chart'&&Object.hasOwn(chartSizes,key)){proposal.chart=key;refreshControls()}
    else if(action==='layout-history'&&[2,4,8].includes(Number(key))){proposal.historyRows=Number(key);refreshControls()}
    else if(action==='default-layout') {
      Object.assign(proposal,defaults());refreshControls()
      by('layout-change').textContent='Default layout selected. Preview to review it.'
    }
    else if(action==='preview-layout') {
      layoutDraft=proposal;dismiss(false)
      arrange(proposal)
      const preview=by('star-extra')
      const active=Object.entries(optionalColumns).filter(([key])=>proposal.fields[key]).map(([,name])=>name)
      draw(preview,`<section class="panel layout-preview"><div><h2>Layout preview</h2><p>${chartSizes[proposal.chart]} chart · ${proposal.historyRows} recent operations · ${active.length?active.join(', '):'Essential columns only'}</p></div>
        <div class="actions">${plain('Edit','layout','pencil')+btn('Cancel','cancel-layout')+btn('Save layout','save-layout','check','primary')}</div></section>`)
      preview.hidden=false
      page.scrollTop=0
      preview.querySelector('button').focus({preventScroll:true})
      announce('Previewing the new layout. Save or cancel to finish.')
    }
  })
}
window.addEventListener('storage',event=>{
  if(event.key===layoutKey && !layoutDraft && !modal.open){savedLayout=loadLayout();arrange(savedLayout)}
})

// agent-activity
const activityPath='agent-activity'
const workerInstructions={
  'Linux or macOS':'python3 -I "${XDG_CONFIG_HOME:-$HOME/.config}/infraveil/mcp/infraveil_mcp_bridge.py" --watch-incidents',
  'Windows PowerShell':'py -3 -I "$env:LOCALAPPDATA\\Infraveil\\mcp\\infraveil_mcp_bridge.py" --watch-incidents'
}
const grantName=value=>({read:'Read only',confirm:'Review each action',automatic:'Approved automatic control'})[value]||'Unconfirmed permission'
const workerName=value=>({disabled:'Disabled',offline:'Worker offline',available:'Worker available',pending:'Pending',revoked:'Expired or revoked'})[value]||'Worker status unknown'
const workerTone=value=>value==='available'?'green':['pending','offline'].includes(value)?'amber':'dim'
const modelAvailability=new Map([
  ['disabled','Local advice disabled'],
  ['offline','Local model worker offline'],
  ['unsupported','Worker update needed for local advice'],
  ['unconfigured','No local model configured'],
  ['configured','Local model configured by worker']
])
const advisoryStates=new Map([
  ['ready',['Advice available','']],
  ['unconfigured',['Model not configured','The worker has no local model configured. Choose a preinstalled model when starting the worker.']],
  ['offline',['Model offline','The worker could not reach local Ollama. Check it on the computer running the bridge.']],
  ['timeout',['Model timed out','The local model did not return a result within the allowed time.']],
  ['invalid',['Result declined','The response did not meet the required format or evidence checks.']],
  ['unavailable',['Advice unavailable','No supported local model result is available for this request.']]
])
function adviceState(value) {
  const state=advisoryStates.has(value?.state)?value.state:'unavailable'
  if(state!=='ready')return state
  const validHypothesis=item=>item && !!clean(item.summary) && ['low','medium'].includes(item.confidence) &&
    Array.isArray(item.basis)&&item.basis.every(x=>!!clean(x))
  return value.provider==='Ollama' && clean(value.model) && epoch(value.at) && Array.isArray(value.hypotheses) &&
    value.hypotheses.every(validHypothesis) && Array.isArray(value.missing) &&
    value.missing.every(x=>!!clean(x)) && clean(value.recommendation) && clean(value.impact)?'ready':'invalid'
}
// Display the bounded advisory response as text only. The surrounding, trusted
// activity or incident supplies identity. No reply field ever selects an action.
function modelAdvice(value,connectionName,incident=false) {
  if(!value || typeof value!=='object' || !operating() || !allowed('mcp.self'))return ''
  const state=adviceState(value),[label,gap]=advisoryStates.get(state)
  const ready=state==='ready',when=epoch(value.at)
  const caption=[clean(connectionName),clean(value.model)?'Worker-reported model · Ollama / '+clean(value.model):'Local Ollama worker',
    when?stamp(when):'Report time unavailable'].filter(Boolean).join(' · ')
  const source=`<div class="advice-head"><div><h3>Local model advice</h3><p class="micro">${e(caption)}</p></div>
    ${pill(label,ready?'blue':'amber')}</div>`
  const lead=`<p class="advice-limit">Read-only advice. Verify it against the observations. It cannot approve a change or authorize a restart.</p>`
  let body=`<p class="advice-gap">${e(gap)} Manual investigation remains available.</p>`
  if(ready) {
    const hypotheses=value.hypotheses.slice(0,6).map(h=>`<li>
      <div class="advice-row"><strong>${e(h.summary)}</strong>${pill(h.confidence==='medium'?'Medium confidence':'Low confidence')}</div>
      <p class="micro">Basis · ${e(h.basis.slice(0,10).join(' · ')||'No specific reference returned')}</p>
    </li>`).join('')
    const missing=value.missing.slice(0,10).map(x=>`<li>${e(x)}</li>`).join('')
    body=`<div class="advice-body">
      <div><h4>Recommendation</h4><p>${e(value.recommendation)}</p></div>
      <div><h4>Potential impact</h4><p>${e(value.impact)}</p></div>
      <div><h4>Possible causes</h4>${hypotheses?'<ul>'+hypotheses+'</ul>':'<p>No supported hypothesis returned.</p>'}</div>
      <div><h4>Missing evidence</h4>${missing?'<ul>'+missing+'</ul>':'<p>No additional gap identified by the model. Check the observation window separately.</p>'}</div>
    </div>`
  }
  return `<section class="model-advice ${incident?'panel':'activity-advice'}" data-state="${state}" aria-label="Local model advice">${source}${body}${lead}</section>`
}
let activityRequest=null,activityTimer=null,activityTab=false,activityLimit=10
const refreshingConnections=new Set()
function verifyConnectionChange(id){
  // Never reopen a pre-save snapshot while the confirmation read is in flight.
  stopActivity()
  refreshingConnections.add(id)
  renderActivity()
  void refreshActivity()
}
function setupActivity() {
  const view=by('view-remediation')
  if(!view || by('star-agent') || !permitted('remediation'))return
  const shell=document.createElement('div')
  shell.id='star-agent';shell.className='star'
  shell.innerHTML=`<div class="actions activity-nav" role="group" aria-label="MCP workspace">
    ${btn('Connections','connections','plug-zap','','aria-pressed="true"')}
    ${btn('MCP activity','activity','activity','','aria-pressed="false"')}</div>
    <section id="star-agent-body" hidden aria-labelledby="activity-label"></section>`
  view.prepend(shell)
  symbols(shell)
}
function stopActivity() {
  clearTimeout(activityTimer)
  activityRequest?.abort();activityRequest=null
}
function activityNavigation(requested) {
  setupActivity()
  const shell=by('star-agent')
  if(!shell||!permitted('remediation'))return
  activityTab=!!requested
  const view=by('view-remediation')
  for(const child of view.children) {
    if(child===shell)continue
    if(activityTab && !child.hidden){child.hidden=true;child.dataset.nsConnections=''}
    else if(!activityTab && child.hasAttribute('data-ns-connections')){child.hidden=false;delete child.dataset.nsConnections}
  }
  for(const button of shell.querySelectorAll('button[aria-pressed]')) button.setAttribute('aria-pressed',String((button.dataset.star==='activity')===activityTab))
  by('star-agent-body').hidden=!activityTab
  if(activityTab){renderActivity();refreshActivity()}
  else stopActivity()
}
function openActivity(enabled) {
  if(!permitted('remediation'))return
  const url=new URL(location.href)
  if(enabled)url.searchParams.set('panel','activity');else url.searchParams.delete('panel')
  if(location.href!==url.href){
    remember();history.pushState({...history.state,deskTop:0,northStar:null},'',url)
  }
  activityNavigation(enabled)
  page.scrollTop=0
  by('star-agent').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
}
async function refreshActivity() {
  if (!operating() || window.ivWorkspace?.context?.demo || !permitted('remediation') || activeView!=='remediation'||!activityTab || document.hidden || activityRequest)return
  clearTimeout(activityTimer)
  const ctl=activityRequest=new AbortController()
  try{
    const value=await readApi(activityPath,ctl.signal)
    if (ctl.signal.aborted||ctl!==activityRequest)return
    if (!Array.isArray(value.items)||!Array.isArray(value.connections)||!epoch(value.server_now))throw Error('Activity data is incomplete.')
    ledger=value;activityError='';refreshingConnections.clear()
  }catch(error){
    if(!ctl.signal.aborted)activityError=ledger?'Activity refresh failed. The last confirmed results are still shown.':'Activity is unavailable. Use the manual controls while the connection recovers.'
  }finally{
    if(ctl===activityRequest) {
      activityRequest=null
      renderActivity()
      if(operating()&&activeView==='remediation'&&activityTab&&!document.hidden)activityTimer=setTimeout(refreshActivity,12000)
    }
  }
}
function connectionRow(c) {
  if(refreshingConnections.has(c.connection_id)){
    const state=activityError?'Refresh activity to confirm these settings.':'Checking the saved settings…'
    return `<div class="item worker-item"><span class="named"><b>${e(c.name||'MCP connection')}</b><small role="status">${state}</small></span></div>`
  }
  const editable=c.can_enable===true
  const stop=c.enabled&&c.can_manage===true
  const enabled=c.enabled===true
  const details=[grantName(c.mode),enabled&&c.allow_restart?'Eligible restart enabled':enabled?'Investigations only':'',
    enabled&&c.allow_model===true?modelAvailability.get(c.model_state)||'Local model status unavailable':'',
    c.pending?num(c.pending)+' pending':'',epoch(c.last_poll_at)?'Last worker check '+stamp(c.last_poll_at):enabled?'No worker check received':''].filter(Boolean)
  const state=workerName(c.worker_state)
  const setup=editable?btn(enabled?'Review settings':'Enable investigation',actionKey('worker',c.connection_id),'sliders-horizontal'):''
  const disable=stop?btn('Disable',actionKey('stop-worker',c.connection_id),'circle-stop','danger'):''
  const locked=!enabled&&!editable?(c.active?'Only the connection creator can enable a worker.':'Finish setup or create an active connection first.'):''
  return `<div class="item worker-item"><span class="named"><b>${e(c.name||'MCP connection')}</b><small>${e(details.join(' · '))}</small>${locked?'<small>'+e(locked)+'</small>':''}</span>
    ${status(state,workerTone(c.worker_state))}<div class="actions">${setup}${disable}</div></div>`
}
function activityRow(item,i) {
  const connection=ledger.connections.find(c=>c.connection_id===item.connection_id)
  const label=item.state==='acknowledged'&&item.request_id?'Offered to agent':item.state
  const blocked=item.state==='blocked'||!!item.reason
  const time=stamp(item.at)
  const key=String(item.id||item.connection_id+'-'+item.at).replace(/[^a-z0-9_-]/gi,'')
  const id='star-event-'+key
  const details=[['Request',item.request],['Infraveil returned',item.result],['Review',item.review],['Impact',item.impact],
    ['Command status',item.command_id?label:'No command receipt'],['Verification',item.verification||'No additional verification received']]
  if(item.command_id)details.push(['Receipt ID',item.command_id,true],['Updated',stamp(item.updated_at)])
  if(epoch(item.checked_at))details.push(['Last verification',stamp(item.checked_at)])
  if(blocked)details.push(['Reason',item.reason||'Infraveil did not accept the requested action.'],['Alternative',item.alternative||'Inspect the current target manually.'],['Next step',item.next_step||'Check permissions before trying again.'])
  const target=item.agent_id&&item.request_id?arrow('Open investigation',actionKey('incident',item.agent_id,item.request_id,'',item.agent_id)):
    item.agent_id?arrow('Inspect workload',actionKey('agent',item.agent_id,'',item.agent_id)):''
  const simplify=blocked?`<details class="simplify"><summary>Simplify further</summary><p>${e(item.simple||'Check what happened before trying again.')}</p></details>`:''
  const tone=blocked?'amber':item.state==='failed'?'red':item.state==='completed'?'green':''
  const advice=item.analysis&&connection?modelAdvice(item.analysis,connection.name):''
  const analysisLabel=advice?' · '+advisoryStates.get(adviceState(item.analysis))[0]:''
  return `<details class="activity-event" id="${id}"><summary><span class="named"><b>${e(item.operation||'MCP exchange')}</b>
      <small>${e(connection?.name||'Authorized connection')} · ${e(time)}${e(analysisLabel)}</small></span>${pill(label||'Unknown',tone)}${icon('chevron-down')}</summary>
    <div class="pad padtop">${pairs(details)}${simplify}
      ${advice}
      <div class="footactions">${target}${item.command_id?link('View command history','trust-receipts','history'):''}</div>
    </div></details>`
}
function renderActivity() {
  if(!operating()||!permitted('remediation')||activeView!=='remediation'||!activityTab)return
  const host=by('star-agent-body')
  if(!host)return
  if(window.ivWorkspace?.context?.demo){
    draw(host,`<section class="panel pad"><h2 id="activity-label">MCP activity · Preview</h2>
      <p>This demo has no activity history. In a private workspace you can inspect requests, results and incident investigations for your connections.</p>
      <div class="actions">${btn('Review connections','connections','plug-zap')}</div></section>`)
    return
  }
  const connections=list(ledger?.connections)
  const rows=list(ledger?.items)
  const opener=modal.open&&dialogOwner&&host.contains(dialogOwner)?dialogOwner.dataset.star:''
  const emptyConnections=ledger?empty('No connections yet','Manual investigation remains available. Set up an MCP connection to run incident checks on your computer.',btn('Set up connection','connections','plug-zap')):
    empty(activityError?'No connection report':'Reading connection status…','Automatic action is unavailable without confirmed permission.')
  draw(host,`<div class="stack">
    <div class="row activity-heading"><div><h2 id="activity-label">Recent MCP activity</h2>
      <p>${ledger?'Last refresh '+e(stamp(ledger.server_now)):'Checking current permissions…'}</p></div>
      ${btn('Refresh activity','refresh-activity','refresh-cw')}</div>
    ${activityError?note(activityError,'warn'):''}
    <section class="panel"><div class="sect"><div><h2>Incident investigations</h2>
      <p>Your connected chat can check an incident when you ask. For automatic checks, enable investigation and run the MCP bridge on a computer you control.</p></div>
      ${btn('Setup instructions','instructions','terminal')}</div>
      ${connections.map(connectionRow).join('')||emptyConnections}</section>
    <section class="panel"><div class="sect"><div><h2>Recent exchanges</h2><p>Redacted Infraveil requests, returned summaries and receipts. External chats, private reasoning and direct SSH activity are outside this history.</p></div></div>
      ${rows.slice(0,activityLimit).map(activityRow).join('')||empty('No exchanges received','Only permitted exchanges recorded by Infraveil appear here.')}
      ${rows.length>activityLimit?'<div class="pad">'+btn('Show more activity','more-activity','chevron-down')+'</div>':''}
    </section></div>`)
  // Activity refreshes independently while the review sheet remains open.
  if(opener)dialogOwner=host.querySelector('[data-star="'+CSS.escape(opener)+'"]')||by('star-agent').querySelector('[data-star="activity"]')
}
function workerCommand(platform,withModel) {
  if(!Object.hasOwn(workerInstructions,platform))return ''
  return workerInstructions[platform]+(withModel?' --local-model MODEL_NAME':'')
}
function instructions(withModel) {
  if(withModel===undefined)return sheet('Set up incident checks',`<p class="bodycopy">Enable investigation on a connection. Start the MCP bridge on the computer where you installed it, and keep that computer running.</p>
    ${note('When the process connects, Agent Activity shows its status. To stop future checks and cancel pending work, choose Disable on the connection.')}
    <div class="footactions">${btn('Show startup commands','worker-basic-help','terminal')}</div>`,{lead:workspace})
  const commands=Object.keys(workerInstructions).map(platform=>`<section class="worker-command"><h3>${e(platform)}</h3>
    <pre>${e(workerCommand(platform,withModel))}</pre>${plain(withModel?'Copy template':'Copy command',actionKey('copy-worker',platform,withModel?'ollama':'standard'),'copy')}</section>`).join('')
  const setup=withModel?`<p class="bodycopy">First enable local model advice on this connection. On your own computer, disable Ollama cloud features and use a local GGUF model you already installed. Replace <code>MODEL_NAME</code> with its exact local tag. The worker does not download models.</p>
    <p class="subcopy">The worker sends only selected counts, statuses and relative times to local Ollama. It excludes names, paths, raw logs, URLs, source and credentials. Permitted reviewers can see its structured advice. Manual controls and any separate restart grant keep their own rules.</p>`:
    `<p class="bodycopy">Install the MCP bridge and enable investigation on this connection. On the computer that will run the checks, choose the command for your operating system.</p>`
  sheet('Run incident checks',`<details class="worker-options" ${withModel?'open':''}><summary>Advanced options${withModel?' · Local advice':''}</summary>
    <div class="worker-modes actions" role="group" aria-label="Investigation method">
      ${btn('Evidence checks','worker-basic-help','activity','',`aria-pressed="${!withModel}"`)}
      ${btn('With local Ollama','worker-model-help','cpu','',`aria-pressed="${withModel}"`)}</div></details>
    ${setup}${commands}${note('Keep this foreground process running. Ctrl+C stops it. Disabling investigation cancels pending work. Check the original receipt for submitted actions.')}
    <p class="subcopy">A saved connection cannot wake an external chat. Manual controls remain available.</p>`,{kind:'',lead:workspace,
      focus:withModel?'[data-star="worker-model-help"]':'.worker-options summary'})
}
async function copyWorker(platform,withModel=false) {
  const command=workerCommand(platform,withModel)
  if(!command)return
  try{await navigator.clipboard.writeText(command);toast('Command copied.')}catch{toast('Clipboard access is unavailable. Select the command and copy it manually.')}
}
function reviewWorker(id,stop) {
  const c=list(ledger?.connections).find(x=>x.connection_id===id)
  if(!c || refreshingConnections.has(id) || !operating() || (stop?!c.enabled||!c.can_manage:!c.can_enable))return toast('This connection is no longer eligible. Refresh activity.','error')
  const label=stop?'Disable investigation':c.enabled?'Save settings':'Enable investigation'
  const originalScope=identity(),savedAdvice=c.enabled===true&&c.allow_model===true
  const modelToggle=!stop?`<label class="worker-consent" for="star-allow-model">
    <input id="star-allow-model" type="checkbox" ${savedAdvice?'checked':''}>
    <span>Allow read-only advice from my local Ollama model.
      <small>For each qualifying incident, share selected counts, statuses and relative times with a preinstalled local model. Permitted reviewers can see its advice. It cannot authorize changes.</small>
      <small>For local advice, use the optional command in Setup instructions. With this off, investigation still works.</small>
    </span></label>`:''
  const toggle=!stop&&c.can_restart===true?`<label class="worker-consent"><input id="star-auto" type="checkbox" ${c.enabled&&c.allow_restart===true?'checked':''}>
    <span>Allow one automatic restart of the affected managed process per eligible incident.<small>Repeated 503s and fresh, failing local and linked public checks are required. Requests may fail briefly. In-memory state can be lost. No source, deployment or host changes.</small></span></label>`:''
  const copy=stop?'Cancel pending work and stop future investigations. Check any existing command receipts separately.':
    'For new HTTP 503 errors, the MCP bridge reads request details, nearby app logs, recent changes and health checks. Run it on a computer you control. Choose Disable here to stop future checks.'
  sheet(label+'?',`<p class="bodycopy">${e(copy)}</p><div class="reviewbox">${pairs([['Workspace',workspace],['Connection',c.name],['Existing grant',grantName(c.mode)],['Process',workerName(c.worker_state)]])}</div>
    ${toggle}${!stop?`<details id="star-worker-advanced" class="worker-options">
      <summary>Advanced options<span id="star-advice-state"${savedAdvice?'':' hidden'}> · Local advice on</span></summary>
    </details>`:''}
    ${!stop?note(c.enabled?'Changing these settings cancels pending checks.':c.can_restart?'Saving will not start the bridge. Restarts require separate permission.':'Saving only grants read access. Start the bridge separately to run checks.'):''}
    <div class="footactions">${btn('Cancel','close')}${btn(label,'apply-worker','fingerprint',stop?'danger':'primary')}</div>`,
    {kind:'narrow draft',lead:'Incident checks'})
  const advanced=modal.querySelector('#star-worker-advanced')
  if(advanced)advanced.addEventListener('toggle',()=>{
    if(!advanced.open||!advanced.isConnected||advanced.querySelector('input'))return
    advanced.insertAdjacentHTML('beforeend',modelToggle)
    const box=advanced.querySelector('#star-allow-model')
    box.onchange=()=>{advanced.querySelector('#star-advice-state').hidden=!box.checked}
    if(modalBusy)busy(true)
  })
  const apply=modal.querySelector('[data-star="apply-worker"]')
  const stillCurrent=()=>operating()&&activityTab&&activeView==='remediation'&&identity()===originalScope&&modal.open&&apply.isConnected
  apply.onclick=async event=>{
    event.preventDefault();event.stopPropagation()
    if(modalBusy)return
    if(!stop&&c.enabled&&c.allow_restart===true&&c.can_restart!==true)return toast('Restart access changed. Refresh activity before editing.','error')
    const restart=!stop&&c.can_restart===true&&!!modal.querySelector('#star-auto')?.checked
    const model=!stop&&c.can_enable===true&&(advanced?.querySelector('#star-allow-model')?.checked??savedAdvice)
    const proposal={connection_id:id,enabled:!stop,allow_restart:restart,allow_model:model}
    if(!stop&&c.enabled&&restart===(c.allow_restart===true)&&model===(c.allow_model===true)){
      dismiss();toast('Settings unchanged.');return
    }
    busy(true)
    let sent=false
    try{
      const guard=async()=>{
        if(!stillCurrent())throw Error('Connection context changed. Review again.')
        const response=await readApi(activityPath)
        const fresh=list(response.connections).find(x=>x.connection_id===id)
        if(!stillCurrent()||!fresh || ['mode','enabled','active','can_enable','can_manage','can_restart','allow_restart','allow_model'].some(k=>c[k]!==fresh[k]))
          throw Error('The grant or connection changed. Refresh activity and review the current settings.')
      }
      const result=await approvedWrite(activityPath,proposal,guard,()=>{sent=true})
      if(!apply.isConnected)return
      if(result.success!==true||Object.keys(proposal).some(key=>result[key]!==proposal[key]))throw Error('Worker preferences could not be confirmed. Check the current connection settings.')
      busy(false);dismiss()
      toast(stop?'Investigation disabled. Pending work cancelled.':model?'Local advice permitted. Run the worker with a preinstalled model.':'Investigation enabled. Open Setup instructions to start checks on your computer.','success')
      verifyConnectionChange(id)
    }catch(error){
      if(!apply.isConnected)return
      busy(false)
      if(sent){
        apply.remove()
        verifyConnectionChange(id)
      }
      toast(sent&&!error.status?'Change unconfirmed. Close this review and check the current worker settings before retrying.':error.message||'The preference could not be saved.','error')
    }finally{if(apply.isConnected)busy(false)}
  }
}

// recovery-history
// Historical outcomes have a separate home. They never supply current health.
function historyAction(agent=scope().id){
  return allowed('logs.read')&&agent?btn('Incident History',actionKey('incident-history',agent),'history','','aria-haspopup="dialog"'):''
}
function historicalIncident(r){return routeStatus(r).complete||epoch(r.resolution?.confirmed_at)>=(epoch(r.latest_failure_at)||epoch(r.observed_at)||Infinity)}
function historicalAlerts(items){
  if(!items.length)return ''
  return `<details class="resolved-incidents"><summary>${icon('history')}Incident History · ${num(items.length)} recovered route${items.length===1?'':'s'}${icon('chevron-down')}</summary>
    <p class="micro">Historical failures with confirmed recovery. Current health is shown separately.</p>
    ${items.slice(0,10).map(r=>row(r.name||r.agent_id,requestLabel(r)+(r.resolution?.scope==='local_http_received_route'||!r.resolution&&!routeStatus(r).publicComplete?' · App and route recovered':' · Recovery confirmed'),'circle-check',caseButton(r))).join('')}
    ${items.length>10?link('All incidents','incidents','list'):''}</details>`
}
function recoveredHistory(r,info,other){
  if(!historicalIncident(r))return incidentHistory(r,info,other)
  const samples=list(r.recent_responses).filter(row=>epoch(row.at)>epoch(r.latest_failure_at)&&row.status>=200&&row.status<300)
  const successes=samples.length?num(samples.length)+' retained successful response'+(samples.length===1?'':'s'):'Matching traffic passed'
  const receipt=r.resolution?.receipt||info.receipt
  const publicProof=r.resolution?.scope?r.resolution.scope==='local_http_received_route_linked_https':info.publicComplete
  const proof=publicProof?'app health, received route traffic and both linked HTTPS checks':'the local HTTP check and received matching route traffic'
  return `<div class="incident-past resolved-history"><div class="past-title"><h2>Incident resolved</h2><span>Historical record</span></div>
    <p>${e(requestLabel(r))} failed at ${e(localWhen(r.observed_at,records?.server_now))}. ${publicProof?'Recovery':'App and route recovery'} was confirmed by ${e(proof)}${epoch(r.resolution?.confirmed_at)?' at '+e(stamp(r.resolution.confirmed_at)):''}.</p>
    ${!publicProof?'<p class="micro">No public HTTPS check was linked to this outcome.</p>':''}
    ${!info.complete?'<p class="micro">This is a recorded outcome. See Now above for current evidence and any missing checks.</p>':''}
    <p class="micro">${e(successes)} · Successes are sampled; this is not a request total.</p>
    ${receipt?`<p class="micro">Restart receipt: ${e(receipt.status)}. The receipt and later recovery checks are separate evidence.</p>`:''}
    <div class="evidence-links">${plain('Original request','request-detail','file-search')}${receipt?plain('View receipt',actionKey('receipt',receipt.command_id),'receipt'):''}${historyAction(r.agent_id)}</div>
  </div>`
}
let historyRead=0,historyScope=null
const historicalReceipts=new Map()
function showHistoricalReceipt(id){
  if(!current()||!allowed('workspace.read')||historyScope?.token!==identity())return
  const receipt=historicalReceipts.get(id)
  if(!receipt)return toast('This historical receipt is unavailable. Reopen Incident History.','error')
  sheet('Historical command receipt',note('This is the original recorded command outcome. Current health and later checks are separate evidence.')+
    `<div class="reviewbox">${pairs(receiptPairs(receipt))}</div><div class="footactions">${btn('Done','close','','primary')}</div>`,{kind:'',lead:workspace})
}
async function openIncidentHistory(agent,before='',beforeId=''){
  if(!allowed('logs.read')||!agent||!operating())return
  const token=identity(),generation=++historyRead
  const s=scope(),name=s.kind==='agent'&&s.id===agent?s.label:agent
  historyScope={agent,token}
  historicalReceipts.clear()
  sheet('Incident History',`<p role="status" class="bodycopy">Reading retained failures and outcomes…</p>`,{kind:'incident-ledger',lead:name})
  try{
    const query=new URLSearchParams({agent_id:agent,limit:'20'})
    if(before)query.set('before',before)
    if(beforeId)query.set('before_id',beforeId)
    const data=await readApi('investigations/history?'+query)
    if(generation!==historyRead||token!==identity()||!modal.open||!modal.classList.contains('incident-ledger')||!allowed('logs.read'))return
    const rows=list(data.items)
    if(allowed('workspace.read'))for(const row of rows){
      const receipt=row.resolution?.receipt
      if(receipt?.command_id&&receipt.agent_id===agent&&receipt.target_id===agent&&receipt.target_type==='agent')historicalReceipts.set(receipt.command_id,receipt)
    }
    const body=rows.map(r=>{
      const resolved=['Recovery confirmed','App and route recovered'].includes(r.outcome)&&epoch(r.resolution?.confirmed_at)
      const codes=Object.keys(r.statuses||{}).filter(code=>/^5\d\d$/.test(code)).map(code=>'HTTP '+code).join(', ')
      const outcome=r.outcome==='App and route recovered'?'App and route recovered':'Recovery confirmed'
      const details=[codes,num(r.failures)+(r.synthetic?' illustrative failure':' retained failure')+(r.failures===1?'':'s'),stamp(r.first_failure_at),r.synthetic?'No live recovery was performed':resolved?outcome+' at '+stamp(r.resolution.confirmed_at):'No retained confirmation of recovery',r.resolution?.scope==='local_http_received_route'?'Public HTTPS was not linked':''].filter(Boolean).join(' · ')
      return `<li class="history-episode">${glyph(resolved?'circle-check':'history',resolved?'green':'dim')}<div><h3>${e(requestLabel(r))}</h3><p>${e(details)}</p>
        <span class="micro">${r.synthetic?'Sample observation · No live health is inferred.':'Historical record · Current health is checked separately.'}</span><div class="actions">${plain('Open investigation',actionKey('incident',agent,r.request_id,r.observed_host_id,name),'file-search')}
        ${historicalReceipts.has(r.resolution?.receipt?.command_id)?plain('View original receipt',actionKey('history-receipt',r.resolution.receipt.command_id),'receipt'):''}</div></div></li>`
    }).join('')
    const retention=data.retention||{}
    const bounds=data.synthetic?'Sample workspace · Illustrative observations only. No live incident or recovery history was recorded.':
      'One workload · Up to 20 incidents per page · Retained history up to 24 hours. Earlier records may have expired or been cleared.'
    const gap=retention.truncated||retention.scan_truncated||retention.malformed_rows||retention.read_failures?'Some retained records could not be read. This page may be incomplete.':''
    const previous=before?plain('Newest incidents',actionKey('incident-history',agent),'chevron-up'):''
    const next=epoch(data.next_before)?plain('Older incidents',actionKey('history-older',String(data.next_before),data.next_before_id||''),'chevron-down'):''
    sheet('Incident History',`<p class="bodycopy">${e(bounds)}</p>${gap?note(gap,'warn'):''}<ol class="history-episodes">${rows.length?body:'<li class="bodycopy">No retained failures for this workload.</li>'}</ol><div class="footactions">${previous}${next}</div>`,{kind:'incident-ledger',lead:name})
  }catch(error){
    if(generation===historyRead&&token===identity()&&modal.open&&modal.classList.contains('incident-ledger'))
      sheet('Incident History',note('History could not be loaded. No outcome has been assumed.','warn')+historyAction(agent),{kind:'incident-ledger',lead:name})
  }
}
// The generic incident action first resolves matching received evidence.
// Explicit Runtime Logs controls retain their original destination.
function investigateIncident(entry){
  if(!allowed('logs.read')||!entry?.agent_id||!permitted('overview'))return false
  const token=identity(),agent=entry.agent_id,view=activeView
  void (async()=>{
    try{
      const result=await readApi('investigations?'+new URLSearchParams({agent_id:agent}))
      if(token!==identity()||view!==activeView||!allowed('logs.read'))return
      const attempts=list(entry.example_attempts),request=attempts.find(row=>row.request_id)?.request_id
      const at=epoch(entry.observed_at)
      const match=list(result.items).find(row=>row.agent_id===agent&&
        (request?row.request_id===request:entry.example_path?row.path===entry.example_path:!at||Math.abs(epoch(row.observed_at)-at)<=300))
      if(match)return openCase(agent,match.request_id,match.host_id,match.name)
      if(window.ivDesk?.openScope)return window.ivDesk.openScope('agent',agent,entry.workload_name||agent,entry.launcher_host_id||'',entry.view)
    }catch{toast('The matching investigation could not be loaded. Refresh before investigating.','error')}
  })()
  return true
}

// controls
// Browser-owned authentication and filesystem pickers remain untouched.
// Values stay on the original form controls, including generated controls.
const fieldNames={
  'sec-rl-rpm':['Requests per minute','sec-rl-rpm-val'],
  'sec-rl-burst':['Burst allowance','sec-rl-burst-val'],
  'sec-ab-duration':['Ban duration in minutes','sec-ab-dur-val'],
  'sec-hp-tarpit-delay':['Tarpit delay in seconds','sec-hp-tarpit-val'],
  'iv-theme-radius':['Corner radius in pixels','iv-theme-radius-value']
}
function putValue(control,value) {
  if (!control?.isConnected||control.matches(':disabled')||!current())return false
  control.value=value
  control.dispatchEvent(new Event('input',{bubbles:true}))
  control.dispatchEvent(new Event('change',{bubbles:true}))
  return true
}
function paintRange(input){
  const low=Number(input.min||0),high=Number(input.max||100)
  const fill=Math.max(0,Math.min(1,(input.valueAsNumber-low)/(high-low)))
  input.style.setProperty('--star-fill',(fill*100)+'%')
}
function precision(control,label){
  const previous=control.value
  const max=control.dataset.preciseMax||control.max
  const target=control.dataset.preciseMax?by('sec-scope-select')?.value:null
  sheet(label,`<label class="field">Exact value<input type="number" id="precise-number" inputmode="decimal" required
       min="${e(control.min)}" max="${e(max)}" step="${e(control.step||'1')}" value="${e(previous)}"></label>
    <div class="row mt">${btn('Decrease','less','minus')}${btn('Increase','more','plus')}</div>
    <p class="subcopy">From ${e(control.min)} to ${e(max)} in steps of ${e(control.step||'1')}.</p>
    <div class="footactions">${btn('Cancel','close')}${btn('Use value','value','check','primary')}</div>`,
    {focus:'#precise-number',kind:'narrow draft'})
  const field=by('precise-number')
  field.select()
  function apply() {
    if(!field.checkValidity()){field.focus();return}
    if(control.value!==previous||target!=null&&target!==by('sec-scope-select')?.value)
      return toast('The value or target changed while you were editing. Reopen the control.','error')
    if(control.dataset.preciseMax&&current()&&control.isConnected&&!control.matches(':disabled')&&
       field.valueAsNumber>Number(control.max)&&field.valueAsNumber<=Number(control.dataset.preciseMax))
      control.max=String(field.valueAsNumber)
    if(!putValue(control,field.value))return toast('This field is no longer editable.','error')
    dismiss()
  }
  field.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();apply()}}
  modal.querySelector('.sheetcontent').onclick=event=>{
    const option=event.target.closest('[data-star]')?.dataset.star
    if(!option||option==='close')return
    event.preventDefault();event.stopPropagation()
    if(option==='value')apply()
    else{if(option==='less')field.stepDown();else field.stepUp();field.dispatchEvent(new Event('input',{bubbles:true}))}
  }
}
function wireRanges(root) {
  const controls=[...root.querySelectorAll('input[type=range]')]
  if(root.matches?.('input[type=range]'))controls.unshift(root)
  for(const input of controls) {
    if(input.dataset.starSlider)continue
    input.dataset.starSlider='true'
    paintRange(input)
    const option=fieldNames[input.id]
    if(!option)continue
    const [label,outputId]=option,output=by(outputId)
    input.setAttribute('aria-label',label)
    if(!output)continue
    const trigger=document.createElement('button')
    trigger.className='star-value'
    trigger.type='button';trigger.setAttribute('aria-haspopup','dialog')
    output.before(trigger);trigger.append(output)
    const sync=()=>{
      paintRange(input)
      trigger.setAttribute('aria-label','Edit '+label.toLowerCase()+', '+output.textContent)
      trigger.disabled=input.disabled
    }
    new MutationObserver(sync).observe(output,{childList:true,subtree:true,characterData:true})
    new MutationObserver(sync).observe(input,{attributes:true,attributeFilter:['disabled','min','max']})
    trigger.onclick=event=>{
      event.preventDefault()
      if(!input.matches(':disabled'))precision(input,label)
    }
    sync()
  }
}
function colorPicker(input) {
  const label=input.getAttribute('aria-label')||'Interface color'
  const prior=input.value
  const colors=['#000000','#080808','#262626','#393939','#626262','#979797','#b5b5b5','#f3f3f3','#1965e6','#2878ff','#78aaff','#9dcaff','#58dca7','#edbd6e','#ff767b','#ffffff']
  const swatches=colors.map(c=>`<button class="color-option" type="button" style="--sample:${c}" data-value="${c}" aria-label="${c}"></button>`).join('')
  sheet(label,`<div class="color-picks">${swatches}</div><div class="field mt"><label for="hex-choice">Six-digit hex color</label>
    <div class="row"><input type="text" spellcheck="false" autocomplete="off" id="hex-choice" value="${e(prior)}" maxlength="7" pattern="#[0-9a-fA-F]{6}" required><span id="color-sample" aria-hidden="true"></span></div></div>
    <div class="footactions">${btn('Cancel','close')}${btn('Use color','use-color','check','primary')}</div>`,{kind:'narrow draft',focus:'#hex-choice'})
  const field=by('hex-choice')
  const update=()=>{
    const value=field.value.toLowerCase()
    if(/^#[a-f0-9]{6}$/.test(value))by('color-sample').style.backgroundColor=value
    for(const node of modal.querySelectorAll('.color-option'))node.setAttribute('aria-pressed',String(node.dataset.value===value))
  }
  const apply=()=>{
    if(!/^#[a-f0-9]{6}$/i.test(field.value)){toast('Enter # and exactly six hexadecimal characters.','error');field.focus();return}
    if(input.value!==prior || !putValue(input,field.value))return toast('This color changed. Reopen the current value.','error')
    dismiss()
  }
  field.oninput=update
  field.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();apply()}}
  for (const node of modal.querySelectorAll('.color-option'))node.onclick=()=>{field.value=node.dataset.value;update()}
  modal.querySelector('[data-star="use-color"]').onclick=event=>{event.preventDefault();event.stopPropagation();apply()}
  update()
}
const twoDigits=n=>String(n).padStart(2,'0')
function dateText(date){return date.getFullYear()+'-'+twoDigits(date.getMonth()+1)+'-'+twoDigits(date.getDate())}
function refreshDate() {
  const source=by('waf-ex-until'),trigger=by('star-expiry-trigger')
  if(source&&trigger) {
    trigger.textContent=source.value?source.value.replace('T',' '):'Choose date and time'
    trigger.disabled=source.disabled
  }
}
function datePicker(input) {
  const prior=input.value,initial=prior?new Date(prior):new Date()
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
  let chosen=new Date(initial.getFullYear(),initial.getMonth(),initial.getDate(),12)
  let month=new Date(chosen.getFullYear(),chosen.getMonth(),1,12)
  const monthFormat=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'})
  const dayFormat=new Intl.DateTimeFormat(undefined,{dateStyle:'full'})
  const weekdayFormat=new Intl.DateTimeFormat(undefined,{weekday:'short'})
  sheet('Exclusion expiry',`<div class="row">${btn('','previous-month','chevron-left','icon','aria-label="Previous month"')}<h3 id="star-month" aria-live="polite"></h3>${btn('','next-month','chevron-right','icon','aria-label="Next month"')}</div>
    <div class="date-grid" id="star-calendar" role="group" aria-labelledby="star-month"></div>
    <p id="star-selected-date" class="subcopy" aria-live="polite"></p>
    <div class="actions mt"><label class="field">Hour (0–23)<input id="star-hour" type="number" min="0" max="23" required value="${twoDigits(initial.getHours())}"></label>
    <label class="field">Minute (0–59)<input id="star-minute" type="number" min="0" max="59" required value="${twoDigits(initial.getMinutes())}"></label></div>
    <p class="subcopy">Local time · ${e(zone)}</p>
    <div class="footactions">${plain('Clear','clear-date','x')+btn('Cancel','close')+btn('Use expiry','apply-date','check','primary')}</div>`,
    {kind:'narrow draft',lead:'WAF · draft only'})
  function show(focus=false) {
    by('star-month').textContent=monthFormat.format(month)
    const days=Array.from({length:7},(_,i)=>'<span class="micro">'+e(weekdayFormat.format(new Date(2023,0,1+i)))+'</span>')
    const length=new Date(month.getFullYear(),month.getMonth()+1,0).getDate()
    const sel=dateText(chosen)
    const selectedMonth=chosen.getFullYear()===month.getFullYear() && chosen.getMonth()===month.getMonth()
    for(let i=0;i<month.getDay();i++)days.push('<span></span>')
    for(let i=1;i<=length;i++) {
      const d=new Date(month.getFullYear(),month.getMonth(),i,12)
      const selected=sel===dateText(d)
      days.push(`<button type="button" class="day" data-day="${i}" aria-pressed="${selected}" aria-label="${e(dayFormat.format(d))}"
        tabindex="${selected||i===1&&!selectedMonth?0:-1}">${i}</button>`)
    }
    by('star-calendar').innerHTML=days.join('')
    by('star-selected-date').textContent='Selected · '+dayFormat.format(chosen)
    if(focus)by('star-calendar').querySelector('[tabindex="0"]')?.focus()
  }
  function choose(day) {
    chosen=new Date(month.getFullYear(),month.getMonth(),day,12)
    month=new Date(chosen.getFullYear(),chosen.getMonth(),1,12)
    show(true)
  }
  function apply(value) {
    if(input.value!==prior || !putValue(input,value))return toast('The exclusion changed. Reopen this date before editing.','error')
    refreshDate();dismiss()
  }
  by('star-calendar').onkeydown=event=>{
    const day=Number(event.target.dataset.day)
    const steps={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7}
    if(!day||!Object.hasOwn(steps,event.key))return
    event.preventDefault();choose(day+steps[event.key])
  }
  modal.querySelector('.sheetcontent').onclick=event=>{
    const button=event.target.closest('button')
    if(!button||button.dataset.star==='close')return
    event.preventDefault();event.stopPropagation()
    if(button.dataset.day)return choose(Number(button.dataset.day))
    const action=button.dataset.star
    if(action==='clear-date')return apply('')
    if(action==='apply-date'){
      const hour=by('star-hour'),minute=by('star-minute')
      if(!hour.checkValidity()||!minute.checkValidity())return
      const iso=dateText(chosen)+'T'+twoDigits(hour.valueAsNumber)+':'+twoDigits(minute.valueAsNumber)
      const date=new Date(iso)
      if(!Number.isFinite(date.getTime())||date.getHours()!==hour.valueAsNumber || dateText(date)!==dateText(chosen))return toast('Choose a valid local time, taking daylight saving into account.','error')
      return apply(iso)
    }
    month.setMonth(month.getMonth()+(action==='next-month'?1:-1))
    show()
  }
  show(true)
}
function installDate() {
  const input=by('waf-ex-until')
  if(!input)return
  const trigger=document.createElement('button')
  trigger.id='star-expiry-trigger';trigger.type='button';trigger.className='iv-button'
  trigger.setAttribute('aria-haspopup','dialog')
  input.after(trigger);input.hidden=true
  trigger.onclick=event=>{event.preventDefault();datePicker(input)}
  new MutationObserver(refreshDate).observe(input,{attributes:true,attributeFilter:['disabled']})
  input.addEventListener('change',refreshDate)
  refreshDate()
}
// Keep the authored native base-select when supported. The keyboard fallback
// uses the same option elements as its source, including disabled optgroups.
function selectFallback() {
  document.addEventListener('pointerdown',event=>{
    if(event.target.closest?.('select:not([multiple]):not([size]):enabled'))window.ivCloseUserMenu?.()
  },true)
  if(CSS.supports('appearance','base-select') && CSS.supports('selector(select::picker(select))'))return
  let currentList=null,menu=null,query='',lastKey=0
  function close(restore=false) {
    const trigger=currentList
    if(!trigger)return
    trigger.removeAttribute('aria-controls');trigger.setAttribute('aria-expanded','false')
    menu?.remove();menu=currentList=null
    if(restore&&trigger.isConnected)trigger.focus({preventScroll:true})
  }
  function place() {
    if(!currentList)return
    if(!currentList.isConnected||!currentList.getClientRects().length||currentList.disabled)return close()
    const box=currentList.getBoundingClientRect(), below=innerHeight-box.bottom-20,above=box.top-20
    const up=below<Math.min(300,menu.scrollHeight)&&above>below
    if(Math.max(above,below)<44)return close()
    const width=Math.min(innerWidth-24,Math.max(190,box.width))
    Object.assign(menu.style,{width:width+'px',maxHeight:Math.min(360,up?above:below)+'px',
      left:Math.max(12,Math.min(box.left,innerWidth-width-12))+'px'})
    menu.style.top=(up?box.top-8-menu.offsetHeight:box.bottom+8)+'px'
  }
  function open(select) {
    close();query='' ;lastKey=0;window.ivCloseUserMenu?.()
    currentList=select;menu=document.createElement('div')
    menu.className='star-options';menu.id='star-options';menu.setAttribute('role','listbox')
    menu.setAttribute('aria-label',select.getAttribute('aria-label')||select.labels?.[0]?.innerText?.split('\n')[0]||'Available options')
    const items=[...select.options].filter(option=>!option.hidden).map(option=>{
      const group=option.parentElement
      if(group?.tagName==='OPTGROUP' && ![...menu.querySelectorAll('[data-group]')].some(node=>node.dataset.group===group.label)){
        const caption=document.createElement('span');caption.className='star-option-group';caption.dataset.group=group.label;caption.textContent=group.label;menu.append(caption)
      }
      const button=document.createElement('button')
      button.type='button';button.setAttribute('role','option')
      button.setAttribute('aria-selected',String(option.selected))
      button.textContent=option.label;button.disabled=option.matches(':disabled')
      button.onclick=()=>{
        if(select.isConnected&&!select.matches(':disabled')&&option.isConnected&&!button.disabled&&option.index!==select.selectedIndex) {
          select.selectedIndex=option.index
          select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))
        }
        close(true)
      }
      menu.append(button)
      return button
    })
    const enabled=items.filter(el=>!el.disabled)
    if(!enabled.length){menu.append('No available options');menu.tabIndex=0}
    select.setAttribute('aria-expanded','true');select.setAttribute('aria-controls',menu.id)
    ;(select.closest('dialog[open]')||document.body).append(menu)
    menu.onkeydown=event=>{
      const i=Math.max(0,enabled.indexOf(document.activeElement))
      const positions={ArrowDown:Math.min(enabled.length-1,i+1),ArrowUp:Math.max(0,i-1),Home:0,End:enabled.length-1}
      if(event.key==='Tab'){close(true);return}
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);return}
      let index=positions[event.key]
      if(event.key.length===1&&event.key!==' '&&!event.ctrlKey&&!event.metaKey) {
        const now=Date.now();query=(now-lastKey>700?'':query)+event.key.toLowerCase();lastKey=now
        index=enabled.findIndex(b=>b.textContent.trim().toLowerCase().startsWith(query))
      }
      if(Number.isInteger(index)){event.preventDefault();enabled[index]?.focus()}
    }
    place()
    ;(enabled.find(o=>o.getAttribute('aria-selected')==='true')||enabled[0]||menu)?.focus({preventScroll:true})
    menu?.querySelector(':focus')?.scrollIntoView({block:'nearest'})
  }
  document.addEventListener('pointerdown',event=>{
    const target=event.target
    if(menu?.contains(target))return
    const select=target.closest('select:not([multiple]):not([size]):enabled')
    if(!select)return close()
    event.preventDefault()
    if(currentList===select)return close(true)
    open(select)
  },true)
  document.addEventListener('keydown',event=>{
    if(!event.target.matches('select:not([multiple]):not([size]):enabled')||!['Enter',' ','ArrowDown','ArrowUp'].includes(event.key))return
    event.preventDefault();open(event.target)
  },true)
  document.addEventListener('focusin',event=>{if(currentList && event.target!==currentList && !menu?.contains(event.target))close()})
  window.addEventListener('resize',place)
  document.addEventListener('scroll',event=>{if(!menu?.contains(event.target))place()},true)
  window.addEventListener('infraveil:workspace-stale',()=>close())
  new MutationObserver(()=>{if(currentList&&!currentList.getClientRects().length)close()}).observe(page,{subtree:true,attributes:true,attributeFilter:['hidden','class']})
}
function installControls(){
  // Some inherited templates render a caption immediately before an input.
  // Bind only unclaimed adjacent labels. Never override an existing ARIA name.
  for(const field of document.querySelectorAll('#view-security :is(input,textarea,select)[id]')){
    const label=field.previousElementSibling
    if(label?.tagName==='LABEL' && !label.htmlFor && !label.control && !field.labels?.length &&
       !field.hasAttribute('aria-labelledby') && !field.hasAttribute('aria-label'))label.htmlFor=field.id
  }
  const setup=by('ra-advanced-details')?.querySelector('a[aria-disabled=true]:not([href])')
  if(setup && !setup.querySelector('.star-source-note')){
    const reason=document.createElement('span')
    reason.className='star-source-note'
    reason.textContent='Unavailable on this private host'
    setup.append(reason)
  }
  wireRanges(document);installDate();selectFallback()
  new MutationObserver(changes=>{
    for (const change of changes)for(const node of change.addedNodes)if(node.nodeType===1 && (node.matches('input[type=range]')||node.querySelector('input[type=range]')))wireRanges(node)
  }).observe(page,{childList:true,subtree:true})
  document.addEventListener('click',event=>{
    const input=event.target.closest('input[type=color]:enabled')
    if(!input||modal.open)return
    event.preventDefault();event.stopPropagation()
    colorPicker(input)
  },true)
  document.addEventListener('input',event=>{
    if(event.target.matches('input[type=range]'))paintRange(event.target)
    const error=event.target.dataset?.starInvalid
    if(error&&event.target.validity?.valid) {
      by(error)?.remove()
      event.target.removeAttribute('aria-invalid')
      event.target.setAttribute('aria-describedby',(event.target.getAttribute('aria-describedby')||'').split(' ').filter(id=>id!==error).join(' '))
      delete event.target.dataset.starInvalid
    }
  },true)
  let firstInvalid=null,errorSeq=0
  document.addEventListener('invalid',event=>{
    const field=event.target
    if(!field.getClientRects().length||!field.validationMessage)return
    event.preventDefault()
    let hint=by(field.dataset.starInvalid)
    if(!hint) {
      hint=document.createElement('small');hint.id='star-field-error-'+(++errorSeq)
      hint.className='star-invalid';hint.setAttribute('role','alert')
      field.after(hint)
      field.dataset.starInvalid=hint.id
      field.setAttribute('aria-describedby',[field.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '))
    }
    const protection=field.form?.id==='protection-draft-form'
    hint.textContent=protection&&field.name==='name'&&(!field.value.trim()||field.validity.patternMismatch)
      ? 'Enter a policy name with at least one non-space character.'
      : protection&&field.name==='threshold'?'Enter a whole number from 1 to 1000.':field.validationMessage
    field.setAttribute('aria-invalid','true')
    if(!firstInvalid){firstInvalid=field;queueMicrotask(()=>{firstInvalid?.focus();firstInvalid=null})}
  },true)
}

// lessons
// Fixed targets and copy only. A step may listen for an interaction with a
// real control. The guide never clicks a submit, approval or access button.
// Each step names a heading, prioritized targets, instruction, optional event
// or fallback, and an optional navigation tab within the same page.
const rawSettings=()=>by('view-editor')?.dataset.deskEditor==='advanced'
const guidedSettings=()=>!!by('runtime-wizard')?.getClientRects().length
const exploreLessons=[
  {id:'overview',group:'Apps and servers',name:'Apps',keywords:'home health focus search filter inventory',steps:[
    ['See what needs attention','#star-alerts, #star-workloads, #star-empty','Check the app and server on an alert. A single route can fail while the app still runs.'],
    ['Find an app','#star-workloads [data-star="filter"], #star-list, #star-empty','Open Filter and search by app or server. The count above the list tells you how many apps are shown.','click'],
    ['Read the app row','#star-list .workrow, #star-list, #star-empty','Check the app and gateway ports. Open a row to see services, logs and controls.'],
    ['Find notifications','#iv-issue-indicator, #star-heading','Open the bell to see recent issues. Check each app and the time before acting. Close notifications to continue.'],
    ['Keep an app in view','#choose-workload, #star-focus [data-star="pick-workload"], #star-heading','Choose an app to filter related pages in Browse. Clear focus to return to the fleet.']
  ]},
  {id:'fleet-summary',view:'overview',group:'Apps and servers',name:'Fleet summary',keywords:'health totals apps servers activity counts',steps:[
    ['Find the fleet totals','#home-breakdown>summary, #star-heading','Open Health totals, or search Browse for Fleet summary. Counts cover the fleet even when the app list is filtered.','click'],
    ['Inspect the report','#home-breakdown [data-star="fleet-summary"], #home-breakdown>summary, #star-heading','Open All apps and servers for the report time and five minutes of activity. Unconfirmed means a current report is missing.'],
    ['Follow a problem','#star-alerts, #star-workloads, #star-empty','Select a count for the related list. Check the affected app, its server and the latest request before taking action.']
  ]},
  {id:'app',view:'overview',contextOnly:true,name:'App details',steps:[
    ['Check the latest report','#star-lens .incident-place, #star-detail-title','Read the server name and time. The app port is local. Use its gateway port for traffic rules.'],
    ['Inspect services','#star-lens .app-services>summary, #star-lens .app-daily, #star-detail-title','Open Services and routes. A worker can fail while the API is still responding.'],
    ['Read the logs','#star-lens [data-star="go:app-logs"], #star-lens .app-daily','Use App logs for application output. More also has runtime logs and a record of what Infraveil sends.'],
    ['Review actions','#star-lens .incident-next, #star-lens .app-daily','Restart interrupts every managed service in this app. Diagnose requests a process report. A new request verifies the route.'],
    ['Settings and releases','#star-lens .app-links, #star-detail-title','Configure changes how the app runs. Change source through MCP and review the release before deploying.']
  ]},
  {id:'incident',view:'overview',contextOnly:true,name:'Investigate a request',steps:[
    ['Read the failure','#incident-now-heading, #star-lens .incident-now','Check the app, server, method, path and time. A healthy process can still return a failing response.'],
    ['Find the original evidence','#star-lens .incident-disclosure>summary, #star-lens .incident-next','Open the history for the request, nearby changes and output. Timing alone cannot prove the cause.','click'],
    ['Choose a safe response','#star-lens .incident-next, #star-detail-title',()=>ws.context.synthetic?'Try Diagnose or Simulate restart. The entire exercise stays in this tab.':'Check App logs first. If available, Diagnose asks for a process report. Restart interrupts all managed services in the app.'],
    ['Verify the same route','#star-lens .workload-restart, #star-lens .incident-now','Check the server result, then look for a later request to the same route. An accepted restart alone cannot prove recovery.']
  ]},
  {id:'deployments',group:'Apps and servers',name:'Manage apps',keywords:'add attach upload bulk filter select start stop restart',steps:[
    ['Find the correct assignment','#view-deployments input[type="search"], #view-deployments .ns-title','Find a workload by name. Check its server and current health before opening its actions.','change'],
    ['Review how the app runs','#view-deployments .desk-name, #view-deployments .ns-title','Open an app for its services and ports. A server-managed service remains under its own process manager.'],
    ['Choose the scope','#workload-select-all, #view-deployments .ns-title','A filter only narrows the list. Checked rows select apps for group actions. Review every target before confirming.'],
    ['Add or observe an app','#view-deployments .ns-inventory-panel, #view-deployments .ns-title',()=>ws.context.demo?'This demo uses supplied apps. A private workspace can add managed code or observe a service already on a server.':'Add app lets an authorized operator prepare a managed app or observe an existing service. Check capacity first.']
  ]},
  {id:'editor',group:'Apps and servers',name:'App settings',keywords:'configure contract json source port health service environment start install',steps:[
    ['Check the app and traffic path','#runtime-wizard .setup-target, #contract-wiring-path, #editor-target-node, #contract-wiring-return, #contract-wiring',()=>rawSettings()?
      'Check the app name. Return to application wiring shows its services and ports. An assigned port still needs a listening report.':
      guidedSettings()?'Check the app name. Review the service, startup command and ports before applying a draft.':
      'Compare the selected services with their routes and ports. Assigned means reserved. Look for a listening report.'],
    ['Review how the app starts','#runtime-wiz-step, #contract-wiring .iv-wiring-actions, #source-code-editor, #contract-wiring-return, #contract-wiring',()=>rawSettings()?
      'Find the services, commands, ports and health checks in the settings. A valid draft still needs verification on the server.':
      guidedSettings()?'Use Next and Back to inspect each choice. Check the startup command and which paths need to persist between releases.':
      'Configure application opens services, startup commands, health checks, routes and persistence. Review changes before applying.'],
    ['Separate settings from code','#runtime-wizard .runtime-wiz-advanced, #ns-editor-update-help, #contract-wiring-return, #demo-contract-limit, #contract-wiring','Edit JSON changes app settings. Use MCP to change application files. A local draft has no effect on the running release.'],
    ['Review the effect','#runtime-wiz-actions, #contract-wiring .iv-wiring-actions, #demo-contract-limit, #editor-save-deploy-btn, #contract-wiring',()=>ws.context.demo?'Validate draft checks the settings in this tab. It cannot deploy to a server.':'Save and deploy can interrupt requests. Check the app and server again at review, then verify the new version and a fresh request.']
  ]},
  {id:'launcher',group:'Apps and servers',name:'Servers',keywords:'connect add inventory Linux reboot maintenance restart disconnect',steps:[
    ['Find your server','#view-launcher input[type="search"], #launcher-host-grid','Search by name. A registered server may still be waiting for its first connection.','change'],
    ['Inspect assigned apps','#launcher-host-grid .iv-server-name, #launcher-host-grid','Open the server name to see the apps and the latest report. Losing contact leaves their current state uncertain.'],
    ['Review maintenance','#launcher-host-grid [aria-label^="More server"], #launcher-host-grid','Review the affected apps before any maintenance. Restarting a server connection can interrupt every app it manages.'],
    ['Connect only when needed','#ns-new-server, #connect-server, #launcher-host-grid',()=>ws.context.synthetic?'Server setup is simulated here. No installation is needed.':'Use Add server for a new machine. Use its connection instructions on the intended Linux server.']
  ]},
  {id:'server',view:'overview',contextOnly:true,name:'Server details',steps:[
    ['Check the last report','#star-detail-title','Check the server name and report time. If contact is lost, apps may still be running.'],
    ['Find affected apps','#star-lens .panel .sect, #star-detail-title','Open a named app to check its own services and requests. The list may cover only part of the server.'],
    ['Check available actions','#star-lens .app-maintenance>summary, #star-lens [data-star="go:capacity-audit"], #star-detail-title','Use Capacity for headroom. Review the app list before restarting a connection or draining a server.']
  ]},
  {id:'map',group:'Apps and servers',name:'Fleet map',keywords:'topology hosts relationships',steps:[
    ['Find a server or app','#iv-fleet-search, #star-map-viewport','Search by name. Follow the connections between servers and their assigned apps.','change'],
    ['Inspect the assignment','#iv-fleet-fit, #star-map-viewport','Use Fit to see the group again. Select an app to inspect it without moving it.']
  ]},
  {id:'rollout',group:'Apps and servers',name:'Placement and startup order',keywords:'priority sequence drain rebalance assignment delays',steps:[
    ['Check placement defaults','#view-rollout [data-ns-placement="1"], #rollout-reading','Inspect server limits, preferred region and required labels. Placement settings determine eligibility.','click'],
    ['Review server priority','#view-rollout [data-ns-placement="2"], #rollout-reading','Open Server priority to compare eligible hosts. Review the current load before moving an app.','click'],
    ['Check assignments','#view-rollout [data-ns-placement="3"], #rollout-reading','Open App assignment and match each app to its intended server. Reassignment does not migrate stored data.','click'],
    ['Inspect startup order','#view-rollout .order-settings>summary, #rollout-reading','Open Change startup order. Load the current sequence and choose Servers or Workloads to inspect positions and delays.'],
    ['Review the impact','#order-state, #rollout-step-3, #rollout-step-2, #rollout-step-1, #rollout-reading','Review the selected sequence or assignment before saving. Confirm changes afterward in the receiving server’s app list.']
  ]},
  {id:'capacity-audit',group:'Apps and servers',name:'Capacity report',keywords:'CPU memory disk burst safe limits forecast headroom',steps:[
    ['Find a current server report','#capacity-audit-filter, #capacity-result','Filter servers by report availability. Check the age before planning a new app.','change'],
    ['Compare headroom','#capacity-audit-sort, #capacity-guidance','Change the sort to compare available estimates. Check CPU, memory and storage constraints for the selected server.','change'],
    ['Find the governing limit','#capacity-audit-list, #capacity-guidance','A forecast is an estimate. A lower placement limit or workspace allowance can prevent another assignment.'],
    ['Refresh deliberately','#capacity-inventory, #capacity-result','Refresh reports reads existing results. Running an audit asks the selected server for a new diagnostic.']
  ]},
  {id:'protected-workloads',group:'Apps and servers',name:'Protected workloads',keywords:'VM virtual machine isolation KVM host quarantine freeze restore',steps:by('starter-boundary')?[
    ['Choose the starter','#sb-list button, #sb-state','Select your starter on its assigned Linux server. This report describes that process separately from a virtual machine.','click'],
    ['Check the latest observation','#sb-detail, #sb-state','Compare the server, process status and approved version. Awaiting report means the current boundary is unconfirmed.'],
    ['Inspect the host evidence','#sb-proof .sb-inspect summary, #sb-reason, #sb-detail','When available, inspect the read-only check for the named server. The starter still shares its server’s Linux kernel.'],
    ['Read the gateway checks','#sb-routes-label, #sb-refresh','Refresh for the latest report. The supplied starter checks safe reads and uses OPTIONS for operations that could change data.']
  ]:[
    ['Check the workload and host','#pw-workloads button, #pw-scope, #pw-empty, #pw-setup',()=>ws.context.demo?'VM controls are simulated here. Pick an example to inspect the boundary.':'Choose a workload and check the host. A real guest requires compatible capacity and host-owner approval.','click'],
    ['Read the boundary','#view-protected-workloads .pw-contract>summary, #pw-workload-name, #pw-setup','Check the release and isolation details. Normal app processes share their server’s kernel.'],
    ['Understand containment','#pw-quarantine, #pw-freeze, #pw-setup','Quarantine restricts networking. Freeze pauses the workload. Both can interrupt customers.'],
    ['Follow restoration','#pw-restore, #pw-setup',()=>ws.context.demo?'Request host review and follow the simulated host decision. No real workload is restored.':'A restoration request still needs a host decision. Return to action history and confirm the workload state.']
  ]},
  {id:'updates',group:'Releases and recovery',name:'Releases',keywords:'deploy app version rollback roll back release guide',steps:[
    ['Compare versions','#ns-release-list, #ns-release-meta','Find an app and server. Compare the running version with the proposed change. An unconfirmed version still needs a report.'],
    ['Choose the change','#ns-release-list [data-star^="release-app:"], #ns-release-list, #ns-release-meta',()=>ws.context.demo?'Review the sample versions. The demo cannot deploy your code or roll back a server.':'Deploy uses the saved source. Roll back restores an available prior release on the same server. Saved source and databases stay unchanged.'],
    ['Check approvals','#ns-open-approvals, #ns-release-pending, #ns-release-list','Review any waiting changes for the named app and server. Only the owner can sign a release.'],
    ['Verify the result','#ns-release-refresh','Refresh and compare the reported version, then open the app to check its services and a new request.']
  ]},
  {id:'trust-receipts',group:'Releases and recovery',name:'Activity',keywords:'history reports approval result command status',steps:[
    ['Find an action','#ns-activity-title, #trust-receipt-list','Match the app, server and time. An earlier failed setup can coexist with a later healthy app.'],
    ['Inspect the result','#trust-receipt-list summary, #trust-receipt-list, #ns-activity-title','Open a record to see the original outcome. A request can wait, fail or remain unconfirmed.','click'],
    ['Check the app afterward','#trust-receipt-list, #ns-activity-title','A completed restart still needs a new request. Open the app to verify the affected route.']
  ]},
  {id:'review',view:'trust-receipts',needs:'release.manage',group:'Releases and recovery',name:'Release review',keywords:'sign trust console batch watch auto approvals',steps:[
    ['Is a decision needed?','#ra-checking, #ra-approve-all-title, #ns-review-pending','Wait for the latest list. If it is empty, continue to the app. Otherwise check each change and the server it affects.'],
    ['Review what is waiting','#ra-pending .ns-change summary, #ra-pending',()=>ws.context.synthetic?'Sample approval stays in the guided example. It never signs or installs a release.':'Open a change, then review waiting changes in Trust Console on the computer with your key. Signing permits that release to run.'],
    ['Understand future approvals','#ra-how-title, #ra-pending','Watch waits for new decisions. Auto can sign future changes across the workspace. Reading instructions here never changes your policy.'],
    ['Refresh after approval','#ra-refresh, #ra-continue','Check that the change cleared, then verify the running version. If refused, review the operation and reason before retrying.']
  ]},
  {id:'setup',view:'trust-receipts',needs:'release.manage',group:'Releases and recovery',name:'Connect a server',keywords:'Linux setup trust console enrollment install',steps:[
    ['Confirm the server','#setup-target-server, #ns-server-setup>summary, #ns-server-setup',()=>ws.context.synthetic?'This is an example. A connected evaluation uses your own test server.':'Choose the intended Linux server. If it is already connected, check its apps instead of reinstalling.'],
    ['Keep setup private','#trust-console-download-status, #ns-server-setup>summary',()=>ws.context.synthetic?'The sample has no setup command to run. Use a connected evaluation to try your own test server.':'Run the one-use command only on the selected server. Keep your signing key private and check the connection here.'],
    ['Verify a running app','#ns-server-setup, #view-trust-receipts [data-star="operations-tab:setup"]','A connected server can still have an unhealthy app. Review required releases, then check an actual response.']
  ]},
  {id:'incidents',group:'Releases and recovery',name:'Incidents',keywords:'alerts failed 503 diagnosis restart health',steps:[
    ['Find the affected request','#star-incident-list .alertbar, #incident-list, #view-incidents [data-ns-incident="open"]','Start with the app, route and time. Check whether the service failed, the gateway refused a request, or the report is delayed.'],
    ['Check other activity','#view-incidents [data-ns-incident="contained"]','Open Other activity for observed counts and policy events. A busy minute by itself does not establish an outage.','click'],
    ['Follow a failure','#view-incidents [data-ns-incident="open"]','Open alerts and choose Investigate on an affected route. Check logs and a later response before calling it recovered.']
  ]},
  {id:'status-page',group:'Releases and recovery',name:'Status page',keywords:'public link share labels rotate revoke',steps:[
    ['Preview what visitors see','#ns-share-preview','Review public health and update time. This uses received service reports. An HTTPS monitor observes a separate external request.'],
    ['Choose public names','#ns-share-title, #ns-share-components, #ns-sharing-status','Include only the services you want to show. Use names visitors recognize. Keep internal hosts and addresses private.'],
    ['Control sharing','#status-link-card, #ns-sharing-status',()=>ws.context.demo?'Preview only. Changing labels here does not publish a page.':'Generating a link makes this page readable without sign-in. Rotate replaces the old link. Disable stops sharing.']
  ]},
  {id:'app-logs',group:'Logs and requests',name:'App logs',keywords:'stdout stderr application output errors service',steps:[
    ['Choose a service','#app-log-service-filter, #app-filters','Select the service that handled the request. Use the app’s own output to understand what went wrong.','change'],
    ['Separate output streams','#app-log-stream-filter','Try stderr for error output or stdout for regular messages. A service can write ordinary messages to either one.','change'],
    ['Find a specific message','#app-log-search','Search for a route or message. Change severity or the time window if there are no matching entries.','change'],
    ['Inspect nearby output','#app-log-feed, #app-log-summary-bar','Expand a line and compare its time with the request. Group repeats to see how often it appeared.']
  ]},
  {id:'network',group:'Logs and requests',name:'Requests',keywords:'trace path latency HTTP gateway traffic errors',steps:[
    ['Read the traffic window','#gt-volume','Compare received totals and errors. Missing minutes are unknown. The examples below may cover only part of the traffic.'],
    ['Narrow the list','#network-focus-filter','Try 5xx errors or a reported test source. Filters narrow the examples while totals keep the full window.','change'],
    ['Find an affected path','#network-search','Search by method or path. Open a route group to see its individual responses.','change'],
    ['Inspect one request','#network-feed .gt-row, #network-feed, #gt-saved-title','Check the app, time and status. Expand Request details only if you need the retained fields or the request ID.']
  ]},
  {id:'console',group:'Logs and requests',name:'Runtime logs',keywords:'server agent launcher maintenance',steps:[
    ['Find operating events','#console-level-filter, #console-filters','Choose a level. Runtime logs show the software supervising apps. Use App logs for output written by your code.','change'],
    ['Trace a restart','#console-search','Search for a service or restart message and compare the time with Activity.','change'],
    ['Inspect the report','#console-feed, #console-summary-bar','Check for a later startup or refusal. Missing reports can leave gaps. Verify the route on the app.']
  ]},
  {id:'internal-network',group:'Logs and requests',name:'What we send',keywords:'outbound agent launcher headers export inspect redaction privacy',steps:[
    ['Choose what to inspect','#outbound-intro, #internal-network-filters','Check the scope. An app view shows its own calls. Use fleet or server scope to include server-wide calls.'],
    ['Filter received exchanges','#internal-network-method-filter, #internal-network-search','Choose a method or search by path. Expand a row for its destination, timing, result and available redacted fields.','change'],
    ['Understand the limits','#outbound-intro summary, #internal-network-feed','Routine calls can be sampled. Private local inspection files on supported servers can include attempts that never reached Infraveil.'],
    ['Keep a redacted copy','#outbound-download, #outbound-intro, #internal-network-feed',()=>allowed('exports.read')?'Review the scope before downloading. The export includes received calls and runtime events. Redacted fields remain withheld.':'Your access lets you inspect available records. Ask a workspace owner for an export.']
  ]},
  {id:'gateway-routes',group:'Logs and requests',name:'Routes',keywords:'discovery endpoints API gateway prefixes services',steps:[
    ['Trace a gateway path','#gateway-route-search','Search by app, service or path. A catch-all can forward many app endpoints through one gateway rule.','change'],
    ['Inspect coverage','#gateway-route-list [data-star="route-review"], #gateway-route-list','Choose Review endpoints. Compare gateway rules with saved source when available, or add missing methods and paths for this tab. No requests are sent to the app.'],
    ['Check the listener','#view-gateway-routes .ns-more>summary, #gateway-route-list','Open Route coverage and ports. The gateway applies traffic policy. A direct app port bypasses that path.'],
    ['Keep checks deliberate','#gateway-route-list [data-star="test-endpoints"], #gateway-route-list','Trace Path opens retained requests. Test endpoints reviews eligible reads separately. Starting a test requires a separate decision.']
  ]},
  {id:'api-reference',demo:true,group:'Logs and requests',name:'Starter endpoints',keywords:'sample API reference curl GET',steps:[
    ['Inspect the supplied API','#starter-title, #view-api-reference h3','Match the method and path. Examples describe this starter only.'],
    ['Separate history from a test','#evaluation-gateway-probe, #view-api-reference h3',()=>ws.context.synthetic?'This sample shows example requests only. No server is connected.':'The terminal command sends a request on the selected server. Request history reads responses already reported.']
  ]},
  {id:'security',group:'Protect traffic',name:'Security policies',keywords:'scope app inherit',section:'policy',steps:[
    ['Check who is affected','#policy-controls, #sec-tab-policy, #policy-back','Workspace defaults apply to apps that inherit them. Focus an app to inspect its effective settings and overrides.'],
    ['Choose a protection','#sec-tab-ratelimit, #policy-back','Open Rate limiting. The saved rule and the report from the app tell you whether it took effect.','click'],
    ['Check the rule','#rate-result, #sec-tab-ratelimit, #policy-current',()=>ws.context.synthetic?'Try the practice limit here. Simulated results never change live traffic.':
      by('sec-scope-select')?.value==='global'?'Compare confirmed apps with those using this default. Select an app to review a different or missing result.':
      'Find the app, server and source of the rule. Restoring inheritance removes all gateway overrides for this app.',null,'ratelimit'],
    ['Return to protections','#policy-back, #sec-tab-policy','Choose All protections to compare the firewall, country rules and decoys. Use Topics for a walkthrough of each.',null,'ratelimit']
  ]},
  {id:'limits',view:'security',section:'ratelimit',group:'Protect traffic',name:'Rate limiting',keywords:'requests per minute burst throttle IP 429',steps:[
    ['Check which rule is active','#rate-result',()=>ws.context.synthetic?'This is a practice rule. You can simulate a burst without sending requests.':'Compare saved settings with the latest report. Monitoring counts requests. An active limit can reject them.'],
    ['Compare the budget and burst','#sec-rl-rpm','Check requests per minute per IP. Burst controls how many can pass at once. An app can inherit both values.'],
    ['Choose how to handle excess','#sec-rl-enforcement','Observe counts excess requests. Enforce can reject them with HTTP 429. Off does neither.'],
    ['Check exceptions','#sec-rate-advanced>summary, #sec-rl-exempt-paths, #sec-rl-burst','Review excluded paths, bypass addresses and the burst multiplier. Check temporary blocks separately.'],
    ['Review before saving','#sec-save-btn, #rate-result',()=>ws.context.synthetic?'Simulate the rule to see what a burst would do. It does not affect live traffic.':'Review the scope. Save only when ready, then use Check now to see whether the gateway applied the rule.']
  ]},
  {id:'firewall',view:'security',section:'firewall',group:'Protect traffic',name:'Firewall and addresses',keywords:'WAF web application firewall IP allow block body inspection',steps:[
    ['Check the enforcement mode','#sec-waf-mode, #sec-waf-enabled','Simulation records what would match. Enforce can change live requests. Check whether this app inherits the rule.'],
    ['Set inspection limits','#sec-panel-firewall details>summary, #sec-waf-threshold','Open Policy details to inspect the threshold, body limit and action when a request cannot be inspected.'],
    ['Follow a custom rule','#waf-path-heading, #waf-rule-search','Inspect its field, condition, method and priority. Compare recording a match with blocking or rate limiting a request.'],
    ['Check who is exempt','#sec-stat-whitelisted, #waf-exclusions-list, #sec-panel-firewall','Review exclusions and address lists before saving. A broad exception can let unintended traffic through.']
  ]},
  {id:'geo',view:'security',section:'geo',group:'Protect traffic',name:'Country rules',keywords:'geography geo blocking regions countries allow list',steps:[
    ['Check the direction','#sec-geo-mode','An allowlist permits selected countries. A blocklist rejects selected countries. Check the mode before choosing any.'],
    ['Review the countries','#sec-geo-country-list','Compare the current selection with where customers connect from. IP location may differ from a person’s location.'],
    ['Inspect reported matches','#sec-geo-breakdown, #sec-geo-country-list','After an approved change, review gateway events and test expected access. Missing reports leave the effect unknown.']
  ]},
  {id:'honeypot',view:'security',section:'honeypot',group:'Protect traffic',name:'Honeypots',keywords:'decoy trap quarantine hit delay',steps:[
    ['Check the trap paths','#sec-hp-routes, #sec-hp-enabled','Compare each method and path with your app routes. Avoid paths that serve real users.'],
    ['Inspect the response','#sec-hp-act-log, #sec-hp-act-deceive, #sec-panel-honeypot','Check whether hits are logged, blocked, delayed or answered with a decoy. Keep real credentials out of example replies.'],
    ['Review trap activity','#trap-window, #trap-activity','Choose a time window. Open a retained example when available to compare hits with real requests.','change'],
    ['Check scope before changing it','#sec-hp-inherit, #sec-hp-enabled','Restoring inheritance replaces the app’s whole gateway policy. Reset endpoints affects the trap draft only.']
  ]},
  {id:'groups',view:'security',section:'policy',group:'Protect traffic',name:'Shared rules',keywords:'groups overrides targets policies',steps:[
    ['Open shared protection policies','#gateway-groups>summary, #sec-tab-policy','Review one set of rules across selected apps or servers. A more specific app override may still apply.','click'],
    ['Review group membership','#gg-kind, #gateway-groups>summary',()=>by('gateway-groups')?.open?'Choose the target type and check the app or server names. A server group follows the apps assigned to those servers.':'Open shared policies to see which apps or servers use a common rule.'],
    ['Preview before applying','#gg-preview, #gateway-groups>summary','Preview the proposed settings and affected targets. Applying them is a separate decision.']
  ]},
  {id:'traffic',view:'security',section:'overview',group:'Protect traffic',name:'Traffic analytics',keywords:'pressure baseline spikes denial assessment DDoS',steps:[
    ['Check the assessment window','#ga-heading, #gateway-assessment','Look at the reported minutes and service effects. A missing baseline cannot show whether the volume is unusual.'],
    ['Compare signals','#ga-explanation>summary, #ga-findings, #ga-heading','Open the score explanation to separate traffic growth, enforcement and service impact. A signal alone cannot tell you the cause.'],
    ['Inspect a minute','#sec-traffic-chart .protection-minute, #sec-traffic-chart, #gateway-assessment','Select a reported minute for its saved examples. The longer activity window can include requests outside the assessment.','click'],
    ['Check coverage','#gateway-minute-evidence, #sec-top-threats, #sec-traffic-chart','Retained events can be a subset of the count. Check the selected time and app before changing a rule.']
  ]},
  {id:'events',view:'security',section:'events',group:'Protect traffic',name:'Security event log',keywords:'policy enforcement',steps:[
    ['Filter by event','#sec-events-filter','Choose an event type to narrow the received activity. A filter changes what you see, never the rule.','change'],
    ['Compare time and target','#sec-events-feed, #sec-events-filter','Match a policy action to its app, time and request. Check the route response before assuming a service outage.']
  ]},
  {id:'pipelines',group:'Pipelines',name:'Pipeline builder',keywords:'workflow order scope request response stacks',section:'builder',steps:[
    ['Choose a pipeline','#pb-stack, #pb-read-again, #pipeline-actions','Compare its name, order and enabled state. Use New pipeline for a separate draft.'],
    ['Check its audience','#pipeline-stack-manager summary, #pb-target-mode, #pb-stack','Open the target selector. Verify whether this applies to the workspace or only the selected apps.'],
    ['Follow the workflow','#pb-observe, #pipeline-empty-state, #pipeline-panel-builder','Observation steps collect signals. Response steps can change the request outcome. Review the order before adding steps.'],
    ['Try an example','#pb-example-score, #pipeline-empty-state, #pipeline-panel-builder','An example risk score illustrates the response locally. It cannot prove what a real request received.'],
    ['Review the draft','#pb-review, #pb-review-end',()=>ws.context.demo?'Review the practice draft. Check the demo boundary before leaving.':'Inspect the changes and targets before applying. Use Pipeline events afterward to check real decisions.']
  ]},
  {id:'modules',view:'pipelines',section:'modules',group:'Pipelines',name:'Custom pipeline rules',keywords:'conditions defense modules',steps:[
    ['Identify the signal','#pipeline-panel-modules, #pipeline-tab-modules','Review which request fields and patterns trigger a rule. Check for normal requests that could also match.'],
    ['Follow the response','#pipeline-tab-builder','Return to Workflow to check where the rule runs and which response steps consume the result.']
  ]},
  {id:'tools',view:'pipelines',section:'tools',group:'Pipelines',name:'Connected pipeline tools',keywords:'hooks external traffic',steps:[
    ['Check the destination','#pipeline-panel-tools, #pipeline-tab-tools','Review the tool and its destination before enabling it. Only send information you intend to share.'],
    ['Trace the calling step','#pipeline-tab-builder','Find the step that calls the tool. A recorded attempt does not establish that the external service accepted it.']
  ]},
  {id:'pipeline-logs',group:'Pipelines',name:'Pipeline events',keywords:'outcomes decisions errors',steps:[
    ['Read the window','#pl-outcomes, #pl-title','Check the scope and time range. The same request may run more than one pipeline.'],
    ['Find a decision','#pipeline-log-decision-filter, #pipeline-log-search','Try a decision filter. Narrow further by stack, app or response status.','change'],
    ['Open a matching event','#pipeline-log-feed, #pl-results, #pl-title','Inspect the path and steps, then compare the gateway response in Requests. No saved example means the details are unknown.']
  ]},
  {id:'reliability',group:'HTTPS checks',name:'HTTPS results',keywords:'monitor availability budget response latency',steps:[
    ['Check endpoint coverage','#view-reliability .iv-rel-fleet, #reliability-empty, #reliability-message',()=>by('reliability-empty')?.getClientRects().length?'No saved monitors here. Choose Set up an HTTPS check in Topics to walk through a draft.':'These monitors check from one hosted location. Passing, failing, unconfirmed and paused have separate meanings.'],
    ['Choose a budget window','#reliability-window, #reliability-empty, #reliability-refresh','Compare the last hour, day or week. Unscheduled periods and missing results do not establish uptime.','change'],
    ['Inspect a result','#reliability-cards .iv-rel-tick[data-state="bad"], #reliability-cards .iv-rel-tick[data-state="good"], #reliability-cards .iv-rel-tick, #reliability-empty, #reliability-active-note',
      ()=>by('reliability-empty')?.getClientRects().length?'A new monitor starts with no history. A practice monitor never sends requests.':'Choose a time slot to see the HTTP response, latency or reason for a gap. A slow HTTP 200 can fail a latency check.','click'],
    ['Review history','#reliability-cards summary, #reliability-empty, #reliability-active-note','Compare the good checks with the target. If no checks exist, open Topics for monitor setup when your role allows it.']
  ]},
  {id:'monitor',view:'reliability',needs:'fleet.manage',group:'HTTPS checks',name:'Set up an HTTPS check',keywords:'monitor add edit endpoint latency',steps:[
    ['Start with a draft','#reliability-name, #reliability-add:enabled, #reliability-empty-add:enabled, #reliability-cards [data-action="edit"]:enabled, #reliability-add-reason',
      ()=>by('reliability-editor')?.getClientRects().length?'Check the monitor name. You can cancel this draft without changing the saved settings.':
        ws.context.demo?'Open Add demo monitor. Try a read-only health path on an example domain. No requests are sent.':
        'Choose Add monitor, or inspect an existing one if the workspace is full. Opening a draft sends no probe.','click'],
    ['Choose a safe URL','#reliability-url, #reliability-add-reason, #reliability-empty, #reliability-cards','Use a public read-only HTTPS path you control on port 443. Leave out credentials, queries and redirects.'],
    ['Define a good response','#reliability-status, #reliability-window, #reliability-empty, #reliability-refresh','Set the expected status, time to receive headers and required percentage of good checks. Choose the interval that suits the endpoint.'],
    ['Decide when traffic starts','#reliability-enabled, #reliability-editor, #reliability-active-note, #reliability-empty, #reliability-refresh',()=>ws.context.demo?'Save a practice monitor if you like. Reloading clears it. No checks or alerts are sent.':'Leave it paused for no traffic. Enabling and saving authorizes scheduled GET requests. Review the URL before approving.'],
    ['Look for the first result','#reliability-cards .iv-rel-tick, #reliability-cancel, #reliability-empty, #reliability-refresh','Cancel an unfinished draft to return to the list. For an enabled monitor, check its next result. Refresh only reads reports.']
  ]},
  {id:'remediation',group:'Connect tools',name:'MCP connections',keywords:'AI agent Codex Claude Cursor setup permissions',steps:[
    ['Choose a client','#mcp-start, #mcp-client-stage, #mcp-permissions-stage, #mcp-verification',()=>ws.context.demo?'Start with Preview permissions. Check what the demo permits before continuing.':'Select Connect client to see available clients. Access is granted only through the later approval.','click'],
    ['Choose where it runs','#mcp-next, #mcp-client-stage, #mcp-status','Select the client and its operating system. Use Linux / macOS for a Mac terminal. Continue to permissions.','click'],
    ['Limit access','#mcp-scope, #mcp-access-summary, #mcp-status',()=>allowed('workloads.control')?'Start read-only. Control can change apps. Auto approves supported actions until expiry or revocation.':'Your client is read-only. Review the connection lifetime and workspace before continuing.'],
    ['Keep setup private','#mcp-access-summary, #mcp-command-expiry, #mcp-status',()=>ws.context.synthetic?'The sample cannot grant access. Exit setup when you finish previewing the choices.':'Creating a connection issues private setup material. Use it once on the intended client. Never put it in shared notes.'],
    ['Verify the connection','#mcp-verification, #mcp-connections, #mcp-status','Check the last connection, then ask the client to list your apps. Review activity and revoke connections you no longer use.']
  ]},
  {id:'activity',group:'Connect tools',name:'MCP activity',keywords:'investigation agent worker activity advice',steps:[
    ['Match the connection','#activity-label, #star-agent-body',()=>ws.context.demo?'This is a preview. Activity history is available in a private workspace.':'Find the connection and the time of the action. Distinguish a preview from an operation that was actually submitted.'],
    ['Check an investigation','#star-agent-body [data-star="instructions"], #star-agent-body','Setup instructions explain which checks can run on your computer. Local advice cannot sign a release or confirm a recovery.'],
    ['Check for new reports','#star-agent-body [data-star="refresh-activity"], #activity-label',()=>ws.context.demo?'Return to Connections to inspect the available permissions. No exchange is created by the guide.':'Refresh to see received exchanges. A quiet list may simply mean no recent reports are available.']
  ]},
  {id:'integrations',group:'Connect tools',name:'Integrations',keywords:'alerts Slack Teams incident.io GitHub webhook destination notifications',steps:[
    ['Choose a destination','#integrations-grid [data-integration-card]>summary, #integration-load-status','Open a destination to see its delivery status and available event types. Different destinations can receive different events.','click'],
    ['Check which events leave the workspace','#integrations-grid details[open] [data-integration-event], #integrations-grid summary, #integration-load-status',()=>ws.context.synthetic?'Review the sample checkboxes. Keep real webhook addresses and keys out of this demo.':'Review the destination, enabled switch and event choices. Only use addresses and credentials you control.'],
    ['Separate saving from testing','#integrations-save, #integration-load-status',()=>ws.context.synthetic?'This preview cannot save or send a test. A private workspace uses the saved destination for tests.':'Saving can enable real delivery. A test sends an event to the saved destination. Only test when recipients expect it.'],
    ['Check the outcome','#integrations-status-summary, #integration-load-status','Look for the latest delivery result. If it failed, check the saved destination and selected events before retrying.']
  ]},
  {id:'billing',group:'Plan and access',name:'Plan and billing',keywords:'invoice payment charges trial capacity recurring',steps:[
    ['Check the plan and access','#billing-plan-type, #teams-billing','Read the current plan and workspace status. Usage counts describe activity. They do not show the amount due.'],
    ['Find actual charges','#teams-billing-summary, #teams-billing',()=>ws.context.demo?'This demo has no subscription, checkout or invoice. No payment is due.':'Check your subscription summary. Use Manage invoices and payment to see actual invoices, charges and credits.'],
    ['Review before changing capacity','#teams-capacity-form, #teams-billing, #billing-plan-meta',()=>ws.context.demo?'The allowances here are examples. No capacity can be purchased in this demo.':allowed('billing.purchase')?'Check recurring capacity and review price and timing before approval. A quote alone does not change your subscription.':'This view lets you review existing billing. The owner handles capacity changes.']
  ]},
  {id:'usage',view:'billing',section:'usage',group:'Plan and access',name:'Usage',keywords:'metrics unmetered cost charges requests',steps:[
    ['Read the observation window','#billing-usage-window, #billing-usage-panel, #view-billing .iv-local-nav',()=>allowed('workspace.read')?'Gateway requests and security events cover reported activity in the last five minutes. Gaps are unknown.':'Your role does not include operational metrics. Plan and billing shows the subscription and invoice options.'],
    ['Separate counts from charges','#billing-usage-panel, #view-billing .iv-local-nav','Requests and security events do not create per-request charges. Check the plan and purchased capacity for recurring amounts.']
  ]},
  {id:'scale',view:'billing',section:'capacity',group:'Plan and access',name:'Plan capacity',keywords:'allowance servers workloads scale',steps:[
    ['Compare usage with allowances','#billing-launcher-capacity, #billing-scale-panel','Compare registered servers with the workspace allowance. Actual server headroom belongs in the capacity report.'],
    ['Check workload capacity','#billing-api-capacity, #billing-scale-panel','A workload can contain several services. This limit covers workloads. Review any additional capacity under Plan and billing.']
  ]},
  {id:'auth-settings',group:'Plan and access',name:'Account settings',keywords:'general identity profile',steps:[
    ['Confirm the workspace','#settings-org, #settings-profile-panel','Check the account and workspace before changing settings. A workspace switch can change your available controls.'],
    ['Find sign-in and display settings','#settings-created, #settings-profile-panel','Use Access & security for sign-in and recovery. Appearance controls how this dashboard looks.']
  ]},
  {id:'authentication',group:'Plan and access',name:'Passkeys and recovery',keywords:'access security account authentication trusted contact',steps:[
    ['Review your sign-in options','#settings-passkey-list, #access-keys-heading','Check which passkeys and security keys are registered. Verify another working method before removing a key.'],
    ['Check recovery access','#settings-recovery-actions, #settings-auth-panel','Review your verified email, recovery code and any trusted contact. Keep recovery material private.']
  ]},
  {id:'teams',group:'Plan and access',name:'Existing workspace access',keywords:'roles permissions members',steps:[
    ['Check your access','#teams-title','Review your existing role. Your permissions determine which actions and guides are available.'],
    ['Check for changes','#teams-refresh','Refresh before making decisions about access. Ask support about changes you cannot make here.']
  ]},
  {id:'appearance',group:'Workspace tools',name:'Appearance and motion',keywords:'light dark theme compact density colors contrast reduced',steps:[
    ['Inspect the theme','#settings-appearance-panel h3, #settings-appearance-panel','Compare light and dark themes and check contrast. A change here can affect your display immediately.'],
    ['Preview spacing','#iv-theme-density, #settings-appearance-panel','Use the inventory preview to compare row density and control size.','change'],
    ['Control motion','#iv-theme-motion, #settings-appearance-panel','Choose less motion if helpful. Operating controls are available without animation.']
  ]},
  {id:'trust',needs:'audit.read',group:'Workspace tools',name:'Runtime reports',keywords:'audit verification access evidence',steps:[
    ['Inspect received reports','#settings-trust-summary, #settings-trust-panel','Review which reports arrived. Check the selected time and any gaps before relying on a record.'],
    ['Check report history','#settings-evidence-chain-list, #settings-trust-panel','Review available history and verification separately from live app health. A matching record cannot confirm a current route.']
  ]},
  {id:'export-data',group:'Workspace tools',name:'Export data',keywords:'download archive JSON',steps:[
    ['Check what is included','#view-export-data h2','A full export covers retained information across the workspace, even if you focused one app. Support conversations are separate.'],
    ['Choose where to keep it','#view-export-data [onclick^="exportFullCustomerData"], #view-export-data h2','A sanitized file can still contain private operational details. Save it only to a location you trust.']
  ]},
  {id:'layout',view:'overview',group:'Workspace tools',name:'Customize Apps',keywords:'layout summary visible columns counts',steps:[
    ['Choose what to show','#star-heading [data-star="layout"], #star-heading','Use Customize layout beside Apps to choose columns, charts and recent activity. Preview the result before saving.'],
    ['Check the saved view','#star-workloads, #star-empty','Return to the inventory to check your columns. Use Customize layout again to change or reset them.']
  ]},
  {id:'workspaces',view:'docs',group:'Workspace tools',name:'Switch workspace',keywords:'switch account company access permissions',steps:[
    ['Identify your workspace','#bar [data-star="workspace-switch"], #user-profile-btn','Open the workspace name, or choose Switch workspace in the account menu. The current workspace is marked.'],
    ['Check your role before switching','#user-profile-btn',()=>ws.context.demo?'The chooser can open another demo or take you to private sign-in. Close it to stay here.':'Each workspace has separate apps, roles and billing. Finish any draft before choosing another workspace. Cancel to stay here.']
  ]},
  {id:'docs',group:'Workspace tools',name:'Documentation',keywords:'help guides reference',steps:[
    ['Find a guide','#view-docs h2, #view-docs h3, #view-docs','Choose a section that matches the job you want to do. Available topics depend on your access.'],
    ['Use the example safely','#view-docs .iv-local-nav, #view-docs h3, #view-docs','Check the app, server and settings against your own workspace before using an example.']
  ]},
  {id:'support',group:'Workspace tools',name:'Support',keywords:'ticket attach replies',steps:[
    ['Describe the issue','#support-category, #support-urgency, #view-support h2','Choose the category, urgency and preferred reply method. Include the affected app, time and what you expected.'],
    ['Review before sending','#support-description, #support-summary, #view-support h2','Remove credentials and private setup information from text and attachments. Opening a ticket sends it to support.'],
    ['Follow up','#support-ticket-list, #support-open-count, #view-support h2','Use the existing ticket for replies and updates. Check unread messages before opening a second ticket.']
  ]},
  {id:'feedback',group:'Workspace tools',name:'Feedback',keywords:'suggestion dashboard activity',steps:[
    ['Choose the page','#feedback-view, #settings-feedback-panel','Select the part of the dashboard you used. For an active account or app issue, use Support when available.'],
    ['Explain what got in the way','#feedback-message, #settings-feedback-panel','Describe the action, expected result and what happened. Remove private details. Only Send Feedback submits your message.'],
    ['Check dashboard activity','#settings-activity-panel, #settings-feedback-panel','These observations describe dashboard use. They are separate from the requests your apps receive.']
  ]}
]

// explore
// The path through a guide is navigation only. No progress record grants
// access or vouches for a release, an app, an invoice or a saved setting.
const exploration=(()=>{
  const opener=by('ns-page-help')
  const visible=el=>!!el?.getClientRects().length&&!el.closest('[hidden],[inert]')&&getComputedStyle(el).visibility!=='hidden'
  const lessons=new Map(exploreLessons.map(item=>[item.id,item]))
  const viewOf=item=>item.view||item.id
  const can=item=>!!item&&current()&&permitted(specials[viewOf(item)]||viewOf(item))&&
    (!item.needs||allowed(item.needs))&&(!item.demo||ws.context.demo)&&(!item.private||!ws.context.demo)
  const available=()=>exploreLessons.filter(item=>!item.contextOnly&&can(item))
  const key=()=>['infraveil.explore.v1',ws.id,ws.context.actor_id,ws.context.role,ws.revision].join('.')
  let running=null,watched=null,frame=0,hovered=null,writing=false
  const contextKey=()=>{
    if(activeView==='overview'&&!mapVisible&&!isFleetPage()){
      if(scope().kind==='agent')return selectedRequest&&selectedReport()?'incident':'app'
      if(scope().kind==='launcher'||scope().kind==='selection')return 'server'
    }
    if(activeView==='security'&&visible(by('gateway-groups'))&&by('gateway-groups').open)return 'groups'
    if(activeView==='security'||activeView==='pipelines'){
      const section=activeView==='security'?by('view-security').dataset.policySection:
        by('view-pipelines')?.querySelector('.pipeline-tab.active')?.id.replace('pipeline-tab-','')
      return exploreLessons.find(item=>viewOf(item)===activeView&&item.section===section)?.id||activeView
    }
    if(activeView==='reliability'&&visible(by('reliability-editor'))&&allowed('fleet.manage'))return 'monitor'
    if(activeView==='trust-receipts'&&['setup','review'].includes(operationTab)&&allowed('release.manage'))return operationTab
    if(activeView==='settings')return 'auth-settings'
    return currentDestination()
  }
  function read(){
    try{
      const item=JSON.parse(localStorage.getItem(key())||'null')
      const topic=lessons.get(item?.id)
      if(can(topic)&&!topic.contextOnly&&Number.isSafeInteger(item.step)&&item.step>=0&&item.step<topic.steps.length)
        return {id:item.id,step:item.step,all:item.all===true}
    }catch{}
    return null
  }
  function remember(value){
    try{
      if(value)localStorage.setItem(key(),JSON.stringify({id:value.id,step:value.step,all:value.all}))
      else localStorage.removeItem(key())
    }catch{}
  }
  function point(el){
    if(hovered===el)return
    if(hovered){
      hovered.removeAttribute('data-explore-target')
      if(hovered.hasAttribute('data-explore-temp')){
        hovered.removeAttribute('data-explore-temp')
        if(hovered.tabIndex===-1)hovered.removeAttribute('tabindex')
      }
    }
    hovered=el
    hovered?.setAttribute('data-explore-target','')
  }
  function finish(restore=true){
    if(!running)return
    const {dock,trigger}=running
    running=null
    watched?.disconnect()
    cancelAnimationFrame(frame);frame=0
    point(null)
    dock.remove()
    opener.setAttribute('aria-expanded','false')
    opener.removeAttribute('aria-controls')
    if(restore&&current()){
      const el=visible(trigger)?trigger:opener
      el.focus({preventScroll:true})
    }
  }
  function leaveTools(){
    window.ivCloseUserMenu?.()
    window.ivCloseFleetMenu?.()
    window.ivWorkspaceTour?.close(false)
    window.ivNorthStarGuide?.pause?.()
    hideWorkHint()
  }
  function topics(afterSetup=false){
    if(!current()||modalBusy)return
    const options=available()
    if(!options.length)return
    finish(false);leaveTools()
    const saved=read(),resume=saved&&lessons.get(saved.id)
    const list=[...new Set(options.map(item=>item.group))].map(group=>{
      const entries=options.filter(item=>item.group===group)
      const examples=entries.slice(0,3).map(item=>item.name).join(' · ')
      return `<section><details class="explore-group">
        <summary><span>${e(group)}<small>${e(examples)}</small></span>${icon('chevron-down')}</summary>
        ${entries.map(item=>`<button type="button" class="diropt" data-topic="${e(item.id)}">
        <span>${e(item.name)}</span>${icon('chevron-right',16)}</button>`).join('')}</details></section>`
    }).join('')
    const again=resume?`<button type="button" class="btn" data-guide-resume>Resume · ${e(resume.name)}</button>`:''
    const buttons=`<div class="actions">${again}<button type="button" class="btn primary" data-guide-all>Explore everything</button>
      <button type="button" class="btn plain" data-guide-later>Later</button>
      <button type="button" class="btn plain" data-guide-skip>Skip</button></div>`
    const title=afterSetup?'Now that you know the basics, what would you like to explore?':'What would you like to explore?'
    sheet(title,`<div id="explore-catalog">${buttons}
      <label class="quicksearch">${icon('search')}<input id="explore-search" aria-label="Find a topic" autocomplete="off" type="search" placeholder="Find a topic"></label>
      <div class="explore-groups">${list}</div><p hidden role="status" id="explore-empty">No matching topics. Try a different name.</p>
      <p class="micro">To return, open ? on any page and choose Topics. Skip clears saved progress.</p></div>`,
      {kind:'explore-picker',lead:'Workspace tour',focus:resume?'[data-guide-resume]':'[data-guide-all]',trigger:opener})
    const host=by('explore-catalog'),subject=ws,revision=ws.revision
    if(!host)return
    const valid=()=>host.isConnected&&modal.open&&subject===ws&&ws.revision===revision&&current()
    const field=by('explore-search')
    field.oninput=()=>{
      if(!valid())return
      const q=field.value.toLowerCase().trim()
      for(const section of host.querySelectorAll('section')){
        for(const button of section.querySelectorAll('[data-topic]')){
          const item=lessons.get(button.dataset.topic)
          button.hidden=!!q&&![item.name,item.group,item.keywords].join(' ').toLowerCase().includes(q)
        }
        section.hidden=!section.querySelector('button:not([hidden])')
        section.firstElementChild.open=!!q&&!section.hidden
      }
      by('explore-empty').hidden=!!host.querySelector('[data-topic]:not([hidden])')
    }
    host.onclick=event=>{
      const choice=event.target.closest('button')
      if(!choice||!valid())return
      if(choice.hasAttribute('data-guide-later')||choice.hasAttribute('data-guide-skip')){
        if(choice.hasAttribute('data-guide-skip'))remember(null)
        dismiss()
        return
      }
      const state=choice.hasAttribute('data-guide-resume')?saved:
        {id:choice.dataset.topic||options[0].id,step:0,all:choice.hasAttribute('data-guide-all')}
      if(!state||!can(lessons.get(state.id)))return
      dismiss(false)
      open(state)
    }
  }
  // Settings and tools share a view. Leaving the active tool pauses its
  // guide, even when the dashboard page itself doesn't change.
  function sectionKey(){
    if(activeView==='security')return by('view-security').dataset.policySection||'policy'
    if(activeView==='pipelines')return by('view-pipelines')?.querySelector('.pipeline-tab.active')?.id||''
    if(activeView==='trust-receipts')return operationTab
    return currentDestination()
  }
  function showSection(item,position){
    const control=item.steps[position][4]
    // Select only local navigation tabs. All operational controls belong
    // to the operator, including practice, source access and downloads.
    if(activeView==='security'||activeView==='pipelines'){
      const part=control||item.section
      const section=activeView==='security'?by('view-security').dataset.policySection:
        by('view-pipelines')?.querySelector('.pipeline-tab.active')?.id.replace('pipeline-tab-','')
      const tab=part&&by((activeView==='security'?'sec-tab-':'pipeline-tab-')+part)
      if(tab&&!tab.disabled&&section!==part)tab.click()
    }else if(activeView==='trust-receipts'){
      const key=['setup','review'].includes(item.id)?item.id:'activity'
      if(key!==operationTab)operationDestination(key)
    }else if(activeView==='billing'){
      const tab=by('view-billing').querySelector('[data-iv-local-key="'+(item.section||'overview')+'"]')
      if(tab&&visible(tab)&&!tab.classList.contains('active'))tab.click()
    }
  }
  function stepTo(item,index,mode){
    if(!can(item))return finish()
    const state=running
    if(!state)return
    const pageName=viewOf(item)
    const needsApp=item.id==='editor'&&activeView!=='editor'
    state.chooseApp=needsApp
    state.selecting=false
    writing=true
    try{
      if(!state.local&&!needsApp){
        if(pageName==='billing'){
          if(activeView!=='billing')go('billing')
        }else if(currentDestination()!==pageName||pageName==='overview'&&!isFleetPage())go(pageName)
        if(activeView!==(specials[pageName]||pageName))return finish(false)
        if(activeView==='auth-settings'&&item.id==='auth-settings')
          by('view-auth-settings')?.querySelector('[data-settings-key="account"]')?.click()
        showSection(item,index)
      }else if(state.local&&item.id==='security'&&mode==='manual'&&state.id===item.id&&state.step!==index){
        showSection(item,index)
      }
    }finally{writing=false}
    if(!can(item)||running!==state)return finish()
    state.id=item.id
    state.step=index
    state.screen=activeView
    state.section=sectionKey()
    if(!state.local&&!item.contextOnly)remember(state)
    const [title,,hint]=item.steps[index]
    const prev=by('explore-back'),next=by('explore-next')
    const num=state.all?state.queue.indexOf(item.id)+1:0
    by('explore-heading').textContent=needsApp?'Choose an app to configure':title
    by('explore-progress').textContent=(state.all?'Topic '+num+' / '+state.queue.length+' · ':'')+item.name+(needsApp?'':' · '+(index+1)+' of '+item.steps.length)
    by('explore-copy').textContent=needsApp?(ws.context.demo?'Choose a starter to inspect a local draft. It cannot change a running app.':
      'Open the app picker to inspect settings. Access may require a passkey. You can skip this topic.'):
      typeof hint==='function'?hint():hint
    const find=by('explore-find')
    find.textContent=needsApp?'Open app picker':'Show me'
    find.classList.toggle('primary',needsApp)
    next.classList.toggle('primary',!needsApp)
    prev.disabled=!index&&num<=1
    next.textContent=needsApp?'Skip':index+1<item.steps.length?'Next':num&&num<state.queue.length?'Next topic':'Done'
    state.dock.dataset.lesson=item.id
    state.dock.dataset.step=String(index)
    point(null)
    watched.disconnect()
    const view=by('view-'+activeView)
    if(view)watched.observe(view,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','aria-expanded','class','open']})
    refresh()
    if(mode==='manual'){
      const version=++state.version,from=document.activeElement
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(running!==state||version!==state.version||modal.open)return
        const focus=document.activeElement
        if(focus!==from&&focus?.closest?.('button, input, textarea, summary, select, [contenteditable=true], dialog, #user-menu'))return
        by('explore-heading').focus({preventScroll:true})
        reveal(false)
      }))
    }
  }
  function valid(){
    return !!running&&running.account===ws&&running.revision===ws.revision&&can(lessons.get(running.id))
  }
  function refresh(){
    if(!running||writing)return
    if(!valid()||activeView!==running.screen)return finish(false)
    const item=lessons.get(running.id)
    const step=item.steps[running.step]
    if(!running.chooseApp&&typeof step[2]==='function'){
      const copy=by('explore-copy'),hint=step[2]()
      if(copy.textContent!==hint)copy.textContent=hint
    }
    const node=running.chooseApp?null:step[1].split(', ').flatMap(s=>Array.from(document.querySelectorAll(s))).find(visible)
    point(node||null)
    const find=by('explore-find')
    find.disabled=!node&&!running.chooseApp
    const status=by('explore-unavailable')
    const text=node||running.chooseApp?'':step[3]&&typeof step[3]==='object'?step[3].missing:'This control isn’t visible for the current selection. You can continue.'
    if(status.textContent!==text)status.textContent=text
    status.hidden=!text
  }
  function schedule(){
    if(!running||frame)return
    frame=requestAnimationFrame(()=>{frame=0;refresh()})
  }
  function reveal(focus){
    refresh()
    const subject=hovered
    if(!running||!subject)return
    const box=subject.getBoundingClientRect(),bounds=page.getBoundingClientRect()
    if(page.contains(subject)&&(box.top<bounds.top+6||box.bottom>bounds.bottom-8))
      subject.scrollIntoView({block:box.height>bounds.height-40?'start':'center',behavior:'instant'})
    if(focus&&!subject.matches(':disabled')){
      if(subject.tabIndex<0&&!subject.hasAttribute('tabindex')){
        subject.setAttribute('data-explore-temp','')
        subject.tabIndex=-1
      }
      subject.focus({preventScroll:true})
    }
  }
  function move(amount,mode='manual'){
    if(!valid())return finish(false)
    const state=running,lesson=lessons.get(state.id)
    const step=state.chooseApp?(amount>0?lesson.steps.length:-1):state.step+amount
    if(step>=0&&step<lesson.steps.length)return stepTo(lesson,step,mode)
    if(state.all){
      const adjacent=lessons.get(state.queue[state.queue.indexOf(state.id)+amount])
      if(adjacent)return stepTo(adjacent,amount>0?0:adjacent.steps.length-1,'manual')
    }
    if(amount<0)return
    if(!state.local)remember(null)
    finish()
  }
  function open({id,step=0,all=false,local=false}){
    const item=lessons.get(id)
    if(!can(item)||!opener||modal.open||document.querySelector('dialog[open]'))return
    finish(false);leaveTools()
    const dock=document.createElement('aside')
    dock.id='ns-explore'
    dock.className='star'
    dock.setAttribute('aria-label','Page walkthrough')
    dock.innerHTML=`<div class="explore-line">
      <div class="explore-note" aria-live="polite" aria-atomic="true">
        <span id="explore-progress"></span><strong id="explore-heading" tabindex="-1"></strong>
        <span id="explore-copy"></span><span id="explore-unavailable" hidden></span>
      </div>
      <div class="actions">
        <button class="btn plain" type="button" id="explore-back" aria-label="Previous step">${icon('chevron-left')}</button>
        <button class="btn" type="button" id="explore-find">Show me</button>
        <button class="btn primary" type="button" id="explore-next" data-guide-next>Next</button>
        <button class="btn" type="button" id="explore-topics">Topics</button>
        <button class="btn plain" type="button" id="explore-pause" aria-label="${local?'Close walkthrough':'Pause and return later'}">${icon('x')}</button>
      </div></div>`
    page.before(dock)
    symbols(dock)
    opener.setAttribute('aria-expanded','true')
    opener.setAttribute('aria-controls',dock.id)
    running={id,step,all,local,dock,account:ws,revision:ws.revision,version:0,trigger:opener,queue:all?available().map(x=>x.id):[id]}
    watched=new MutationObserver(schedule)
    by('explore-back').onclick=()=>move(-1)
    by('explore-next').onclick=()=>move(1)
    by('explore-find').onclick=()=>{
      if(!valid())return finish(false)
      if(!running.chooseApp)return reveal(true)
      go('editor')
    }
    by('explore-pause').onclick=()=>finish()
    by('explore-topics').onclick=()=>topics()
    stepTo(item,step,'manual')
  }
  function here(){
    const id=contextKey()
    if(!can(lessons.get(id)))return
    open({id,local:true})
  }
  function bind(){
    if(!opener)return
    for(const name of ['infraveil:access-paused','infraveil:workspace-stale','infraveil:session-expired',
      'infraveil:preview-role-changing','infraveil:demo-deadline','pagehide'])window.addEventListener(name,()=>{
      finish(false)
      if(modal.open&&by('explore-catalog'))dismiss(false)
    })
    window.addEventListener('iv:fleet-scope-change',()=>{
      if(running&&!writing&&!running.selecting)finish(false)
    })
    window.addEventListener('resize',schedule)
    document.addEventListener('keydown',event=>{
      if(!running||event.defaultPrevented||event.key!=='Escape'||by('user-menu')?.hidden===false||
        document.querySelector('dialog[open]')||event.target.closest('input,textarea,select,[contenteditable=true]'))return
      event.preventDefault();finish()
    })
    for(const kind of ['click','change','toggle'])document.addEventListener(kind,event=>{
      if(!running||writing)return
      if(event.target.closest?.('[data-open-workspace-tour],[data-star="tour"]'))return finish(false)
      if(running.chooseApp&&kind==='click'&&event.target.closest?.('#contract-results [data-star^="contract-target:"]'))running.selecting=true
      const tab=kind==='click'&&event.target.closest?.('#view-billing [data-iv-local-key],#view-auth-settings [data-settings-key],#star-agent .activity-nav button,.pipeline-tab,.sec-tab,#policy-back,[data-star^="operations-tab:"]')
      const state=running,lesson=lessons.get(state.id),index=state.step
      const action=lesson.steps[index][3]
      const interaction=hovered?.contains(event.target)&&kind===(action?.event||action)&&index+1<lesson.steps.length
      if(!tab&&!interaction)return
      // Native clicks can run a microtask between capture and the control's
      // handler. Check the resulting selection after the handler has run.
      requestAnimationFrame(()=>{
        if(running!==state||state.id!==lesson.id||state.step!==index||state.screen!==activeView||!valid()||modal.open)return
        if(interaction){
          const expected=lesson.steps[index+1][4]
          if(!expected||expected===sectionKey())move(1,'auto')
        }
        if(tab&&state===running&&sectionKey()!==state.section)finish(false)
      })
    },true)
  }
  function changed(){
    if(!running||writing)return
    if(!valid())return finish(false)
    if(running.chooseApp&&activeView==='editor')return stepTo(lessons.get('editor'),0,'manual')
    if(running.selecting&&activeView==='deployments'){
      running.screen=activeView;running.section=sectionKey()
      return
    }
    if(activeView!==running.screen)finish(false)
    else schedule()
  }
  return Object.freeze({bind,here,topics,changed,close:()=>finish(false)})
})()

// start
function update(data) {
  if(!current())return
  const changedIssues=newFleetSignals(latest.reportedIssues,data.reportedIssues)
  const inventoryChanged=latest.quickStatus?.server_time!==data.quickStatus?.server_time
  latest=data
  if(inventoryChanged&&scope().kind==='fleet')rememberInventory(latest.quickStatus?.overview?.rows)
  reportNow(latest.quickStatus,'server_time')
  if (data.viewName && data.viewName!==activeView)viewChanged(data.viewName,false)
  if (activeView==='overview' && selectionToken!==identity()) {
    selectionToken=identity()
    selectedEvent=''
    selectedRequest=scope().kind==='agent'&&new URL(location.href).searchParams.get('target')===scope().id?locationFromUrl().request:''
    fleetData=records=null
    ++version;inFlight?.abort();inFlight=null
    refreshLater(0)
  }
  render()
  if(changedIssues&&onOverview()&&scope().kind==='fleet')void refresh(true)
}
function activate(control) {
  const [name,...args]=control.dataset.star.split(':').map(x=>decodeURIComponent(x))
  const [first,second,third,fourth]=args
  const selected=scope()
  if (name==='close')return dismiss()
  if (name==='refresh-restart-target'){
    const original=review
    if(dismiss() && original?.valid())return refreshReviewTarget()
    return
  }
  if (name==='clear-search') {
    const field=by('star-search')
    field.value='';field.dispatchEvent(new Event('input'));field.focus();return
  }
  if(!current())return toast('Access changed. Refresh or select another workspace.','error')
  const fromBrowse=!!control.closest('#ns-modal.directory')
  const openAlerts=first==='incidents'&&!!control.closest('#ns-modal.notifications')
  // A link in an incident returns to the reader's place. Browse starts
  // a new visit to the workload, so its return starts at the heading.
  if(onOverview())incidentExitScroll=control.closest('#star-lens')?page.scrollTop:0
  hideWorkHint()
  if(name==='approve-restart')return confirmRestart()
  if(name==='copy-worker')return copyWorker(first,second==='ollama')
  if(name==='worker-model-help'||name==='worker-basic-help')return instructions(name==='worker-model-help')
  if(name==='apply-worker'||name==='apply-link'||name==='default-layout'||name==='move'||name==='preview-layout')return
  const processChoice=(name==='review'||name==='service-review')&&control.closest('#ns-modal.process-actions')?control:null
  if(modal.open&&!processChoice)dismiss(name==='review'||name==='service-review'||name==='work-command',fromBrowse)
  if(control.closest('#user-menu'))window.ivCloseUserMenu?.()
  switch(name) {
    case 'page-help':return exploration.here()
    case 'explore':return exploration.topics()
    case 'home': return go(control.closest('.work-path,.context-line')?'overview':ws.defaultView())
    case 'browse':case 'search':return directory()
    case 'layout':return customize()
    case 'save-layout':return endPreview(true)
    case 'cancel-layout':return endPreview(false)
    case 'activity':return openActivity(true)
    case 'connections':return openActivity(false)
    case 'worker':return reviewWorker(first,false)
    case 'stop-worker':return reviewWorker(first,true)
    case 'instructions':return instructions()
    case 'refresh-activity':return refreshActivity()
    case 'more-activity':activityLimit+=20;return renderActivity()
    case 'appearance':case 'tour':return go(name)
    case 'map':return openMap()
    case 'map-prev':case 'map-next':
      if(!mapVisible||!fleetData)return
      mapPage=Math.max(1,Math.max(fleetData.hosts.page.number,fleetData.agents.page.number)+(name==='map-next'?1:-1))
      mapViewport.scrollTop=0
      return refresh(true)
    case 'notifications':return notifications()
    case 'hosting':return hostingDetail()
    case 'route-review':return routeReview.open(control)
    case 'test-endpoints':return showResponseTests(control)
    case 'starter-match':if(permitted('network')&&allowed('logs.read'))window.ivEvaluation?.showMatch?.(selectedAgent());return
    case 'fleet-summary':return openFleetSummary()
    case 'fleet-go':if(permitted(first))return toScope('fleet','','Entire fleet','',first);return
    case 'practice-release':
      if(ws.context.synthetic&&allowed('release.manage')&&permitted('updates'))return window.ivNorthStarGuide?.practiceRelease?.()
      return
    case 'release-help':{
      const help=by('ns-api-update')
      if(permitted('updates')&&help?.content)
        sheet('Update an app',help.innerHTML+'<div class="footactions">'+btn('Done','close','','primary')+'</div>',{lead:workspace,trigger:control})
      return
    }
    case 'release-app':return reviewAppRelease(first,second,third,fourth,control)
    case 'release-approvals':if(allowed('release.manage')&&permitted('trust-receipts'))return openOperations('review');return
    case 'incident':return openCase(first,second,third,fourth)
    case 'incident-history':return openIncidentHistory(first)
    case 'history-receipt':return showHistoricalReceipt(first)
    case 'history-older':if(historyScope?.token===identity())return openIncidentHistory(historyScope.agent,first,second);return
    case 'agent':case 'launcher':return toScope(name,first,third||first,second)
    case 'case':case 'work-overview':return returnToWorkload(name==='case')
    case 'previous-case':{
      const last=previousCase
      if(last)return toScope('agent',last.id,last.label,last.hostId,'overview',last.request)
      return
    }
    case 'pick-workload':return chooseWorkload(fromBrowse)
    case 'clear-focus':return setWorkloadFocus(fleetTarget(),fromBrowse)
    case 'toggle-focus':{
      if(!mayFocus()||selected.kind!=='agent'||selected.id!==control.dataset.workloadId)return
      const agent=selectedAgent()
      return setWorkloadFocus(matchesFocus(selected)?fleetTarget():{...selected,label:agent?.name||selected.label,hostId:agent?.launcher_host_id||selected.hostId})
    }
    case 'scope':return selected.kind==='fleet'?openMap():selected.kind==='selection'?go('deployments'):toScope(selected.kind,selected.id,selected.label,selected.hostId)
    case 'reset-scope':return setWorkloadFocus(fleetTarget())
    case 'inventory':return window.ivWorkspacePresentation.searchInventory(first,second)
    case 'go':
      // Only the explicit Open incidents action overrides an existing filter.
      // Ordinary navigation and refresh preserve the operator's choice.
      if(openAlerts&&availableItem('incidents')){
        document.querySelector('[data-ns-incident="open"]')?.click()
        return go('incidents')
      }
      if(first==='app-logs'&&control.closest('#star-evidence'))return openOutput(selected,true)
      if(fromBrowse&&first==='network'){
        browsingRequests=true
        try{return browseDestination(first)}finally{browsingRequests=false}
      }
      return fromBrowse?browseDestination(first):go(first)
    case 'setup':return connectServer()
    case 'operations-tab':return operationDestination(first,true)
    case 'connect-server':return connectServer(first,second)
    case 'workspace-switch':return openWorkspaceChooser()
    case 'add-server':return beginServerRegistration()
    case 'add-workload':if(allowed('deployments.write')&&operating())return window.createAgentNode();return
    case 'refresh':return refresh(true)
    case 'more-incidents':incidentLimit+=10;return renderIncidents()
    case 'route-next':case 'route-prev':
      if(activeView!=='incidents'||!records?.route_page)return
      routePage=Math.max(1,records.route_page.number+(name==='route-next'?1:-1))
      incidentLimit=5;page.scrollTop=0
      return refresh(true)
    case 'source-next':case 'source-prev':
      if(activeView!=='incidents'||!records?.source_page)return
      sourcePage=Math.max(1,records.source_page.number+(name==='source-next'?1:-1))
      routePage=1;incidentLimit=5;page.scrollTop=0
      return refresh(true)
    case 'filter':{
      const box=by('star-filter')
      box.hidden=!box.hidden
      control.setAttribute('aria-expanded',String(!box.hidden))
      if(!box.hidden)by('star-find').focus()
      else {by('star-find').value='';renderWorkloads()}
      return
    }
    case 'full-search':return window.ivWorkspacePresentation.searchInventory('deployments',by('star-find').value.trim())
    case 'model-report':return openReport()
    case 'review':{
      const r=selectedReport()
      if(!r?.target || control.dataset.reviewedTarget!==reviewToken(r) || !eligibleForReview(selectedAgent(),r.target))
        return refreshProcessChoices(processChoice)
      return reviewProcess(r.target,r.name,r.request_id,processChoice)
    }
    case 'service-review':{
      const a=selectedAgent(),r=selectedReport()
      if(!a||control.dataset.binding!==workBinding(a,r)||a.runtime_status?.services?.[first]?.instance!==second||
        (selectedRequest&&r?.request_id!==selectedRequest)||reportMissing(r,a)||reportMissing(null,a,true))
        return refreshProcessChoices(processChoice)
      const target={agent_id:a.agent_id,service:first,instance:second,host_id:a.launcher_host_id,payload_hash:a.payload_hash}
      return reviewProcess(target,a.name,r?.target?.instance===second&&r.target.service===first?r.request_id:'',processChoice)
    }
    case 'launcher-command':return reviewLauncherAction(first,second)
    case 'server-doctor':return reviewDoctor()
    case 'practice':return practiceStep(first,control.dataset.binding)
    case 'preview-work':return previewWork(first,control.dataset.binding)
    case 'incident-release':return incidentRelease(first,second,third)
    case 'app-rate':{
      if(selected.kind!=='agent'||!permitted('security')||!allowed('security.manage'))return
      go('security')
      if(activeView==='security'&&scope().id===selected.id)by('sec-tab-ratelimit')?.click()
      return
    }
    case 'work-command':return reviewWorkloadCommand(first,second,third,control.dataset.binding)
    case 'controls':return controls()
    case 'review-command':return showReceipt(first)
    case 'pending-status':return refresh(true).then(()=>{if(scope().kind==='agent' && selected.id===scope().id && activeView==='overview' && !modal.open)controls()})
    case 'contract':if(permitted('editor') && selected.kind==='agent')return openContract(selected.id,selected.hostId,selected.label);return
    case 'contract-target':return openContract(first,second,third)
    case 'detail':
      if(first==='traffic'&&permitted('network'))return go('network')
      if(['local','public','traffic','service'].includes(first))return inspectCheck(first)
      return requestDetail(selectedReport())
    case 'event':{
      const old=selectedEvent
      selectedEvent=old===first?'':first
      renderDetail(selected)
      const panel=by('star-evidence')
      if(panel&&selectedEvent){
        motion.local(panel)
        panel.focus({preventScroll:true})
        panel.scrollIntoView({block:'nearest'})
      }
      remember();return
    }
    case 'logs-at':return openOutput(selected,false)
    case 'request-detail':return requestDetail(selectedReport())
    case 'original-request':return openOriginalRequest(first,second)
    case 'missing-setup':return reviewSetupReplies()
    case 'receipt':return showReceipt(first)
    case 'monitor':return monitorReview()
    case 'link-check':return linkCheck(first)
    default:return toast('This action is no longer available. Refresh this workspace.','error')
  }
}
function openOutput(selected,useLog) {
  const report=selectedReport()
  if(!report || selected.kind!=='agent' || report.agent_id!==selected.id ||
    report.request_id!==selectedRequest || !permitted('app-logs'))
    return toast('Reopen the request to check the current workload and time.','error')
  const event=useLog&&timelineEvents(report,selectedAgent()).find(x=>x.id===selectedEvent&&x.source==='Application')
  const at=epoch(useLog?event?.time:report.observed_at)
  if(!at)return toast('No verified event time is available. Open All logs for this workload.','error')
  const origin=!useLog&&report.service&&report.observed_host_id===report.host_id?
    {service:report.service,request:report.request_id,...(sampleCase(selectedAgent(),report)?{practiceClue:sampleLogClue(report)}:{})}:null
  return window.ivDesk.logWindow(Math.floor(at),selected,origin)
}
function showConnection(state){
  const el=by('star-runtime-state'), label=by('star-runtime-label')
  if(!el||!label)return
  const labels={online:'Runtime connected',offline:'Runtime disconnected',empty:'No runtime configured'}
  const show=operating()&&allowed('workspace.read')&&Object.hasOwn(labels,state)
  const dot=by('user-status-dot'), account=by('user-profile-btn')
  if(dot)dot.hidden=!show
  if(account&&dot){
    if(show)account.setAttribute('aria-describedby','user-status-dot')
    else account.removeAttribute('aria-describedby')
  }
  el.hidden=!show
  el.dataset.connection=show?state:''
  const text=show?labels[state]:''
  if(label.textContent!==text)label.textContent=text
}
function start() {
  installServerWorkspace()
  exploration.bind()
  arrange(savedLayout)
  installControls()
  installMap()
  const avatar=by('user-profile-btn'),menu=by('user-menu')
  function position() {
    if(menu.hidden)return
    const box=avatar.getBoundingClientRect()
    menu.style.setProperty('--menu-anchor',Math.ceil(box.bottom+8)+'px')
    menu.style.setProperty('--menu-right',Math.max(12,innerWidth-box.right)+'px')
  }
  new MutationObserver(position).observe(menu,{attributes:true,attributeFilter:['hidden']})
  window.addEventListener('resize',position)
  avatar.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();if(menu.hidden)avatar.click()}})
  by('star-lens').addEventListener('toggle',event=>{
    if(!event.target.matches('.incident-disclosure')||!event.target.isConnected)return
    remember()
  },true)
  by('star-lens').addEventListener('click',event=>{
    const details=event.target.closest('.incident-disclosure>summary')?.parentElement
    if(details&&!details.open)requestAnimationFrame(()=>{if(details.isConnected&&details.open)motion.local(details.querySelector('.incident-extra'))})
  })
  by('star-find').addEventListener('input',renderWorkloads)
  by('star-find').addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();const toggle=home.querySelector('[data-star="filter"]');toggle.click();toggle.focus()}
    if(event.key==='Enter'){event.preventDefault();window.ivWorkspacePresentation.searchInventory('deployments',event.target.value.trim())}
  })
  document.addEventListener('click',event=>{
    const control=event.target.closest('[data-star]')
    if(!control||control.disabled||control.getAttribute('aria-disabled')==='true'||event.defaultPrevented)return
    event.preventDefault()
    try {Promise.resolve(activate(control)).catch(error=>toast(error.message||'This operation could not be completed.','error'))}
    catch(error){toast(error.message||'This operation could not be completed.','error')}
  })
  document.addEventListener('keydown',event=>{
    if(event.isComposing||event.defaultPrevented||event.altKey||event.shiftKey)return
    const key=(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'
    const slash=event.key==='/'&&!event.target.closest('input,select,textarea,[contenteditable="true"]')
    if(!key&&!slash)return
    if(modal.open&&by('star-search')){event.preventDefault();by('star-search').focus();return}
    if([...document.querySelectorAll('dialog[open],[aria-modal=true],#activeModal')].some(node=>node.getClientRects().length))return
    event.preventDefault();directory()
  })
  for(const type of ['infraveil:access-paused','infraveil:workspace-stale','infraveil:session-expired'])window.addEventListener(type,()=>{
    closeMap()
    inaccessible()
  })
  for(const type of ['infraveil:access-resumed','online','pageshow'])window.addEventListener(type,event=>{
    if(type==='pageshow'&&!event.persisted)return
    if(type==='online'||type==='pageshow')workspaceOffline=navigator.onLine===false
    if(operating()){fleetWarning();refresh(true);refreshActivity()}
  })
  window.addEventListener('offline',()=>{++connectivityEpoch;workspaceOffline=true;fleetWarning()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh(true);refreshActivity()}else{clearTimeout(readTimer);stopActivity()}})
  window.addEventListener('pagehide',()=>{++version;inFlight?.abort();inFlight=null;clearTimeout(readTimer)})
  window.addEventListener('iv:fleet-scope-change',()=>queueMicrotask(()=>{
    if(selectionToken!==identity()&&activeView&&operating()){
      // Changes made from older in-page selectors do not always switch views.
      // Never carry an investigation or open command dialog to a new workload.
      selectionToken=identity()
      if(activeView!=='overview'&&focusViews.has(activeView)&&scope().kind==='fleet'&&dashboardFocus)rememberFocus(null)
      workReturn=null
      selectedRequest=selectedEvent=''
      const url=new URL(location.href)
      if(!restoreOriginalScope(url))url.searchParams.delete('request')
      history.replaceState({...history.state,northStar:null},'',url)
      if(modal.open&&!modalBusy)dismiss(false)
      ++version;inFlight?.abort();inFlight=null
      fleetData=records=null
      detailError=refreshError=''
      render()
      refreshLater(0)
    }
    if(modal.open && modal.matches('.work-switch,.incident-report'))dismiss(false)
    renderContext()
    if(activeView==='security'&&(matchesFocus(scope())||scope().kind==='fleet'))window.ivFocusPolicy?.()
  }))
  window.addEventListener('infraveil:starter-proof',renderStarterProof)
  installWorkloadHints()
  window.addEventListener('iv:show-map',()=>{
    if(!onOverview()||mapVisible)return
    mapPage=1
    fleetData=null
    mapVisible=true
    const url=new URL(location.href)
    url.searchParams.set('panel','map')
    history.replaceState({...history.state},'',url)
    render()
    window.dispatchEvent(new Event('resize'))
    refresh(true)
  })
  const active=document.querySelector('.view-section.active')?.id.replace(/^view-/,'')
  if(active&&!activeView)viewChanged(active,false)
  renderContext()
  void restoreFocus()
  symbols(home);symbols(by('star-chrome'))
  if(initialEditorLink&&permitted('editor'))queueMicrotask(chooseContract)
}
window.ivNorthStar=Object.freeze({routeReviewUpdated:routeReview.updated,exploration,focusStarter,reviewInventoryAction,releaseRow,gatewaySample,closeOriginalRequest,guideNavigate:go,showConnection,beginServerRegistration,serverRegistered,connectServer,openOperations,openWorkspaceChooser,update,refresh,investigateIncident,observationLabel,isWorkloadPage,replacingFocus,reviewProcess,reviewDoctor,addressForm,submitAddress,changeAddress,viewChanged,destination,restore,remember,openMap,notifications,confirmDiscard,refreshDate})
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
else start()
})();
