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
    { label: "Workspace Access", detail: "Authorized workspaces, roles and invitations", view: "teams", icon: "users" },
    { label: "Teams members and roles", detail: "Manage access to this workspace", view: "teams", icon: "users" },
    { label: "Uptime, SLO and error budgets", detail: "External HTTPS checks and measurement coverage", view: "reliability", icon: "activity" },
    { label: "Protected Workloads", detail: "VM boundaries, containment and host setup", view: "protected-workloads", icon: "shield-check" },
    { label: "Passkeys and security keys", detail: "Authentication settings", view: "auth-settings", target: "settings-auth-panel", icon: "key-round", settings: "authentication" },
    { label: "Backup passkey", detail: "Verify and manage your sign-in keys", view: "auth-settings", target: "settings-passkey-list", icon: "lock-keyhole", settings: "authentication" },
    { label: "Windows Hello and passkeys", detail: "Authentication settings", view: "auth-settings", target: "settings-webauthn-status", icon: "fingerprint", settings: "authentication" },
    { label: "Proof packet", detail: "Runtime reports", view: "auth-settings", target: "settings-trust-panel", icon: "receipt-text", settings: "trust" },
    { label: "Dashboard appearance", detail: "Theme, colors, density, and motion", view: "auth-settings", target: "settings-appearance-panel", icon: "palette", settings: "appearance" },
    { label: "Export workspace data", detail: "Account data", view: "export-data", icon: "archive" },
    { label: "Billing and invoices", detail: "Account", view: "billing", icon: "credit-card" },
    { label: "Integrations", detail: "Edge integrations", view: "integrations", icon: "plug-zap" },
  ];

  const THEME_STORAGE_KEY = "infraveil-dashboard-theme-config";
  const THEME_SCOPE_KEY = "infraveil-dashboard-theme-scope";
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
        const heading = document.getElementById("page-title");
        if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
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
    activeThemeConfig = config;
    const root = document.documentElement;
    root.dataset.theme = config.mode;
    if (root.toggleAttribute) root.toggleAttribute("data-northstar-black",
      config.preset==="dark" && config.tokens.page==="#000000" && config.mode==="dark");
    root.dataset.density = config.density;
    root.dataset.reducedMotion = config.reduceMotion ? "true" : "false";
    root.style.setProperty("--radius-sm", `${Math.max(4, config.radius - 2)}px`);
    root.style.setProperty("--radius-md", `${config.radius}px`);
    root.style.setProperty("--radius-lg", `${Math.min(20, config.radius + 2)}px`);
    THEME_TOKEN_DEFS.forEach((definition) => definition.css.forEach((property) => root.style.setProperty(property, config.tokens[definition.key])));
    root.style.setProperty("--focus-ring", `color-mix(in srgb, ${config.tokens.focus} 28%, transparent)`);
    root.style.setProperty("--accent-glow", `color-mix(in srgb, ${config.tokens.accent} 16%, transparent)`);
    root.style.setProperty("--chart-color", `color-mix(in srgb, ${config.tokens.chartOne} 16%, transparent)`);
    root.style.setProperty("--range-thumb-border", config.tokens.page);
    localStorage.setItem("infraveil-dashboard-theme", config.mode);
    if (options?.persist) localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config));
    updateThemeToggle();
    syncThemeEditor();
    window.dispatchEvent(new CustomEvent("infraveil:themechange", { detail: config }));
    return config;
  }

  function setTheme(theme) {
    localStorage.setItem("infraveil.enterprise.appearance", theme === "dark" ? "dark" : "light");
    applyThemeConfig(presetTheme(theme === "dark" ? "dark" : "light"), { persist: true });
  }

  function initializeTheme() {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "null"); } catch (_) { stored = null; }
    const appearance = localStorage.getItem("infraveil.enterprise.appearance");
    const fallback = appearance === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : appearance === "light" || appearance === "dark" ? appearance
      : localStorage.getItem("infraveil-dashboard-theme") === "light" ? "light" : "dark";
    const basic = !stored || ["light","dark"].includes(stored.preset);
    const initial = appearance && basic ? {
      ...presetTheme(fallback), density: stored?.density, reduceMotion: stored?.reduceMotion,
    } : stored || presetTheme(fallback);
    applyThemeConfig(initial, { persist: false });
    if (activeThemeScope === "workspace") loadWorkspaceTheme(true);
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
    if(!window.ivWorkspace || window.ivWorkspace.allowed('workspace.read'))headerItems.push(fleetIndicator);
    const learn = document.createElement("button"); learn.type = "button"; learn.className = "iv-demo-launcher";
    learn.setAttribute("aria-label", "Open workspace tour");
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
    if(!window.ivWorkspace || window.ivWorkspace.allowed('workspace.read'))headerItems.push(issues);
    const aiAccess = document.getElementById("global-ai-access");
    if (aiAccess && (!window.ivWorkspace || window.ivWorkspace.allowed('mcp.self'))) { aiAccess.className = "iv-icon-button"; headerItems.push(aiAccess); }
    host.append(...headerItems);
    updateSidebarToggle();
    updateThemeToggle();
  }

  function demoGuideCanNavigate() {
    return !window.ivDashboardAccess?.paused && !window.APP_CONFIG?.workspace_locked && !window.APP_CONFIG?.payment_required;
  }
  function closeDemoGuide(options) { window.ivWorkspaceTour?.close(options?.restoreFocus !== false); }

  let commandItems = [];
  let commandIndex = 0;
  let commandReturnFocus = null;

  function buildCommandPalette() {
    if (document.getElementById("iv-command-overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "iv-command-overlay";
    overlay.className = "iv-command-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Dashboard search");
    overlay.innerHTML = `
      <div class="iv-command-palette">
        <div class="iv-command-input-wrap">
          <i data-lucide="search" class="w-5 h-5" style="color:var(--text-subtle)"></i>
          <input id="iv-command-input" class="iv-command-input" autocomplete="off" placeholder="Find passkeys, agent logs, workloads…" />
          <kbd style="color:var(--text-subtle);font-size:11px">Esc</kbd>
        </div>
        <div id="iv-command-results" class="iv-command-results" role="listbox"></div>
      </div>`;
    overlay.addEventListener("mousedown", (event) => {
      if (event.target === overlay) closeCommandPalette();
    });
    document.body.appendChild(overlay);
    const input = overlay.querySelector("#iv-command-input");
    input.addEventListener("input", () => renderCommandResults(input.value));
    input.addEventListener("keydown", handleCommandKeys);
    refreshIcons();
  }

  function collectCommandItems() {
    const navItems = Array.from(document.querySelectorAll(".nav-item[id^='nav-']")).map((node) => ({
      label: node.textContent.trim().replace(/\s+/g, " "),
      detail: node.closest(".iv-nav-group")?.dataset.navGroup || "Navigation",
      view: node.id.replace(/^nav-/, ""),
      icon: node.querySelector("[data-lucide]")?.getAttribute("data-lucide") || "arrow-right",
    }));
    const guides = [...document.querySelectorAll('.view-section[id^="view-"]')].map(node=>({label:node.querySelector("h2,h3")?.textContent.trim()||node.id.slice(5),view:node.id.slice(5),detail:"Workspace page",icon:"arrow-right"}));
    const seen = new Set();
    commandItems = navItems.concat(SEARCH_ALIASES, guides).filter((item) => {
      if(item.view && window.ivWorkspace && !window.ivWorkspace.canView(item.view))return false;
      const key = `${item.view || ""}:${item.label.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }

  function scoreItem(item, query) {
    const haystack = `${item.label} ${item.detail || ""} ${item.view || ""}`.toLowerCase();
    if (!query) return 1;
    if (item.label.toLowerCase().startsWith(query)) return 12;
    if (item.label.toLowerCase().includes(query)) return 8;
    const terms = query.split(/\s+/).filter(Boolean);
    return terms.every((term) => haystack.includes(term)) ? 4 : 0;
  }

  function renderCommandResults(value) {
    const query = (value || "").trim().toLowerCase();
    const results = commandItems
      .map((item) => ({ item, score: scoreItem(item, query) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
      .slice(0, 16)
      .map((entry) => entry.item);
    commandIndex = Math.min(commandIndex, Math.max(0, results.length - 1));
    const host = document.getElementById("iv-command-results");
    host.innerHTML = "";
    if (!results.length) {
      host.innerHTML = '<div class="iv-command-empty">No dashboard destination matches that search.</div>';
      return;
    }
    results.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "iv-command-result";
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
    host.dataset.results = JSON.stringify(results);
    refreshIcons();
  }

  function activateCommand(item) {
    closeCommandPalette();
    if (typeof window.switchView === "function") window.switchView(item.view);
    if (item.settings) setTimeout(() => selectSettingsSection(item.settings), 60);
    if (item.target) {
      setTimeout(() => {
        const target = document.getElementById(item.target);
        if (!target) return;
        target.scrollIntoView({ block: "center", behavior: "smooth" });
        target.classList.add("iv-focus-flash");
        setTimeout(() => target.classList.remove("iv-focus-flash"), 1500);
        if (typeof target.focus === "function" && /INPUT|BUTTON|SELECT|TEXTAREA/.test(target.tagName)) target.focus({ preventScroll: true });
      }, 120);
    }
  }

  function handleCommandKeys(event) {
    const host = document.getElementById("iv-command-results");
    const buttons = Array.from(host.querySelectorAll(".iv-command-result"));
    if (event.key === "Escape") return closeCommandPalette();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      commandIndex = (commandIndex + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      buttons.forEach((button, index) => button.setAttribute("aria-selected", index === commandIndex ? "true" : "false"));
      buttons[commandIndex]?.scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      buttons[commandIndex]?.click();
    }
  }

  function openCommandPalette() {
    window.ivCloseUserMenu?.();
    window.ivCloseGuides?.();
    collectCommandItems();
    const overlay = document.getElementById("iv-command-overlay");
    if (overlay.dataset.open !== "true") commandReturnFocus = document.activeElement;
    overlay.dataset.open = "true";
    const input = document.getElementById("iv-command-input");
    input.value = "";
    commandIndex = 0;
    renderCommandResults("");
    setTimeout(() => { if (overlay.dataset.open === "true") input.focus(); }, 10);
  }

  function closeCommandPalette() {
    const overlay = document.getElementById("iv-command-overlay");
    if (overlay && overlay.dataset.open === "true") {
      overlay.dataset.open = "false";
      const target = commandReturnFocus;
      commandReturnFocus = null;
      if (target?.isConnected && typeof target.focus === "function") target.focus({ preventScroll: true });
    }
  }
  window.ivCloseDashboardSearch = closeCommandPalette;

  function themeColorControl(definition, compact) {
    return `<label class="iv-theme-color ${compact ? "is-compact" : ""}">
      <span>${definition.label}</span>
      <span class="iv-theme-color-control">
        <input type="color" value="#000000" data-theme-token="${definition.key}" aria-label="${definition.label} color">
        <input type="text" value="#000000" maxlength="9" spellcheck="false" data-theme-hex="${definition.key}" aria-label="${definition.label} hex value">
      </span>
    </label>`;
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
      <div class="iv-theme-presets" aria-label="Theme modes">
        ${Object.entries(THEME_PRESETS).map(([key, preset]) => `<button type="button" data-theme-preset="${key}"><span class="iv-theme-preset-swatch">${["page", "panel", "accent", "healthy"].map((token) => `<i style="background:${preset.tokens[token]}"></i>`).join("")}</span><strong>${preset.label}</strong></button>`).join("")}
        <button type="button" data-theme-preset="custom"><span class="iv-theme-preset-swatch iv-theme-custom-swatch"><i></i><i></i><i></i><i></i></span><strong>Custom</strong></button>
      </div>
      <div class="iv-theme-library" aria-label="Preset library">
        <div class="iv-theme-library-heading"><div><strong>Preset library</strong><span>Choose a polished baseline, then tune every token below.</span></div></div>
        <div class="iv-theme-library-groups">
          ${libraryGroups.map((mode) => `<section><span>${mode === "light" ? "Light presets" : "Dark presets"}</span><div>${Object.entries(THEME_LIBRARY).filter(([, preset]) => preset.mode === mode).map(([key, preset]) => `<button type="button" data-theme-library-preset="${key}"><span class="iv-theme-preset-swatch">${["page", "panel", "accent", "healthy"].map((token) => `<i style="background:${preset.tokens[token]}"></i>`).join("")}</span><strong>${preset.label}</strong></button>`).join("")}</div></section>`).join("")}
        </div>
      </div>
      <div class="iv-theme-workbench">
        <div class="iv-theme-controls">
          <div class="iv-theme-basic-grid">${THEME_TOKEN_DEFS.filter((item) => basicKeys.has(item.key)).map((item) => themeColorControl(item, true)).join("")}</div>
          <div class="iv-theme-geometry">
            <label><span>Density</span><select id="iv-theme-density"><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>
            <label><span>Corner radius</span><div><input id="iv-theme-radius" type="range" min="4" max="16" step="1" value="10"><output id="iv-theme-radius-value">10px</output></div></label>
            <label class="iv-theme-motion"><span>Reduce motion</span><input id="iv-theme-motion" type="checkbox"></label>
          </div>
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
        <span id="iv-theme-save-status">Changes preview instantly</span>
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
    section.querySelectorAll("[data-theme-preset]").forEach((button) => button.addEventListener("click", () => {
      const preset = button.dataset.themePreset;
      if (preset === "custom") applyThemeConfig({ ...activeThemeConfig, preset: "custom" }, { persist: false });
      else applyThemeConfig(presetTheme(preset), { persist: false });
      setThemeStatus(`${preset === "custom" ? "Custom" : THEME_PRESETS[preset].label} mode selected`);
    }));
    section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.addEventListener("click", () => {
      const preset = button.dataset.themeLibraryPreset;
      applyThemeConfig(presetTheme(preset), { persist: false });
      setThemeStatus(`${THEME_LIBRARY[preset].label} preset selected`);
    }));
    section.querySelectorAll("[data-theme-scope]").forEach((button) => button.addEventListener("click", async () => {
      activeThemeScope = button.dataset.themeScope;
      localStorage.setItem(THEME_SCOPE_KEY, activeThemeScope);
      if (activeThemeScope === "workspace") await loadWorkspaceTheme(true);
      else {
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "null"); } catch (_) { saved = null; }
        if (saved) applyThemeConfig(saved, { persist: false });
      }
      syncThemeEditor();
    }));
    section.querySelectorAll("[data-theme-token]").forEach((input) => input.addEventListener("input", () => updateThemeToken(input.dataset.themeToken, input.value)));
    section.querySelectorAll("[data-theme-hex]").forEach((input) => {
      input.addEventListener("input", () => {
        if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(input.value.trim())) updateThemeToken(input.dataset.themeHex, input.value.trim());
      });
      input.addEventListener("change", () => {
        if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(input.value.trim())) syncThemeEditor();
      });
    });
    section.querySelector("#iv-theme-density").addEventListener("change", (event) => applyThemeConfig({ ...activeThemeConfig, preset: "custom", density: event.target.value }, { persist: false }));
    section.querySelector("#iv-theme-radius").addEventListener("input", (event) => applyThemeConfig({ ...activeThemeConfig, preset: "custom", radius: Number(event.target.value) }, { persist: false }));
    section.querySelector("#iv-theme-motion").addEventListener("change", (event) => applyThemeConfig({ ...activeThemeConfig, preset: "custom", reduceMotion: event.target.checked }, { persist: false }));
    section.querySelector("#iv-theme-save").addEventListener("click", saveActiveTheme);
    section.querySelector("#iv-theme-reset").addEventListener("click", () => applyThemeConfig(presetTheme(activeThemeConfig?.mode === "dark" ? "dark" : "light"), { persist: false }));
    section.querySelector("#iv-theme-export").addEventListener("click", exportTheme);
    const importInput = section.querySelector("#iv-theme-import");
    section.querySelector("#iv-theme-import-button").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", importTheme);
    syncThemeEditor(section);
  }

  function updateThemeToken(key, color) {
    if (!activeThemeConfig || !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(String(color))) return;
    pendingThemeTokenUpdates[key] = String(color).toLowerCase();
    if (themeTokenFrame) return;
    themeTokenFrame = requestAnimationFrame(() => {
      const updates = pendingThemeTokenUpdates;
      pendingThemeTokenUpdates = {};
      themeTokenFrame = 0;
      activeThemeConfig = {
        ...activeThemeConfig,
        preset: "custom",
        tokens: { ...activeThemeConfig.tokens, ...updates },
      };
      const root = document.documentElement;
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
          section.querySelectorAll(`[data-theme-hex="${token}"]`).forEach((input) => { input.value = value; });
        });
        section.querySelectorAll("[data-theme-preset]").forEach((button) => button.classList.toggle("active", button.dataset.themePreset === "custom"));
        section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.classList.remove("active"));
        if (Object.keys(updates).some((token) => ["text", "mutedText", "panel", "accentText", "accent"].includes(token))) renderThemeContrast(section);
      }
      setThemeStatus("Custom changes not saved");
      window.dispatchEvent(new CustomEvent("infraveil:themechange", { detail: activeThemeConfig }));
    });
  }

  function syncThemeEditor(section) {
    section = section || document.getElementById("settings-appearance-panel");
    if (!section || !activeThemeConfig) return;
    section.querySelectorAll("[data-theme-token]").forEach((input) => { input.value = activeThemeConfig.tokens[input.dataset.themeToken].slice(0, 7); });
    section.querySelectorAll("[data-theme-hex]").forEach((input) => { input.value = activeThemeConfig.tokens[input.dataset.themeHex]; });
    section.querySelectorAll("[data-theme-preset]").forEach((button) => {
      const active = button.dataset.themePreset === "custom"
        ? !THEME_PRESETS[activeThemeConfig.preset]
        : button.dataset.themePreset === activeThemeConfig.preset;
      button.classList.toggle("active", active);
    });
    section.querySelectorAll("[data-theme-library-preset]").forEach((button) => button.classList.toggle("active", button.dataset.themeLibraryPreset === activeThemeConfig.preset));
    section.querySelectorAll("[data-theme-scope]").forEach((button) => button.classList.toggle("active", button.dataset.themeScope === activeThemeScope));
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
    const checks = [
      ["Primary text", activeThemeConfig.tokens.text, activeThemeConfig.tokens.panel, 4.5],
      ["Muted text", activeThemeConfig.tokens.mutedText, activeThemeConfig.tokens.panel, 4.5],
      ["Accent text", activeThemeConfig.tokens.accentText, activeThemeConfig.tokens.accent, 4.5],
    ].map(([label, foreground, background, minimum]) => ({ label, ratio: contrastRatio(foreground, background), minimum }));
    const failures = checks.filter((check) => check.ratio < check.minimum);
    host.dataset.state = failures.length ? "warning" : "valid";
    const markup = `<b class="iv-theme-contrast-mark" aria-hidden="true">${failures.length ? "!" : "OK"}</b><div><strong>${failures.length ? `${failures.length} contrast warning${failures.length === 1 ? "" : "s"}` : "Contrast checks passed"}</strong><span>${checks.map((check) => `${check.label} ${check.ratio.toFixed(1)}:1`).join(" / ")}</span></div>`;
    if (host.innerHTML !== markup) host.innerHTML = markup;
  }

  function setThemeStatus(message, state) {
    const node = document.getElementById("iv-theme-save-status");
    if (!node) return;
    node.textContent = message;
    node.dataset.state = state || "";
  }

  async function loadWorkspaceTheme(apply) {
    try {
      const response = await fetch("/client/api/dashboard-theme");
      if (!response.ok) throw new Error("Workspace theme unavailable");
      const data = await response.json();
      if (data.theme && apply) applyThemeConfig(data.theme, { persist: false });
      setThemeStatus(data.theme ? "Workspace theme loaded" : "No workspace theme saved");
      return data.theme;
    } catch (error) {
      setThemeStatus(error.message || "Workspace theme unavailable", "error");
      return null;
    }
  }

  function saveActiveTheme() {
    if (!activeThemeConfig) return;
    if (activeThemeScope === "personal") {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(activeThemeConfig));
      setThemeStatus("Personal theme saved", "success");
      return;
    }
    const save = async (approval_id) => {
      const headers = { "Content-Type": "application/json" };
      if (approval_id) headers["X-Infraveil-Approval"] = approval_id;
      const response = await fetch("/client/api/dashboard-theme", { method: "POST", headers, body: JSON.stringify({ theme: activeThemeConfig }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Workspace theme could not be saved");
      setThemeStatus("Workspace theme saved", "success");
      return data;
    };
    if (typeof window.showActionPrompt === "function") {
      window.showActionPrompt("Save workspace dashboard theme", async (approval_id) => {
        try { await save(approval_id); if (typeof window.closeModal === "function") window.closeModal(); }
        catch (error) { setThemeStatus(error.message, "error"); if (typeof window.showToast === "function") window.showToast(error.message, "error"); }
      });
    } else save("").catch((error) => setThemeStatus(error.message, "error"));
  }

  function exportTheme() {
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
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed.tokens || typeof parsed.tokens !== "object") throw new Error("Theme file has no token map");
      applyThemeConfig(normalizeThemeConfig(parsed, parsed.mode === "dark" ? "dark" : "light"), { persist: false });
      setThemeStatus(`${file.name} imported`);
    } catch (error) {
      setThemeStatus(error.message || "Invalid theme file", "error");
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
    if(danger){
      const actions=document.createElement("details");
      actions.className="ns-account-close";
      const title=document.createElement("summary");
      title.textContent="Account closure";
      actions.append(title,...danger.childNodes);
      danger.append(actions);
    }
    const sections = [
      { key: "account", label: "Account", icon: "building-2", nodes: [expiry, profile, danger] },
      { key: "authentication", label: "Authentication", icon: "key-round", nodes: [auth] },
      { key: "trust", label: "Runtime reports", icon: "badge-check", nodes: [trust] },
      { key: "appearance", label: "Appearance", icon: "palette", nodes: [appearance] },
    ];
    sections.forEach((section, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.settingsKey = section.key;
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
    const layout = createLocalLayout("Documentation sections", sections, "iv-doc-layout");
    source.querySelectorAll(":scope > hr").forEach((rule) => rule.remove());
    source.replaceWith(layout);
  }

  function buildSecurityNavigation() {
    const view = document.getElementById("view-security");
    if (!view || view.dataset.ivStructured) return;
    const tabShell = view.querySelector(":scope > .acrylic-panel");
    const buttons = tabShell ? [...tabShell.querySelectorAll(".sec-tab")] : [];
    const panels = [...view.querySelectorAll(":scope > .sec-panel")];
    if (!tabShell || buttons.length !== panels.length) return;
    view.dataset.ivStructured = "true";

    const sections = buttons.map((button, index) => ({
      key: button.id.replace("sec-tab-", ""),
      button,
      content: panels[index],
    }));
    const layout = createLocalLayout("Security policy sections", sections, "iv-security-layout");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        buttons.forEach((candidate) => candidate.classList.toggle("active", candidate === button));
      });
    });
    tabShell.replaceWith(layout);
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
    setup.addEventListener("toggle",()=>{
      view.classList.toggle("ns-connected-setup",setup.open);
      if(setup.open)window.ivWorkspacePresentation?.arrive(setup.querySelector(".ns-setup-body"));
    });
    if(window.ivWorkspace?.context?.synthetic)setup.classList.add("ns-sample-setup");
  }

  function buildBillingNavigation() {
    const view = document.getElementById("view-billing");
    if (!view || view.dataset.ivStructured) return;
    const hero = view.firstElementChild;
    const usage = document.getElementById("billing-usage-panel");
    const diagnostics = document.getElementById("billing-diagnostics-panel");
    const capacity = document.getElementById("billing-scale-panel");
    if (!hero || !usage || !diagnostics || !capacity) return;
    view.dataset.ivStructured = "true";

    const overview = document.createElement("section");
    overview.className = "iv-billing-overview space-y-6";
    [...view.children].filter((child) => child !== hero).forEach((child) => overview.appendChild(child));

    const usageSection = document.createElement("section");
    usageSection.className = "iv-billing-usage space-y-6";
    usageSection.append(usage, diagnostics);

    const capacitySection = document.createElement("section");
    capacitySection.className = "iv-billing-capacity space-y-6";
    capacitySection.appendChild(capacity);

    const layout = createLocalLayout("Billing sections", [
      { key: "overview", label: "Plan & billing", icon: "credit-card", content: overview },
      { key: "usage", label: "Usage", icon: "activity", content: usageSection },
      { key: "capacity", label: "Capacity", icon: "gauge", content: capacitySection },
    ], "iv-billing-layout");
    view.appendChild(layout);

    ["view-usage", "view-scale"].forEach((id) => {
      const redundant = document.getElementById(id);
      if (redundant) redundant.setAttribute("aria-hidden", "true");
    });
  }

  function installConsolidatedViewRouting() {
    if (window.__ivConsolidatedRouting || typeof window.switchView !== "function") return;
    window.__ivConsolidatedRouting = true;
    const originalSwitchView = window.switchView;
    window.switchView = function switchConsolidatedView(view, ...args) {
      const billingSection = view === "usage" ? "usage" : view === "scale" ? "capacity" : null;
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
      if (header && !view.classList.contains("ns-workspace")) header.classList.add("iv-page-header");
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

  function histogramMarkup(records) {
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
    level.textContent = ready ? summary.pressure : "Data unavailable";
    level.style.color = ready && summary.pressure === "Broad source activity" ? "var(--signal-warning)" : "var(--text-main)";
    if (bar) {
      bar.hidden = !ready;
      bar.value = summary?.reported_minutes || 0;
      document.getElementById("protection-coverage").textContent = ready ? (summary.reported_minutes || 0)+" of 15 minute buckets contain a received gateway report" : "Coverage unavailable";
    }
    const denied = document.getElementById("sec-ov-blocked");
    if (denied) denied.textContent = ready && summary.outcome_coverage > 0 ? Number(summary.denied).toLocaleString() : "—";
    let detail = document.getElementById("sec-overview-detail");
    if (!detail) { detail = document.createElement("div"); detail.id = "sec-overview-detail"; level.parentElement?.appendChild(detail); }
    detail.className = "iv-security-activity";
    const number = (value) => Number(value || 0).toLocaleString();
    const markup = ready ? `<dl class="iv-security-metrics"><div><dt>Events · 15 min</dt><dd>${number(summary.events)}</dd></div><div><dt>Sources</dt><dd>${number(summary.sources)}</dd></div><div><dt>Workloads affected</dt><dd>${number(summary.affected_workloads)}</dd></div><div><dt>Request rate</dt><dd>${(Number.isFinite(summary.current_rpm)?number(summary.current_rpm)+" / min":"Insufficient coverage")}</dd></div></dl><details><summary>Baseline &amp; coverage</summary><p>${summary.baseline_ready ? `Normal rate: ${number(summary.baseline_rpm)} / min · ${analyticsEscape(summary.traffic_change || "No change reported")}.` : "A comparison needs five complete recent minutes and a complete preceding hour."}</p><p>Final outcomes: ${number(summary.outcome_coverage)} of ${number(summary.requests)} observed requests.</p><p>Traffic growth and event counts alone do not establish an attack or service impact.</p></details>` : "No current report. Activity is unknown, not zero.";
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
    const label = !available ? "Fleet observations unavailable" : count ? count+" "+noun : "No "+noun;
    const text = button.querySelector(".iv-issue-label"), badge = button.querySelector(".iv-issue-count");
    if (text && text.textContent !== label) text.textContent = label;
    const railBadge = document.getElementById("ns-fault-count");
    if(railBadge && (paused || !faults)){
      railBadge.hidden=!available||!count;
      railBadge.textContent=count>999?"999+":String(count||0);
    }
    if (badge) badge.textContent = !available ? "?" : count > 999 ? "999+" : String(count);
    button.dataset.state = !available ? "unknown" : count ? "attention" : "healthy";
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
    } catch (_) { window.ivRenderIssueIndicator({ available: false }); }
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
    detail.innerHTML = `<div class="iv-control-trace-meta">${analyticsEscape(trace.trace_id || "Historical trace")} · HTTP ${analyticsEscape(trace.response_status ?? "unknown")} · ${analyticsEscape(trace.duration_ms ?? "unknown")} ms · ${trace.auth_verified ? "Machine authentication verified" : "Authentication result not recorded"}</div><div class="iv-control-trace-grid">${section("Request input · redacted", trace.payload)}${section("Response output · redacted", trace.response)}${section("Request headers", trace.headers || {})}${section("Response headers", trace.response_headers)}${section("Observed stages", trace.stages)}${section("Capture & limits", trace.capture)}${section("Request context", { path: trace.path, query: trace.query, ip: trace.ip })}</div>`;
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
    summary.textContent = `${client} on ${platform} · ${access} · ${days} days. Your existing account approval is required before access is issued.`;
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
    ivMcpMessage(ivMcpPreviewOnly() ? "Review the choices here. Open a signed-in workspace to issue access." : "Review permissions, then approve the new connection using your existing account factor.");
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
    const tools = document.getElementById("mcp-tools"); if (tools) tools.textContent = "Connect to your workspace to load its tool catalogue.";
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
    ["mcp-name", "mcp-scope", "mcp-days", "mcp-platform", "mcp-client", "mcp-action-mode", "mcp-auto-consent", "mcp-next", "mcp-back"].forEach((id) => { const field = document.getElementById(id); if (field) field.disabled = editingBlocked; });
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
    buildNavigation();
    buildHeader();
    buildBetaNotice();
    buildCommandPalette();
    buildManifestEditorExperience();
    bindGlobalKeys();
    const settingsObserver = new MutationObserver(() => buildSettingsNavigation());
    const settingsHost = document.getElementById("auth-settings-content");
    if (settingsHost) settingsObserver.observe(settingsHost, { childList: true });
    buildSettingsNavigation();
    buildPageArchitecture();
    ["input", "change"].forEach((eventName) => document.addEventListener(eventName, (event) => {
      if (event.target?.closest?.("#view-pipelines")) window.ivPipelineDraftDirty = true;
    }, true));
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
  let navigatingHistory=false, viewName="", requestGeneration=0, searchSequence=0;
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
    if(viewName==="overview")updateHome();
  }
  let reportedIssues = [];
  const adviceNotice = byId("operator-advice-notice");
  let noticeTarget = null, observedRevisions = null;
  function setIssues(payload) {
    reportedIssues = payload.available === false ? [] : (payload.issues || []);
    if (adviceNotice) {
      const revisions = new Set(reportedIssues.map(row => row.id + ":" + row.revision));
      if (!revisions.has(adviceNotice.dataset.observation)) adviceNotice.hidden = true;
      if (observedRevisions && !window.ivDashboardAccess?.paused) {
        const changed = reportedIssues.filter(row => !observedRevisions.has(row.id + ":" + row.revision));
        const next = issueRows(changed).find(row => row[3]);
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
  byId("operator-advice-dismiss")?.addEventListener("click", () => { adviceNotice.hidden = true; });
  byId("operator-advice-open")?.addEventListener("click", () => {
    if (!noticeTarget || !reportedIssues.some(row => row.id + ":" + row.revision === adviceNotice.dataset.observation)) return;
    const [, , view, target] = noticeTarget;
    adviceNotice.hidden = true;
    if (available(view)) openScope(target.kind,target.id,target.label,target.hostId,view);
  });
  function openRecommendations() {
    if (!reviewOverview || !available("overview")) return false;
    openScope("fleet", "", "Entire fleet");
    const panel = byId("desk-attention-label");
    panel.tabIndex = -1;
    panel.focus();
    return true;
  }
  function issueRows(issues) {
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
  let appTargets = [], reviewBusy = false;
  function reviewServiceRestart(agentId, name, instance, hostId, label) {
    if (!reviewOverview || !available("overview") || !window.ivWorkspace?.allowed?.("workloads.control")) return;
    const selected = focus();
    if (!hostId && selected.kind === "agent" && selected.id === agentId) {
      hostId = selected.hostId;
      label = selected.label;
    }
    if (!agentId || !hostId || !name || !/^[0-9a-f]{32}$/.test(instance)) {
      showToast("Refresh the service report before restarting.", "info"); return;
    }
    openScope("agent",agentId,label || agentId,hostId);
    void requestAppRestart({service:name, instance, agent_id:agentId, host_id:hostId},label || agentId);
  }
  function updateOutputShortcut() {
    const link = byId("app-log-workload-controls");
    if (link) link.hidden = !(reviewOverview && focus().kind === "agent" && available("overview"));
  }
  byId("app-log-workload-controls")?.addEventListener("click", () => {
    if (focus().kind !== "agent") return;
    navigate("overview");
    if (restartPanel && !restartPanel.hidden) restartButton.focus(); else focusReviewTitle();
  });
  function showRestartState(op) {
    if (!restartState) return;
    if (op && (op.agent !== focus().id || restarts.get(op.agent) !== op)) return;
    const visible = !!op && focus().kind === "agent";
    restartState.hidden = !visible;
    window.ivWorkspacePresentation?.restart(visible ? op : null);
    if (visible) {
      updateReviewText(restartState, op.message);
      restartState.dataset.pending = String(op.pending);
    }
  }
  function updateAppControl(agent, hostId) {
    if (!restartPanel) return;
    const selected = focus(), runtime = agent?.runtime_status || agent?.runtime || {};
    const age = Date.now()/1000 - Number(agent?.runtime_status_at);
    appTargets = [];
    if (selected.kind === "agent" && agent && window.ivWorkspace?.allowed?.("workloads.control") &&
        !window.APP_CONFIG?.demo_mode && !agent.operator_stopped && !agent.locked && agent.status === "online" &&
        age >= -5 && age < 70 && runtime.app_restart_protocol === 1 && runtime.app_restart_host === hostId &&
        runtime.payload_mode === "process" && runtime.payload_hash === agent.payload_hash) {
      appTargets = Object.entries(runtime.services || {}).filter(([,s]) => s?.alive === true && s.manager === "agent" && /^[0-9a-f]{32}$/.test(s.instance))
        .map(([service,s]) => ({service, instance:s.instance, agent_id:selected.id, host_id:hostId}));
    }
    const oldValue = appChoice.value, names = appTargets.map(t => t.service);
    if (appChoice.dataset.names !== JSON.stringify(names)) {
      appChoice.replaceChildren(...names.map(n => new Option(n,n)));
      if (names.includes(oldValue)) appChoice.value = oldValue;
      appChoice.dataset.names = JSON.stringify(names);
    }
    restartPanel.hidden = !appTargets.length;
    const op = restarts.get(selected.id);
    restartButton.disabled = reviewBusy || !!op?.pending;
    showRestartState(op);
  }
  async function followAppRestart(op) {
    const scope = {kind:"agent", id:op.agent, hostId:op.host};
    while (op.pending && restarts.get(op.agent) === op && Date.now() < op.deadline && !window.ivDashboardAccess?.paused) {
      try {
        const records = await resources("receipts,agents",scope,"",24,AbortSignal.timeout(6000));
        const receipt = records.receipts?.items?.find(r => r.command_id === op.id && r.agent_id === op.agent &&
          r.launcher_host_id === op.host && r.command === "restart-app" && r.service === op.service);
        const agent = records.agents?.items?.find(a => a.agent_id === op.agent && a.launcher_host_id === op.host);
        const service = agent?.runtime_status?.services?.[op.service];
        if (receipt?.status === "failed" || receipt?.status === "cancelled") {
          op.confirmed = 0;
          op.message = receipt.error || "Application restart cancelled. Check the current process."; op.pending = false;
        } else if (receipt?.status === "completed") {
          const matched = typeof receipt.replacement_instance === "string" && !!receipt.replacement_instance &&
            service?.instance === receipt.replacement_instance && service?.alive === true;
          const age = Date.now()/1000 - Number(agent?.runtime_status_at);
          const fresh = matched && age >= -5 && age < 70 && agent?.status === "online" &&
            !agent.operator_stopped && !agent.locked && !!agent.payload_hash &&
            agent.runtime_status?.payload_hash === agent.payload_hash;
          const checkAge = Date.now()/1000 - Number(service?.health_observed_at);
          const checked = fresh && service.health_check === "http" && service.healthy === true &&
            checkAge >= -5 && checkAge < 70 && Number(service.health_observed_at) >= Number(receipt.issued_at);
          const replacedAgain = service?.instance && service.instance !== receipt.replacement_instance && Number(agent?.runtime_status_at) > Number(receipt.completed_at);
          op.confirmed = checked ? 3 : fresh ? 2 : 1;
          op.message = replacedAgain ? "Application restarted. A newer process has since been reported." :
            checked ? "Application restarted. Configured health check passed. Verify the original request." :
            fresh && service.health_check === "process" ? "New application process is running. No HTTP check is configured. Verify the original request." :
            !fresh ? "Restart acknowledged. Waiting for a current report from the replacement process…" :
            "New process reported. Waiting for a fresh application health check…";
          op.pending = !(replacedAgain || checked || (fresh && service.health_check === "process"));
        } else if (receipt?.status === "acknowledged") {
          op.confirmed = 1;
          op.message = "Restart offered to the agent. Waiting for the replacement process…";
        }
      } catch (_) {
        op.confirmed = Math.min(1,op.confirmed || 0);
        op.message = "Waiting for a fresh restart receipt…";
      }
      showRestartState(op);
      if (op.pending) await new Promise(resolve => setTimeout(resolve, 1500));
    }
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
  async function requestAppRestart(target,label) {
    if (reviewBusy || restarts.get(target.agent_id)?.pending) return;
    reviewBusy = true; restartButton.disabled = true;
    try {
      const ok = await reviewFleetTargets("Restart application " + target.service, "workload", [target.agent_id],
        {rowName:label, detail:"Restart only " + target.service + " in " + label + ". Its agent, gateway and other services stay online."});
      if (!ok || focus().id !== target.agent_id) return;
      const approval = await getActionApproval("Restart application");
      const response = await fetch("/client/api/agent/command", {method:"POST",headers:{"Content-Type":"application/json","X-Infraveil-Approval":approval},
        body:JSON.stringify({...target,command:"restart-app"})});
      const result = await response.json();
      if (!response.ok || !result.command_id) throw Error(result.error || "Restart request was not accepted.");
      const op = {id:result.command_id,agent:target.agent_id,host:target.host_id,service:target.service,
        deadline:Date.now()+180000,pending:true,message:"Restart requested. Waiting for the agent…"};
      restarts.set(op.agent,op);showRestartState(op);void followAppRestart(op);
    } catch (e) {
      const op={agent:target.agent_id,pending:false,message:e.message || "Restart approval was cancelled."};
      restarts.set(op.agent,op);showRestartState(op);
    } finally { reviewBusy=false;updateHome(); }
  }
  function logBounds(){return bounds && bounds.agent===focus().id ? bounds : null;}
  function logWindow(epoch, scope){
    bounds={start:Math.max(0,epoch-120),end:epoch+120,agent:scope.id};
    byId("desk-log-range").textContent="Application output · "+time(bounds.start)+" – "+time(bounds.end);
    byId("desk-log-filter").hidden=false;navigate("app-logs");if(typeof fetchAppLogs==="function")fetchAppLogs();
  }
  byId("desk-log-all")?.addEventListener("click",()=>{bounds=null;byId("desk-log-filter").hidden=true;fetchAppLogs();});
  function epoch(value){
    if(!value)return null;const n=typeof value==="number"?value:Date.parse(value)/1000;
    return Number.isFinite(n)&&n>0?Math.floor(n):null;
  }
  function navigate(view) { if(available(view))window.switchView(view); }
  function viewChanged(name) {
    if(!available(name))return;
    viewName=name;window.ivWorkspaceTour?.viewChanged(name);window.ivGatewayAssessment?.viewChanged(name);
    window.ivWorkspacePresentation?.selectView(name);
    readSection();
    updateOutputShortcut();
    if(name==="editor"){
      const view=byId("view-editor");view.dataset.deskEditor="summary";
      const wizard=byId("runtime-wizard");if(wizard)byId("contract-wiring")?.append(wizard);

    }
    const url=new URL(location.href);
    const desired=name==="editor"?"deployments":name;
    if(!navigatingHistory && url.searchParams.get("view")!==desired) {
      url.searchParams.set("view",desired);
      history[history.state?.desk?"pushState":"replaceState"]({desk:true,deskScope:focus()},"",url);
    }
    document.querySelectorAll(".nav-item[id^=nav-]").forEach(link=>{
      if(link.classList.contains("ns-destination"))return;
      if(link.id==="nav-"+name)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    });
    if(name==="overview") { updateHome(); loadHistory(); }
  }
  window.addEventListener("popstate",event=>{
    navigatingHistory=true;
    try{restoreHistoryScope(event.state,true);navigate(initialView(ivWorkspace.defaultView()));}
    finally{navigatingHistory=false;}
  });
  function openScope(kind,id,label,host,view) {
    window.setGlobalFleetScope?.({kind,id,label,hostId:host||""});

    navigate(view||"overview");
  }
  function focusReviewTitle() {
    const title = byId("desk-focus-title");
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
        health:reviewHealthOrder.includes(status) ? status : "unknown",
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
      const health = text("span", reviewHealthLabel[workload.health], "review-health");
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
      row.append(name,server,status,metric("cpu","CPU"),metric("memory","Memory"),lastReport);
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
    byId("desk-scoped-traffic").hidden=!scoped;byId("desk-scoped-chart").hidden=!scoped;
    byId("overview-chart").hidden=scoped || byId("overview-chart").dataset.hasSamples!=="true";const empty=byId("desk-traffic-empty");if(empty)empty.hidden=scoped||!byId("overview-chart").hidden;byId("desk-window-label").textContent=scoped?"15 minutes ago":"5 minutes ago";
    if(scoped){
      if(byId("desk-attention-items").dataset.scope!==selected.kind+selected.id){
        byId("desk-attention-items").dataset.scope=selected.kind+selected.id;renderAttention([["Awaiting scoped report",selected.label]]);
        byId("desk-wire-nodes").replaceChildren();byId("desk-neighbors").replaceChildren();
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
  async function resources(kinds, selected, query, limit, signal) {
    const params=new URLSearchParams({kinds,page:"1",limit:String(limit),q:query,sort:"recent",scope_kind:selected.kind,
      scope_id:selected.id||"",scope_host_id:selected.hostId||"",scope_ids:(selected.ids||[]).join(","),scope_host_ids:(selected.hostIds||[]).join(","),scope_selection_type:selected.selectionType||"agent"});
    const response=await fetch("/client/api/fleet/resources?"+params,{cache:"no-store",signal});
    if(!response.ok)throw Error("Inventory unavailable");
    return (await response.json()).resources||{};
  }
  // Only fetch the visible section. Scope changes invalidate both the request and its rows.
  let readController=null;
  function resetSectionReads(){
    readController?.abort();readController=null;
    const recent=byId("ns-incident-activity");
    if(recent)recent.hidden=true;
    for(const id of ["ns-release-list","ns-incident-log","ns-release-meta"]){
      const panel=byId(id);if(panel)panel.replaceChildren();
    }
    window.ivWorkspacePresentation?.requested(null);
  }
  async function readSection(){
    resetSectionReads();
    const incident=viewName==="incidents",apps=viewName==="updates"&&!byId("ns-release-apps")?.hidden;
    const list=byId(incident?"ns-incident-log":"ns-release-list");
    if(!list||(!apps&&!incident)||window.ivWorkspace?.stale||window.ivDashboardAccess?.paused)return;
    if(!available(viewName)||!available(incident?"overview":"deployments"))return;
    const selected=focus(),scope=JSON.stringify(selected),here=viewName;
    const signal=(readController=new AbortController()).signal;
    const stillHere=()=>!signal.aborted&&viewName===here&&JSON.stringify(focus())===scope&&
      !window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused&&available(here)&&available(incident?"overview":"deployments");
    if(incident)byId("ns-incident-activity").hidden=false;
    else if(selected.kind==="fleet"&&available("trust-receipts")&&window.ivWorkspace.allowed("release.manage"))window.ivApproval?.refresh();
    list.append(text("p","Reading the latest report…","ns-empty"));
    try {
      const data=await resources(incident?"receipts":"agents,hosts",selected,"",incident?8:50,signal);
      if(!stillHere())return;
      const rows=incident?data.receipts?.items:data.agents?.items;
      if(!Array.isArray(rows))throw Error("No report");
      const stage=document.createDocumentFragment();
      if(incident){
        for(const row of rows){
          const at=epoch(row.completed_at||row.acknowledged_at||row.updated_at||row.issued_at||row.created_at);
          const item=text("div","","ns-activity-row");
          const icon=document.createElement("i");icon.dataset.lucide="activity";
          const label=String(row.command||"Operator request").replace(/[-_]/g," ");
          item.append(icon,text("strong",label.charAt(0).toUpperCase()+label.slice(1)),text("span",row.status||row.state||"Outcome unconfirmed"),text("time",at?time(at):"Time unavailable"));
          stage.append(item);
        }
      }else{
        const hosts=new Map((data.hosts?.items||[]).map(h=>[h.host_id,h.name]));
        const head=text("div","","ns-row-head");
        for(const title of ["Application","Reported release","Server","Health",""])head.append(text("span",title));
        if(rows.length)stage.append(head);
        for(const row of rows){
          const hostId=row.launcher_host_id||"",ident=row.agent_id;
          const host=hosts.get(hostId)||row.host_label||row.host_name||(hostId?"Assigned server":"Unassigned");
          const observed=window.ivWorkloadRuntimeEvidence?.(row,(data.hosts?.items||[]).find(h=>h.host_id===hostId));
          const runtime=row.runtime_status||{},version=runtime.payload_version;
          const title=row.name||"Unnamed application";
          const item=text("div","","ns-row"),object=text("div","","ns-object");
          const symbol=text("span","","ns-glyph"),icon=document.createElement("i");icon.dataset.lucide="box";
          symbol.append(icon);object.append(symbol,text("strong",title));
          const status=text("span",observed?.healthy?"Healthy":observed?.label||"Unconfirmed","ns-state");
          status.dataset.tone=observed?.healthy?"good":observed?.label==="App reported unhealthy"?"bad":"idle";
          const value=version?String(version):runtime.payload_hash?String(runtime.payload_hash).slice(0,12):"No report";
          const revision=text("span",value,"ns-revision");
          revision.title=runtime.payload_hash||"Last reported application version";
          item.append(object,revision,text("span",host,"ns-release-host"),status);
          if(ident&&available("overview")){
            const inspect=action("Inspect",()=>openScope("agent",ident,title,hostId));
            inspect.className="ns-small";inspect.setAttribute("aria-label","Inspect "+title);
            item.append(inspect);
          }
          stage.append(item);
        }
        const total=data.agents?.page?.total_items;
        byId("ns-release-meta").textContent=[selected.label||"Current scope",Number.isSafeInteger(total)?`${rows.length} of ${total}`:`${rows.length} listed`,"Last reported version"].join(" · ");
      }
      if(!rows.length)stage.append(text("p",incident?"No recorded actions for this scope.":"No applications in this scope.","ns-empty"));
      list.replaceChildren(stage);
      window.lucide?.createIcons({root:list});
      window.ivWorkspacePresentation?.arrive(list);
    }catch(error){
      if(stillHere())list.replaceChildren(text("p",incident?"Recent activity is unavailable.":"Application reports are unavailable. Refresh to retry.","ns-empty"));
    }
  }
  function setupSections(){
    const get=byId;
    const activity=get("ns-incident-activity"),appPanel=get("ns-release-apps");
    if(activity){
      const badge=get("ns-status-link");
      badge.hidden=!available("status-page");
      const receipts=get("ns-receipts");
      receipts.hidden=!available("trust-receipts");
      receipts.onclick=()=>{
        if(!available("trust-receipts"))return;
        navigate("trust-receipts");
        document.querySelector('#view-trust-receipts [data-iv-local-key="evidence"]')?.click();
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
      approvals.hidden=!available("trust-receipts");
      const controls=[...document.querySelectorAll("[data-ns-release]")];
      controls[0].hidden=!available("deployments");
      const show=chosen=>{
        if(chosen.hidden)return;
        for(const control of controls){
          get(control.getAttribute("aria-controls")).hidden=control!==chosen;
          control.setAttribute("aria-pressed",String(chosen===control));
        }
        if(viewName==="updates"){
          readSection();
          window.ivWorkspacePresentation?.arrive(get(chosen.getAttribute("aria-controls")));
        }
      };
      for(const tab of controls)tab.onclick=()=>show(tab);
      if(!controls[0].hidden)show(controls[0]);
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
        byId("desk-scoped-traffic").textContent=data?.available?data.requests+" received requests in the last 15 minutes for "+selected.label:"Traffic unavailable for this scope.";
        const buckets=data?.buckets||[],max=Math.max(1,...buckets.map(b=>b.requests));
        window.ivWorkspacePresentation?.displayTraffic(byId("desk-scoped-chart"),data?.available ? buckets.map(b=>b.requests) : [],60);
        byId("desk-scoped-chart").replaceChildren(...buckets.map(b=>{const bar=text("span",null,"desk-sample");bar.style.height=(100*b.requests/max)+"%";bar.title=time(b.start)+" · "+b.requests+" received";return bar;}));
      }
    } catch (error) {
      if (error.name !== "AbortError" && generation === requestGeneration) {
        byId("desk-scoped-traffic").textContent = "Traffic unavailable for this scope.";
        byId("desk-scoped-chart").replaceChildren();
        window.ivWorkspacePresentation?.displayTraffic(byId("desk-scoped-chart"),[],60);
      }
    }
  }
  async function loadHistory() {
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
        const recent = plans.receipts?.items?.find(r => r.agent_id === selected.id && r.command === "restart-app" &&
          Date.now()/1000 - Number(r.issued_at) < 180 && ["queued","acknowledged","completed"].includes(r.status));
        if (recent) {
          const op={id:recent.command_id,agent:recent.agent_id,host:recent.launcher_host_id,service:recent.service,
            deadline:Number(recent.issued_at)*1000+180000,pending:true,message:"Checking the application restart receipt…"};
          restarts.set(op.agent,op);showRestartState(op);void followAppRestart(op);
        }
      }
      if(selected.kind==="launcher"){
        const server=plans.hosts?.items?.find(h=>h.host_id===selected.id);
        renderAttention([[server?.name||selected.label,server ? "Last launcher sync: "+time(server.last_sync)+" · "+(plans.agents?.page?.total??plans.agents?.items?.length??0)+" assigned workloads" : "No current host observation.","capacity-audit"]]);
      }
      const rows=(plans.receipts?.items||[]).map(r=>{
        const at=epoch(r.completed_at||r.failed_at||r.acked_at||r.acknowledged_at||r.updated_at||r.issued_at||r.created_at);
        const status=r.status||r.state||"Outcome unconfirmed";
        const prepared=r.issued_by==="demo-placement" && r.command==="restart" && !r.acked_at && !r.completed_at;
        if(prepared&&["queued","expired","failed"].includes(status)){
          return {at,title:"Demo setup",detail:status==="queued"?"Waiting for the server to acknowledge setup.":"No server acknowledgment. Startup unconfirmed.",group:status};
        }
        return {at,title:r.command||"Operator request",detail:status};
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
          const neighbors=await resources("agents",{kind:"launcher",id:agent.launcher_host_id},"",8,signal);
          if(generation!==requestGeneration)return;
          const rest=(neighbors.agents?.items||[]).filter(a=>a.agent_id!==agent.agent_id),container=byId("desk-neighbors");
          container.replaceChildren(text("span","On the same server","desk-neighbor-label"));
          if(!rest.length)container.append(text("span","No other workload in this inventory page."));
          for(const sibling of rest)container.append(action(sibling.name+" · "+(window.ivWorkloadRuntimeEvidence?.(sibling,host)?.label||"Unknown"),()=>openScope("agent",sibling.agent_id,sibling.name,agent.launcher_host_id)));
          container.append(action("All server workloads",()=>openScope("launcher",agent.launcher_host_id,host?.name||agent.launcher_host_id,"","deployments")));
        }
        const runtime=agent?.runtime_status||{};
        const at=epoch(runtime.runtime_observed_at);
        if(at && runtime.payload_hash)rows.push({at,title:"Application package reported",detail:runtime.payload_hash===agent.payload_hash?"Desired package observed":"Different package observed"});
        if(at)for(const [name,svc] of Object.entries(runtime.services||{})){
          if(typeof svc.healthy==="boolean")rows.push({at,title:name+" health observation",detail:svc.healthy?"Check passed":"Check failed"});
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
      const grouped=[];
      for(const row of rows){
        const previous=grouped.at(-1);
        if(row.group&&row.group===previous?.group)previous.repeats=(previous.repeats||1)+1;
        else grouped.push(row);
      }
      lastHistory=signature;byId("desk-history").replaceChildren(...(grouped.length?grouped.slice(0,12).map(r=>{
        const row=document.createElement("li");row.append(text("time",time(r.at)),text("strong",r.repeats?r.title+" × "+r.repeats:r.title),text("span",r.detail));
        if(selected.kind==="agent" && r.at)row.append(action("Output at this time",()=>logWindow(r.at,selected)));
        return row;
      }):[text("li","No retained operations in this scope.")]));
    }catch(error){if(error.name!=="AbortError"&&generation===requestGeneration){lastHistory="";byId("desk-history").textContent="Operation history is unavailable.";}}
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
  async function search(query) {
    const box=byId("desk-matches");if(!box)return;
    const generation=++searchSequence;searchController?.abort();entries=[];
    box.replaceChildren();box.hidden=!query.trim();
    if(box.hidden)return;
    searchController=new AbortController();
    try{
      const res=await resources("hosts,agents",{kind:"fleet"},query.trim(),8,searchController.signal);
      if(generation!==searchSequence)return;
      entries=[...(res.hosts?.items||[]).map(r=>["launcher",r.host_id,r.name||r.host_id,""]),...(res.agents?.items||[]).map(r=>["agent",r.agent_id,r.name||r.agent_id,r.launcher_host_id])];
      box.replaceChildren(...(entries.length?entries.map(entry=>action((entry[0]==="agent"?"Workload · ":"Server · ")+entry[2],()=>choose(entry))):[text("span","No matching server or workload.")]));
    }catch(error){if(generation===searchSequence&&error.name!=="AbortError")box.textContent="Search unavailable. Try again.";}
  }
  function choose(entry){
    openScope(...entry);const input=byId("iv-fleet-search");input.value="";search("");input.focus();
  }
  let searchTimer;
  const searchInput=byId("iv-fleet-search");
  searchInput?.addEventListener("input",()=>{clearTimeout(searchTimer);searchSequence++;entries=[];searchController?.abort();searchTimer=setTimeout(()=>search(searchInput.value),140);});
  searchInput?.addEventListener("keydown",event=>{if(event.key==="Escape"){search("");return;}if(event.key==="Enter" && searchInput.value.trim()){event.preventDefault();event.stopImmediatePropagation();if(entries.length)choose(entries[0]);}},true);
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
      case "restart":case "stop":sendNodeCommand(id,target.dataset.rowAction,label);break;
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
  window.addEventListener("DOMContentLoaded",()=>restoreHistoryScope(history.state,false));
  window.addEventListener("iv:fleet-scope-change",()=>{
    updateOutputShortcut();
    const scope=focus(),url=new URL(location.href);if(["agent","launcher"].includes(scope.kind)){
      url.searchParams.set("focus",scope.kind);url.searchParams.set("target",scope.id);
      if(scope.hostId)url.searchParams.set("host",scope.hostId);else url.searchParams.delete("host");
    }else for(const key of ["focus","target","host"])url.searchParams.delete(key);
    history.replaceState({...history.state,deskScope:scope},"",url);if(bounds && !logBounds()){bounds=null;byId("desk-log-filter").hidden=true;}
    updateHome();loadHistory();readSection();
  });
  const sourcePages=new Map();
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
      const button=action(label,()=>{sourcePages.set(view,{key,page:result.number+delta});if(view==="app-logs")fetchAppLogs(true);else hydrateFleetSurface(view,{force:true});});
      button.disabled=!allowed;bar.append(button);
    }
  }
  window.ivDesk=Object.freeze({viewChanged,initialView,observations,statusSnapshot,time,openScope,openRecommendations,setIssues,reviewServiceRestart,loadHistory,logBounds,sourceParams,sourcePage});
})();

(function startupSequence(){
 const byId=id=>document.getElementById(id),list=byId("order-steps"),lane=byId("order-lane");
 if(!list)return;
 let original=null,draft=null,revision="",dragged=null,busy=false;
 function note(value){byId("order-state").textContent=value;}
 function id(row){return row.host_id && lane.value==="launcher_order"?row.host_id:row.agent_id;}
 function label(row){const items=lane.value==="launcher_order"?window.__launcherHosts:window.__launcherAgents;return items?.find(item=>(item.agent_id||item.host_id)===id(row))?.name||id(row);}
 function changed(){return !!draft && JSON.stringify(draft)!==JSON.stringify(original);}
 function move(from,to){if(busy||!draft||from===to)return;const rows=draft[lane.value];if(from<0||to<0||from>=rows.length||to>=rows.length)return;
   rows.splice(to,0,rows.splice(from,1)[0]);rows.forEach((row,i)=>row.order=i+1);render();byId("order-steps").children[to]?.querySelector("button")?.focus();}
 function render(){
  list.replaceChildren();if(!draft)return;
  draft[lane.value].forEach((row,index)=>{
    const li=document.createElement("li"),name=document.createElement("strong"),delay=document.createElement("input"),time=document.createElement("label");
    name.textContent=(index+1)+" · "+label(row);li.draggable=true;li.ondragstart=()=>dragged=index;li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();if(dragged!==null)move(dragged,index);dragged=null;};li.ondragend=()=>dragged=null;
    li.append(name);time.textContent="Delay (seconds) ";delay.type="number";delay.min=0;delay.max=86400;delay.value=row.delay_seconds||0;
    delay.onchange=()=>{if(!delay.reportValidity())return;row.delay_seconds=Number(delay.value);byId("order-save").disabled=!changed();note("Unsaved startup sequence.");};time.append(delay);li.append(time);
    for(const [offset,title] of [[-1,"Earlier"],[1,"Later"]]){const b=document.createElement("button");b.type="button";b.className="btn-secondary";b.textContent=title;b.setAttribute("aria-label",title+" · "+label(row));b.disabled=index+offset<0||index+offset>=draft[lane.value].length;b.onclick=()=>move(index,index+offset);li.append(b);}
    list.append(li);
  });byId("order-save").disabled=!changed()||busy;note(changed()?"Unsaved startup sequence.":"Current saved sequence · "+draft[lane.value].length+" entries");
 }
 lane.onchange=render;
 async function load(){
  if(busy)return;busy=true;byId("order-load").disabled=true;
  try{const r=await fetch("/client/api/rollout/order",{cache:"no-store"});if(!r.ok)throw Error("The current sequence could not be read.");const data=await r.json();
   original=data.rollout_plan;draft=JSON.parse(JSON.stringify(original));revision=data.revision;render();window.dispatchEvent(new Event("infraveil:startup-order-read"));
  }catch(e){note(e.message);}finally{busy=false;byId("order-load").disabled=false;}
 }
 byId("order-load").onclick=()=>{if(!changed()||window.confirm("Discard the unsaved sequence and reload?"))load();};
 window.addEventListener("iv:sequence-proposal",async({detail})=>{
   if(busy)return;
   if(!draft)await load();if(!draft)return;
   lane.value=detail.kind==="launcher"?"launcher_order":"api_order";
   const rows=draft[lane.value],from=rows.findIndex(row=>id(row)===detail.from),to=rows.findIndex(row=>id(row)===detail.to);
   if(from<0||to<0){note("The saved plan changed. Reload to review its current entries.");return;}
   move(from,to);byId("order-board").scrollIntoView({block:"start"});
 });
 byId("order-save").onclick=()=>{
  if(!changed()||busy)return;
  const diff=[];for(const [key,idKey] of [["launcher_order","host_id"],["api_order","agent_id"]]){
    const old=new Map(original[key].map(r=>[r[idKey],r]));for(const r of draft[key]){const prev=old.get(r[idKey]);if(prev&&(r.order!==prev.order||r.delay_seconds!==prev.delay_seconds))diff.push(r[idKey]+": position "+prev.order+" → "+r.order+", delay "+prev.delay_seconds+" → "+r.delay_seconds+" s");}}
  const dialog=document.createElement("dialog");dialog.className="desk-order-dialog";const title=document.createElement("h3");title.textContent="Save revised startup sequence?";const changes=document.createElement("ol");
  for(const line of diff){const li=document.createElement("li");li.textContent=line;changes.append(li);}
  const cancel=document.createElement("button"),confirm=document.createElement("button");cancel.textContent="Cancel";confirm.textContent="Save sequence";cancel.autofocus=true;
  cancel.onclick=()=>dialog.close();confirm.onclick=async()=>{if(busy)return;busy=true;confirm.disabled=true;
    try{const data=await ivTeamsUI.request("/client/api/rollout/order",{method:"POST",protectedAction:!APP_CONFIG.demo_mode,body:{rollout_plan:draft,expected_revision:revision}});
      if(!data.success)throw Error("Save was not confirmed.");dialog.close();busy=false;await load();note("Saved. Runtime execution is reported separately.");
    }catch(e){note(e.message);dialog.close();}finally{busy=false;}
  };
  dialog.append(title,changes,cancel,confirm);document.body.append(dialog);dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();
 };
})();

window.ivRenderProtectionTotals=function(summary,detailLimited){
  const line=document.getElementById("pipeline-received-summary"),counts=document.getElementById("pipeline-received-counts");
  if(!line||!counts)return;
  if(!summary?.available){line.textContent="Current evidence is unavailable.";counts.replaceChildren();return;}
  line.textContent=summary.requests+" received requests · "+summary.affected_workloads+" workloads with security events · 15 minutes"+(detailLimited?" · Select one workload for retained stage executions.":"");
  const pipeline=summary.pipeline;
  const labels={allowed:"Allowed",limited:"Limited",blocked:"Blocked",decoy:"Decoy",unknown:"Unclassified"};
  const detail=document.getElementById("pipeline-coverage-detail");if(detail){
    detail.textContent=pipeline?.available?pipeline.requests.toLocaleString()+" received requests reported pipeline execution · "+Object.entries(pipeline.outcomes).map(([key,n])=>key+" "+n).join(" · "):"No pipeline execution totals were received for this window.";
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

(function minuteRecords(){
  const panel=document.getElementById("gateway-minute-evidence");if(!panel)return;
  const get=id=>document.getElementById("minute-records-"+id), list=get("list"), more=get("more");
  let minute=null,cursor=null,active=null,request=0;
  function reset(){request++;active?.abort();active=null;minute=null;cursor=null;panel.hidden=true;list.replaceChildren();more.hidden=true;}
  async function load(append){
    if(minute===null)return;
    active?.abort();active=new AbortController();const version=++request;
    const params=window.ivDesk.sourceParams("security");params.set("from_epoch",String(minute));params.set("until_epoch",String(minute+60));
    params.set("records_only","1");params.set("limit","25");if(append&&cursor)params.set("before_id",String(cursor));
    more.disabled=true;
    try{
      const reply=await fetch("/client/api/security/events?"+params,{cache:"no-store",signal:active.signal});
      if(!reply.ok)throw Error();const payload=await reply.json();if(request!==version)return;
      if(!append)list.replaceChildren();
      for(const row of payload.events||[]){const item=document.createElement("li"), name=document.createElement("strong"), detail=document.createElement("span");
        name.textContent=[row.type||row.event_type||"Event",row.method,row.path].filter(Boolean).join(" · ");
        detail.textContent=[row.time,window.agentNames?.[row.agent_id]||row.agent_id,row.message].filter(Boolean).join(" · ");item.append(name,detail);list.append(item);}
      cursor=payload.next_cursor;more.hidden=!cursor;
      get("status").textContent=list.children.length?list.children.length+" retained security records shown.":"No security event was retained in this minute. Gateway outcome totals are shown above.";
    }catch(error){if(version===request&&error.name!=="AbortError")get("status").textContent="Records unavailable. Select the minute to retry.";}
    finally{if(version===request){more.disabled=false;active=null;}}
  }
  window.addEventListener("infraveil:gateway-minute",event=>{reset();minute=event.detail.start;panel.hidden=false;get("status").textContent="Reading recorded events…";load(false);});
  window.addEventListener("iv:fleet-scope-change",()=>{reset();const chart=document.getElementById("sec-traffic-chart");if(chart)delete chart.dataset.selected;});
  window.addEventListener("infraveil:access-paused",reset);
  more.addEventListener("click",()=>load(true));get("close").addEventListener("click",()=>{const current=minute;reset();document.querySelector('.protection-minute[data-start="'+current+'"]')?.focus();});
})();

(function policyTargets(){
  const menu=document.getElementById("policy-target-picker");if(!menu)return;
  const select=document.getElementById("sec-scope-select"), field=document.getElementById("policy-target-search"),results=document.getElementById("policy-target-results"), status=document.getElementById("policy-target-status"), summary=menu.querySelector("summary");
  let timer, request=0, controller, page=1, pages=1;
  const previous=document.getElementById("policy-target-prev"),next=document.getElementById("policy-target-next");
  function choose(id,name){
    if(id!==select.value){
      if(window.ivWafEditor && !window.ivWafEditor.leave())return;
      select.replaceChildren(new Option("Entire workspace","global"));
      if(id!=="global")select.add(new Option(name,id));
      select.value=id;
      select.dispatchEvent(new Event("change",{bubbles:true}));
    }
    summary.textContent="Edit policy for "+name;menu.open=false;summary.focus();
  }
  async function search(){
    const version=++request;controller?.abort();controller=new AbortController();
    const query=new URLSearchParams({kinds:"agents",scope_kind:"fleet",page:String(page),limit:"20",q:field.value.trim(),sort:"name"});
    try{
      const response=await fetch("/client/api/fleet/resources?"+query,{cache:"no-store",signal:controller.signal});
      if(!response.ok)throw Error();const data=(await response.json()).resources?.agents;if(version!==request)return;
      const rows=data?.items||[];results.replaceChildren(...rows.map(row=>{const b=document.createElement("button");b.type="button";b.className="iv-button";b.textContent=row.name||row.agent_id;b.onclick=()=>choose(row.agent_id,row.name||row.agent_id);return b;}));
      const total=data?.page.total_items||0;pages=Math.max(1,Math.ceil(total/20));previous.disabled=page<=1;next.disabled=page>=pages;
      status.textContent=rows.length?total+" matching workloads · page "+page+" of "+pages:"No matching workloads.";
    }catch(error){if(version===request&&error.name!=="AbortError")status.textContent="Inventory unavailable. The edit target has been retained.";}
  }
  document.getElementById("policy-target-all").addEventListener("click",()=>choose("global","Entire workspace"));
  previous.onclick=()=>{if(page>1){page--;search();}};next.onclick=()=>{if(page<pages){page++;search();}};
  field.addEventListener("input",()=>{page=1;request++;controller?.abort();results.replaceChildren();clearTimeout(timer);timer=setTimeout(search,180);});
  menu.addEventListener("toggle",()=>{if(menu.open)search();else{clearTimeout(timer);request++;controller?.abort();}});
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
  const mayChange = () => !window.ivWorkspace?.stale && !window.ivDashboardAccess?.paused
    && !window.APP_CONFIG?.demo_mode && !window.APP_CONFIG?.workspace_locked && !window.APP_CONFIG?.payment_required;
  const reduce = () => document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = get("dashboard-page-scroll");
  if (!page || !document.body.matches('[data-console-experience="customer"],[data-console-experience="evaluation"]')) return;

  // Secondary routes stay on the existing handlers. Grouping must never grant
  // access, including when a billing-only member lacks the fleet overview.
  const sections = [
    ["Overview", "layout-grid", ["overview"]],
    ["Workloads", "boxes", ["deployments","catalog","process-supervisor","runtime-evidence","cache-queue","editor"]],
    ["Servers", "server", ["launcher","rollout","capacity-audit"]],
    ["Incidents", "triangle-alert", ["incidents"]],
    ["Releases", "git-branch", ["updates"], "Operations"],
    ["Approvals", "shield-check", ["trust-receipts"]],
    ["Protected VMs", "cuboid", ["protected-workloads"]],
    ["Gateway", "network", ["gateway-routes","security","pipelines","pipeline-logs"]],
    ["Logs", "square-terminal", ["app-logs","console","network","internal-network"], "Observe"],
    ["Reliability", "activity", ["reliability","status-page"]],
    ["Team", "users", ["teams"], "Workspace"],
    ["Integrations", "blocks", ["integrations","remediation"]],
    ["Settings", "settings", ["auth-settings","billing","usage","scale","export-data","settings"]],
    ["Help & support", "circle-help", ["docs","api-reference","support","feedback"]]
  ];
  const labels = {
    deployments:"Inventory", catalog:"Service catalog", "process-supervisor":"Processes",
    "runtime-evidence":"Runtime controls", "cache-queue":"Cache & queue", editor:"Configuration",
    launcher:"Inventory", rollout:"Placement", "capacity-audit":"Capacity",
    "gateway-routes":"Routes", security:"Security policy", pipelines:"Pipeline builder",
    "pipeline-logs":"Analytics", "app-logs":"Application output", console:"Agent logs",
    network:"Gateway requests", "internal-network":"Control traffic", reliability:"Endpoint health",
    "status-page":"Status page", integrations:"Event delivery", remediation:"MCP connections",
    "auth-settings":"Account & access", billing:"Billing & usage",
    "export-data":"Export data", docs:"Guides", "api-reference":"Starter API", support:"Support", feedback:"Feedback"
  };
  let activeView = "", currentSection, navigation, tabs, addMenu, addButton;
  const go = view => {
    if (canRead(view) && !window.ivWorkspace?.stale) window.switchView(view);
  };
  function buildRail() {
    const sidebar = query(".dashboard-sidebar");
    const host = sidebar?.querySelector(":scope > .flex-1");
    if (!host || !window.ivWorkspace || !get("iv-sidebar-toggle")) return false;
    const legacy = node("div","ns-legacy");
    legacy.hidden = true;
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
      const updateDot = control.querySelector("#nav-updates-dot");
      control.className = "nav-item ns-destination";
      control.dataset.section = name;
      control.title = caption;
      control.setAttribute("aria-label",caption);
      control.replaceChildren(glyph(icon), node("span","ns-name",caption));
      if (updateDot) control.append(updateDot);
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
    legacy.append(...host.childNodes);
    navigation = entries;
    const destinations = node("nav","ns-rail");
    destinations.setAttribute("aria-label","Workspace navigation");
    destinations.append(groups);
    host.replaceChildren(destinations,legacy);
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
    workspace.href = window.APP_CONFIG?.workspace_context?.synthetic ? "/client/demos" : "/client/workspaces";
    workspace.setAttribute("aria-label","Choose workspace");
    const caption=window.APP_CONFIG?.demo_mode ? window.ivWorkspace?.context?.synthetic ? (window.ivWorkspace.context.experience==="teams"?"Teams preview":"Normal preview") : "Evaluation" : window.APP_CONFIG?.business_name;
    workspace.append(glyph("layers"),node("span", "", caption || "Workspace"),glyph("chevrons-up-down"));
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
      const pill=node("a","ns-workspace-info");
      const demo=window.APP_CONFIG?.demo_mode===true;
      const preview=window.ivWorkspace?.context?.synthetic;
      const role=window.ivWorkspace?.context?.role;
      pill.href=demo?"/client/demos":"/client/workspaces";
      const caption=preview?"Demo preview":demo?"Evaluation":"Workspace";
      const info=node("span");
      info.append(node("strong",null,caption),node("small",null,preview?"Sample data":demo?"Connect a server":role||"Switch workspace"));
      pill.append(glyph(demo?"flask-conical":"layers"),info,glyph("chevrons-up-down"));
      pill.title=demo?"Choose a demo":"Switch workspace";
      footer.append(pill);
      const initials=accountButton.querySelector("span>span");
      if(initials)initials.textContent=(window.APP_CONFIG?.business_name||"IV").slice(0,1).toUpperCase();
      accountButton.classList.add("ns-avatar");
      actions.append(accountButton);
      const menu=get("user-menu");
      if(menu){
        document.body.append(menu);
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
    go("overview");
    window.dispatchEvent(new Event("iv:show-map"));
    requestAnimationFrame(()=>{
      get("operations-fleet-navigator")?.scrollIntoView({block:"start"});
      get("iv-fleet-search")?.focus({preventScroll:true});
    });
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
  function accountTabs(){
    const old=get("auth-settings-content")?.querySelector(".iv-settings-nav");
    if(!old || !old.querySelector("[data-settings-key]"))return [];
    const options=Object.entries(accountLabels).map(([key,title])=>{
      const original=old.querySelector(`[data-settings-key="${key}"]`);
      if(!original)return null;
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
    const home=view==="overview";
    const heading=tabs.parentElement;
    heading.hidden=home;
    heading.firstElementChild.textContent=section.control.getAttribute("aria-label");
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
    closeBulk();
    const sectionNode=get("view-"+view);
    if (view==="trust-receipts") {
      const setup=get("ns-server-setup");
      if(setup){
        const viaApproval=document.activeElement?.closest('#nav-trust-receipts,#ns-open-approvals,#ns-release-pending,#ns-receipts');
        setup.open=!viaApproval&&!window.ivWorkspace?.context?.synthetic;
        sectionNode.classList.toggle("ns-connected-setup",setup.open);
        if(setup.open)requestAnimationFrame(()=>{
          if(setup.open&&activeView===view)setup.scrollIntoView({block:"nearest"});
        });
      }
      const configure=sectionNode.querySelector('[data-iv-local-key="configure"]');
      if(configure && configure.getAttribute("aria-pressed")!=="true") configure.click();
    }
    closeSheet();
    requestAnimationFrame(()=>{if(activeView===view){enter(sectionNode);fitLists();}});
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
    "teams-members":"Team members","teams-invitations":"Pending team invitations","pw-workloads":"Protected workloads",
    "sec-top-threats":"Most frequent threats","sec-attack-patterns":"Observed gateway events","sec-event-list":"Gateway event log",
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
      const targets=view.querySelectorAll(".ns-frame,.ns-inventory-panel>.desk-inventory,#ns-topology,.operator-log-feed,#launcher-host-grid,#upd-changelog,#incident-list,#gateway-route-list,#ns-share-components,.ns-public-list,#reliability-cards");
      for(const list of targets){
        if(!list.getClientRects().length)continue;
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
    body.style.maxHeight=Math.max(40,above?top:bottom)+"px";
    body.style.left=Math.max(12,Math.min(innerWidth-body.offsetWidth-12,rect.right-body.offsetWidth))+"px";
    body.style.top=(above?rect.top-8-body.offsetHeight:rect.bottom+8)+"px";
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
    find.placeholder="Search workloads";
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
      el?.focus({preventScroll:true});
    }
  }
  function inspect(kind,id,label,hostId,trigger) {
    const app=kind==="agent", route=app?"deployments":"launcher";
    const permitted=()=>canRead(route)&&allowed("workspace.read")&&!window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused;
    if(!id||!permitted())return true;
    if(app&&window.ivWorkspaceTour?.choosingWorkload?.())return false;
    endInspection(false);closeSheet();closeAdd(false);window.ivCloseUserMenu?.();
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
        if(!app)selectLauncherHost(id);
        window.ivDesk.openScope(kind,id,heading.textContent,hostId,view);
      }));
    };
    const fact=(list,name,value)=>{
      const pair=node("div");pair.append(node("dt","",name),node("dd","",value||"—"));list.append(pair);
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
      const params=new URLSearchParams({scope_kind:kind,scope_id:id,scope_host_id:hostId||"",page:"1",limit:"50",kinds:"agents,hosts"});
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
            el.append(node("small","",[row.timestamp,row.service,row.stream].filter(Boolean).join(" · ")),node("pre","",row.message));body.append(el);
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
          body.append(node("h3","","Assigned workloads"));
          if(!rows.length)body.append(node("p","","No assignments reported on this page."));
          for(const row of rows){
            const item=button(row.name||row.agent_id,"ns-assignment",()=>inspect("agent",row.agent_id,row.name||row.agent_id,id,trigger));
            item.append(node("small","",window.ivWorkloadRuntimeEvidence(row,host).label));body.append(item);
          }
          if(data.resources.agents?.page?.total_items>rows.length)body.append(node("p","","Open Workloads to see all assignments."));
          return;
        }
        if(!app){
          const online=target.status==="online";
          section(online?"Online":"Offline","Last sync · "+reportTime(target.last_sync),online?"good":"idle");
          facts("Server details",[["Region",target.region],["Platform",runtime.platform?.system],["Assigned workloads",String(target.assigned_agent_ids?.length??"—")],["Capacity",String(target.max_apis??"—")],["Rollout order",String(target.rollout_order??"—")]]);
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
        section(evidence.label,summary,evidence.reports===3?"good":evidence.connected?"warn":"idle");
        const usage=target.reported_usage;
        const pct=k=>evidence.reports&&Number.isFinite(usage?.[k])?Math.round(usage[k])+"%":"—";
        const stats=node("div","ns-detail-stats");
        for(const [name,value] of [["CPU",pct("cpu")],["Memory",pct("memory")],["Version",runtime.payload_version||target.release_version||"—"]]){
          const tile=node("div");tile.append(node("small","",name),node("strong","",value));stats.append(tile);
        }
        body.append(stats);
        const stages=node("ol","ns-detail-steps");
        ["Agent connected","Processes running","Application healthy"].forEach((label,i)=>{
          const row=node("li","",label),ok=evidence.reports>i;
          row.append(node("span","",ok?"Confirmed":"Unconfirmed"));row.dataset.ok=String(ok);stages.append(row);
        });
        body.append(node("h3","","Startup"),stages);
        facts("Runtime details",[["Server",host?.name||target.host_label||(hostId?"Assigned server":"Unassigned")],["Runtime",target.runtime_profile||target.type],["Last report",reportTime(target.runtime_status_at)]]);
        const ids=node("details","ns-detail-identifiers");ids.append(node("summary","","Technical details"),node("code","","Workload ID · "+id));
        if(target.payload_hash)ids.append(node("code","","Contract · "+target.payload_hash));
        body.append(ids);
      }catch(err){
        if(valid())body.replaceChildren(node("p","","Couldn’t load these details. The last report may be out of date."),button("Try again","iv-button",()=>show(tab)));
      }
    }
    for(const tab of tabs)nav.append(button(tab,"",()=>show(tab)));
    const refresh=button("","ns-close ns-detail-refresh",()=>show(currentTab));
    refresh.append(glyph("refresh-cw"));refresh.setAttribute("aria-label","Refresh details");head.insertBefore(refresh,close);
    destination(app?"View logs":"Workloads",app?"app-logs":"deployments");
    destination(app?"Open workload":"Open server",app?"overview":"launcher",true);
    window.lucide?.createIcons({root:dialog});
    body.setAttribute("aria-live","polite");dialog.showModal();close.focus({preventScroll:true});show(tabs[0]);
    return true;
  }
  for(const evt of ["iv:fleet-scope-change","infraveil:workspace-stale","infraveil:session-expired","infraveil:access-paused","pagehide","popstate"]){
    window.addEventListener(evt,()=>endInspection(false));
  }

  function closeBulk(restore=false){
    for(const toggle of document.querySelectorAll(".ns-bulk-toggle[aria-expanded=true]")){
      toggle.setAttribute("aria-expanded","false");
      if(restore)toggle.focus({preventScroll:true});
    }
  }
  function compactBulk(){
    for(const id of ["workload","launcher"]){
      const bar=get(id+"-bulk-actions");
      if(!bar)continue;
      const toggle=button("Actions","ns-small ns-bulk-toggle",()=>{
        const next=toggle.getAttribute("aria-expanded")!=="true";
        closeBulk();closeSheet();closeAdd(false);
        toggle.setAttribute("aria-expanded",String(next));
      });
      toggle.append(glyph("chevron-down"));
      toggle.setAttribute("aria-expanded","false");
      toggle.setAttribute("aria-label",id==="launcher"?"Selected server actions":"Selected workload actions");
      get(id+"-selected-count").after(toggle);
      bar.addEventListener("click",event=>{
        const action=event.target.closest("button");
        if(action&&action!==toggle)closeBulk();
      });
      new MutationObserver(()=>{if(bar.classList.contains("hidden"))toggle.setAttribute("aria-expanded","false");})
        .observe(bar,{attributes:true,attributeFilter:["class"]});
    }
    document.addEventListener("click",event=>{if(!event.target.closest("#workload-bulk-actions,#launcher-bulk-actions"))closeBulk();});
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&query(".ns-bulk-toggle[aria-expanded=true]")){
        event.preventDefault();event.stopPropagation();closeBulk(true);
      }
    },true);
  }
  function inventoryInteractions(){
    const frame=query("#view-deployments .desk-inventory");
    if(!frame)return;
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
      state.status=get("ns-filter-state").value;
      state.runtime=get("ns-filter-runtime").value;
      state.sort=get("ns-workload-sort").value;
      btn.classList.toggle("ns-filtered",state.status!=="all"||state.runtime!=="all"||state.sort!=="state");
      ivQueueFleetInventoryQuery("deployments",state.query);
    };
    filters.addEventListener("change",apply);
    get("ns-filter-reset").onclick=()=>{
      get("ns-filter-state").value="all";get("ns-filter-runtime").value="all";get("ns-workload-sort").value="state";apply();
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
    if(!get("ns-topology")?.hidden)drawAssignments();
    if(currentSheet)positionSheet();
  }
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
      for(const item of items){
        const e=item.agent;
        const entry=node("button","ns-map-workload");entry.type="button";
        entry.dataset.target=e.agent_id;entry.dataset.host=id;entry.dataset.name=e.name||e.agent_id;
        const state=node("span","ns-state",item.evidence.label);state.dataset.tone=item.evidence.reports===3?"good":item.evidence.connected?"warn":"idle";
        entry.append(glyph("box"),node("span",null,entry.dataset.name),state,glyph("chevron-right"));card.append(entry);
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
    const show=activeView==="updates"&&!get("ns-release-apps").hidden&&Array.isArray(changes)&&
      (window.getFleetScope?.()?.kind||"fleet")==="fleet"&&allowed("release.manage")&&canRead("trust-receipts")&&!window.ivWorkspace?.stale&&!window.ivDashboardAccess?.paused;
    panel.hidden=!show;
    if(!show)return;
    get("ns-release-count").textContent=String(changes.length);
    if(!changes.length)list.append(node("p","ns-empty","No changes waiting for review."));
    for(const change of changes){
      const row=node("div","ns-request-row");
      const obj=node("span","ns-object"),icon=node("span","ns-glyph"),label=node("span");
      icon.append(glyph(change.kind==="Server update"?"server":"box"));
      label.append(node("strong","",change.name||"Review change"),node("small","",change.kind||"Check release identity"));
      obj.append(icon,label);
      const state=node("span","ns-state","Pending");state.dataset.tone="warn";
      row.append(obj,node("span","ns-request-version",[change.from,change.to].filter(Boolean).join(" → ")),node("span","",change.server||"—"),state);
      list.append(row);
    }
    window.lucide?.createIcons({root:list});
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
    const actions=query("#view-overview .review-header-actions");
    if(!actions || !mayChange())return;
    const add=document.createElement("div");
    add.className="ns-add-wrap";
    addButton=button("Add new","iv-button ns-add",()=>{
      if(!mayChange())return;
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
    reportMeter(holder,op.confirmed||0,["Agent accepted","New process","Health passed"],op.id,!op.pending);
  }
  function evaluation(phase,subject) {
    const holder=get("ns-evaluation-report");
    if(!holder)return;
    reportMeter(holder,phase,["Server verified","Starter healthy","Request verified"],subject);
  }
  function densityPreview(){
    const field=get("iv-theme-density");
    if(!field || get("ns-density-preview"))return;
    const sample=node("section","ns-density");
    sample.id="ns-density-preview";
    sample.setAttribute("aria-label","Table spacing preview");
    sample.append(node("strong",null,"Table spacing preview"));
    const rows=node("div","ns-density-rows");
    for(let i=0;i<6;i++){
      const row=node("span");
      row.append(node("i"),node("i"),node("i"));
      rows.append(row);
    }
    sample.append(rows,node("small","ns-comfort-copy","Comfortable · 4 rows in 240 px"),
      node("small","ns-compact-copy","Compact · 6 rows in 240 px"),node("small","ns-touch-copy","Compact · 5 touch rows in 240 px"));
    field.closest(".iv-theme-geometry")?.after(sample);
  }
  function displayTraffic(host,values,seconds) {
    if(!host || !Array.isArray(values))return;
    let figure=host.nextElementSibling;
    if(!figure?.classList.contains("ns-plot")){
      figure=node("div","ns-plot");
      host.after(figure);
    }
    const valid=values.length>1 && values.every(value=>Number.isFinite(value)&&value>=0);
    const peak=valid?Math.max(...values):0;
    const key=JSON.stringify([values,seconds]);
    if(figure.dataset.buckets===key)return;
    const initial=figure.hidden||!figure.dataset.buckets;
    figure.dataset.buckets=key;
    figure.replaceChildren();
    figure.hidden=!peak;
    host.classList.toggle("ns-chart-source",!!peak);
    if(!peak)return;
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
    const points=values.map((n,i)=>[(660*i/(values.length-1)).toFixed(2),(160-n*160/upper).toFixed(2)]);
    const d=points.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
    plot.append(svg("path",{d:d+" L660 160 H0Z",fill:"url(#"+gradientId+")"}),
      svg("path",{d,fill:"none",stroke:"currentColor","stroke-width":2.3,"vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
    const last=points.at(-1);
    const endpoint=node("span","ns-end-dot");endpoint.setAttribute("aria-hidden","true");
    endpoint.style.top=(Number(last[1])/1.6)+"%";
    figure.append(plot,endpoint);
    if(initial&&!reduce()&&endpoint.animate)endpoint.animate([{opacity:0},{opacity:1}],{duration:160,delay:460,fill:"backwards"});
    const caption="Gateway traffic, "+values.length+" intervals. Peak "+peak.toLocaleString()+" requests. Use the arrow keys to inspect each interval.";
    figure.setAttribute("role","group");
    figure.tabIndex=0;
    figure.setAttribute("aria-label",caption);
    const label=node("span","ns-readout");
    label.hidden=true;
    figure.append(label);
    let selected=values.length-1;
    const inspect=index=>{
      const i=Math.max(0,Math.min(values.length-1,index));
      selected=i;
      const time=(values.length-i)*seconds;
      label.textContent=values[i].toLocaleString()+" requests · "+(time>=60?Math.floor(time/60)+"m "+time%60+"s":time+"s")+" ago";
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
    figure.onblur=()=>{label.hidden=true;};
    figure.onkeydown=event=>{
      const positions={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:values.length-1};
      if(Object.hasOwn(positions,event.key)){event.preventDefault();inspect(positions[event.key]);}
      if(event.key==="Escape")label.hidden=true;
    };
    if(initial&&!reduce()&&plot.animate)plot.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],{duration:610,easing:"cubic-bezier(.25,.6,.25,1)"});
  }
  function registered(id,name,kind="agent"){
    if(!id || !name || !canRead("overview") || window.ivWorkspace.stale)return;
    const target=get("view-overview");
    get("ns-created")?.remove();
    const notice=node("section","ns-created");
    notice.id="ns-created";
    notice.setAttribute("role","status");
    const text=node("div");
    text.append(node("strong",null,name),node("p",null,kind==="agent"?
      "Registered in your fleet. Check its assignment and app report in Workloads.":
      "Registered in your fleet. Select this server during setup and wait for its first report."));
    notice.append(text,button(kind==="agent"?"Open workload":"Open server","iv-button",()=>{
      window.ivDesk?.openScope(kind,id,name,kind==="launcher"?id:"",kind==="agent"?"overview":"launcher");
    }),button("Dismiss","desk-link",()=>notice.remove()));
    target.querySelector(".review-page-head")?.after(notice);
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
    if(newServer&&register)newServer.onclick=()=>{
      register.hidden=!register.hidden;newServer.setAttribute("aria-expanded",String(!register.hidden));
      if(!register.hidden){arrive(register);get("launcher-host-name")?.focus();}
      fitLists();
    };
    frameLists();
    placementTabs();
    compactBulk();
    inventoryInteractions();
    overviewInteractions();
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
      closeAdd(false);
      if(addButton)addButton.disabled=true;
      restart(null);
      evaluation(0,"");
    });
  }
  addEventListener("infraveil:access-resumed",()=>{if(addButton)addButton.disabled=!mayChange();});
  window.ivWorkspacePresentation=Object.freeze({inspect,selectView,snapshot,restart,evaluation,densityPreview,displayTraffic,registered,inventory,assignments,arrive,requested,selectAccountTab,settingsReady(){if(activeView)selectView(activeView);}});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});
  else install();
})();
