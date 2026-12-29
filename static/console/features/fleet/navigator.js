// Fleet navigator: private observation/gesture state; application targets stay in the injected selection owner.
(function () {
  "use strict";
  function createController(ports) {
  const ivFleetScopeKey = "infraveil-fleet-scope-v2:" + (ports.workspaceId || "local");
  let ivFleetPayload = null;
  let ivFleetBound = false;
  let ivFleetScope = { kind: "fleet", id: "", hostId: "", label: "Entire fleet" };
  let ivFleetSelection = { kind: "", ids: new Set() };
  let explicitBatch = false;
  let menuTargets = null;
  let ivFleetViewportInitialized = false;
  let ivFleetViewportUserAdjusted = false;
  let ivFleetCanvas = {
    level: "fleet", launcherId: "", agentId: "", nodes: [], hovered: null,
    scale: 1, offsetX: 24, offsetY: 24, worldWidth: 900, worldHeight: 520,
    dragging: null, dropTarget: null, search: "", clickTimer: null,
  };

  function ivNormalizeFleetScope(scope) {
    const kind = ["fleet", "launcher", "agent", "selection"].includes(scope?.kind) ? scope.kind : "fleet";
    return {
      kind,
      id: kind === "fleet" ? "" : String(scope?.id || ""),
      hostId: kind === "agent" ? String(scope?.hostId || "") : kind === "launcher" ? String(scope?.id || "") : "",
      label: String(scope?.label || (kind === "fleet" ? "Entire fleet" : "Selected scope")),
      ids: kind === "selection" ? [...new Set((scope.ids || []).map(String))] : [],
      hostIds: kind === "selection" ? [...new Set((scope.hostIds || []).map(String))] : [],
      selectionType: scope?.selectionType === "launcher" ? "launcher" : "agent",
    };
  }

  function restoreScope() {
  try { ivFleetScope = ivNormalizeFleetScope(JSON.parse(ports.storage.getItem(ivFleetScopeKey) || "{}")); }
  catch (_) { ivFleetScope = ivNormalizeFleetScope(null); }
  }

  function ivFleetData() {
    const data = ivFleetPayload?.navigator || {};
    return {
      launchers: Array.isArray(data.launchers) ? data.launchers : [],
      agents: Array.isArray(data.agents) ? data.agents : [],
    };
  }

  function ivFleetCatalog() {
    try {
      const state = ports.status.operations();
      return {
        hosts: Array.isArray(state?.catalog?.hosts) ? state.catalog.hosts : [],
        agents: Array.isArray(state?.catalog?.services) ? state.catalog.services : [],
      };
    } catch (_) { return { hosts: [], agents: [] }; }
  }

  function ivUpdateFleetChrome() {
    const indicator = ports.dom.document().getElementById("iv-global-fleet-scope");
    if (indicator) {
      indicator.dataset.kind = ivFleetScope.kind;
      const label = indicator.querySelector("span");
      if (label) label.textContent = ivFleetScope.label;
      indicator.title = `Data scope: ${ivFleetScope.label}. Change it from Operations Home.`;
    }
    const title = ports.dom.document().getElementById("iv-fleet-scope-title");
    const meta = ports.dom.document().getElementById("iv-fleet-scope-meta");
    const back = ports.dom.document().getElementById("iv-fleet-back");
    const data = ivFleetData();
    const childCount = data.agents.filter((item) => item.host_id === ivFleetCanvas.launcherId).length;
    const launcher = data.launchers.find((item) => item.id === ivFleetCanvas.launcherId);
    if (title) title.textContent = ivFleetCanvas.level === "fleet" ? "Entire fleet" : launcher?.label || ivFleetCanvas.launcherId || "Launcher";
    if (meta) meta.textContent = ivFleetCanvas.level === "fleet"
      ? `${data.launchers.length.toLocaleString()} launcher${data.launchers.length === 1 ? "" : "s"}`
      : `${childCount.toLocaleString()} workload${childCount === 1 ? "" : "s"} in rollout order`;
    const canvas = ports.dom.document().getElementById("iv-fleet-canvas");
    if (canvas) canvas.setAttribute("aria-label", ivFleetCanvas.level === "fleet"
      ? "Open a server to see its apps."
      : "Assigned workloads on launcher " + (launcher?.label || ivFleetCanvas.launcherId));
    if (back) back.disabled = ivFleetCanvas.level === "fleet";
  }

  function ivSetFleetScope(scope, options = {}) {
    ivFleetScope = ivNormalizeFleetScope(scope);
    const data = ivFleetData();
    const agentIds = ivFleetScope.kind === "selection" ? ivFleetScope.ids.filter((id) => data.agents.some((item) => item.id === id)) : ivFleetScope.kind === "agent"
      ? [ivFleetScope.id]
      : ivFleetScope.kind === "launcher"
        ? data.agents.filter((item) => item.host_id === ivFleetScope.id).map((item) => item.id)
        : [];
    ports.scope.project(ivFleetScope.kind === "fleet" ? null : { ids: new Set(agentIds), label: ivFleetScope.label });
    try { ports.storage.setItem(ivFleetScopeKey, JSON.stringify(ivFleetScope)); } catch (_) {}
    ivUpdateFleetChrome();
    if (ivFleetPayload) {
      ivBuildFleetNodes();
      ivRenderFleetInspector();
      ivDrawFleet();
    }
    if (!options.silent) {
      ports.scope.publishChange(ivFleetScope);
      ports.scope.apply(ivFleetScope);
    }
  }

  const getFleetScope = () => ({ ...ivFleetScope, ids: [...ivFleetScope.ids], hostIds: [...ivFleetScope.hostIds] });
  const getFleetScopeLabel = () => ivFleetScope.label;
  const getFleetAgentScope = () => ports.scope.projection()?.ids || null;
  const setGlobalFleetScope = (scope, options = {}) => {
    const next=ivNormalizeFleetScope(scope);
    explicitBatch = false;
    if(next.kind==="agent" || next.kind==="launcher"){
      ivFleetSelection={kind:next.kind,ids:new Set([next.id])};
      ivFleetCanvas.agentId=next.kind==="agent"?next.id:"";
      ivFleetCanvas.launcherId=next.kind==="launcher"?next.id:next.hostId;
      ivFleetCanvas.level=ivFleetCanvas.launcherId?"launcher":"fleet";
    }else if(next.kind==="fleet"){
      ivResetFleetSelection();
      ivFleetCanvas.level="fleet";ivFleetCanvas.agentId="";ivFleetCanvas.launcherId="";
    }
    ivSetFleetScope(next,options);
    if(ivFleetPayload)ports.timing.frame(ivFitFleet);
  };

  function ivFleetBack() {
    if (ivFleetCanvas.level === "fleet") return;
    ivFleetCanvas.level = "fleet";
    ivFleetCanvas.launcherId = "";
    ivFleetCanvas.agentId = "";
    ivResetFleetSelection();
    ivSetFleetScope({ kind: "fleet", label: "Entire fleet" });
    ports.timing.frame(ivFitFleet);
  }

  const resetFleetTopology = ivFleetBack;

  function ivBuildFleetNodes() {
    const data = ivFleetData();
    const fleetLevel = ivFleetCanvas.level === "fleet";
    const items = (fleetLevel ? data.launchers : data.agents.filter((item) => item.host_id === ivFleetCanvas.launcherId))
      .slice()
      .sort((a, b) => {
        const orderDelta = Number(a.order || Number.MAX_SAFE_INTEGER) - Number(b.order || Number.MAX_SAFE_INTEGER);
        return orderDelta || String(a.label || a.id || "").localeCompare(String(b.label || b.id || ""));
      });
    const stage = ports.dom.document().getElementById("iv-fleet-stage");
    const viewportWidth = ivFleetViewportUserAdjusted && ivFleetCanvas.layoutWidth
      ? ivFleetCanvas.layoutWidth : Math.max(720, stage?.clientWidth || 980);
    const viewportHeight = ivFleetViewportUserAdjusted && ivFleetCanvas.layoutHeight
      ? ivFleetCanvas.layoutHeight : Math.max(430, stage?.clientHeight || 540);
    ivFleetCanvas.layoutWidth = viewportWidth; ivFleetCanvas.layoutHeight = viewportHeight;
    const rowHeight = fleetLevel ? 100 : 78;
    const nodeWidth = fleetLevel ? 260 : 194;
    const nodeHeight = fleetLevel ? 80 : 58;
    const top = fleetLevel ? 42 : 132;
    const columnWidth = nodeWidth + 34;
    const targetAspect = Math.max(.8, Math.min(2.4, viewportWidth / viewportHeight));
    const columns = items.length
      ? Math.max(1, Math.ceil(Math.sqrt(items.length * targetAspect * rowHeight / columnWidth)))
      : 1;
    const rows = Math.max(1, Math.ceil(items.length / columns));
    const contentWidth = columns * columnWidth - 34;
    const worldWidth = Math.max(760, 88 + contentWidth);
    const contentLeft = (worldWidth - contentWidth) / 2;
    const catalog = ivFleetCatalog();
    const hostById = new Map([...data.launchers.map((host) => [host.id, host]), ...catalog.hosts.map((host) => [String(host.host_id), host])]);
    const catalogById = new Map(catalog.agents.map((agent) => [String(agent.service_id || agent.agent_id), agent]));
    const statusById = new Map((ports.status.latest()?.agents || []).map((agent) => [String(agent.agent_id || agent.service_id), agent]));
    ivFleetCanvas.nodes = items.map((item, index) => {
      const host = hostById.get(String(item.host_id));
      const evidence = !fleetLevel && ports.evidence.available()
        ? ports.evidence.read(item, host, undefined, { detailed: statusById.get(item.id), catalog: catalogById.get(item.id) }) : null;
      return {
        ...item,
        kind: fleetLevel ? "launcher" : "agent",
        evidence,
        evidenceStatus: evidence ? evidence.healthy ? "healthy" : evidence.color === "red" ? "offline" : "warning" : item.status === "online" && (item.unhealthy_count || item.unknown_count) ? "warning" : item.status,
        x: contentLeft + (index % columns) * columnWidth,
        y: top + Math.floor(index / columns) * rowHeight,
        width: nodeWidth,
        height: nodeHeight,
      };
    });
    ivFleetCanvas.columns = columns;
    ivFleetCanvas.rows = rows;
    ivFleetCanvas.worldWidth = worldWidth;
    ivFleetCanvas.worldHeight = Math.max(470, top + rows * rowHeight - (rowHeight - nodeHeight) + 56);
    const empty = ports.dom.document().getElementById("iv-fleet-empty");
    if (empty) empty.hidden = items.length > 0;
  }

  function ivDrawFleet() {
    return ports.renderer.draw({ canvas: ivFleetCanvas, selection: () => ivFleetSelection, data: ivFleetData });
  }

  function ivFitFleet() {
    const stage = ports.dom.document().getElementById("iv-fleet-stage");
    if (!stage || stage.clientWidth < 80 || stage.clientHeight < 80) return;
    ivFleetViewportUserAdjusted = false;
    ivBuildFleetNodes();
    const padding = 38;
    const legend = stage.querySelector?.(".iv-fleet-canvas-key")?.offsetHeight || 0;
    const usableHeight = stage.clientHeight - legend - 16;
    // Fit observed cards, not the artificial minimum world or an empty hidden tab.
    const nodes = ivFleetCanvas.nodes;
    const anchor = ivFleetCanvas.level !== "fleet" ? { left: ivFleetCanvas.worldWidth / 2 - 110, top: 34, right: ivFleetCanvas.worldWidth / 2 + 110, bottom: 104 } : { left: Infinity, top: Infinity, right: 0, bottom: 0 };
    const bounds = nodes.reduce((box, node) => ({ left: Math.min(box.left, node.x), top: Math.min(box.top, node.y), right: Math.max(box.right, node.x + node.width), bottom: Math.max(box.bottom, node.y + node.height) }), anchor);
    const left = nodes.length ? bounds.left : 0, top = nodes.length ? bounds.top : 0;
    const width = nodes.length ? bounds.right - left : ivFleetCanvas.worldWidth;
    const height = nodes.length ? bounds.bottom - top : ivFleetCanvas.worldHeight;
    ivFleetCanvas.scale = Math.max(.00001, Math.min(1.25,
      (stage.clientWidth - padding * 2) / Math.max(1, width),
      (usableHeight - padding * 2) / Math.max(1, height)));
    ivFleetCanvas.offsetX = (stage.clientWidth - width * ivFleetCanvas.scale) / 2 - left * ivFleetCanvas.scale;
    ivFleetCanvas.offsetY = (usableHeight - height * ivFleetCanvas.scale) / 2 - top * ivFleetCanvas.scale;
    ivFleetViewportUserAdjusted = false;
    if (ivFleetCanvas.nodes.length) ivFleetViewportInitialized = true;
    ivDrawFleet();
  }

  function ivFleetHit(event) {
    const stage = ports.dom.document().getElementById("iv-fleet-stage");
    if (!stage) return null;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left - ivFleetCanvas.offsetX) / ivFleetCanvas.scale;
    const y = (event.clientY - rect.top - ivFleetCanvas.offsetY) / ivFleetCanvas.scale;
    return ivFleetCanvas.nodes.find((node) => x >= node.x && x <= node.x + node.width && y >= node.y && y <= node.y + node.height) || null;
  }

  function ivRenderFleetInspector() {
    const inspector = ports.dom.document().getElementById("iv-fleet-inspector");
    if (!inspector) return;
    const applyInspector = (markup) => ports.liveContent(inspector, markup, JSON.stringify([ivFleetSelection.kind, [...ivFleetSelection.ids].sort(), ivFleetScope.kind, ivFleetScope.id]));
    // Polling may refresh data while a backup choice is being made. Keep the
    // actual select node, open menu, focus and value until the user finishes.
    if (inspector.contains(ports.dom.document().activeElement) && ports.dom.document().activeElement?.matches?.("input,select,textarea")) return;
    const data = ivFleetData(), catalog = ivFleetCatalog();
    const summary = ivFleetPayload?.summary || {}, facets = ivFleetPayload?.topology?.facets || {};
    const row = (label, value) => `<div><dt>${ports.text.escape(label)}</dt><dd>${ports.text.escape(value ?? "Not reported")}</dd></div>`;
    const applied = (value) => `<details class="iv-fleet-applied"><summary>Applied state</summary><pre>${ports.text.escape(JSON.stringify(value || {}, null, 2))}</pre></details>`;
    const selected = ivFleetSelection.kind === "launcher"
      ? data.launchers.filter((item) => ivFleetSelection.ids.has(item.id))
      : data.agents.filter((item) => ivFleetSelection.ids.has(item.id));
    const heading = (kind,nav) => {
      const active = ivFleetScope.kind===ivFleetSelection.kind && ivFleetScope.id===nav.id;
      return ports.text.escape((active ? kind : "Inspecting "+kind.toLowerCase())+" · Viewing "+ivFleetScope.label);
    };
    const permitted = handler => {
      const capability = handler.includes("Install") ? "release.manage" : handler.includes("Contract") ? "source.read" :
        handler.includes("RunSelection") ? (ivFleetSelection.kind==="launcher"?"fleet.manage":"workloads.control") : "workspace.read";
      return !window.ivWorkspace || window.ivWorkspace.allowed(capability);
    };
    const action = (name, icon, handler, options = {}) => !permitted(handler) ? "" : `<button type="button" onclick="${handler}" ${options.primary ? 'data-primary="true"' : ""} ${options.danger ? 'data-danger="true"' : ""}><i data-lucide="${icon === "terminal" ? "clipboard-copy" : icon}"></i>${ports.text.escape(name)}</button>`;
    if (!selected.length && ["agent","launcher"].includes(ivFleetScope.kind)) {
      applyInspector(`<div class="iv-fleet-inspector-head"><span>Current scope</span><strong>${ports.text.escape(ivFleetScope.label)}</strong><small>This target is missing from the current map. Check its inventory for the latest assignment.</small></div><div class="iv-fleet-inspector-actions">${action("Clear scope", "scan", "ivClearFleetScope()", {primary:true})}</div>`);
    } else if (!selected.length) {
      applyInspector(`<div class="iv-fleet-inspector-head"><span>Telemetry scope</span><strong>${ports.text.escape(ivFleetScope.label)}</strong><small>${ivFleetScope.kind === "fleet" ? "Operational pages are showing the entire fleet." : "Operational views follow this scope. Clear it to see the entire fleet."}</small></div><dl class="iv-fleet-detail-grid">${row("Launchers", Number(summary.hosts || data.launchers.length).toLocaleString())}${row("Workloads", Number(summary.services || data.agents.length).toLocaleString())}${row("Capacity", Number(facets.capacity || 0).toLocaleString())}${row("Needs attention", Number(summary.unhealthy_entities || 0).toLocaleString())}</dl><div class="iv-fleet-inspector-note">Open a server to see its workloads. Use Inventory to check multiple items and Placement to change startup order, including on a phone.</div>${ivFleetScope.kind === "fleet" ? "" : `<div class="iv-fleet-inspector-actions">${action("Clear scope", "scan", "ivClearFleetScope()", { primary: true })}</div>`}`);
    } else if (selected.length > 1) {
      const label = ivFleetSelection.kind === "launcher" ? "Launchers" : "Workloads";
      applyInspector(`<div class="iv-fleet-inspector-head"><span>Action selection</span><strong>${selected.length.toLocaleString()} ${label}</strong><small>Viewing ${ports.text.escape(ivFleetScope.label)}. Commands affect the checked targets.</small></div><dl class="iv-fleet-detail-grid">${row("Selected", selected.length.toLocaleString())}${row("Online", selected.filter((item) => item.status === "online").length.toLocaleString())}${row("Offline", selected.filter((item) => item.status !== "online").length.toLocaleString())}${row("Kind", label)}</dl><div class="iv-fleet-inspector-actions">${ivFleetSelection.kind === "launcher" ? [action("Restart", "rotate-cw", "ivFleetRunSelection('restart')", { primary: true }), action("Restart APIs", "server-cog", "ivFleetRunSelection('restart-agents')"), action("Diagnose", "gauge", "ivFleetRunSelection('capacity-diagnostic')"), action("Stop APIs", "server-off", "ivFleetRunSelection('stop-agents')", { danger: true })].join("") : [action("Restart", "rotate-cw", "ivFleetRunSelection('restart')", { primary: true }), action("Stop", "square", "ivFleetRunSelection('stop')", { danger: true })].join("")}</div><div class="iv-fleet-selection-note">Click an empty grid cell to clear the selection and return to the entire fleet.</div>`);
    } else if (ivFleetSelection.kind === "launcher") {
      const nav = selected[0] || {};
      const host = catalog.hosts.find((item) => String(item.host_id) === nav.id) || nav;
      const backupCandidates = data.launchers
        .filter((item) => item.id !== nav.id)
        .slice()
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
      const selectedBackupId = String(host.failover_host_id || nav.failover_host_id || "");
      const selectedBackup = data.launchers.find((item) => item.id === selectedBackupId);
      const backupOptions = backupCandidates.map((item) => `<option value="${ports.text.escape(item.id)}" ${item.id === selectedBackupId ? "selected" : ""}>${ports.text.escape(item.label || item.id)}</option>`).join("");
      const backupControl = `<div class="iv-fleet-backup-control"><label for="iv-fleet-backup-select"><span>Backup candidate (reference)</span><select id="iv-fleet-backup-select" onchange="ivFleetSetBackupServer(this.value)" ${backupCandidates.length ? "" : "disabled"}><option value="">${backupCandidates.length ? "No candidate selected" : "Add another launcher first"}</option>${backupOptions}</select></label><p>${backupCandidates.length ? "Records a candidate for operator planning only. It does not move workloads automatically; check the source and target before explicit placement." : "A candidate must be a different launcher. Automatic cross-server recovery is unavailable."}</p></div>`;
      applyInspector(`<div class="iv-fleet-inspector-head"><span>${heading("Server",nav)}</span><strong>${ports.text.escape(nav.label || nav.id)}</strong><small>${ports.text.escape(nav.id)}</small></div><dl class="iv-fleet-detail-grid">${row("Status", host.status)}${row("Region", host.region)}${row("Rollout", `#${nav.order || host.rollout_order || 1}`)}${row("Delay", `${nav.delay_seconds || host.rollout_delay_seconds || 0}s`)}${row("Workloads", nav.agent_count ?? host.assigned_agent_ids?.length)}${row("Placement limit", host.max_apis || nav.capacity || 0)}${row("Backup", selectedBackup?.label || "Not selected")}${row("Draining", host.draining ? "Yes" : "No")}</dl>${!window.ivWorkspace || window.ivWorkspace.allowed("fleet.manage") ? backupControl : ""}<div class="iv-fleet-inspector-actions">${action("Install command", "terminal", "ivFleetOpenSelectedInstall()", { primary: true })}${action("Restart", "rotate-cw", "ivFleetRunSelection('restart')")}${action("Diagnose", "gauge", "ivFleetRunSelection('capacity-diagnostic')")}</div>${applied({ labels: host.labels || [], failover_host_id: host.failover_host_id || null, runtime_status: host.runtime_status || {}, current_command_receipt: host.current_command_receipt || null })}`);
    } else {
      const nav = selected[0] || {};
      const agent = catalog.agents.find((item) => String(item.service_id || item.agent_id) === nav.id) || nav;
      const host = catalog.hosts.find((item) => String(item.host_id) === String(nav.host_id || agent.launcher_host_id))
        || data.launchers.find((item) => item.id === nav.host_id);
      const evidence = ports.evidence.optional(agent, host);
      applyInspector(`<div class="iv-fleet-inspector-head"><span>${heading("Workload",nav)}</span><strong>${ports.text.escape(nav.label || nav.id)}</strong><small>${ports.text.escape(nav.id)}</small></div><dl class="iv-fleet-detail-grid">${row("Agent connection", agent.status)}${row("App state", evidence?.label || "Health not reported")}${row("Runtime", agent.runtime_profile || nav.runtime)}${row("Rollout", `#${nav.order || 1}`)}${row("Delay", `${nav.delay_seconds || 0}s`)}${row("Server", host?.name || host?.label || "Name unavailable")}${row("Contract", agent.payload_hash || nav.payload_hash || "Not attached")}${row("Heartbeat", agent.last_heartbeat || nav.last_heartbeat || "Not reported")}${row("Host CPU / memory", ![agent.metrics?.cpu,agent.metrics?.memory].some(Number.isFinite) ? "No samples" : [agent.metrics?.cpu, agent.metrics?.memory].map(value => typeof value === "number" && Number.isFinite(value) ? value + "%" : "No sample").join(" / "))}</dl><div class="iv-fleet-inspector-note">${ports.text.escape(evidence?.explanation || "Agent connection and app health are separate.")}<br>${ports.text.escape(evidence?.ageText || "Report ages unavailable")}</div><div class="iv-fleet-inspector-actions">${action("Runtime contract", "file-search", "ivFleetOpenSelectedContract()", { primary: true })}${action("Restart", "rotate-cw", "ivFleetRunSelection('restart')")}${action("Runtime logs", "terminal", "ivFleetOpenSelectedLogs()")}</div>${applied({ metrics: agent.metrics || {}, runtime: agent.runtime || {}, payload_hash: agent.payload_hash || nav.payload_hash || "" })}`);
    }
    ports.icons.refresh();
  }

  function ivSyncFleetSelection() {
    ports.selection.sync(ivFleetSelection.kind, [...ivFleetSelection.ids]);
  }

  function ivResetFleetSelection() {
    explicitBatch = false;
    ivFleetSelection = { kind: "", ids: new Set() };
    ivSyncFleetSelection();
    ports.timing.cancel(ivFleetCanvas.clickTimer);
  }

  function ivClearFleetSelection() {
    ivResetFleetSelection();
    ivFleetCanvas.agentId = "";
    ivSetFleetScope({ kind: "fleet", label: "Entire fleet" });
  }

  function ivApplyFleetNodeScope(node) {
    if (!node) return;
    if (node.kind === "launcher") {
      ivSetFleetScope({ kind: "launcher", id: node.id, label: node.label || node.id });
      return;
    }
    ivSetFleetScope({
      kind: "agent",
      id: node.id,
      hostId: node.host_id || "",
      label: node.label || node.id,
    });
  }

  function ivApplyCheckedScope() {
    const data = ivFleetData(), selected = [...ivFleetSelection.ids];
    const hostIds = ivFleetSelection.kind === "launcher" ? selected : [...new Set(data.agents.filter(item => ivFleetSelection.ids.has(item.id)).map(item => item.host_id))];
    const ids = ivFleetSelection.kind === "launcher" ? data.agents.filter(item => ivFleetSelection.ids.has(item.host_id)).map(item => item.id) : selected;
    ivSetFleetScope({ kind: "selection", ids, hostIds, selectionType: ivFleetSelection.kind, label: selected.length ? `${selected.length} selected ${ivFleetSelection.kind === "launcher" ? "server" : "workload"}${selected.length===1?"":"s"}` : "No workloads selected" });
  }

  function ivUpdateCheckedSelection() {
    if (!explicitBatch || !ivFleetSelection.kind) return;
    const checked = ports.selection.checked(ivFleetSelection.kind);
    if (checked.size === ivFleetSelection.ids.size && [...checked].every(id => ivFleetSelection.ids.has(id))) return;
    ivFleetSelection.ids = new Set(checked);
    if (!checked.has(ivFleetCanvas.agentId)) ivFleetCanvas.agentId = "";
    if (!checked.size) {
      explicitBatch = false;
      ivFleetSelection.kind = "";
      ivSetFleetScope({ kind: "fleet", label: "Entire fleet" });
    } else {
      // Checking a row changes the next command, not the applied viewing filter.
      ivRenderFleetInspector(); ivDrawFleet();
    }
  }

  function ivSelectFleetNode(node, event = {}) {
    if (!node) return ivClearFleetSelection();
    const toggle = !!(event.ctrlKey || event.metaKey);
    ports.timing.cancel(ivFleetCanvas.clickTimer);
    if (!toggle || !explicitBatch || ivFleetSelection.kind !== node.kind) {
      ivFleetSelection = { kind: node.kind, ids: new Set([node.id]) };
    } else if (ivFleetSelection.ids.has(node.id)) {
      ivFleetSelection.ids.delete(node.id);
      if (!ivFleetSelection.ids.size) ivFleetSelection.kind = "";
    } else ivFleetSelection.ids.add(node.id);
    ivFleetCanvas.agentId = node.kind === "agent" && ivFleetSelection.ids.has(node.id) ? node.id : "";
    explicitBatch = toggle;
    if (toggle) ivSyncFleetSelection();
    if (!toggle && ivFleetSelection.ids.size === 1) ivApplyFleetNodeScope(node);
    else ivApplyCheckedScope();
    if (node.kind === "launcher" && !toggle) {
      ports.timing.cancel(ivFleetCanvas.clickTimer);
      ivFleetCanvas.clickTimer = ports.timing.after(() => {
        ivFleetCanvas.level = "launcher";
        ivFleetCanvas.launcherId = node.id;
        ivUpdateFleetChrome();
        ivBuildFleetNodes();
        ports.timing.frame(ivFitFleet);
      }, 210);
    }
  }

  function ivRolloutPlanSnapshot() {
    const data = ivFleetData(), catalog = ivFleetCatalog();
    const source = ports.status.latest()?.rollout_plan || {};
    const launcherSource = new Map((source.launcher_order || []).map((item) => [String(item.host_id || ""), item]));
    const agentSource = new Map((source.api_order || []).map((item) => [String(item.agent_id || ""), item]));
    const hosts = new Map(catalog.hosts.map((item) => [String(item.host_id || ""), item]));
    return {
      launcher_order: data.launchers.map((item, index) => {
        const prior = launcherSource.get(item.id) || {}, host = hosts.get(item.id) || {};
        return {
          host_id: item.id,
          order: Number(prior.order || item.order || index + 1),
          delay_seconds: Number(prior.delay_seconds ?? item.delay_seconds ?? 0),
          max_apis: Number(host.max_apis || item.capacity || 25),
          weight: Number(host.weight || 100),
          failover_host_id: host.failover_host_id || null,
        };
      }),
      api_order: data.agents.map((item, index) => {
        const prior = agentSource.get(item.id) || {};
        return {
          agent_id: item.id,
          launcher_host_id: prior.launcher_host_id || item.host_id || "",
          order: Number(prior.order || item.order || index + 1),
          delay_seconds: Number(prior.delay_seconds ?? item.delay_seconds ?? 0),
        };
      }),
    };
  }

  function ivApplyRolloutPlan(plan) {
    const hoveredId = ivFleetCanvas.hovered?.id || "";
    const launcherMap = new Map((plan.launcher_order || []).map((item) => [String(item.host_id || ""), item]));
    const agentMap = new Map((plan.api_order || []).map((item) => [String(item.agent_id || ""), item]));
    const data = ivFleetData(), catalog = ivFleetCatalog();
    data.launchers.forEach((item) => {
      const next = launcherMap.get(item.id);
      if (!next) return;
      item.order = Number(next.order || item.order || 1);
      item.delay_seconds = Number(next.delay_seconds || 0);
      item.capacity = Number(next.max_apis || item.capacity || 25);
      item.weight = Number(next.weight || item.weight || 100);
      item.failover_host_id = next.failover_host_id || null;
    });
    data.agents.forEach((item) => {
      const next = agentMap.get(item.id);
      if (!next) return;
      item.order = Number(next.order || item.order || 1);
      item.delay_seconds = Number(next.delay_seconds || 0);
      item.host_id = next.launcher_host_id || item.host_id;
    });
    catalog.hosts.forEach((item) => {
      const next = launcherMap.get(String(item.host_id || ""));
      if (!next) return;
      item.rollout_order = Number(next.order || item.rollout_order || 1);
      item.rollout_delay_seconds = Number(next.delay_seconds || 0);
      item.max_apis = Number(next.max_apis || item.max_apis || 25);
      item.weight = Number(next.weight || item.weight || 100);
      item.failover_host_id = next.failover_host_id || null;
    });
    if (ports.status.latest()) ports.status.latest().rollout_plan = plan;
    ivBuildFleetNodes();
    ivFleetCanvas.hovered = hoveredId ? ivFleetCanvas.nodes.find((item) => item.id === hoveredId) || null : null;
    ivFleetCanvas.dropTarget = null;
    const tooltip = ports.dom.document().getElementById("iv-fleet-tooltip");
    if (tooltip) {
      tooltip.hidden = !ivFleetCanvas.hovered;
      if (ivFleetCanvas.hovered) {
        const node = ivFleetCanvas.hovered;
        tooltip.innerHTML = `<span>${node.kind === "launcher" ? "Launcher host" : "Workload"}</span><strong>${ports.text.escape(node.label)}</strong><span>Rollout #${Number(node.order || 0).toLocaleString()} - starts after ${Number(node.delay_seconds || 0).toLocaleString()}s</span><small>${ports.text.escape(node.status || "unknown")}${node.region ? ` - ${ports.text.escape(node.region)}` : node.runtime ? ` - ${ports.text.escape(node.runtime)}` : ""}</small>`;
      }
    }
    ivRenderFleetInspector();
    ivUpdateFleetChrome();
    ivDrawFleet();
  }

  function ivPersistRolloutPlan(plan, label) {
    const save = async (totp = "") => {
      const headers = { "Content-Type": "application/json" };
      if (!(ports.auth.isDemo())) headers["X-Infraveil-Approval"] = totp;
      const response = await ports.transport.request("/client/api/rollout/order", {
        method: "POST",
        headers,
        body: JSON.stringify({ rollout_plan: plan }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) throw new Error(payload.error || "Could not save rollout plan.");
      ivApplyRolloutPlan(payload.rollout_plan || plan);
      ports.notifications.available() && ports.notifications.show(label, "success");
      if (ports.refresh.available()) ports.refresh.request({ force: true });
    };
    const run = async (totp = "") => {
      try { await save(totp); }
      catch (error) {
        ports.notifications.available() && ports.notifications.show(error.message || "Could not save rollout plan.", "error");
        if (ivFleetPayload) ports.dispatch.renderFleetIntelligence(ivFleetPayload);
      }
    };
    if (ports.auth.isDemo()) return run();
    if (ports.auth.hasPrompt()) return ports.auth.prompt("Save fleet rollout plan", async (totp) => run(totp));
    return run();
  }

  function ivCommitFleetReorder(source, target) {
    if (!source || !target || source.kind !== target.kind || source.id === target.id) return;
    if(!window.ivWorkspace?.canView("rollout"))return;
    window.switchView("rollout");
    window.dispatchEvent(new CustomEvent("iv:sequence-proposal",{detail:{kind:source.kind,from:source.id,to:target.id}}));
  }

  const ivFleetSetBackupServer = (backupId) => {
    if (ivFleetSelection.kind !== "launcher" || ivFleetSelection.ids.size !== 1) return;
    const hostId = [...ivFleetSelection.ids][0];
    const normalizedBackupId = String(backupId || "");
    const data = ivFleetData();
    if (normalizedBackupId === hostId || (normalizedBackupId && !data.launchers.some((item) => item.id === normalizedBackupId))) {
      ports.notifications.available() && ports.notifications.show("Choose a different connected launcher as the backup server.", "error");
      ivRenderFleetInspector();
      return;
    }
    const plan = ivRolloutPlanSnapshot();
    const launcher = plan.launcher_order.find((item) => String(item.host_id || "") === hostId);
    if (!launcher) return;
    launcher.failover_host_id = normalizedBackupId || null;
    const backup = data.launchers.find((item) => item.id === normalizedBackupId);
    ivPersistRolloutPlan(plan, normalizedBackupId ? `${backup?.label || "Launcher"} saved as a backup candidate only; no automatic move enabled.` : "Backup candidate cleared.");
  };

  const ivFleetOpenBackupSelector = () => {
    ivCloseFleetMenu();
    const select = ports.dom.document().getElementById("iv-fleet-backup-select");
    if (!select) return;
    select.scrollIntoView({ block: "nearest", behavior: "smooth" });
    select.focus({ preventScroll: true });
  };

  function ivOpenDelayEditor(node) {
    if (!node) return;
    ports.timing.cancel(ivFleetCanvas.clickTimer);
    const stage = ports.dom.document().getElementById("iv-fleet-stage");
    if (!stage) return;
    stage.querySelector(".iv-fleet-delay-editor")?.remove();
    const input = ports.dom.document().createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "86400";
    input.step = "1";
    input.value = String(Number(node.delay_seconds || 0));
    input.className = "iv-fleet-delay-editor";
    input.setAttribute("aria-label", `Rollout delay for ${node.label}`);
    input.style.left = `${Math.max(8, ivFleetCanvas.offsetX + (node.x + node.width - 80) * ivFleetCanvas.scale)}px`;
    input.style.top = `${Math.max(8, ivFleetCanvas.offsetY + (node.y + node.height - 31) * ivFleetCanvas.scale)}px`;
    let settled = false;
    const finish = (commit) => {
      if (settled) return;
      settled = true;
      const next = Math.max(0, Math.min(86400, Math.round(Number(input.value || 0))));
      input.remove();
      if (!commit || next === Number(node.delay_seconds || 0)) return;
      const plan = ivRolloutPlanSnapshot();
      const list = node.kind === "launcher" ? plan.launcher_order : plan.api_order;
      const idKey = node.kind === "launcher" ? "host_id" : "agent_id";
      const item = list.find((entry) => String(entry[idKey] || "") === node.id);
      if (!item) return;
      item.delay_seconds = next;
      ivPersistRolloutPlan(plan, `${node.label} delay set to ${next}s.`);
    };
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); finish(true); }
      if (event.key === "Escape") { event.preventDefault(); finish(false); }
    });
    input.addEventListener("blur", () => finish(true));
    stage.appendChild(input);
    input.focus();
    input.select();
  }

  function ivFleetMenu() {
    let menu = ports.dom.document().getElementById("iv-fleet-context-menu");
    if (menu) return menu;
    menu = ports.dom.document().createElement("div");
    menu.id = "iv-fleet-context-menu";
    menu.className = "iv-fleet-context-menu";
    menu.hidden = true;
    ports.dom.document().body.appendChild(menu);
    return menu;
  }

  function ivCloseFleetMenu(restoreFocus = false) {
    const menu = ports.dom.document().getElementById("iv-fleet-context-menu");
    if (menu) menu.hidden = true;
    menuTargets?.events?.abort();
    menuTargets?.observer?.disconnect();
    menuTargets?.source?.setAttribute?.("aria-expanded","false");
    if (restoreFocus && menuTargets?.source?.isConnected) menuTargets.source.focus({ preventScroll: true });
    menuTargets = null;
  }

  function ivOpenFleetContextMenu(event, node, namedRow = false) {
    if (!node) return;
    ports.guides.closeFeature({ restoreFocus: false });
    ports.guides.closeDemo({ restoreFocus: false });
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (!namedRow && (ivFleetSelection.kind !== node.kind || !ivFleetSelection.ids.has(node.id))) {
      explicitBatch = false;
      ivFleetSelection = { kind: node.kind, ids: new Set([node.id]) };
      ivRenderFleetInspector();
      ivDrawFleet();
    }
    const same = namedRow && menuTargets?.source === event?.currentTarget;
    ivCloseFleetMenu();
    if (same) return;
    window.ivCloseUserMenu?.();
    const menu = ivFleetMenu();
    const ids = namedRow ? [node.id] : [...ivFleetSelection.ids];
    menuTargets = { kind: node.kind, ids, namedRow, label: node.label, source: event?.currentTarget };
    const many = ids.length > 1;
    const allowed = action => {
      const capability = ({install:"release.manage",contract:"source.read",logs:"workspace.read"})[action] ||
        (node.kind === "launcher" ? "fleet.manage" : "workloads.control");
      return !window.ivWorkspace || window.ivWorkspace.allowed(capability);
    };
    const item = (label, icon, action, danger = false) => !allowed(action) ? "" : `<button type="button" onclick="ivFleetInvokeAction('${action}')" ${danger ? 'data-danger="true"' : ""}><i data-lucide="${icon === "terminal" ? "clipboard-copy" : icon}"></i>${ports.text.escape(label)}</button>`;
    menu.innerHTML = `<div class="iv-fleet-context-menu-label">${many ? `${ivFleetSelection.ids.size} selected` : ports.text.escape(node.label)}</div>${node.kind === "launcher" ? [!many ? item("Choose backup server", "shield-check", "backup") : "", !many ? item("Connect server", "terminal", "install") : "", item("Restart connection and apps", "rotate-cw", "restart"), item("Restart apps", "server-cog", "restart-agents"), item("Capacity diagnostic", "gauge", "capacity-diagnostic"), item("Stop apps", "server-off", "stop-agents", true)].join("") : [!many ? item("Configure", "file-search", "contract") : "", !many ? item("Open app logs", "scroll-text", "logs") : "", item("Restart app", "rotate-cw", "restart"), item("Stop app", "square", "stop", true)].join("")}`;
    menu.hidden = false;
    const source = menuTargets.source;
    if (namedRow) source?.setAttribute?.("aria-expanded","true");
    menu.onkeydown = key => {
      if (key.key === "Escape") { key.preventDefault(); key.stopPropagation(); ivCloseFleetMenu(true); }
    };
    menu.onfocusout = key => { if (key.relatedTarget && !menu.contains(key.relatedTarget)) ivCloseFleetMenu(); };
    ports.icons.refresh();
    const box = namedRow && source?.getBoundingClientRect?.();
    const doc = ports.dom.document();
    // Keep navigation, including page help, reachable on a zoomed laptop.
    // If a menu won't fit vertically, use the side of the row button first.
    const chrome = doc.getElementById("bar")?.getBoundingClientRect?.();
    const ceiling = Math.max(12, (chrome?.bottom || 0) + 8);
    const bottom = ports.viewport.height() - 12;
    const above = box && box.top - ceiling - 8, below = box && bottom - box.bottom - 8;
    menu.style.maxHeight = Math.max(0, Math.floor(bottom - ceiling)) + "px";
    const width = menu.getBoundingClientRect?.().width || menu.offsetWidth || 216;
    const natural = menu.getBoundingClientRect?.().height || menu.offsetHeight || 220;
    const beside = box && Math.max(above, below) < natural && box.left >= width + 20;
    if (box && !beside) menu.style.maxHeight = Math.max(0, Math.floor(Math.max(above, below))) + "px";
    const height = menu.getBoundingClientRect?.().height || menu.offsetHeight || 220;
    const left = beside ? box.left - width - 8 : box ? box.right - width : event?.clientX || 12;
    const top = beside ? box.top : box ? (height <= below ? box.bottom + 8 : box.top - height - 8) : event?.clientY || ceiling;
    menu.style.left = `${Math.max(12,Math.min(ports.viewport.width() - width - 12, left))}px`;
    menu.style.top = `${Math.max(ceiling,Math.min(bottom - height, top))}px`;
    // The signed inventory can be used without ever mounting the fleet map.
    // Own dismissal here so scroll, navigation and competing menus work there too.
    if (doc.defaultView && namedRow) {
      const events = menuTargets.events = new AbortController();
      const opts = {capture:true, signal:events.signal};
      const outside = e => { if (!menu.contains(e.target) && !source?.contains(e.target)) ivCloseFleetMenu(); };
      doc.addEventListener("pointerdown",outside,opts);
      doc.addEventListener("focusin",outside,opts);
      doc.addEventListener("scroll",e=>{
        if (menu.contains(e.target)) return;
        // Keyboard focus may finish a prior scroll after the menu opens.
        const now = source.getBoundingClientRect();
        if (!box || now.top!==box.top || now.left!==box.left) ivCloseFleetMenu();
      },opts);
      doc.defaultView.addEventListener("resize",()=>ivCloseFleetMenu(),opts);
      const observer = menuTargets.observer = new MutationObserver(()=>{
        if (!source?.isConnected || !source.getClientRects().length || doc.querySelector("dialog[open]")) ivCloseFleetMenu();
      });
      observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open","hidden"]});
    }
    menu.querySelector?.("button:not([hidden]):enabled")?.focus({preventScroll:true});
  }

  const ivFleetInvokeAction = (action) => {
    const targets = menuTargets;
    if (!targets) return;
    ivCloseFleetMenu(true);
    if (targets.namedRow && action === "install") return ports.dispatch.openLauncherInstallDialog(targets.ids[0]);
    if (targets.namedRow && action === "backup") setGlobalFleetScope({ kind: "launcher", id: targets.ids[0], label: targets.label });
    if (action === "backup") return ports.dispatch.ivFleetOpenBackupSelector();
    if (action === "install") return ports.dispatch.ivFleetOpenSelectedInstall();
    if (action === "contract") return ports.dispatch.ivFleetOpenSelectedContract();
    if (action === "logs") return ports.dispatch.ivFleetOpenSelectedLogs();
    return ivRunFleetCommand(action, targets.kind, targets.ids);
  };

  function ivRunFleetCommand(command, kind, ids) {
    if (!ids.length) return;
    if (kind === "launcher" && ports.actions.canCommandLaunchers()) return ports.actions.commandLaunchers(command, ids);
    if (kind === "agent" && ports.actions.canCommandWorkloads()) return ports.actions.commandWorkloads(command, ids);
  }
  const ivFleetRunSelection = (command) => ivRunFleetCommand(command, ivFleetSelection.kind, [...ivFleetSelection.ids]);

  const ivClearFleetScope = () => setGlobalFleetScope({ kind: "fleet", label: "Entire fleet" });
  const ivFleetOpenSelectedInstall = () => {
    if (ivFleetSelection.kind !== "launcher" || ivFleetSelection.ids.size !== 1) return;
    ports.dispatch.openLauncherInstallDialog([...ivFleetSelection.ids][0]);
  };
  const ivFleetOpenSelectedContract = () => {
    if (ivFleetSelection.kind !== "agent" || ivFleetSelection.ids.size !== 1) return;
    const id = [...ivFleetSelection.ids][0];
    if (ports.actions.canOpenContract()) ports.actions.openContract(id);
  };
  const ivFleetOpenSelectedLogs = () => {
    if (ivFleetSelection.kind !== "agent" || ivFleetSelection.ids.size !== 1) return;
    const id = [...ivFleetSelection.ids][0];
    if (ports.actions.canOpenLogs()) ports.actions.openLogs(id);
    else if (ports.actions.canSwitchView()) ports.actions.switchView("app-logs");
  };

  const openLauncherInstallDialog = (hostId) => {
    if (ports.dom.document()?.body?.classList?.contains("iv-signed") && typeof window.ivNorthStar?.connectServer === "function") return window.ivNorthStar.connectServer(hostId);
    // Every server entry point uses the same curl setup flow, including its
    // first connection. Enrollment is performed there, not a prerequisite to it.
    // Select first so a fresh workspace never generates the default host's
    // installer when the operator clicked another host.
    if (ports.guides.hasGlobalClose()) ports.guides.closeGlobal();
    ports.dispatch.closeLauncherInstallDialog();
    if (ports.actions.canSelectHost()) ports.actions.selectHost(hostId);
    if (ports.actions.canSwitchView()) ports.actions.switchView("trust-receipts");
    ports.timing.after(() => {
      ports.dom.document().getElementById("release-approval-panel")?.scrollIntoView({ behavior: "auto", block: "start" });
      ports.dom.document().getElementById("trust-console-download")?.focus();
    }, 0);
  };
  const closeLauncherInstallDialog = () => {
    const dialog = ports.dom.document().getElementById("launcher-command-dialog");
    if (!dialog) return;
    delete dialog.dataset.open;
    dialog.setAttribute("aria-hidden", "true");
    ports.dom.document().documentElement.classList.remove("iv-modal-open");
  };
  const ivOpenLauncherRowMenu = (event, hostId) => {
    const data = ivFleetData();
    const nav = data.launchers.find((item) => item.id === String(hostId)) || { id: String(hostId), label: String(hostId), kind: "launcher" };
    ivOpenFleetContextMenu(event, { ...nav, kind: "launcher" }, true);
  };

  function ivBindFleetNavigator() {
    if (ivFleetBound) return;
    const stage = ports.dom.document().getElementById("iv-fleet-stage");
    const back = ports.dom.document().getElementById("iv-fleet-back");
    const fit = ports.dom.document().getElementById("iv-fleet-fit");
    const search = ports.dom.document().getElementById("iv-fleet-search");
    if (!stage) return;
    ivFleetBound = true;
    back?.addEventListener("click", ivFleetBack);
    fit?.addEventListener("click", ivFitFleet);
    for (const [id,factor] of [["iv-fleet-zoom-in",1.25],["iv-fleet-zoom-out",0.8]]) {
      ports.dom.document().getElementById(id)?.addEventListener("click",()=>{
        const previous=ivFleetCanvas.scale;
        ivFleetCanvas.scale=Math.max(.00001,Math.min(2.2,previous*factor));
        const ratio=ivFleetCanvas.scale/previous;
        const focus=ivFleetSelection.ids.size===1 && ivFleetCanvas.nodes.find(node=>
          node.kind===ivFleetSelection.kind && ivFleetSelection.ids.has(node.id));
        if (factor>1 && focus) {
          const legend=stage.querySelector?.(".iv-fleet-canvas-key")?.offsetHeight || 0;
          ivFleetCanvas.offsetX=stage.clientWidth/2-(focus.x+focus.width/2)*ivFleetCanvas.scale;
          ivFleetCanvas.offsetY=(stage.clientHeight-legend)/2-(focus.y+focus.height/2)*ivFleetCanvas.scale;
        } else {
          ivFleetCanvas.offsetX=stage.clientWidth/2-(stage.clientWidth/2-ivFleetCanvas.offsetX)*ratio;
          ivFleetCanvas.offsetY=stage.clientHeight/2-(stage.clientHeight/2-ivFleetCanvas.offsetY)*ratio;
        }
        ivFleetViewportUserAdjusted=true;
        ivDrawFleet();
      });
    }
    search?.addEventListener("input", () => {
      ivFleetCanvas.search = search.value.trim().toLowerCase();
      const match = ivFleetCanvas.nodes.find((node) => `${node.label} ${node.id}`.toLowerCase().includes(ivFleetCanvas.search));
      ivFleetCanvas.hovered = match || null;
      if (match && ivFleetCanvas.search) {
        // Search is a temporary focus, not a manual zoom preference.
        ivFleetCanvas.offsetX = stage.clientWidth / 2 - (match.x + match.width / 2) * ivFleetCanvas.scale;
        ivFleetCanvas.offsetY = stage.clientHeight / 2 - (match.y + match.height / 2) * ivFleetCanvas.scale;
      }
      ivDrawFleet();
    });
    search?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && ivFleetCanvas.hovered && !ports.dom.document().getElementById("desk-matches")?.childElementCount) ivSelectFleetNode(ivFleetCanvas.hovered);
    });
    stage.addEventListener("pointerdown", (event) => {
      if (event.button === 3) { event.preventDefault(); ivFleetBack(); return; }
      if (event.button !== 0) return;
      ivCloseFleetMenu();
      const node = ivFleetHit(event);
      ivFleetCanvas.dragging = {
        kind: node ? "node" : "canvas", node,
        x: event.clientX, y: event.clientY,
        offsetX: ivFleetCanvas.offsetX, offsetY: ivFleetCanvas.offsetY,
        moved: false,
      };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener("pointermove", (event) => {
      if (ivFleetCanvas.dragging) {
        const dx = event.clientX - ivFleetCanvas.dragging.x;
        const dy = event.clientY - ivFleetCanvas.dragging.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) ivFleetCanvas.dragging.moved = true;
        if (ivFleetCanvas.dragging.kind === "node") {
          const target = ivFleetHit(event);
          ivFleetCanvas.dropTarget = target && target.kind === ivFleetCanvas.dragging.node.kind && target.id !== ivFleetCanvas.dragging.node.id ? target : null;
          stage.style.cursor = ivFleetCanvas.dragging.moved ? "grabbing" : "pointer";
          ivDrawFleet();
          return;
        }
        ivFleetCanvas.offsetX = ivFleetCanvas.dragging.offsetX + dx;
        ivFleetCanvas.offsetY = ivFleetCanvas.dragging.offsetY + dy;
        if (ivFleetCanvas.dragging.moved) ivFleetViewportUserAdjusted = true;
        ivDrawFleet();
        return;
      }
      const node = ivFleetHit(event);
      ivFleetCanvas.hovered = node;
      stage.style.cursor = node ? "pointer" : "grab";
      const tooltip = ports.dom.document().getElementById("iv-fleet-tooltip");
      if (tooltip) {
        tooltip.hidden = !node;
        if (node) {
          tooltip.innerHTML = `<strong>${ports.text.escape(node.label)}</strong><span>Rollout #${Number(node.order || 0).toLocaleString()} - starts after ${Number(node.delay_seconds || 0).toLocaleString()}s</span><small>${ports.text.escape(node.evidence?.label || node.status || "unknown")}${node.region ? ` - ${ports.text.escape(node.region)}` : node.runtime ? ` - ${ports.text.escape(node.runtime)}` : ""}</small>${node.evidence ? `<small>${ports.text.escape(node.evidence.explanation)}</small><small>${ports.text.escape(node.evidence.ageText)}</small>` : ""}`;
          const rect = stage.getBoundingClientRect();
          tooltip.style.left = `${Math.min(stage.clientWidth - 250, Math.max(12, event.clientX - rect.left + 14))}px`;
          tooltip.style.top = `${Math.min(Math.max(12, stage.clientHeight - (tooltip.offsetHeight || 92) - 12), Math.max(12, event.clientY - rect.top + 14))}px`;
        }
      }
      ivDrawFleet();
    });
    stage.addEventListener("pointerup", (event) => {
      const drag = ivFleetCanvas.dragging;
      ivFleetCanvas.dragging = null;
      const dropTarget = ivFleetCanvas.dropTarget;
      ivFleetCanvas.dropTarget = null;
      if (!drag) return;
      if (drag.kind === "node") {
        if (drag.moved && dropTarget) ivCommitFleetReorder(drag.node, dropTarget);
        else if (!drag.moved) ivSelectFleetNode(drag.node, event);
      } else if (!drag.moved) ivClearFleetSelection();
      ivDrawFleet();
    });
    stage.addEventListener("pointerleave", () => {
      if (ivFleetCanvas.dragging) return;
      ivFleetCanvas.hovered = null;
      const tooltip = ports.dom.document().getElementById("iv-fleet-tooltip");
      if (tooltip) tooltip.hidden = true;
      ivDrawFleet();
    });
    stage.addEventListener("contextmenu", (event) => {
      const node = ivFleetHit(event);
      if (node) ivOpenFleetContextMenu(event, node);
    });
    stage.addEventListener("dblclick", (event) => {
      const node = ivFleetHit(event);
      if (!node) return;
      event.preventDefault();
      ivOpenDelayEditor(node);
    });
    stage.addEventListener("wheel", (event) => {
      event.preventDefault();
      ivFleetViewportUserAdjusted = true;
      const rect = stage.getBoundingClientRect();
      const mouseX = event.clientX - rect.left, mouseY = event.clientY - rect.top;
      const worldX = (mouseX - ivFleetCanvas.offsetX) / ivFleetCanvas.scale;
      const worldY = (mouseY - ivFleetCanvas.offsetY) / ivFleetCanvas.scale;
      const next = Math.max(.00001, Math.min(2.2, ivFleetCanvas.scale * (event.deltaY > 0 ? .88 : 1.12)));
      ivFleetCanvas.offsetX = mouseX - worldX * next;
      ivFleetCanvas.offsetY = mouseY - worldY * next;
      ivFleetCanvas.scale = next;
      ivDrawFleet();
    }, { passive: false });
    stage.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !event.target.closest("input,textarea")) {
        event.preventDefault();
        const menu = ports.dom.document().getElementById("iv-fleet-context-menu");
        if (menu && !menu.hidden) return ivCloseFleetMenu(true);
        if (ivFleetSelection.ids.size || ivFleetCanvas.level === "fleet" || ivFleetScope.kind === "selection") return ivClearFleetSelection();
        ivFleetBack();
      }
      if (event.key === "Backspace" && !event.target.closest("input,textarea")) {
        event.preventDefault(); ivFleetBack();
      }
    });
    ports.dom.document().addEventListener("pointerdown", (event) => {
      if (!event.target.closest("#iv-fleet-context-menu")) ivCloseFleetMenu();
    });
    ports.dom.document().addEventListener("keydown", (event) => {
      if (event.key === "Escape" && ports.dom.document().getElementById("launcher-command-dialog")?.dataset.open === "true") {
        ports.dispatch.closeLauncherInstallDialog();
      }
    });
    ports.events.addEventListener("infraveil:themechange", () => ports.timing.frame(ivDrawFleet));
    ports.events.addEventListener("iv:fleet-checks-change", ivUpdateCheckedSelection);
    ports.timing.observeResize(() => {
      // User-adjusted layouts keep node coordinates and pan/zoom stable. A fitted
      // viewport follows a real visible resize and new inventory automatically.
      if (!ivFleetViewportUserAdjusted) { ivBuildFleetNodes(); ivFitFleet(); }
      else ivDrawFleet();
    }, stage);
  }

  const renderFleetIntelligence = function renderFleetNavigator(intelligence) {
    if (!intelligence) return;
    ivFleetPayload = intelligence;
    ports.status.publishTopology(intelligence);
    const data = ivFleetData();
    // A compact or older topology can omit a newly registered target. Losing
    // graph detail must never silently broaden an inventory or command scope.
    if (menuTargets && !menuTargets.namedRow) {
      const nodes = menuTargets.kind === "launcher" ? data.launchers : data.agents;
      if (menuTargets.ids.some(id => !nodes.some(node => node.id === id))) ivCloseFleetMenu();
    }
    if (ivFleetSelection.kind === "launcher") ivFleetSelection.ids = new Set([...ivFleetSelection.ids].filter((id) => data.launchers.some((item) => item.id === id)));
    if (ivFleetSelection.kind === "agent") ivFleetSelection.ids = new Set([...ivFleetSelection.ids].filter((id) => data.agents.some((item) => item.id === id)));
    if (!ivFleetSelection.ids.size) {
      ivFleetSelection.kind = "";
      if (!explicitBatch && ["agent","launcher"].includes(ivFleetScope.kind)) {
        const nodes = ivFleetScope.kind === "launcher" ? data.launchers : data.agents;
        if (nodes.some(node => node.id === ivFleetScope.id)) {
          ivFleetSelection = {kind:ivFleetScope.kind, ids:new Set([ivFleetScope.id])};
        }
      }
    }
    ivBindFleetNavigator();
    ivSetFleetScope(ivFleetScope, { silent: true });
    ivBuildFleetNodes();
    ivRenderFleetInspector();
    if ((!ivFleetViewportInitialized || !ivFleetViewportUserAdjusted) && ivFleetCanvas.nodes.length) ports.timing.frame(ivFitFleet);
    else ports.timing.frame(ivDrawFleet);
    ports.icons.refresh();
  };

  return Object.freeze({
    restoreScope,
    getFleetScope, getFleetScopeLabel, getFleetAgentScope, setGlobalFleetScope, resetFleetTopology,
    ivFleetSetBackupServer, ivFleetOpenBackupSelector, ivFleetInvokeAction, ivFleetRunSelection, ivClearFleetScope,
    ivFleetOpenSelectedInstall, ivFleetOpenSelectedContract, ivFleetOpenSelectedLogs,
    openLauncherInstallDialog, closeLauncherInstallDialog, ivOpenLauncherRowMenu, renderFleetIntelligence,
    closeMenu: ivCloseFleetMenu,
    isInteracting: () => !!ivFleetCanvas.dragging,
  });
  }
  window.InfraveilUI = window.InfraveilUI || {};
  window.InfraveilUI.fleetNavigator = { createController };
})();

