// Runtime-contract editor UI only. The composition root retains dirty state,
// source requests, target/access checks, protected saves, hashing and setup.
// Original bodies and multiline markup retain their reviewed indentation.
(function () {
  "use strict";

function createController({ document, refreshIcons, publishValidation }) {
  const cleanups = [];

  function claimView(view) {
    const previous = view.getAttribute("data-manifest-experience");
    view.dataset.manifestExperience = "1";
    cleanups.push(() => {
      if (view.dataset.manifestExperience !== "1") return;
      if (previous === null) view.removeAttribute("data-manifest-experience");
      else view.setAttribute("data-manifest-experience", previous);
    });
  }

  function listen(node, type, listener) {
    node.addEventListener(type, listener);
    cleanups.push(() => node.removeEventListener(type, listener));
  }

  function publishOwnedValidation(validate) {
    const release = publishValidation(validate);
    if (typeof release === "function") cleanups.push(release);
  }

  // BEGIN original manifest editor bodies (four explicit lifecycle adapters).
  function manifestErrorLocation(error) {
    const message = String(error?.message || "Invalid JSON");
    const direct = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (direct) return { line: Number(direct[1]), column: Number(direct[2]) };
    const positioned = message.match(/position\s+(\d+)/i);
    const editor = document.getElementById("source-code-editor");
    if (!editor) return null;
    let offset = positioned ? Number(positioned[1]) : null;
    // Some engines quote a bare token instead of reporting its position.
    // Skip strings and known JSON tokens so a matching letter inside a key
    // cannot direct the operator to the wrong line.
    const token = message.match(/^Unexpected token '([^'])'/);
    if (offset === null && token) {
      const valid = /"(?:\\.|[^"\\])*"|true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|[\s,\[\]{}:]+/y;
      let next = 0;
      while (valid.exec(editor.value)) next = valid.lastIndex;
      if (editor.value[next] === token[1]) offset = next;
    }
    if (offset === null) return null;
    const before = editor.value.slice(0, offset);
    const lines = before.split("\n");
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  }

  // Locate a property within the reported array item, ignoring nested keys,
  // string contents and absent keys on preceding services.
  function manifestFieldOffset(raw, collection, index, field) {
    const tokens = raw.matchAll(/"(?:\\.|[^"\\])*"|[{}\[\],:]/g);
    let depth = 0, key, active = false, item = 0, fallback = 0;
    for (const token of tokens) {
      const [value] = token;
      if (value.startsWith('"')) {
        if (depth === 1) key = JSON.parse(value);
        if (active && depth === 3 && item === index && JSON.parse(value) === field &&
            /^\s*:/.test(raw.slice(token.index + value.length))) return token.index;
      } else if (value === "{" || value === "[") {
        if (depth === 1 && value === "[" && key === collection) active = true;
        if (active && depth === 2 && item === index) fallback = token.index;
        depth++;
      } else if (value === "}" || value === "]") {
        if (active && depth === 2) break;
        depth--;
      } else if (active && depth === 2 && value === ",") item++;
    }
    return fallback;
  }

  function validateManifest() {
    const editor = document.getElementById("source-code-editor");
    const card = document.getElementById("manifest-validation-card");
    const title = document.getElementById("manifest-validation-title");
    const detail = document.getElementById("manifest-validation-detail");
    const iconHost = document.getElementById("manifest-validation-icon");
    const position = document.getElementById("manifest-validation-position");
    const save = document.getElementById("editor-save-deploy-btn");
    if (!editor || !card || !title || !detail || !iconHost || !position) return { valid: false, empty: true, message: "Contract validation is not ready. Reload the editor before saving." };

    const raw = editor.value.trim();
    let state = "empty";
    let parsed = null;
    let message = "Start with a JSON object describing at least one supervised service.";
    let heading = "Waiting for JSON";
    let location = null;

    if (raw && raw !== "Loading runtime contract from server...") {
      try {
        parsed = JSON.parse(editor.value);
        validateStructure(parsed);
        state = "valid";
        heading = "Local structure checks passed";
        message = "Contract structure passed local checks. Commands, files, ports and runtime health still need verification on the target server.";
      } catch (error) {
        state = "invalid";
        heading = "Contract has an error";
        message = String(error.message || "Invalid JSON");
        location = manifestErrorLocation(error);
      }
    }

    const preview = window.ivPreviewDashboard?.enabled === true;
    const target = preview && typeof currentAgentId !== "undefined" ? String(currentAgentId || "") : "";
    if (preview && !target) {
      state = "unselected";
      heading = "Select a workload";
      message = "Open a workload from Workloads to inspect its runtime contract. Select a workload before saving a preview draft.";
      location = null;
    }
    const targetLabel = document.getElementById("editor-target-node");
    if (preview && targetLabel) targetLabel.textContent = target || "Select a workload";
    card.dataset.state = state;
    editor.dataset.validationState = state;
    editor.setAttribute("aria-invalid", state === "invalid" ? "true" : "false");
    title.textContent = heading;
    detail.textContent = message;
    position.textContent = location ? `Line ${location.line}, column ${location.column}` : "";
    const property = !location && state === "invalid" && message.match(/^(services|routes)\[(\d+)\]\.(\w+)/);
    if (location || property) {
      const link = document.createElement("button");
      link.type = "button"; link.className="ns-link"; link.textContent = location ? "Go to line" : "Find "+property[3];
      link.onclick=()=>{
        const lines=editor.value.split("\n");
        const offset=location ? lines.slice(0,location.line-1).reduce((n,line)=>n+line.length+1,0)+location.column-1 :
          manifestFieldOffset(editor.value,property[1],Number(property[2]),property[3]);
        editor.focus();
        editor.setSelectionRange(Math.max(0,offset),Math.max(0,offset)+(property?property[3].length+2:0));
        const lineHeight = parseFloat(getComputedStyle(editor).lineHeight) || 20;
        editor.scrollTop = Math.max(0,(editor.value.slice(0,offset).split("\n").length - 1) * lineHeight - editor.clientHeight / 2);
      };
      position.append(link);
    }
    iconHost.innerHTML = `<i data-lucide="${state === "valid" ? "check" : state === "invalid" ? "x" : "braces"}" class="w-5 h-5"></i>`;

    const services = Array.isArray(parsed?.services) ? parsed.services.length : 0;
    const routes = Array.isArray(parsed?.routes) ? parsed.routes.length : 0;
    const mounts = Array.isArray(parsed?.volumes) ? parsed.volumes.length : Array.isArray(parsed?.persistent_paths) ? parsed.persistent_paths.length : 0;
    [["manifest-service-count", services], ["manifest-route-count", routes], ["manifest-mount-count", mounts]].forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = state === "valid" ? String(value) : "-";
    });

    const demo = document.body.dataset.demoMode === "true";
    if (save) {
      save.disabled = demo || state !== "valid";
      save.classList.toggle("opacity-50", save.disabled);
      save.classList.toggle("cursor-not-allowed", save.disabled);
      save.title = preview && !target
        ? "Select a workload before saving a preview draft."
        : demo
        ? "Validation is interactive in the demo; saving requires your own workspace."
        : state === "invalid"
          ? "Fix the JSON error before saving."
          : state === "empty"
            ? "Enter a runtime contract before saving."
            : preview ? "Save this draft in the preview workspace. No server is changed." : "Save the validated contract and prepare a deployment.";
    }
    refreshIcons();
    return { valid: state === "valid", empty: state === "empty", parsed, message, location };
  }

  function buildManifestEditorExperience() {
    const view = document.getElementById("view-editor");
    const rail = view?.querySelector(".ide-utility-rail");
    const editor = document.getElementById("source-code-editor");
    if (!view || !rail || !editor || view.dataset.manifestExperience === "1") return;
    claimView(view);
    const title = view.querySelector(".ide-titlebar > .min-w-0 > div:first-child");
    if (title) title.textContent = "INFRAVEIL.json";
    const fileTitle = document.getElementById("editor-file-title");
    if (fileTitle) fileTitle.textContent = "INFRAVEIL.json";
    const breadcrumb = document.getElementById("editor-breadcrumb");
    if (breadcrumb) breadcrumb.textContent = "INFRAVEIL.json";

    const sourceTree = view.querySelector(".ide-sidebar");
    if (sourceTree) sourceTree.remove();
    const tabBar = view.querySelector(".ide-tabbar");
    if (tabBar) tabBar.remove();
    const editorToolbar = breadcrumb?.closest(".border-b");
    if (editorToolbar) {
      editorToolbar.classList.add("manifest-editor-toolbar");
      editorToolbar.querySelector("button[onclick='deleteCurrentEditorFile()']")?.remove();
    }
    const fileCounter = document.getElementById("editor-status-files");
    if (fileCounter) fileCounter.textContent = "INFRAVEIL.json";

    rail.innerHTML = `
      <section id="manifest-validation-card" class="manifest-validation-card" data-state="empty">
        <div class="manifest-validation-heading">
          <span id="manifest-validation-icon" class="manifest-validation-icon"><i data-lucide="braces" class="w-5 h-5"></i></span>
          <div><strong id="manifest-validation-title">Waiting for JSON</strong><span>Automatic validation</span></div>
        </div>
        <p id="manifest-validation-detail">Start with a JSON object describing at least one supervised service.</p>
        <div id="manifest-validation-position" class="manifest-validation-position"></div>
      </section>
      <section class="manifest-summary-card">
        <div class="manifest-card-label">Contract summary</div>
        <div class="manifest-summary-grid">
          <div><span id="manifest-service-count">-</span><small>Services</small></div>
          <div><span id="manifest-route-count">-</span><small>Routes</small></div>
          <div><span id="manifest-mount-count">-</span><small>Mounts</small></div>
        </div>
      </section>
      <section class="manifest-hash-card">
        <div class="manifest-card-label">Current file hash</div>
        <div id="editor-hash-display" class="manifest-hash-value"><span>Start typing to compute...</span></div>
        <div class="manifest-hash-meta"><span>SHA-256</span><span id="hash-tab-label">INFRAVEIL.json</span></div>
      </section>
      <section class="manifest-help-card">
        <div class="manifest-card-label">Start with the running app</div>
        <p>1. Confirm the target workload. 2. Choose a managed foreground command or an existing systemd service. 3. Declare the local app port and separate gateway listener. Add health, environment and storage settings only when needed.</p>
        <button type="button" onclick="openRuntimeSetupGuide()" class="btn-secondary">Open guided setup</button>
        <button type="button" onclick="ivOpenFeatureGuide('editor')" class="btn-secondary">Explain services, routes and approvals</button>
        <p>${document.body.dataset.demoMode === "true" ? "Local validation only. Saving and applying a runtime contract requires a private workspace." : window.ivPreviewDashboard?.enabled === true ? "Apply draft only fills this editor. Save preview draft persists the contract in this preview workspace. It does not deploy a package, connect a server or restart a service. Validation does not verify a running application." : "Apply draft only fills this editor. Save creates a new contract/package and may queue a restart. Approval and fresh runtime reports are separate checks. Validation cannot prove a command or port works on the server."}</p>
      </section>
      <div id="editor-pkg-hash-display" hidden></div>`;

    editor.readOnly = false;
    editor.placeholder = '{\n  "services": [\n    { "name": "api", "runtime": "node", "start": "npm start", "port": 8080 }\n  ]\n}';
    listen(editor, "input", validateManifest);
    // Validation rebuilds the jump button. Keep it mounted between pointer
    // press (which blurs the textarea) and activation.
    listen(editor, "blur", event => {
      if (!event.relatedTarget?.closest?.("#manifest-validation-position")) validateManifest();
    });
    publishOwnedValidation(validateManifest);
    validateManifest();
    refreshIcons();
  }

  // END original manifest editor bodies.

  function destroy() {
    // No DOM removal or draft reset: the editor and its external listeners belong
    // to the composition root. LIFO releases publication before mount ownership.
    let failure;
    while (cleanups.length) {
      try { cleanups.pop()(); }
      catch (error) { if (!failure) failure = error; }
    }
    if (failure) throw failure;
  }

  return {
    mount: buildManifestEditorExperience,
    validate: validateManifest,
    errorLocation: manifestErrorLocation,
    destroy,
  };
}

  // Both the raw editor and the guided review check the complete candidate.
  function validateStructure(parsed) {
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error("The contract root must be a JSON object.");
    if (!Array.isArray(parsed.services) || parsed.services.length === 0) throw new Error('"services" must contain at least one service.');
    if (parsed.routes !== undefined && !Array.isArray(parsed.routes)) throw new Error('"routes" must be an array.');
    if (Array.isArray(parsed.services)) {
      const names = new Set();
      parsed.services.forEach((service, index) => {
        if (!service || typeof service !== "object" || Array.isArray(service)) throw new Error(`services[${index}] must be an object.`);
        if (typeof service.name !== "string" || !service.name.trim()) throw new Error(`services[${index}].name must be a non-empty string.`);
        if (typeof service.runtime !== "string" || !service.runtime.trim()) throw new Error(`services[${index}].runtime must be a non-empty string.`);
        const name = String(service.name).trim();
        if (names.has(name)) throw new Error(`Service name "${name}" is duplicated.`);
        names.add(name);
        if (String(parsed.mode || "process") === "external-process") {
          if (service.runtime !== "external" || service.manager !== "systemd") throw new Error(`services[${index}] must use runtime=external and manager=systemd in external-process mode.`);
          if (!/^[A-Za-z0-9_.@-]{1,128}\.service$/.test(String(service.unit || ""))) throw new Error(`services[${index}].unit must name a systemd .service unit.`);
          if (!String(service.working_directory || "").startsWith("/") || String(service.working_directory).includes("\0")) throw new Error(`services[${index}].working_directory must be an absolute server path.`);
          if (!window.InfraveilUI.isLocalHealthPath(service.health)) throw new Error(`services[${index}].health must be a local absolute path.`);
          if (service.port === undefined) throw new Error(`services[${index}].port is required for external observation.`);
          if (service.start || service.install || service.build) throw new Error(`External service ${name} cannot contain executable commands.`);
        } else if (typeof service.start !== "string" || !service.start.trim()) throw new Error(`services[${index}].start is required for a managed process.`);
        else if (!window.InfraveilUI.isLocalHealthPath(service.health, false))
          throw new Error(`services[${index}].health must be a local path such as /health.`);
        if (service.port !== undefined && !isPort(service.port)) {
          throw new Error(`services[${index}].port must be an integer from 1 to 65535.`);
        }
      });
      (parsed.routes || []).forEach((route, index) => {
        if (!route || typeof route !== "object" || Array.isArray(route) || (!String(route.path || "").startsWith("/") && route.path !== "*")) throw new Error(`routes[${index}].path must start with / or be *.`);
        if (!window.InfraveilUI.isLocalRoute(route.path)) throw new Error(`routes[${index}].path must be a local route such as /api/* or *.`);
        if (!names.has(String(route.service || ""))) throw new Error(`routes[${index}] must target a declared service.`);
      });
      if (parsed.gateway?.enabled !== false && parsed.gateway?.listen !== undefined) {
        const port = Number(parsed.gateway.listen);
        if (!isPort(parsed.gateway.listen)) throw new Error("gateway.listen must be an integer from 1 to 65535.");
        if (parsed.services.some((service) => Number(service.port) === port)) throw new Error("Gateway and app service ports must be different.");
      }
      if (parsed.mode === "external-process" && parsed.gateway?.enabled !== false && parsed.gateway?.bind_host !== undefined && !["127.0.0.1", "::1"].includes(parsed.gateway.bind_host)) throw new Error("External-process gateway must bind to loopback.");
    }
  }

  const isPort = value => (typeof value === "number" || typeof value === "string" && /^\d+$/.test(value)) &&
    Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 65535;
  window.InfraveilUI = window.InfraveilUI || {};
  window.InfraveilUI.isLocalRoute = value => typeof value === "string" && (value === "*" ||
    value.startsWith("/") && !value.startsWith("//") && value.length <= 240 && !/[?#\\\s\0]/.test(value) &&
    (!value.includes("*") || value.endsWith("/*") && !value.slice(0,-1).includes("*")));
  window.InfraveilUI.isLocalHealthPath = (value, required = true) =>
    (!required && (value === undefined || value === "")) ||
    typeof value === "string" && value.startsWith("/") &&
    !value.startsWith("//") && !value.includes("://") && !/[\\\s\0]/.test(value) && value.length <= 256;
  window.InfraveilUI.validateManifestStructure = validateStructure;
  window.InfraveilUI.manifestEditor = { createController };
})();
