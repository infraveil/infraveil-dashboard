// Runtime setup owns local draft preparation and guided-wizard state only.
// Editor storage, protected saving, requests, target/auth checks and host actions
// stay in the dashboard composition root. Original text/markup is preserved.
(function () {
  "use strict";

  function createController({
    document, readEditorFiles, readCurrentTab, isDemo, readTarget = () => "Selected workload",
    readTargetId = readTarget, readPortReport = () => null,
    readEditorValue = () => readEditorFiles()["infraveil.json"] || "", closeMenus = () => {},
    syncCurrentEditorFile, switchEditorTab, showRawRuntimeJson, ensureManifestFile,
    applyDraftText, showToast, escapeCodeHtml, refreshIcons, requestSave,
  }) {
    // BEGIN exact 9d719758 feature bodies with explicit dependency adapters.
        function parseEditorJsonFile(e) {
          try {
            const t = readEditorFiles()[e];
            return t ? JSON.parse(t) : null;
          } catch (e) {
            return null;
          }
        }
        function editorFileStem(e) {
          return String(e || "")
            .split("/")
            .pop()
            .replace(/\.[^.]+$/, "")
            .replace(/[^a-zA-Z0-9_-]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .toLowerCase();
        }
        function firstExistingEditorFile(e) {
          return e.find((e) => Object.prototype.hasOwnProperty.call(readEditorFiles(), e)) || "";
        }
        function portFromEditorContent(e, t) {
          const n = String(e || ""),
            o =
              n.match(/PORT\s*[:=]\s*["']?(\d{3,5})["']?/i) ||
              n.match(/listen\s*\(\s*(\d{3,5})/i) ||
              n.match(/app\.run\([^)]*port\s*=\s*(\d{3,5})/i);
          return o ? Number(o[1]) : t;
        }
        function detectRuntimeServicesFromEditor() {
          syncCurrentEditorFile();
          const e = [],
            t = new Set(),
            n = (e) =>
              String(e || "app")
                .replace(/[^a-zA-Z0-9_-]+/g, "-")
                .replace(/^-+|-+$/g, "")
                .toLowerCase() || "app",
            o = (o) => {
              const r = n(o.name);
              if (t.has(r)) return;
              (t.add(r), e.push({ ...o, name: r }));
            },
            r = parseEditorJsonFile("package.json"),
            s = firstExistingEditorFile([
              "server.js",
              "app.js",
              "index.js",
              "src/server.js",
              "src/app.js",
              "src/index.js",
            ]);
          if (r || s) {
            const e = String(r?.scripts?.start || "").trim(),
              t = String(r?.main || s || "server.js").trim(),
              n = s || (Object.prototype.hasOwnProperty.call(readEditorFiles(), t) ? t : firstExistingEditorFile([t, "server.js", "index.js"])) || "server.js",
              a = readEditorFiles()[n] || "";
            o({
              name: r?.name || editorFileStem(n) || "node-api",
              runtime: "node",
              entrypoint: n,
              start: e || `node ${n}`,
              port: portFromEditorContent(a, 18444),
              env: { NODE_ENV: "production" },
            });
          }
          const a = firstExistingEditorFile([
            "app.py",
            "main.py",
            "server.py",
            "api.py",
            "src/app.py",
            "src/main.py",
          ]);
          if (a || Object.prototype.hasOwnProperty.call(readEditorFiles(), "requirements.txt") || Object.prototype.hasOwnProperty.call(readEditorFiles(), "pyproject.toml")) {
            const e = readEditorFiles()[a] || "";
            o({
              name: editorFileStem(a) || "python-api",
              runtime: "python",
              entrypoint: a || "app.py",
              start: `python ${a || "app.py"}`,
              port: portFromEditorContent(e, 18445),
              env: { PYTHONUNBUFFERED: "1" },
            });
          }
          if (Object.prototype.hasOwnProperty.call(readEditorFiles(), "go.mod"))
            o({
              name: "go-api",
              runtime: "go",
              entrypoint: firstExistingEditorFile(["main.go", "cmd/server/main.go"]) || ".",
              start: "go run .",
              port: 18446,
            });
          if (Object.prototype.hasOwnProperty.call(readEditorFiles(), "Cargo.toml"))
            o({
              name: "rust-api",
              runtime: "rust",
              entrypoint: "Cargo.toml",
              start: "cargo run --release",
              port: 18447,
            });
          if (Object.prototype.hasOwnProperty.call(readEditorFiles(), "pom.xml") || Object.prototype.hasOwnProperty.call(readEditorFiles(), "build.gradle") || Object.prototype.hasOwnProperty.call(readEditorFiles(), "build.gradle.kts"))
            o({
              name: "java-api",
              runtime: "java",
              entrypoint: Object.prototype.hasOwnProperty.call(readEditorFiles(), "pom.xml") ? "pom.xml" : "build.gradle",
              start: Object.prototype.hasOwnProperty.call(readEditorFiles(), "pom.xml") ? "mvn spring-boot:run" : "gradle bootRun",
              port: 18448,
            });
          if (!e.length) {
            const t = firstExistingEditorFile(["index.html", "public/index.html", "dist/index.html"]);
            t &&
              o({
                name: "static-site",
                runtime: "static",
                entrypoint: t,
                start: `serve ${t.split("/").slice(0, -1).join("/") || "."}`,
                port: 18449,
              });
          }
          if (!e.length)
            o({
              name: "app",
              runtime: "node",
              entrypoint: "server.js",
              start: "node server.js",
              port: 18444,
              env: { NODE_ENV: "production" },
            });
          return e;
        }
        function buildGuidedRuntimeManifest() {
          const e = detectRuntimeServicesFromEditor(),
            t = e.map((e, t) => ({
              path: 0 === t ? "/*" : `/${e.name}/*`,
              service: e.name,
            })),
            n = {
              version: 1,
              mode: "process",
              services: e,
              routes: t,
              gateway: { listen: 18443 },
              env: { INFRAVEIL_GATEWAY_PORT: "18443" },
              persistent_paths: [{ path: "data", type: "dir" }],
            };
          return n;
        }
        function getRuntimeManifestDraft() {
          syncCurrentEditorFile();
          const e = String(readEditorFiles()["infraveil.json"] || "").trim();
          if (e && "{}" !== e) {
            try {
              const t = JSON.parse(e);
              if (t && Array.isArray(t.services) && t.services.length) return t;
            } catch (e) {}
          }
          return buildGuidedRuntimeManifest();
        }
        function commandInstallDefault(e) {
          const t = String(e.runtime || "").toLowerCase();
          if (e.install) return e.install;
          if ("node" === t)
            return Object.prototype.hasOwnProperty.call(readEditorFiles(), "package-lock.json") ? "npm ci" : "npm install";
          if ("python" === t)
            return Object.prototype.hasOwnProperty.call(readEditorFiles(), "requirements.txt") ? "python -m pip install -r requirements.txt" : "";
          if ("go" === t) return "go mod download";
          if ("rust" === t) return "cargo fetch";
          if ("java" === t) return Object.prototype.hasOwnProperty.call(readEditorFiles(), "pom.xml") ? "mvn dependency:resolve" : "gradle dependencies";
          return "";
        }
        function commandBuildDefault(e) {
          const t = String(e.runtime || "").toLowerCase();
          if (e.build) return e.build;
          if ("node" === t) {
            const t = parseEditorJsonFile("package.json");
            return t?.scripts?.build ? "npm run build" : "";
          }
          if ("go" === t) return "go build -o app .";
          if ("rust" === t) return "cargo build --release";
          if ("java" === t) return Object.prototype.hasOwnProperty.call(readEditorFiles(), "pom.xml") ? "mvn package" : "gradle build";
          return "";
        }
        function normalizeRuntimeServiceForForm(e, t = 0) {
          const n = e || {};
          return {
            name: n.name || `service-${t + 1}`,
            runtime: n.runtime || "node",
            entrypoint: n.entrypoint || "",
            install: commandInstallDefault(n),
            build: commandBuildDefault(n),
            start: n.start || "npm start",
            port: n.port || 18444 + t,
          };
        }
        function collectRuntimeConfigFromForm() {
          const e = document.getElementById("runtime-config-panel"),
            t = Array.from(e?.querySelectorAll("[data-runtime-service]") || []),
            n = t.map((e, t) => {
              const n = (o) => e.querySelector(`[data-runtime-field="${o}"]`)?.value?.trim() || "";
              return {
                name: n("name") || `service-${t + 1}`,
                runtime: n("runtime") || "node",
                entrypoint: n("entrypoint"),
                install: n("install"),
                build: n("build"),
                start: n("start") || "npm start",
                port: Number(n("port") || 18444 + t),
              };
            });
          return {
            version: 1,
            mode: "process",
            services: n,
            routes: n.map((e, t) => ({ path: 0 === t ? "/*" : `/${e.name}/*`, service: e.name })),
            gateway: { listen: Number(e?.querySelector("#runtime-gateway-port")?.value || 18443), engine: e?.querySelector("#runtime-gateway-engine")?.value || "aiohttp" },
            env: { INFRAVEIL_GATEWAY_PORT: String(e?.querySelector("#runtime-gateway-port")?.value || 18443) },
            persistent_paths: [{ path: "data", type: "dir" }],
          };
        }
        function maybeOfferRuntimeSetupGuide() {
          if (readCurrentTab() !== "infraveil.json" || isDemo() || _runtimeWizardDismissed) return;
          const text = String(readEditorValue() || "").trim();
          let empty = !text;
          if (text) {
            try {
              const manifest = JSON.parse(text);
              empty = !!manifest && !Array.isArray(manifest) && typeof manifest === "object" &&
                !Object.keys(manifest).length;
            } catch (_) { return; }
          }
          if (empty) openRuntimeWizard();
        }
        function openRuntimeSetupGuide() {
          ensureManifestFile();
          switchEditorTab("infraveil.json");
          _runtimeWizardDismissed = false;
          openRuntimeWizard();
        }
        const RUNTIME_WIZARD_KINDS = [
          { id: "external", label: "Existing systemd service", icon: "server", entrypoint: "", start: "", install: "" },
          { id: "python", label: "Python", icon: "code", entrypoint: "app.py", start: "python app.py", install: "python -m pip install -r requirements.txt" },
          { id: "node", label: "Node.js", icon: "hexagon", entrypoint: "server.js", start: "npm start", install: "npm install" },
          { id: "go", label: "Go", icon: "box", entrypoint: "main.go", start: "go run .", install: "go mod download" },
          { id: "rust", label: "Rust", icon: "cog", entrypoint: "src/main.rs", start: "./target/release/app", install: "cargo build --release" },
          { id: "java", label: "Java", icon: "coffee", entrypoint: "app.jar", start: "java -jar app.jar", install: "" },
          { id: "dotnet", label: ".NET", icon: "hash", entrypoint: "App.dll", start: "dotnet App.dll", install: "dotnet restore" },
          { id: "ruby", label: "Ruby", icon: "gem", entrypoint: "app.rb", start: "ruby app.rb", install: "bundle install" },
          { id: "php", label: "PHP", icon: "file-code", entrypoint: "index.php", start: "php -S 0.0.0.0:$PORT", install: "" },
          { id: "deno", label: "Deno", icon: "circle", entrypoint: "main.ts", start: "deno run --allow-net --allow-env main.ts", install: "" },
          { id: "bun", label: "Bun", icon: "zap", entrypoint: "server.ts", start: "bun run server.ts", install: "bun install" },
          { id: "generic", label: "Custom command", icon: "terminal", entrypoint: "", start: "", install: "" },
        ];
        const RUNTIME_WIZ_STEPS = [
          { key: "kind", type: "kind", q: "What is this built in?", help: "Choose the runtime for your first service. A managed deployment packages your files and runs the start command. Choose an existing systemd service to observe it without uploading its source." },
          { key: "entrypoint", type: "text", skipIf: (a) => a.kind === "external", q: "Optional: what is the main file or binary?", help: "This is metadata for humans. It does not upload a repository. Confirm that your command can access this file in the declared runtime environment." },
          { key: "unit", type: "text", skipIf: (a) => a.kind !== "external", q: "Which existing systemd service?", help: "Use its full unit name, such as my-api.service. The agent observes this existing service; it does not take over the process or run start/install commands." },
          { key: "working_directory", type: "text", skipIf: (a) => a.kind !== "external", q: "Where is that service's app directory?", help: "Enter the absolute directory on your Linux server, such as /opt/my-api. This must match your real systemd service; the wizard does not create the directory." },
          { key: "health", type: "text", q: "Which local health path should we check?", help: "Use a local path such as /health, without a domain." },
          { key: "port", type: "port", q: "What port does your app listen on?", help: "Enter the local port your service listens on. The gateway uses this port to reach your app." },
          { key: "route", type: "text", q: "Which incoming route belongs to this app?", help: "Use a path such as /api/* or /* for all routes. Additional existing routes remain in the contract." },
          { key: "gateway", type: "port", q: "Which free port should the gateway use?", help: "Choose a different port from the app's local port. Configure your existing reverse proxy or clients to send traffic through this gateway. Only requests routed through it are observed and protected; direct app traffic and unrelated host traffic are not intercepted." },
          { key: "install", type: "text", skipIf: (a) => a.kind === "external", q: "Optional: how do dependencies get prepared?", help: "Leave this blank when dependencies already exist. Use it only when you explicitly want an install/prep command run in the managed runtime environment." },
          { key: "start", type: "text", skipIf: (a) => a.kind === "external", q: "What long-running command should we supervise?", help: "Use the command that keeps the app running in the foreground. Avoid commands that start another process and exit." },
          { key: "review", type: "review", q: "Review your setup", help: "" },
        ];
        let _runtimeWiz = null, _runtimeWizardDismissed = false;
        function _runtimeWizKind() { return RUNTIME_WIZARD_KINDS.find((k) => k.id === _runtimeWiz.a.kind) || RUNTIME_WIZARD_KINDS.find((k) => k.id === "python"); }
        function _applyRuntimeWizDefaults() {
          const k = _runtimeWizKind(), a = _runtimeWiz.a;
          if (!a.entrypoint) a.entrypoint = k.entrypoint;
          if (!a.install) a.install = k.install;
          if (!a.start) a.start = k.start;
        }
        let runtimeWizardReturnFocus = null, runtimeWizardBackground = [];
        function runtimeWizardIsOpen() {
          const el = document.getElementById("runtime-wizard");
          return el && !el.classList.contains("hidden");
        }
        function runtimeWizardFocusables() {
          return Array.from(document.getElementById("runtime-wizard")?.querySelectorAll('button, a[href], input, select, textarea, [tabindex]') || [])
            .filter((node) => node.tabIndex >= 0 && !node.disabled && !node.matches('[aria-disabled="true"]') &&
              !node.closest('[hidden], [inert], [aria-hidden="true"]') && node.getClientRects().length > 0);
        }
        function focusRuntimeWizard() {
          const el = document.getElementById("runtime-wizard");
          if (!el) return;
          const nodes = runtimeWizardFocusables();
          const preferred = document.getElementById("runtime-wiz-input") || el.querySelector(".runtime-wiz-kind.selected");
          (nodes.includes(preferred) ? preferred : nodes[0] || el).focus({ preventScroll: true });
        }
        function runtimeWizardKeydown(event) {
          if (!runtimeWizardIsOpen()) return;
          if (event.key === "Escape") {
            event.preventDefault(); event.stopPropagation(); closeRuntimeWizard(); return;
          }
          if (document.getElementById("runtime-wizard")?.closest("#contract-wiring")) return;
          if (event.key !== "Tab" || event.ctrlKey || event.altKey || event.metaKey) return;
          const nodes = runtimeWizardFocusables(), first = nodes[0], last = nodes[nodes.length - 1];
          if (!first || !nodes.includes(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
            event.preventDefault(); event.stopPropagation();
            (event.shiftKey ? last : first)?.focus({ preventScroll: true });
            if (!first) document.getElementById("runtime-wizard")?.focus({ preventScroll: true });
          }
        }
        function runtimeWizardFocusin(event) {
          const el = document.getElementById("runtime-wizard");
          if (runtimeWizardIsOpen() && !el.contains(event.target)) focusRuntimeWizard();
        }
        function protectRuntimeWizardBackground(el) {
          runtimeWizardBackground = [];
          for (let branch = el; branch?.parentElement && branch !== document.body; branch = branch.parentElement) {
            for (const node of branch.parentElement.children) {
              if (node === branch) continue;
              const changed = { node };
              if (!node.inert) { changed.inert = true; node.inert = true; }
              if (node.getAttribute("aria-hidden") !== "true") {
                changed.ariaHidden = node.getAttribute("aria-hidden"); node.setAttribute("aria-hidden", "true");
              }
              if (changed.inert || Object.prototype.hasOwnProperty.call(changed, "ariaHidden")) runtimeWizardBackground.push(changed);
            }
          }
        }
        function openRuntimeWizard() {
          const el = document.getElementById("runtime-wizard");
          if (!el || runtimeWizardIsOpen()) return;
          const competing = Array.from(document.querySelectorAll('#activeModal, dialog[open], [role="dialog"][aria-modal="true"]'))
            .some((node) => node !== el && !node.hidden && !node.classList.contains("hidden") && node.getClientRects().length > 0);
          if (competing) return;
          // An explicit edit must never be replaced by inferred defaults when
          // JSON parsing fails, or when the wizard cannot preserve its shape.
          syncCurrentEditorFile();
          const source = String(readEditorFiles()["infraveil.json"] || "");
          let previous;
          try {
            previous = JSON.parse(source.trim() || "{}");
            const record = value => value && typeof value === "object" && !Array.isArray(value);
            if (!record(previous) ||
                ["services","routes"].some(key => key in previous &&
                  (!Array.isArray(previous[key]) || !previous[key].every(record))) ||
                ["env","gateway"].some(key => key in previous && !record(previous[key]))) throw Error();
          } catch {
            showRawRuntimeJson();
            document.getElementById("source-code-editor")?.focus();
            showToast("Check the current JSON before starting guided setup. Your draft is unchanged.", "error");
            return;
          }
          runtimeWizardReturnFocus = document.activeElement;
          closeMenus();
          _runtimeWiz = { step: 0, shellBuilt: false, a: { kind: "python", entrypoint: "", port: 8080, gateway: 18443, route: "/*", install: "", start: "", unit: "my-api.service", working_directory: "/opt/my-api", health: "" } };
          Object.assign(_runtimeWiz,{source,previous,target:readTargetId()});
          let existingService = false;
          try {
            const m = getRuntimeManifestDraft(), s = (m.services || [])[0];
            _runtimeWiz.base = Object.keys(previous).length ? previous : m;
            if (s) {
              existingService = true;
              _runtimeWiz.a.kind = s.runtime || "python";
              _runtimeWiz.a.entrypoint = s.entrypoint || "";
              _runtimeWiz.a.port = s.port ?? 8080;
              _runtimeWiz.a.route = (m.routes || []).find(route => route.service === s.name)?.path || "/*";
              _runtimeWiz.a.install = s.install || "";
              _runtimeWiz.a.start = s.start || "";
              _runtimeWiz.a.unit = s.unit || "my-api.service";
              _runtimeWiz.a.working_directory = s.working_directory || "/opt/my-api";
              _runtimeWiz.a.health = s.health ?? "";
            }
            _runtimeWiz.a.gateway = m?.gateway?.listen ?? m?.listen ?? _runtimeWiz.a.gateway;
          } catch (e) {}
          if (!existingService) _applyRuntimeWizDefaults();
          const embedded = !!el.closest("#contract-wiring");
          el.setAttribute("role", embedded ? "region" : "dialog");
          if (embedded) el.removeAttribute("aria-modal");
          else el.setAttribute("aria-modal", "true");
          el.setAttribute("aria-label", "Runtime guided setup");
          el.tabIndex = -1;
          el.classList.remove("hidden");
          renderRuntimeWizard();
          if (!embedded) {
            protectRuntimeWizardBackground(el);
            document.addEventListener("focusin", runtimeWizardFocusin, true);
          }
          el.addEventListener("keydown", runtimeWizardKeydown, true);
        }
        function closeRuntimeWizard({ restoreFocus = true } = {}) {
          const el = document.getElementById("runtime-wizard"), wasOpen = runtimeWizardIsOpen();
          if (el) { el.classList.add("hidden"); el.removeEventListener("keydown", runtimeWizardKeydown, true); }
          document.removeEventListener("focusin", runtimeWizardFocusin, true);
          for (const changed of runtimeWizardBackground) {
            if (changed.inert && changed.node.inert) changed.node.inert = false;
            if (Object.prototype.hasOwnProperty.call(changed, "ariaHidden") && changed.node.getAttribute("aria-hidden") === "true") {
              if (changed.ariaHidden === null) changed.node.removeAttribute("aria-hidden");
              else changed.node.setAttribute("aria-hidden", changed.ariaHidden);
            }
          }
          runtimeWizardBackground = [];
          if (_runtimeWiz) _runtimeWiz.shellBuilt = false;
          _runtimeWizardDismissed = true;
          const target = runtimeWizardReturnFocus;
          runtimeWizardReturnFocus = null;
          if (el?.contains(document.activeElement)) document.activeElement?.blur?.();
          if (!restoreFocus || (!wasOpen && !target)) return;
          const fallback = document.getElementById("source-code-editor");
          const eligible = (node) => node?.isConnected && typeof node.focus === "function" && !node.disabled &&
            !node.matches(':disabled, [aria-disabled="true"]') &&
            (node.tabIndex >= 0 || node.hasAttribute("tabindex") || node.isContentEditable) &&
            !node.closest('[hidden], [inert], [aria-hidden="true"]') && node.getClientRects().length > 0;
          const configure = document.body?.classList?.contains("iv-signed") && !isDemo()
            ? document.querySelector("#contract-wiring .setup-overview [onclick=\"openRuntimeSetupGuide()\"]") : null;
          for (const node of [target, configure, fallback]) {
            if (!eligible(node)) continue;
            node.focus({ preventScroll: true });
            if (document.activeElement === node) {
              if (node===configure) node.scrollIntoView({block:"nearest",behavior:"instant"});
              break;
            }
          }
        }
        function pickRuntimeWizKind(id) {
          if (_runtimeWiz.a.kind === id) return runtimeWizNext();
          _runtimeWiz.a.kind = id;
          _runtimeWiz.a.entrypoint = ""; _runtimeWiz.a.install = ""; _runtimeWiz.a.start = "";
          _applyRuntimeWizDefaults();
          runtimeWizNext();
        }
        function _wizStepVisible(i) { const s = RUNTIME_WIZ_STEPS[i]; return !!s && !(s.skipIf && s.skipIf(_runtimeWiz.a)); }
        function _readRuntimeWizInput() {
          const step = RUNTIME_WIZ_STEPS[_runtimeWiz.step], inp = document.getElementById("runtime-wiz-input");
          if (!inp || step.type === "kind" || step.type === "review") return;
          const fail = message => {
            if (!inp.closest("#contract-wiring")) showToast(message,"error");
            const error = document.getElementById("runtime-wiz-error");
            if(error){
              error.textContent=document.getElementById("runtime-wiz-stepnum").textContent+" · "+message;
              inp.setAttribute("aria-invalid","true");
              inp.setAttribute("aria-describedby",error.id);
            }
            inp.focus();
            return false;
          };
          // Do not silently trim a health path the raw validator would reject.
          let v = step.key === "health" ? inp.value : inp.value.trim();
          if (step.type === "port") {
            if (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 65535) return fail("Enter a whole port number from 1 to 65535.");
            v = Number(v);
            if (step.key === "gateway" && v === Number(_runtimeWiz.a.port)) {
              const appPortStep = RUNTIME_WIZ_STEPS.filter((_,i) => _wizStepVisible(i)).findIndex(s => s.key === "port") + 1;
              return fail("Gateway and app ports must be different. The app uses "+_runtimeWiz.a.port+". Change the gateway here or edit the app port in step "+appPortStep+".");
            }
          }
          if (step.key === "route" && !window.InfraveilUI.isLocalRoute(v)) return fail("Enter a local route such as /api/*.");
          if (step.key === "start" && !v) return fail("Enter the long-running start command.");
          if (step.key === "unit" && !/^[A-Za-z0-9_.@-]{1,128}\.service$/.test(v)) return fail("Enter a full systemd .service unit name.");
          if (step.key === "working_directory" && (!v.startsWith("/") || v.includes("\0"))) return fail("Enter an absolute directory on the server.");
          if (step.key === "health" && !window.InfraveilUI.isLocalHealthPath(v, _runtimeWiz.a.kind === "external"))
            return fail("Enter a local health path such as /health.");
          _runtimeWiz.a[step.key] = v;
          return true;
        }
        function runtimeWizNext() { if (_readRuntimeWizInput() === false) return; let i = _runtimeWiz.step + 1; while (i < RUNTIME_WIZ_STEPS.length && !_wizStepVisible(i)) i++; if (i < RUNTIME_WIZ_STEPS.length) { _runtimeWiz.step = i; renderRuntimeWizard(); } }
        function runtimeWizBack() { _readRuntimeWizInput(); let i = _runtimeWiz.step - 1; while (i >= 0 && !_wizStepVisible(i)) i--; if (i >= 0) { _runtimeWiz.step = i; renderRuntimeWizard(); } }
        function _runtimeWizStepInner() {
          const step = RUNTIME_WIZ_STEPS[_runtimeWiz.step], a = _runtimeWiz.a;
          if (step.type === "kind") {
            return `<div class="runtime-wiz-kinds">${RUNTIME_WIZARD_KINDS.map((k) => `<button type="button" class="runtime-wiz-kind ${a.kind === k.id ? "selected" : ""}" onclick="pickRuntimeWizKind('${k.id}')"><i data-lucide="${k.icon}" class="w-4 h-4 text-blue-300 shrink-0"></i><span>${escapeCodeHtml(k.label)}</span></button>`).join("")}</div>`;
          }
          if (step.type === "review") {
            const k = _runtimeWizKind();
            const {previous,manifest} = wizardDraft();
            const changes = [];
            function compare(before,after,path){
              if(before===after)return;
              if(after && typeof after==="object" && (before===undefined || (before && typeof before==="object")) &&
                 (Object.keys(after).length || before !== undefined)){
                for(const key of new Set([...Object.keys(before || {}),...Object.keys(after)])){
                  const field = Array.isArray(after) ? path+"["+key+"]" : path ? path+"."+key : key;
                  compare(before?.[key],after[key],field);
                }
                return;
              }
              const describe=value=>value===undefined?"absent":JSON.stringify(value);
              // Put the values on their own line so a short path stays together on a phone.
              changes.push(escapeCodeHtml(path)+"<br>"+escapeCodeHtml(describe(before)+" → "+describe(after)));
            }
            compare(previous,manifest,"");
            const error = wizardError(manifest);
            return `<div class="runtime-wiz-summary"><strong>${escapeCodeHtml(readTarget())}</strong> · ${isDemo()?"This demo keeps changes in the current tab only.":"Review the draft before saving."} Nothing starts when you apply a draft.
                ${manifest.port_allocation?.mode === "automatic" ? "The ports below are preferences. The host reports the assigned ports." : ""}
                ${error ? `<p id="runtime-wiz-error" role="alert">${escapeCodeHtml(error)} Review the JSON before applying changes.</p>` : ""}
              </div>
              <dl class="runtime-wiz-dl">
                <div><dt>Incoming route</dt><dd>${escapeCodeHtml(a.route)} → ${escapeCodeHtml(manifest.services[0].name)}</dd></div>
                <div><dt>Health path</dt><dd>${escapeCodeHtml(a.health || "None configured")}</dd></div>
                <div><dt>Runtime</dt><dd>${escapeCodeHtml(k.label)}</dd></div>
                <div><dt>Install</dt><dd>${escapeCodeHtml(a.install || "— none —")}</dd></div>
                <div><dt>Start</dt><dd>${escapeCodeHtml(a.start || "— none —")}${a.start ? '<div><button type="button" id="runtime-wiz-copy" class="ns-link">Copy command</button></div>' : ""}</dd></div>
                <div><dt>App port (PORT)</dt><dd>${escapeCodeHtml(String(a.port))}</dd></div>
                <div><dt>Gateway port</dt><dd>${escapeCodeHtml(String(a.gateway))}</dd></div>
                <div><dt>Liveness</dt><dd>${a.kind === "external" ? "systemd state and local health" : a.health ? "Process and local health" : "Process only"}</dd></div>
                ${a.kind === "external" ? `<div><dt>Unit</dt><dd>${escapeCodeHtml(a.unit)}</dd></div><div><dt>Server directory</dt><dd>${escapeCodeHtml(a.working_directory)}</dd></div>` : ""}
                <div><dt>Changes from the current editor</dt><dd>${changes.join("<br>") || "No changes"}</dd></div>
              </dl>`;
          }
          const val = a[step.key], numeric = step.type === "port" ? 'inputmode="numeric"' : "";
          let extra = "";
          if (step.key === "gateway") {
            extra = `<div class="runtime-wiz-callout"><i data-lucide="git-merge" class="w-5 h-5"></i><div><h4>A separate routed listener</h4><p>${a.kind === "external" ? "For an existing service the gateway listens on loopback. Point your reverse proxy at it." : "Point your reverse proxy or clients at the gateway to route requests to your app."} Confirm the port is free on the host.</p></div></div>`;
          }
          return `<input id="runtime-wiz-input" class="runtime-wiz-input" aria-labelledby="runtime-wiz-question" ${numeric} value="${escapeCodeHtml(val == null ? "" : String(val))}" onkeydown="if(event.key==='Enter'){event.preventDefault();runtimeWizNext();}"><p id="runtime-wiz-error" role="alert"></p>${extra}`;
        }
// Render the existing controller's real step and input in the signed-in panel.
// Read the active branch every time so choosing systemd updates the step count.
function renderSetupStep(host,step) {
  const labels = {
    entrypoint: "Entry file or binary (optional)", unit: "Systemd unit", working_directory: "Absolute directory",
    health: "Local health path", port: "Application port", route: "Incoming route", gateway: "Gateway port",
    install: "Install command (optional)", start: "Start command"
  };
  const kind=step.type==="kind";
  const title=kind ? "Choose a runtime" : step.q.replace(/^Optional: (.)/,(_,first)=>first.toUpperCase());
  const help={
    kind: "A managed deployment packages your files and runs your start command. Choose an existing systemd service to monitor it without uploading source code.",
    entrypoint: "This name helps identify the app. It won’t upload a file. Make sure the start command can reach the file on your server.",
    install: "Leave this blank if the dependencies are already available. Otherwise enter the command to run before the managed app starts."
  }[step.key] || step.help;
  const label=labels[step.key];
  host.dataset.setupField=step.type;
  host.innerHTML=`
    <div class="setup-copy">
      <h2 id="runtime-wiz-question" class="runtime-wiz-q">${escapeCodeHtml(title)}</h2>
      ${help ? `<p class="runtime-wiz-help" id="runtime-wiz-help">${escapeCodeHtml(help)}</p>` : ""}
    </div>
    <div class="runtime-wiz-field">
      ${label ? `<label for="runtime-wiz-input">${escapeCodeHtml(label)}</label>` : ""}
      ${_runtimeWizStepInner()}
    </div>`;
  const field=host.querySelector("#runtime-wiz-input");
  if (field && help) field.setAttribute("aria-description",help);
  const options=host.querySelector(".runtime-wiz-kinds");
  if (options) {
    options.setAttribute("role","group");
    options.setAttribute("aria-labelledby","runtime-wiz-question");
    options.setAttribute("aria-describedby","runtime-wiz-help");
    for (const choice of options.querySelectorAll(".runtime-wiz-kind")) {
      const selected=choice.classList.contains("selected");
      if (selected) {
        choice.setAttribute("aria-current","true");
        choice.insertAdjacentHTML("beforeend",'<i data-lucide="check" aria-hidden="true"></i>');
      }
      choice.setAttribute("aria-description","Select and continue to the next step.");
    }
  }
}
        function renderRuntimeWizard() {
          const host = document.getElementById("runtime-wizard-body");
          if (!host || !_runtimeWiz) return;
          const step = { ...RUNTIME_WIZ_STEPS[_runtimeWiz.step] };
          if (step.key === "health") step.help += _runtimeWiz.a.kind === "external"
            ? " Monitoring an existing service requires a health path."
            : " Leave this blank to check only whether the process is running.";
          const visible = RUNTIME_WIZ_STEPS.filter((s, i) => _wizStepVisible(i));
          const total = visible.length, curr = visible.indexOf(RUNTIME_WIZ_STEPS[_runtimeWiz.step]) + 1;
          const signedSetup=document.body?.classList?.contains("iv-signed") && !isDemo() && host.closest("#contract-wiring");
          if (!_runtimeWiz.shellBuilt) {
            if (signedSetup) {
              host.innerHTML="<div class=\"runtime-wiz-card\">\n  <header class=\"setup-heading\">\n    <div class=\"setup-target\">\n      <strong>Guided setup</strong>\n      <span data-setup-workload></span>\n    </div>\n    <button type=\"button\" class=\"runtime-wiz-advanced btn-secondary\" onclick=\"closeRuntimeWizard(); showRawRuntimeJson();\"><i data-lucide=\"braces\" aria-hidden=\"true\"></i>Edit JSON</button>\n    <button type=\"button\" class=\"runtime-wiz-close\" onclick=\"closeRuntimeWizard()\" aria-label=\"Close guided setup\"><i data-lucide=\"x\" aria-hidden=\"true\"></i></button>\n  </header>\n  <div class=\"runtime-wiz-progressbar\" aria-hidden=\"true\"><span id=\"runtime-wiz-bar\"></span></div>\n  <div class=\"setup-stage\">\n    <div class=\"runtime-wiz-progress\" id=\"runtime-wiz-stepnum\" role=\"status\" aria-atomic=\"true\"></div>\n    <div id=\"runtime-wiz-step\"></div>\n  </div>\n  <footer class=\"setup-footer\">\n    <p>Applying a draft changes this tab only. Saving prepares a package for review.</p>\n    <div class=\"runtime-wiz-actions\" id=\"runtime-wiz-actions\"></div>\n  </footer>\n</div>";
              host.querySelector("[data-setup-workload]").textContent=readTarget();
            } else host.innerHTML = `
              <div class="runtime-wiz-card">
                <button type="button" class="runtime-wiz-close" onclick="closeRuntimeWizard()" aria-label="Close"><i data-lucide="x" class="w-4 h-4"></i></button>
                <p class="runtime-wiz-help">${escapeCodeHtml(readTarget())} · ${isDemo()?"Local draft only. This demo cannot save contracts or restart this app from the editor.":"Apply draft keeps changes in this tab. Save and deploy prepares a package for this workload."}</p>
                <div class="runtime-wiz-progressbar"><span id="runtime-wiz-bar"></span></div>
                <div class="runtime-wiz-progress" id="runtime-wiz-stepnum"></div>
                <div id="runtime-wiz-step"></div>
                <div class="runtime-wiz-actions" id="runtime-wiz-actions"></div>
                <button type="button" class="runtime-wiz-advanced" onclick="closeRuntimeWizard(); showRawRuntimeJson();">Advanced: edit raw JSON instead</button>
              </div>`;
            _runtimeWiz.shellBuilt = true;
          }
          const bar = document.getElementById("runtime-wiz-bar");
          if (bar) bar.style.width = ((curr / total) * 100) + "%";
          const num = document.getElementById("runtime-wiz-stepnum");
          if (num) num.textContent = `Step ${curr} of ${total}`;
          const stepHost = document.getElementById("runtime-wiz-step");
          if (signedSetup && stepHost) renderSetupStep(stepHost,step);
          else if (stepHost) stepHost.innerHTML = `<div class="runtime-wiz-step"><h2 id="runtime-wiz-question" class="runtime-wiz-q">${escapeCodeHtml(step.q)}</h2>${step.help ? `<p class="runtime-wiz-help">${escapeCodeHtml(step.help)}</p>` : ""}<div class="runtime-wiz-field">${_runtimeWizStepInner()}</div></div>`;
          const input = document.getElementById("runtime-wiz-input");
          if(input) input.oninput=()=>{
            if(input.getAttribute("aria-invalid")==="true" && _readRuntimeWizInput()!==false){
              input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby");
              document.getElementById("runtime-wiz-error").textContent="";
            }
          };
          const isReview = step.type === "review";
          const copy = document.getElementById("runtime-wiz-copy");
          if (copy) copy.onclick=async()=>{
            try { await navigator.clipboard.writeText(_runtimeWiz.a.start); copy.textContent="Copied"; }
            catch { copy.textContent="Copy unavailable. Select the command above."; }
          };
          const actions = document.getElementById("runtime-wiz-actions");
          if (actions) actions.innerHTML = `
            ${_runtimeWiz.step > 0 ? `<button type="button" class="btn-secondary px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-widest" onclick="runtimeWizBack()">Back</button>` : `<span></span>`}
            ${isReview
              ? `<div class="flex gap-2"><button type="button" class="btn-secondary px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-widest" onclick="finishRuntimeWizard(false)">Apply draft</button>${isDemo() ? "" : `<button type="button" class="btn-primary px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-widest" onclick="finishRuntimeWizard(true)">Save and deploy</button>`}</div>`
              : `<button type="button" class="btn-primary px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-widest" onclick="runtimeWizNext()">Continue</button>`}`;
          if (actions && isReview && stepHost?.querySelector?.("#runtime-wiz-error")) {
            for (const action of actions.querySelectorAll(":scope > div > button")) {
              action.disabled = true;
              action.setAttribute("aria-describedby", "runtime-wiz-error");
            }
          }
          refreshIcons();
          focusRuntimeWizard();
if (document.body?.classList?.contains("iv-signed")) {
            const question=document.getElementById("runtime-wiz-question");
            const progress=document.getElementById("runtime-wiz-stepnum");
            if (!question || !progress) return;
            question.tabIndex=-1;
            if (isReview) question.focus({preventScroll:true});
            const scroll=document.getElementById("dashboard-page-scroll");
            if (!scroll) return;
            const align=()=>{
              if (!question.isConnected || !question.getClientRects().length) return;
              const view=scroll.getBoundingClientRect();
              const card=host.closest("#contract-wiring") || progress;
              const bounds=card.getBoundingClientRect();
              const focus=input || host.querySelector(".runtime-wiz-kind.selected") || question;
              if (bounds.top<view.top+12 || bounds.bottom>view.bottom-12) {
                scroll.scrollTop+=Math.round(bounds.top-view.top-16);
                if (focus.getBoundingClientRect().bottom>view.bottom-12)
                  focus.scrollIntoView({block:"nearest",behavior:"instant"});
              }
            };
            align();
            requestAnimationFrame(align);
          }
        }
        function wizardError(manifest) {
          if (manifest.services.some(service => (service.runtime === "external") !== (_runtimeWiz.a.kind === "external")))
            return "Managed and external systemd services need separate workload contracts. Review the existing additional services before changing mode.";
          if (!window.InfraveilUI.validateManifestStructure) return "Contract validation is unavailable. Reload before continuing.";
          try { window.InfraveilUI.validateManifestStructure(manifest); }
          catch (error) { return error.message; }
          return "";
        }
        function wizardDraft() {
          const a = _runtimeWiz.a;
          const previous = _runtimeWiz.base || _runtimeWiz.previous;
          const previousService = (previous.services || [])[0] || {};
          const editing = !!_runtimeWiz.previous.services?.length;
          // Preserve absent optional fields and legacy numeric strings on an unchanged edit.
          const port = Number(previousService.port) === a.port ? previousService.port : a.port;
          const gateway = Number(previous.gateway?.listen) === a.gateway ? previous.gateway.listen : a.gateway;
          const svc = a.kind === "external"
            ? { ...previousService, name: previousService.name || "app", runtime: "external", manager: "systemd", unit: a.unit, working_directory: a.working_directory, health: a.health, port }
            : { ...previousService, name: previousService.name || "app", runtime: a.kind, start: a.start, port };
          if (a.kind === "external") { delete svc.start; delete svc.install; delete svc.build; }
          else {
            if (previousService.runtime === "external") {
              delete svc.manager; delete svc.unit; delete svc.working_directory;
            }
            for (const key of ["entrypoint", "install", "health"]) {
              if (a[key] || Object.hasOwn(previousService, key)) svc[key] = a[key];
            }
          }
          const extra = (previous.services || []).slice(1);
          const services = [svc].concat(extra);
          const routes = Array.isArray(previous.routes) ? previous.routes.map(row => ({...row})) : [];
          const first = routes.find(row => row.service === svc.name);
          if (first) first.path = a.route; else routes.push({path:a.route,service:svc.name});
          const manifest = { ...previous, services, routes, gateway: { ...previous.gateway, listen: gateway } };
          if (!editing) {
            manifest.version ??= 1;
            manifest.persistent_paths ??= a.kind === "external" ? [] : [{ path: "data", type: "dir" }];
            if (!manifest.gateway.mode) manifest.gateway.engine ??= "aiohttp";
          }
          if (a.kind === "external") {
            manifest.mode = "external-process";
            if (manifest.gateway.bind_host !== "::1") manifest.gateway.bind_host = "127.0.0.1";
          } else if (!editing || previous.mode === "external-process") manifest.mode = "process";
          if (!editing || gateway !== previous.gateway?.listen)
            manifest.env = { ...previous.env, INFRAVEIL_GATEWAY_PORT: String(gateway) };
          return {previous:_runtimeWiz.previous,manifest};
        }
        function finishRuntimeWizard(deploy) {
          if (!_runtimeWiz || RUNTIME_WIZ_STEPS[_runtimeWiz.step]?.type !== "review") return;
          syncCurrentEditorFile();
          if (_runtimeWiz.target !== readTargetId() || String(readEditorFiles()["infraveil.json"] || "") !== _runtimeWiz.source) {
            closeRuntimeWizard();
            showRawRuntimeJson();
            return showToast("The workload or edited contract changed. Review the current JSON before continuing.", "error");
          }
          if (_readRuntimeWizInput() === false) return;
          const {previous,manifest} = wizardDraft();
          const services = manifest.services;
          const error = wizardError(manifest);
          if (error) return showToast(error, "error");
          if (JSON.stringify(previous) === JSON.stringify(manifest)) {
            closeRuntimeWizard();
            if (deploy && !isDemo()) return requestSave();
            if (document.getElementById("contract-wiring")) showRawRuntimeJson();
            return showToast("No changes to apply.", "info");
          }
          applyDraftText(JSON.stringify(manifest, null, 2));
          closeRuntimeWizard();
          const review=document.getElementById("contract-wiring");
          if (review) {
            document.getElementById("view-editor").dataset.deskEditor = "summary";
            review.hidden = false;
            renderWiring(JSON.stringify(manifest), "Unsaved draft");
            review.focus();
          }
          showToast(services.length > 1 ? `Local draft configured for ${services.length} services.` : "Local runtime draft applied to the editor.", "success");
          if (isDemo()) {
            if (review) showRawRuntimeJson();
          } else if (deploy) requestSave();
        }

    // END exact 9d719758 feature bodies.

    function renderWiring(content, source) {
      const map = document.getElementById("contract-wiring-path");
      const overview=map.closest?.(".setup-overview");
      if (overview) overview.open=true;
      const caption = document.getElementById("contract-wiring-health");
      map.replaceChildren();
      const el = (tag, text, className) => {
        const item = document.createElement(tag);
        if (text) item.textContent = text;
        if (className) item.className = className;
        return item;
      };
      let config;
      try {
        config = JSON.parse(content || "{}");
        if (!config || Array.isArray(config) || typeof config !== "object" ||
            ["routes","services"].some(key => config[key] !== undefined && !Array.isArray(config[key]))) throw Error();
      } catch {
        caption.textContent = source + " · The configuration could not be read. Open the JSON editor to inspect it.";
        return;
      }
      const services = config.services || [], routes = config.routes || [];
      const byName = new Map(services.filter(s => typeof s?.name === "string").map(s => [s.name, s]));
      const linked = new Set();
      caption.textContent = source + (source === "Unsaved draft" ? (isDemo() ? " · Local demo changes only." : " · Save and deploy prepares a package for this workload.") : " · The host reports runtime state separately.");
      if (!services.length && !routes.length) {
        map.append(el("p","Choose your gateway port, incoming path and local app to see how requests are routed.","iv-caption"));
        return;
      }
      const gateway = config.gateway || {}, port = gateway.listen || config.listen;
      const automatic = config.port_allocation?.mode === "automatic";
      const listener = el("div","","iv-wiring-listener"), disabled = gateway.enabled === false;
      listener.dataset.disabled = String(disabled);
      const assignment = readPortReport(readTargetId());
      const {agent,report} = assignment || {};
      const ports = agent?.runtime_status?.port_allocation?.ports;
      const reported = agent?.runtime_status;
      const assigned = report?.listener;
      const assignedLabel = report?.stale ? "Last assignment" : "Assigned";
      listener.append(el("small","Gateway listener"),el("strong",disabled ? "Disabled in contract" :
        port ? (automatic ? "Preferred port " : "Configured port ") + port : "Port unspecified"));
      const observation = report?.stale ? "Current listener unconfirmed" : !assigned ? "Listener unconfirmed" :
        report?.listening ? "Listening" : reported?.gateway_alive===true ? "Gateway reported running · Listener unconfirmed" : reported?.gateway_alive===false ? "Not listening" : "Listener unconfirmed";
      listener.append(el("span", (assigned ? assignedLabel+" port "+assigned : "No assignment reported")+" · "+observation));
      if (agent?.runtime_status_at) listener.append(el("span","Server report · "+new Date(agent.runtime_status_at*1000).toLocaleString()));
      if (!disabled && (gateway.bind_host || automatic)) listener.append(el("span",[gateway.bind_host,automatic ? "Automatic port allocation" : ""].filter(Boolean).join(" · ")));
      map.append(listener);
      const outputs = el("ul","","iv-wiring-branches");
      outputs.setAttribute("aria-label","Routes and local services");
      function application(service, name) {
        const app = el("div","","iv-wiring-app");
        app.append(el("small","Local application"),el("strong",service ? (name || "Unnamed service") + (service.port ? (automatic ? " · preferred port " : " · configured port ") + service.port : "") : name ? name + " · service not defined" : "Destination unspecified"));
        const assignedApp = service && ports?.["service:"+name]?.assigned;
        if (Number.isInteger(assignedApp) && assignedApp>0 && assignedApp<=65535)
          app.append(el("span",assignedLabel+" port "+assignedApp));
        if (service) app.append(el("span",service.health ? "Health check " + service.health : "No health path declared"));
        return app;
      }
      for (const route of routes) {
        const service = byName.get(route?.service);
        if (service) linked.add(service);
        const row = el("li","","iv-wiring-branch"), path = el("div","","iv-wiring-route");
        row.dataset.link = disabled || !service ? "unlinked" : "declared";
        path.append(el("small","Incoming route"),el("strong",route?.path || "Path unspecified"));
        row.append(path,application(service,route?.service));outputs.append(row);
      }
      if (outputs.children.length) map.append(outputs);
      else map.append(el("p","No incoming routes are declared.","iv-caption"));
      const unlinked = services.filter(service => !linked.has(service));
      if (unlinked.length) {
        const group = el("section","","iv-wiring-unrouted"), heading = el("h3","Services without a gateway route");
        const list = el("ul");list.setAttribute("aria-label",heading.textContent);
        for (const service of unlinked) {
          const item = el("li");item.append(application(service || {},service?.name));list.append(item);
        }
        group.append(heading,list);map.append(group);
      }
    }

    function resetDismissal() {
      _runtimeWizardDismissed = false;
    }

    function destroy() {
      closeRuntimeWizard();
      _runtimeWiz = null;
      _runtimeWizardDismissed = false;
    }

    return {
      parseEditorJsonFile,
      editorFileStem,
      firstExistingEditorFile,
      portFromEditorContent,
      detectRuntimeServicesFromEditor,
      buildGuidedRuntimeManifest,
      getRuntimeManifestDraft,
      commandInstallDefault,
      commandBuildDefault,
      normalizeRuntimeServiceForForm,
      collectRuntimeConfigFromForm,
      maybeOfferRuntimeSetupGuide,
      openRuntimeSetupGuide,
      openRuntimeWizard,
      closeRuntimeWizard,
      pickRuntimeWizKind,
      runtimeWizNext,
      runtimeWizBack,
      renderRuntimeWizard,
      finishRuntimeWizard,
      renderWiring,
      resetDismissal,
      destroy,
    };
  }

  window.InfraveilUI = window.InfraveilUI || {};
  window.InfraveilUI.runtimeSetup = { createController };
})();