/* Select a server for setup. The authenticated Trust Console owns command issuance and copying. */
(() => {
  "use strict";
  if (typeof document === "undefined" || typeof document.getElementById !== "function") return;
  function mount() {
    const view = document.getElementById("view-trust-receipts");
    const generate = document.getElementById("trust-console-download");
    const status = document.getElementById("trust-console-download-status");
    const consoleUI = window.ivTrustConsole;
    if (!view || !generate || !status || !consoleUI || document.getElementById("setup-target-server")) return;

    const group = document.createElement("div");
    const label = document.createElement("label");
    const select = document.createElement("select");
    label.htmlFor = select.id = "setup-target-server";
    label.textContent = "Linux server";
    label.className = "block mb-2 text-sm font-semibold";
    select.className = "ink-input w-full rounded-lg px-3 py-3 text-sm";
    select.setAttribute("aria-describedby", status.id);
    status.tabIndex = -1;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn-secondary mt-2 px-3 py-2 rounded-lg text-sm";
    next.hidden = true;
    group.append(label, select, next);
    next.id="setup-load-more";
    const prerequisite = document.createElement("details");
    prerequisite.className = "iv-technical-details mt-2";
    const connected = window.APP_CONFIG?.demo_mode === true && !window.ivWorkspace?.context?.synthetic;
    prerequisite.open = false;
    const prerequisiteTitle = document.createElement("summary");
    prerequisiteTitle.textContent = connected ? "New server? Install Node.js, Python venv and Bubblewrap" : "Prepare a fresh Ubuntu or Debian server";
    const reason = document.createElement("p");
    reason.textContent = connected ? "The starter uses Node.js. Linux isolation also needs Bubblewrap and unprivileged user namespaces. The server reports whether isolation took effect." : "The launcher needs Python’s venv package. Run this in the server terminal if it is missing.";
    function copyExample(code, text) {
      const button = document.createElement("button");
      button.type = "button"; button.className = "iv-button"; button.textContent = text;
      code.tabIndex = 0;
      button.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(code.textContent); button.textContent = "Copied"; }
        catch { code.focus(); const range = document.createRange(); range.selectNodeContents(code); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); button.textContent = "Command selected — copy it"; }
      });
      return button;
    }
    const packageCommand = document.createElement("code");
    packageCommand.textContent = "sudo apt-get update && sudo apt-get install python3-venv" + (connected ? " nodejs bubblewrap" : "");
    const packageLine = document.createElement("p");
    packageLine.append(packageCommand);
    prerequisite.append(prerequisiteTitle, reason, packageLine, copyExample(packageCommand, "Copy prerequisite command"));
    {
      const recovery = document.createElement("details");
      const heading = document.createElement("summary");
      heading.textContent = "Troubleshooting the December 5 installer only · “No module named pip”";
      const instructions = document.createElement("p");
      instructions.textContent = "If the December 5 installer stopped before enrollment, install python3-venv first. Run this as your normal user in the same directory as the failed setup, then get a fresh command.";
      const pre = document.createElement("pre"), code = document.createElement("code");
      pre.style.whiteSpace = "pre-wrap"; pre.style.overflowWrap = "anywhere";
      // The serving .5 console uses this dependency-lock directory. Newer consoles repair pip during setup.
      code.textContent = [
        "v=./infraveil-control/.venv-171b83ff7c031edcc5358a46",
        'if [ "$(id -u)" != 0 ] && [ -O "$v" ] && [ ! -L "$v" ] &&',
        '   [ -f "$v/pyvenv.cfg" ] && [ ! -e "$v/.infraveil-runtime.json" ] &&',
        '   [ -O "$v/bin/python" ] && [ ! -L "$v/bin/python" ]; then',
        '  "$v/bin/python" -I -m ensurepip --default-pip',
        "fi"
      ].join("\n");
      pre.append(code); recovery.append(heading, instructions, pre, copyExample(code, "Copy repair command")); prerequisite.append(recovery);
    }
    if (!window.ivWorkspace?.context?.synthetic) group.append(prerequisite);
    generate.before(group);
    // The request itself can disable the button independently while it is in flight.
    const fieldset = document.createElement("fieldset");
    generate.before(fieldset);
    fieldset.append(generate);
    // Put the reason a command is unavailable next to the button it affects.
    fieldset.before(status);
    generate.setAttribute("aria-describedby",status.id);
    const issuedCommand = document.getElementById("trust-console-command");
    if (issuedCommand) {
      const labelCommand = () => {
        if (!generate.disabled && !fieldset.disabled) generate.textContent = issuedCommand.textContent ? "Get a fresh setup command" : generate.dataset.setupAction || "Get setup command";
      };
      new MutationObserver(labelCommand).observe(issuedCommand, {childList:true});
      new MutationObserver(labelCommand).observe(generate, {attributes:true, attributeFilter:["disabled"]});
      generate.addEventListener("click", () => {
        if (!fieldset.disabled && !generate.disabled && issuedCommand.textContent) consoleUI.clear();
      }, true);
    }

    const hosts = new Map();
    let chosen = "", page = 0, pages = 0, total = 0, loading = null, failed = false, gone = false, shown = false;
    const originalCommand = consoleUI.command;
    const workspace = () => window.ivWorkspace;
    const active = () => view.classList.contains("active");
    const openView = name => () => window.switchView(name);
    const reload = () => location.reload();
    const login = () => location.assign("/client/login");

    function accessProblem() {
      const scope = workspace(), state = window.APP_STATE || {}, access = window.ivDashboardAccess || {};
      if (gone || access.status === 401) return ["Your session expired. Sign in again to connect this server.", "Sign in", login];
      if (!scope?.id || scope.id !== window.APP_CONFIG?.client_id || scope.stale)
        return ["Refresh this workspace to load your current server permissions.", "Refresh workspace", reload];
      if (scope.context?.synthetic) return ["This preview uses sample servers. Open the connected evaluation to set up a Linux server you control.",
        "Open connected evaluation", () => location.assign("/demo?tour=production")];
      if (state.payment_required || access.status === 402) return scope.canView("billing")
        ? ["Billing needs attention before you can connect a server.", "Open Billing", openView("billing")]
        : ["Ask your workspace billing contact to review Billing before connecting a server."];
      if (state.workspace_locked || access.status === 423) return scope.canView("support")
        ? ["This workspace is locked. Contact Support to restore access.", "Open Support", openView("support")]
        : ["This workspace is locked. Ask your workspace owner to review access."];
      if (access.paused) return ["Workspace requests are paused. Refresh this workspace to reconnect.", "Refresh workspace", reload];
      if (!scope.allowed("release.manage")) return ["Your role cannot create setup commands. Ask your workspace owner to connect this server or update your role."];
      return null;
    }

    function scopeTarget() {
      const scope = window.getFleetScope?.();
      if (scope?.kind === "launcher") return String(scope.id || "");
      if (scope?.kind === "selection" && scope.selectionType === "launcher" && scope.hostIds?.length === 1) return String(scope.hostIds[0]);
      if (!scope && typeof fleetSelectionState !== "undefined") return String(fleetSelectionState.launcherUserPinnedHostId || "");
      return "";
    }

    function message() {
      const problem = accessProblem();
      if (problem) return problem;
      if (loading) {
        const scope=window.getFleetScope?.();
        const name=scope?.kind==="launcher"&&chosen===scope.id&&scope.label&&scope.label!==chosen?scope.label:"";
        return [name?"Checking setup access for "+name+"…":"Loading servers for this workspace…"];
      }
      if (failed) return ["The server list could not be loaded. Try loading it again.", "Reload servers", () => load(1)];
      if (!page) return ["Loading servers for this workspace…"];
      if (!hosts.size) return ["Open Servers and choose Add Server to create your first server slot.", "Open Servers", openView("launcher")];
      if (!hosts.has(chosen)) return [chosen ? "That server is no longer available here. Choose another Linux server above." : "Choose the Linux server you want to connect from the list above."];
      const host = hosts.get(chosen);
      if (host.revoked || host.locked) return ["Setup is unavailable for this server. Choose another server or review its status in Servers.", "Open Servers", openView("launcher")];
      return null;
    }

    function render(targetChanged = false) {
      const reason = message(), blocked = !!reason;
      fieldset.disabled = blocked;
      const waiting=!!loading&&!accessProblem();
      select.setAttribute("aria-busy",String(waiting));
      if(waiting){
        const scope=window.getFleetScope?.();
        if(!select.value || select.value!==chosen){
          const text=chosen&&scope?.kind==="launcher"&&chosen===scope.id&&scope.label&&scope.label!==chosen?scope.label:"Loading servers…";
          select.replaceChildren(new Option(text,""));
        }
        if(!generate.disabled)generate.textContent="Checking server…";
      }else if(!generate.disabled && !generate.dataset.setupAction && !issuedCommand?.textContent){
        generate.textContent="Get setup command";
      }
      // A manual selection keeps keyboard focus while the command fieldset
      // stays locked. A second selection cancels the first read.
      select.disabled = !!accessProblem() || !hosts.size || (!!loading && !loading.fromPicker) || failed;
      const action = reason?.[1] ? reason : !accessProblem() && page < pages && !loading && !failed ? ["", "Show more servers", () => load(page + 1)] : null;
      next.hidden = !action;
      next.textContent = action?.[1] || "";
      next.onclick = action?.[2] || null;
      if (blocked) status.textContent = reason[0];
      else if (!generate.dataset.setupAction && !document.getElementById("trust-console-command")?.textContent && (!generate.disabled || targetChanged)) {
        status.textContent = "For "+hosts.get(chosen).name+" · One use · Valid for five minutes after creation.";
      }
    }

    function options() {
      const previous = select.value;
      const placeholder = new Option("Choose a Linux server", "");
      placeholder.disabled = true;
      select.replaceChildren(placeholder);
      const names = new Set(), duplicate = new Set();
      for (const host of hosts.values()) { if (names.has(host.name)) duplicate.add(host.name); names.add(host.name); }
      for (const [id, host] of hosts) select.add(new Option(duplicate.has(host.name) ? host.name + " (" + id + ")" : host.name, id));
      select.value = hosts.has(chosen) ? chosen : "";
      if (previous && previous !== select.value) consoleUI.clear();
      render(previous !== select.value);
    }

    function addHosts(items) {
      for (const host of items) {
        if (typeof host.host_id !== "string" || !host.host_id) continue;
        hosts.set(host.host_id, {host_id:host.host_id,name:String(host.name || host.host_id), revoked:host.revoked, locked:host.locked,
          status:host.status,last_sync:host.last_sync});
      }
    }

    async function load(number, fromPicker = false) {
      loading?.abort();
      if (accessProblem() || !active()) { loading = null; render(); return; }
      const request = new AbortController(), context = workspace(), scope = window.getFleetScope?.();
      const workload = !fromPicker && number === 1 && scope?.kind === "agent";
      let target = chosen;
      request.target=workload?"":target;
      request.fromPicker=fromPicker;
      loading = request;
      failed = false;
      render();
      async function list(kind, id, n) {
        const query = new URLSearchParams({kinds:"hosts", scope_kind:kind, scope_id:id, page:String(n), limit:"50", sort:"name"});
        if (kind === "agent") query.set("resolve_agent_host","1");
        const response = await fetch("/client/api/fleet/resources?" + query, {signal:request.signal, priority:"high", cache:"no-store"});
        if (!response.ok) throw Error("server list unavailable");
        const result = await response.json(), data = result.resources?.hosts;
        if (!Array.isArray(data?.items) || !Number.isInteger(data.page?.total_items) || !Number.isInteger(data.page.total_pages)) throw Error("invalid server list");
        if (data.items.some(host => host.host_id === target)) request.serverTime = result.server_time;
        else if (!target && data.page.total_items === 1) request.serverTime = result.server_time;
        return data;
      }
      try {
        if (fromPicker) {
          const row = await list("launcher", target, 1);
          if (loading !== request || accessProblem() || context !== workspace() || !active() || chosen !== target) return;
          if (!row.page.total_items && !row.items.length) hosts.delete(target);
          else if (row.page.total_items === 1 && row.items.length === 1 && row.items[0]?.host_id === target) addHosts(row.items);
          else throw Error("invalid server selection");
          return;
        }
        // A workload may have moved since the map or deep link was created.
        // Resolve the current owner from its identity, never from a saved hint.
        if (workload) {
          const owner = await list("agent", scope.id || "", 1);
          if (loading !== request || accessProblem() || context !== workspace() || !active()) return;
          target = scope.id && owner.page.total_items === 1 && owner.items.length === 1 ? owner.items[0]?.host_id || "" : "";
        }
        const data = await list("fleet", "", number);
        let extra = [];
        if (target && !data.items.some(row => row.host_id === target) && (number === 1 || !hosts.has(target)) && data.page.total_pages > 1) {
          extra = (await list("launcher", target, 1)).items.filter(row => row.host_id === target);
        }
        if (loading !== request || accessProblem() || context !== workspace() || !active()) return;
        if (number === 1) hosts.clear();
        addHosts(data.items); addHosts(extra);
        page = data.page.number; pages = data.page.total_pages; total = data.page.total_items;
        if (workload) chosen = target;
        else if (!chosen && total === 1 && hosts.size === 1) chosen = hosts.keys().next().value;
      } catch (error) {
        if (loading === request && !request.signal.aborted) { failed = true; consoleUI.clear(); }
      } finally {
        if (loading === request) {
          loading = null; options();
          if(!message())consoleUI.observeHost?.(hosts.get(chosen),true,request.serverTime);
        }
      }
    }

    function prepareTarget() {
      if (!active()) {
        if (workspace()?.canView("trust-receipts")) window.switchView("trust-receipts");
        return false;
      }
      viewChanged();
      const reason = message();
      if (reason) {
        render();
        (select.disabled ? next.hidden ? status : next : select).focus();
        return false;
      }
      if (typeof selectLauncherHost !== "function" || typeof fleetSelectionState === "undefined") {
        status.textContent = "The server controls did not finish loading. Refresh this workspace and try again.";
        return false;
      }
      // Use the same selection owner the signed setup handler reads. Opening the page never issues a command.
      if (fleetSelectionState.currentLauncherHostId !== chosen) selectLauncherHost(chosen, {user:false});
      const target = window.currentLauncherHostId || fleetSelectionState.currentLauncherHostId;
      if (target !== chosen) {
        consoleUI.clear("Your server selection changed. Reopen this workspace before getting a command.");
        return false;
      }
      return true;
    }

    window.ivSetupTarget = Object.freeze({prepare:prepareTarget});
    // The currently serving controller predates the preflight hook.
    if (!consoleUI.checksSetupTarget) {
      consoleUI.command = function (...args) {
        if (prepareTarget()) return originalCommand.apply(consoleUI, args);
        return Promise.resolve();
      };
    }
    select.addEventListener("change", () => {
      if (!hosts.has(select.value) || accessProblem()) { options(); return; }
      chosen = select.value;
      consoleUI.clear();
      if (typeof selectLauncherHost === "function") selectLauncherHost(chosen,{label:hosts.get(chosen).name});
      // The list may predate the launcher's first check-in or disconnect.
      // Re-read the selection before offering setup or reinstall instructions.
      if (active()) load(1, true);
      else render(true);
    });
    function enter() {
      loading?.abort(); loading = null;
      consoleUI.clear();
      if (!active()) return;
      chosen = scopeTarget();
      load(1);
    }
    function viewChanged() {
      if (shown === active()) return;
      shown = active();
      enter();
    }
    new MutationObserver(viewChanged).observe(view, {attributes:true, attributeFilter:["class"]});
    window.addEventListener("iv:fleet-scope-change", () => {
      const id = scopeTarget();
      if (window.getFleetScope?.()?.kind === "agent") {
        // The same blank selection can represent two different workloads.
        // Never reuse the earlier lookup while a new assignment is resolving.
        if (active()) enter();
        return;
      }
      if (id === chosen && (!loading || loading.fromPicker || (id && loading.target === id))) return;
      chosen = id;
      consoleUI.clear();
      if (!active()) return;
      if (id || loading) load(1);
      else { if (!id && total === 1 && hosts.size === 1) chosen = hosts.keys().next().value; options(); }
    });
    for (const event of ["infraveil:workspace-stale", "infraveil:access-paused", "infraveil:session-expired"]) {
      window.addEventListener(event, () => {
        if (event === "infraveil:session-expired") gone = true;
        loading?.abort(); loading = null; hosts.clear(); page = pages = total = 0; chosen = "";
        consoleUI.clear(); options();
      });
    }
    window.addEventListener("infraveil:access-resumed", enter);
    window.addEventListener("pagehide", () => { loading?.abort(); loading = null; consoleUI.clear(); });
    window.addEventListener("pageshow", event => { if (event.persisted) enter(); });
    viewChanged();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once:true});
  else mount();
})();

/* Keep the connected tour on normal navigation and the starter's reported gateway. */
(() => {
  "use strict";
  if (typeof document === "undefined" || typeof document.getElementById !== "function") return;
  function mount() {
    const endpoints = document.getElementById("view-api-reference");
    if (!document.getElementById("evaluation-next") || !endpoints || !window.ivWorkspace || window.ivWorkspace.context.synthetic) return;
    const space = window.ivWorkspace;
    const usable = () => space.id === window.APP_CONFIG?.client_id && !space.stale && !space.checkingAccess &&
      !window.ivDashboardAccess?.paused && !window.APP_STATE?.payment_required && !window.APP_STATE?.workspace_locked;
    const activeView = () => document.querySelector(".view-section.active")?.id?.slice(5);
    const steps = [
      {view:"trust-receipts", title:"Open server setup", target:"#setup-target-server", hint:"Open server setup to check the Linux server that will run the launcher and starter API.", here:"Check the selected Linux server before requesting its setup command."},
      {view:"deployments", title:"Open starter workload", target:"#view-deployments", hint:"Inspect the starter workload. A health report from the running application completes this step.", here:"Check the starter’s health here, then return to connection progress."},
      {view:"api-reference", title:"Open starter endpoints", target:"#evaluation-gateway-probe", hint:"Open starter endpoints and run the displayed test command on your Linux server. Once the gateway reports the completed minute, choose Check and finish.", here:"Run the test command below on your Linux server, then choose Check and finish after the gateway reports the request."},
    ];
    const text = (node, value) => { if (node && node.textContent !== value) node.textContent = value; };
    let panel = null;
    function step() {
      if (!panel || panel.hidden || !usable()) return null;
      const path = panel.querySelector('ol.iv-tour-path[aria-label="Bring a starter API online"]');
      return path && steps[[...path.children].findIndex(li => li.getAttribute("aria-current") === "step")];
    }
    function describe() {
      const s = step();
      if (!s || !space.canView(s.view)) return;
      const here = activeView() === s.view;
      const show = panel.querySelector("[data-tour-show]");
      if (!show) return;
      text(show, here ? "View connection progress on Overview" : s.title);
      let prompt=here ? s.here : s.hint;
      if(here && s.view==="trust-receipts"){
        const server=document.getElementById("setup-target-server"),copy=document.getElementById("trust-console-copy");
        if(server?.disabled || !server?.value)prompt=document.getElementById("trust-console-download-status")?.textContent || prompt;
        else if(copy && !copy.matches(":disabled"))prompt="Copy the command and run it in the selected Linux server’s terminal. Wait for the launcher report.";
        else if(document.getElementById("trust-console-download")?.dataset.setupAction)
          prompt=document.getElementById("trust-console-download-status").textContent;
      }
      text(panel.querySelector(".iv-tour-prompt"),prompt);
      const status = panel.querySelector("[data-tour-status]");
      if (here && status?.textContent === "You can return here when you’re ready.") text(status, "");
    }
    function bindPanel() {
      const found = document.getElementById("workspace-tour");
      if (!found || panel === found) return;
      panel = found;
      new MutationObserver(describe).observe(panel, {subtree:true, childList:true});
      panel.addEventListener("click", event => {
        if (!event.target.closest("[data-tour-show]")) return;
        const s = step();
        if (!s || !space.canView(s.view)) return;
        event.preventDefault(); event.stopImmediatePropagation();
        const back = activeView() === s.view;
        const starter=window.ivEvaluation?.starter?.();
        if(!back && starter && s.view==="deployments" && window.ivEvaluation?.inspectStarter){
          window.ivEvaluation.inspectStarter(event.target.closest("[data-tour-show]"));
          return;
        }
        if(!back && starter && s.view==="deployments" && window.ivWorkspacePresentation?.inspect){
          window.ivWorkspacePresentation.inspect("agent",starter.id,starter.name,starter.hostId,event.target.closest("[data-tour-show]"));
          return;
        }
        window.switchView(back ? "overview" : s.view);
        requestAnimationFrame(() => {
          describe();
          const target = document.querySelector(back ? "#evaluation-next" : s.target);
          target?.scrollIntoView({block:"center"});
          (target?.matches("select:disabled") ? document.getElementById("release-approval-panel") : target)?.focus({preventScroll:true});
        });
      }, true);
      describe();
    }
    const parent = document.getElementById("dashboard-page-scroll");
    if (parent) new MutationObserver(bindPanel).observe(parent, {childList:true});
    for(const id of ["trust-console-download-status","trust-console-copy","setup-target-server"]){
      const control=document.getElementById(id);
      if(control)new MutationObserver(describe).observe(control,{childList:true,attributes:true,attributeFilter:["disabled","aria-busy"]});
    }
    bindPanel();
    const refreshGuide = new MutationObserver(describe);
    for (const s of ["overview", ...steps.map(s => s.view)]) {
      const view = document.getElementById("view-" + s);
      if (view) refreshGuide.observe(view, {attributes:true, attributeFilter:["class"]});
    }

    // A backup is an optional fleet action. No second machine participates in starter setup.
    const inspector = document.getElementById("iv-fleet-inspector");
    function backupPresentation() {
      const pick = inspector?.querySelector("#iv-fleet-backup-select");
      if (pick) {
        const block = pick.closest(".iv-fleet-backup-control");
        if (block) block.hidden = pick.disabled && pick.options.length === 1;
        text(block?.querySelector("label span"), "Backup server (optional)");
      }
      const menu = document.getElementById("iv-fleet-context-menu");
      const backup = menu?.querySelector(`button[onclick*="'backup'"]`);
      if (backup) {
        const count = window.__latestStatusPayload?.inventory?.hosts;
        backup.hidden = count === 1 || (!!pick && pick.disabled && pick.options.length === 1);
        const link = menu.querySelector(`button[onclick*="'install'"]`);
        if (link && backup.previousElementSibling !== link) backup.before(link);
      }
    }
    if (inspector) new MutationObserver(backupPresentation).observe(inspector, {childList:true});
    let boundMenu;
    function bindMenu() {
      const menu = document.getElementById("iv-fleet-context-menu");
      if (menu && menu !== boundMenu) {
        boundMenu = menu;
        new MutationObserver(backupPresentation).observe(menu, {childList:true});
        backupPresentation();
      }
    }
    new MutationObserver(bindMenu).observe(document.body, {childList:true});
    bindMenu(); backupPresentation();

    const pane = endpoints.querySelector(".iv-pane");
    if (!pane || document.getElementById("evaluation-gateway-probe")) return;
    const box = document.createElement("section"); box.id = "evaluation-gateway-probe"; box.className = "iv-evidence-step"; box.tabIndex = -1;
    const title = document.createElement("h3");title.textContent = "Test the starter on your server";
    const note = document.createElement("p");note.className = "iv-caption";note.setAttribute("role","status");
    const line = document.createElement("pre"), code = document.createElement("code");code.tabIndex = 0;line.append(code);
    line.style.whiteSpace = "pre-wrap";line.style.overflowWrap = "anywhere";
    const copy = document.createElement("button");copy.type = "button";copy.className = "iv-button";copy.textContent = "Copy test command";
    const retry = document.createElement("button");retry.type = "button";retry.className = "iv-button";retry.textContent = "Refresh gateway port";
    const controls=document.createElement("div");controls.className="ns-actions";controls.style.gap="12px";
    const picker=document.createElement("select");
    picker.className="ink-input";picker.setAttribute("aria-label","Starter workload");
    picker.hidden=true;
    const change=document.createElement("button");
    change.type="button";change.className="iv-button";change.hidden=true;
    change.textContent="Choose a different starter";
    change.addEventListener("click",()=>readPort(true));
    picker.addEventListener("change",()=>{
      const item=picker.selectedOptions[0];
      if(!usable() || !item?.value)return;
      const before=scopeKey();
      window.setGlobalFleetScope({kind:"agent",id:item.value,label:item.textContent,hostId:item.dataset.host});
      if(before===scopeKey())readPort();
    });
    controls.append(copy,retry,change);box.append(title,picker,note,line,controls);pane.prepend(box);
    function examples(port){
      endpoints.querySelectorAll("[data-example-port]").forEach(span=>text(span,port?String(port):"<port>"));
      endpoints.querySelectorAll("[data-copy-example]").forEach(button=>{
        button.disabled=!port;
        text(button,"Copy POST example");
      });
    }
    endpoints.querySelectorAll("[data-copy-example]").forEach(button=>button.addEventListener("click",async()=>{
      if (button.disabled || !currentCommand())return;
      const current=version;
      const snippet=button.closest("dd").querySelector("code"),command=snippet.textContent;
      try {
        await navigator.clipboard.writeText(command);
        if(current===version && snippet.textContent===command)text(button,"Copied");
      }catch{
        if(current!==version)return;
        const range=document.createRange();
        range.selectNodeContents(snippet);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        text(button,"Selected for copying");
      }
    }));
    let pending = null, value = "", timer = 0, version=0, validUntil=0, commandScope="", automaticTarget=null;
    function currentCommand() {
      if (!value || !usable() || !endpoints.classList.contains("active")) return false;
      if(performance.now()>=validUntil || commandScope!==scopeKey() || !sameStarter(automaticTarget)){
        readPort();return false;
      }
      return true;
    }
    function sameStarter(target){
      if(!target)return true;
      const current=window.ivEvaluation?.starter?.();
      return current?.verified && current.id===target.id && current.hostId===target.hostId;
    }
    function reset(message,keepChoice=false) {
      ++version;
      delete box.dataset.starter;delete box.dataset.server;
      examples(null);
      if(!keepChoice){picker.hidden=true;picker.replaceChildren();change.hidden=true;}
      clearTimeout(timer);pending?.abort();pending = null;value = "";text(code,"");text(note,message);line.hidden = copy.hidden = true;copy.textContent = "Copy test command";
    }
    function scopeKey() {
      const scope = window.getFleetScope?.() || {kind:"fleet"};
      return [scope.kind,scope.id || "",scope.hostId || "",(scope.ids || []).join(",")].join("|");
    }
    async function readPort(choose=false) {
      if (!endpoints.classList.contains("active") || !usable() || !space.allowed("workspace.read")) {
        reset("Refresh the workspace to read the current gateway.");return;
      }
      const starter = window.ivEvaluation?.starter?.();
      const selected = window.getFleetScope?.() || {kind:"fleet"};
      const automatic=choose!==true && starter?.verified &&
        (selected.kind==="fleet" || (selected.kind==="launcher" && selected.id===starter.hostId)) ? starter : null;
      const scope = choose===true ? {kind:"fleet"} : automatic ? {kind:"agent",id:starter.id,hostId:starter.hostId} : selected, key = scopeKey();
      // Keep the chooser during a scoped refresh. Its options never supply a port.
      const known=scope.kind==="agent"&&[...picker.options].some(item=>item.value===scope.id&&item.dataset.host===scope.hostId);
      reset("Reading the starter’s reported gateway port…",known);
      if(known)picker.value=scope.id;
      change.hidden=known||scope.kind!=="agent";
      const controller = new AbortController();pending = controller;
      if (scope.kind === "selection") {reset("Select one starter workload or its Linux server in Fleet overview.");return;}
      // A connected evaluation can register 100 starters. A partial first
      // page must never select the only starter that happened to be returned.
      const query = new URLSearchParams({kinds:"agents",scope_kind:scope.kind,scope_id:scope.id || "",scope_host_id:scope.hostId || "",page:"1",limit:"100"});
      try {
        const response = await fetch("/client/api/fleet/resources?" + query,{cache:"no-store",signal:controller.signal});
        if (!response.ok || response.headers.get("X-Infraveil-Workspace-ID") !== space.id) throw Error("unavailable");
        const result = (await response.json()).resources?.agents;
        if (pending !== controller || !usable() || key !== scopeKey() || !endpoints.classList.contains("active")) return;
        if(!sameStarter(automatic)){reset("The verified starter changed. Refresh to check the current selection.",true);return;}
        if(!Array.isArray(result?.items) || result?.page?.number!==1 || result.page.total_pages!==1 ||
           result.items.length!==result.page.total_items ||
           !result.items.every(a=>a && typeof a.agent_id==="string" && a.agent_id) ||
           new Set(result.items.map(a=>a.agent_id)).size!==result.items.length) {
          reset("The starter list is incomplete. Refresh the gateway port or choose one workload in Overview.");
          return;
        }
        const apps = (result?.items || []).filter(a => a.starter_service_name && (scope.kind !== "agent" || (a.agent_id === scope.id && (!scope.hostId || a.launcher_host_id === scope.hostId))) &&
          (scope.kind !== "launcher" || a.launcher_host_id === scope.id));
        if (apps.length>1 && result?.page?.total_pages===1) {
          const prompt=new Option("Choose a starter workload","");
          prompt.disabled=true;picker.append(prompt);
          for(const app of apps){
            const option=new Option(app.name || app.agent_id,app.agent_id);
            option.dataset.host=app.launcher_host_id||"";
            picker.append(option);
          }
          picker.hidden=false;
          picker.value="";
          if(choose===true)picker.focus();
          text(note,"Choose the workload to test on its Linux server.");
          return;
        }
        if (result?.page?.total_pages !== 1 || apps.length !== 1) {reset("Select one starter workload in Fleet overview to see its gateway command.");return;}
        const app = apps[0], runtime = app.runtime_status, port = runtime?.port_allocation?.ports?.gateway?.assigned;
        const now = window.workloadEvidenceClock?.() ?? Date.parse(response.headers.get("Date"))/1000;
        const ages=[app.last_heartbeat,app.runtime_status_at].map(stamp=>window.workloadReportAge?.(stamp,now));
        const fresh=ages.every(age=>Number.isFinite(age)&&age<70);
        if (app.status !== "online" || app.operator_stopped || !fresh || !app.payload_hash || app.payload_hash!==runtime?.payload_hash ||
            runtime?.gateway_alive !== true || !Number.isInteger(port) || port < 1 || port > 65535) {
          reset("Waiting for a current gateway port from the assigned starter. Finish server setup, then refresh here.",true);
          timer = setTimeout(readPort, 10000);return;
        }
        validUntil=performance.now()+(70-Math.max(...ages))*1000;
        commandScope=key;automaticTarget=automatic;
        box.dataset.starter=app.agent_id;box.dataset.server=app.launcher_host_id||"";
        timer=setTimeout(readPort,Math.max(1,validUntil-performance.now()));
        value = "curl --fail --show-error http://127.0.0.1:" + port + "/api/status";
        examples(port);
        text(code,value);text(note,"Run this command in a second terminal on the Linux server running " + (app.name || "the starter") + ". A successful response contains JSON.");
        line.hidden = copy.hidden = false;
      } catch (error) {
        if (pending === controller) reset("The gateway port could not be read. Refresh to try again.",true);
      } finally {if (pending === controller) pending = null;}
    }
    copy.addEventListener("click",async()=>{
      if (!currentCommand()) return;
      const current = value, captured=version;
      try {await navigator.clipboard.writeText(current);if (captured===version) {
        text(copy,"Copy test command · Copied");
        setTimeout(()=>{if(captured===version)text(copy,"Copy test command");},2200);
      }}
      catch {if(captured!==version)return;const range=document.createRange();range.selectNodeContents(code);const selected=window.getSelection();selected.removeAllRanges();selected.addRange(range);code.focus();text(note,"The command is selected. Copy it and run it on the starter’s Linux server.");}
    });
    retry.addEventListener("click",readPort);
    new MutationObserver(readPort).observe(endpoints,{attributes:true,attributeFilter:["class"]});
    window.addEventListener("iv:fleet-scope-change",readPort);
    for (const event of ["infraveil:workspace-stale","infraveil:session-expired","infraveil:access-paused","pagehide"]) window.addEventListener(event,()=>reset("Refresh the workspace to read the current gateway."));
    readPort();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
