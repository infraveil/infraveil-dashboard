// Support Center owns ticket UI state, reply rendering and resolved timers.
// Transport/factor/access policy remains in the dashboard composition root.
(function () {
  "use strict";
  const MiB = 1024 * 1024;
  const textLimit = 256 * 1024;
  const imageTypes = new Set(["image/png", "image/jpeg"]);
  const byteLabel = size => size >= MiB ? (size / MiB).toFixed(1) + " MiB" :
    size >= 1024 ? Math.ceil(size / 1024) + " KiB" : size + " B";

  // Bound source dimensions before handing compressed pixels to the decoder.
  // The server independently verifies and normalizes the submitted files.
  function checkImage(bytes, type) {
    const view = new DataView(bytes);
    const invalid = new Error("Choose a valid, static PNG or JPG image.");
    let width, height;
    if (type === "image/png") {
      if (bytes.byteLength < 33 || view.getUint32(0) !== 0x89504e47 ||
          view.getUint32(4) !== 0x0d0a1a0a || view.getUint32(12) !== 0x49484452) throw invalid;
      width = view.getUint32(16);
      height = view.getUint32(20);
      for (let offset = 8; offset + 12 <= bytes.byteLength;) {
        const chunk = view.getUint32(offset + 4);
        if (chunk === 0x6163544c) throw new Error("Animated PNGs aren’t supported. Save a single frame.");
        if (chunk === 0x49444154) break;
        offset += view.getUint32(offset) + 12;
      }
    } else {
      if (bytes.byteLength < 12 || view.getUint16(0) !== 0xffd8) throw invalid;
      for (let offset = 2; offset + 9 < bytes.byteLength;) {
        if (view.getUint8(offset++) !== 0xff) throw invalid;
        while (offset < bytes.byteLength && view.getUint8(offset) === 0xff) offset++;
        if (offset + 8 > bytes.byteLength) throw invalid;
        const marker = view.getUint8(offset++), length = view.getUint16(offset);
        if (length < 2 || offset + length > bytes.byteLength) throw invalid;
        if (marker === 0xda) break;
        if (marker === 0xe2 && length >= 6 && view.getUint32(offset + 2) === 0x4d504600) throw invalid;
        if ([0xc0, 0xc1, 0xc2].includes(marker)) {
          height = view.getUint16(offset + 3);
          width = view.getUint16(offset + 5);
        }
        offset += length;
      }
    }
    if (!width || !height) throw invalid;
    if (Math.max(width, height) > 16384 || width * height > 20000000)
      throw new Error("Crop the image to 20 megapixels or less, with no side over 16,384 pixels.");
  }

  async function resizeImage(document, file, type, budget) {
    if (typeof createImageBitmap !== "function") throw new Error("This browser can’t prepare images. Try another browser.");
    const image = await createImageBitmap(file).catch(() => null);
    if (!image) throw new Error("This image couldn’t be read. Save it as a static PNG or JPG and try again.");
    const canvas = document.createElement("canvas");
    try {
      const scale = Math.min(1, 1920 / Math.max(image.width, image.height));
      for (let ratio = scale; ratio >= scale * 0.2; ratio *= 0.8) {
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        const result = await new Promise(resolve => canvas.toBlob(resolve, type, 0.9));
        if (result?.size && result.type === type && result.size <= budget) return result;
      }
      throw new Error("The image is still too large. Crop it or choose a smaller image.");
    } finally {
      image.close();
      canvas.width = canvas.height = 0;
    }
  }

  function previewURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Couldn’t read the image. Try again."));
      reader.readAsDataURL(blob);
    });
  }

  async function prepareFile(document, file, remaining) {
    const ext = /\.(png|jpe?g|txt|log|json)$/i.exec(file.name)?.[1].toLowerCase();
    if (!ext) throw new Error("Choose a PNG, JPG, TXT, LOG or JSON file.");
    if (!file.size) throw new Error("This file is empty. Choose a file with content.");
    const image = ["jpg", "jpeg", "png"].includes(ext);
    if (file.size > (image ? 8 * MiB : textLimit))
      throw new Error(image ? "Images must be 8 MiB or smaller." : "Text files must be 256 KiB or smaller.");
    const bytes = await file.arrayBuffer();
    if (image) {
      const type = ext === "png" ? "image/png" : "image/jpeg";
      checkImage(bytes, type);
      const blob = await resizeImage(document, file, type, Math.min(2 * MiB, remaining));
      return {blob, name: file.name, ext, url: await previewURL(blob)};
    }
    let text;
    try { text = new TextDecoder("utf-8", {fatal: true}).decode(bytes); }
    catch { throw new Error("Save text files as UTF-8 before attaching them."); }
    if (!text.trim()) throw new Error("Choose a text file with content.");
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(text))
      throw new Error("Use plain text without binary data or control characters.");
    if (/^\s*(?:<|mz|%pdf-|%!ps|gif8[79]a|rar!)/i.test(text))
      throw new Error("Choose plain diagnostic text without active documents or binary data.");
    const lines = text.split(/\r\n?|[\n\u2028\u2029]/);
    if (lines.length > 4096 || lines.some(line => line.length > 16384))
      throw new Error("Use up to 4,096 lines with at most 16,384 characters per line.");
    if (ext === "json") {
      try { JSON.parse(text); }
      catch { throw new Error("Check the JSON syntax and try again."); }
    }
    const blob = new Blob([bytes], {type: "text/plain"});
    return {blob, name: file.name, ext, excerpt: text.slice(0, 500) + (text.length > 500 ? "…" : "")};
  }

  function submission(fields, files) {
    if (!files?.length) return {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(fields)};
    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) body.append(name, value);
    // Keep local filenames, which can contain personal details, out of requests.
    files.forEach(({blob, ext}, index) => body.append("attachments", blob, "attachment-" + (index + 1) + "." + ext));
    return {method: "POST", body};
  }

  function createController({ document, request, readSupportEndpoint, showToast,
      refreshIcons, setTimeout, clearTimeout, lifecycleTarget }) {
    let _supportTickets = [], _supportUnreadCount = 0,
        _supportExpanded = Object.create(null), _supportResolvedTimers = Object.create(null), disposed = false;
    let latestRead = 0, lastChecked = "", activeRead = null, epoch = 0;
    const pending = new Set();
    const activeAccess = () => !lifecycleTarget.ivDashboardAccess?.paused ||
      (lifecycleTarget.ivWorkspace?.context?.demo === false && !lifecycleTarget.ivWorkspace.context.synthetic &&
        [402,423].includes(lifecycleTarget.ivDashboardAccess.status));
    const allowed = () => !disposed && (!lifecycleTarget.ivWorkspace ||
      (!lifecycleTarget.ivWorkspace.stale && !lifecycleTarget.ivWorkspace.checkingAccess &&
       activeAccess() && lifecycleTarget.ivWorkspace.allowed("support.manage")));
    const canWrite = () => allowed() && !lifecycleTarget.ivWorkspace?.context?.synthetic;
    const fileControls = document.getElementById("support-file-controls");
    const canAttach = () => !!fileControls && canWrite() && !lifecycleTarget.ivWorkspace?.context?.demo &&
      !lifecycleTarget.APP_CONFIG?.demo_mode;
    const viewer = document.getElementById("ticket-image-viewer");
    const zoom = viewer?.querySelector("[data-image-zoom]");
    const pane = viewer?.querySelector(".ticket-image-pane");
    const drafts = new Map(), fileReads = new Map(), cards = new Map();
    let imageOpener = null;
    function make(tag, text, className) {
      const node = document.createElement(tag);
      if (text != null) node.textContent = text;
      if (className) node.className = className;
      return node;
    }
    function action(label, listener, name) {
      const button = make("button", label);
      button.type = "button";
      if (name) button.setAttribute("aria-label", name);
      button.addEventListener("click", listener);
      return button;
    }
    function fileStatus(node, message = "", error = false) {
      node.textContent = message;
      node.toggleAttribute("data-error", error);
    }
    function fileInfo(name, detail) {
      const info = make("div", null, "ticket-file-name");
      info.append(make("bdi", name), make("small", detail));
      return info;
    }
    function closeViewer() {
      if (!viewer) return;
      if (viewer.open) viewer.close();
      pane.removeAttribute("data-zoom");
      zoom.setAttribute("aria-pressed", "false");
      viewer.querySelector("img").removeAttribute("src");
      viewer.querySelector("strong").textContent = "";
      if (imageOpener?.isConnected && allowed()) imageOpener.focus({preventScroll: true});
      imageOpener = null;
    }
    viewer?.querySelector("[data-image-close]").addEventListener("click", closeViewer);
    zoom?.addEventListener("click", () => {
      const enlarged = pane.toggleAttribute("data-zoom");
      zoom.setAttribute("aria-pressed", String(enlarged));
      if (enlarged) pane.focus();
    });
    viewer?.addEventListener("close", () => { if (!viewer.open) closeViewer(); });
    viewer?.addEventListener("keydown", event => { if (event.key === "Escape") event.stopPropagation(); });
    function imagePreview(url, filename) {
      const preview = action("Enlarge image", () => {
        if (!canAttach() || !preview.isConnected || document.querySelector("dialog[open], #activeModal")) return;
        imageOpener = preview;
        viewer.querySelector("strong").textContent = filename;
        viewer.querySelector("img").src = url;
        viewer.showModal();
      }, "Enlarge image " + filename);
      preview.className = "ticket-image-preview";
      preview.setAttribute("aria-haspopup", "dialog");
      const image = make("img");
      image.alt = "";
      image.src = url;
      preview.prepend(image);
      return preview;
    }

    function discardDraft(id) {
      const draft = drafts.get(id);
      if (!draft) return;
      if (imageOpener && draft.host.contains(imageOpener)) closeViewer();
      draft.files.length = 0;
      draft.host.replaceChildren();
      drafts.delete(id);
    }
    function mountDraft(id, host, submit) {
      if (!canAttach() || !host || drafts.has(id)) return;
      host.replaceChildren(fileControls.content.cloneNode(true));
      const add = host.querySelector("[data-file-add]"), input = host.querySelector("input");
      const list = host.querySelector("[data-selection]"), status = host.querySelector("[data-file-status]");
      const help = host.querySelector("[data-file-help]");
      help.id = id === null ? "support-create-help" : "support-file-help-" + id;
      add.setAttribute("aria-describedby", help.id);
      const draft = {host, files: [], preparing: false, sending: false, status, sync};
      drafts.set(id, draft);
      function sync() {
        const busy = draft.preparing || draft.sending;
        const count = draft.files.length;
        host.querySelector("[data-file-count]").textContent = count + " of 2 files";
        add.disabled = input.disabled = busy || count >= 2 || !canAttach();
        list.querySelectorAll("[data-file-remove]").forEach(button => button.disabled = busy);
        submit.disabled = busy || !canWrite();
      }
      function renderSelection() {
        list.replaceChildren();
        for (const file of draft.files) {
          const row = make("div", null, "ticket-file"), bar = make("div", null, "ticket-file-bar");
          const remove = action("Remove", () => {
            if (draft.preparing || draft.sending || drafts.get(id) !== draft) return;
            draft.files.splice(draft.files.indexOf(file), 1);
            renderSelection();
            fileStatus(status, "File removed.");
            add.focus();
          }, "Remove " + file.name);
          remove.dataset.fileRemove = "";
          bar.append(fileInfo(file.name, byteLabel(file.blob.size)), remove);
          row.append(bar);
          if (file.url) row.append(imagePreview(file.url, file.name));
          else {
            const details = make("details"), preview = make("pre", file.excerpt);
            preview.tabIndex = 0;
            details.append(make("summary", "Preview text"), preview);
            row.append(details);
          }
          list.append(row);
        }
        sync();
      }
      add.addEventListener("click", () => { if (canAttach()) input.click(); });
      input.addEventListener("change", async () => {
        const picked = Array.from(input.files);
        input.value = "";
        if (!canAttach() || !picked.length || draft.preparing || draft.sending || drafts.get(id) !== draft) return;
        if (draft.files.length + picked.length > 2)
          return fileStatus(status, "You can attach up to two files per message. No new files were added.", true);
        draft.preparing = true;
        sync();
        fileStatus(status, "Preparing files…");
        try {
          const ready = [];
          let remaining = 3 * MiB - draft.files.reduce((size, file) => size + file.blob.size, 0);
          for (const file of picked) {
            const item = await prepareFile(document, file, remaining);
            if (drafts.get(id) !== draft || !canAttach()) return;
            ready.push(item);
            remaining -= item.blob.size;
          }
          draft.files.push(...ready);
          renderSelection();
          fileStatus(status, ready.length === 1 ? "File ready to send." : "Files ready to send.");
        } catch (error) {
          if (drafts.get(id) === draft) fileStatus(status,
            (error.message || "Couldn’t prepare this file.") + " No new files were added.", true);
        } finally {
          if (drafts.get(id) === draft) { draft.preparing = false; sync(); }
        }
      });
      sync();
    }
    function mountTicketDraft() {
      mountDraft(null, document.getElementById("support-create-files"), document.getElementById("support-create"));
    }
    function sentFiles(draft) {
      if (!draft) return;
      if (imageOpener && draft.host.contains(imageOpener)) closeViewer();
      draft.files.length = 0;
      draft.host.querySelector("[data-selection]").replaceChildren();
      fileStatus(draft.status);
      draft.sync();
    }
    mountTicketDraft();

    function resetHistory() {
      ++epoch;
      ++latestRead;
      activeRead?.abort();
      activeRead = null;
      closeViewer();
      for (const controller of fileReads.values()) controller.abort();
      fileReads.clear();
      for (const id of drafts.keys()) discardDraft(id);
      cards.clear();
      lastChecked = "";
      _supportTickets = [];
      _supportUnreadCount = 0;
      _supportExpanded = Object.create(null);
      Object.values(_supportResolvedTimers).forEach(clearTimeout);
      _supportResolvedTimers = Object.create(null);
      document.getElementById("support-ticket-list")?.replaceChildren();
      updateUnreadCount(0, document.getElementById("user-menu-support-badge"));
      const retry = document.getElementById("support-history-retry");
      if (retry) {retry.disabled = false;retry.hidden = true;}
      for (const name of ["open-count","unread-count","history-state"]) {
        const el = document.getElementById("support-" + name);
        if (el) el.textContent = name === "history-state" ? "" : "—";
      }
      for (const name of ["summary","description"]) {
        const el = document.getElementById("support-" + name);
        if (el) el.value = "";
      }
    }
        function urgencyTone(e) {
          const t = String(e || "normal").toLowerCase();
          return "critical" === t
            ? {
                badge: "bg-red-500/15 text-red-300 border-red-500/25",
                label: "Critical",
              }
            : "high" === t
              ? {
                  badge: "bg-amber-500/15 text-amber-300 border-amber-500/25",
                  label: "High",
                }
              : "low" === t
                ? {
                    badge: "bg-slate-500/15 text-slate-300 border-slate-500/25",
                    label: "Low",
                  }
                : {
                    badge: "bg-blue-500/15 text-blue-300 border-blue-500/25",
                    label: "Normal",
                  };
        }
        function toggleSupportTicket(e) {
          _supportExpanded[e] = _supportExpanded[e] === false;
          renderSupportTickets();
        }
        async function deleteSupportTicket(e, t = !1) {
          if (!canWrite() || pending.has(e)) return;
          const generation = epoch;
          pending.add(e);
          try {
            const n = await request(`${readSupportEndpoint()}/${encodeURIComponent(e)}`, { method: "DELETE" }),
              o = await n.json().catch(() => ({}));
            if (generation !== epoch || !allowed()) return;
            if (!n.ok || !o.success)
              throw new Error(o.error || "Could not delete support ticket.");
            ((_supportUnreadCount = Number(o.unread_count || 0)),
              delete _supportExpanded[e],
              _supportResolvedTimers[e] &&
                (clearTimeout(_supportResolvedTimers[e]),
                delete _supportResolvedTimers[e]),
              await refreshSupportTickets(),
              t || generation !== epoch || showToast("Ticket removed.", "success"));
          } catch (e) {
            t || generation !== epoch ||
              showToast(
                e.message || "Could not delete support ticket.",
                "error",
              );
          } finally { pending.delete(e); }
        }
        function scheduleResolvedTicketCleanup(e) {
          if (disposed) return;
          const t = e.ticket_id;
          t &&
            "resolved" === e.status &&
            !_supportResolvedTimers[t] &&
            ((_supportExpanded[t] = !0),
            (_supportResolvedTimers[t] = setTimeout(async () => {
              delete _supportResolvedTimers[t];
              if (_supportTickets.some(row => row.ticket_id === t && row.status === "resolved"))
                await deleteSupportTicket(t, !0);
            }, 1e4)));
        }
    function stopFileReads(container) {
      if (imageOpener && container.contains(imageOpener)) closeViewer();
      for (const [node, controller] of fileReads) if (container.contains(node)) {
        fileReads.delete(node);
        controller.abort();
      }
    }

    function receivedFile(ticketId, file) {
      const row = make("div", null, "ticket-file");
      const image = imageTypes.has(file?.media_type);
      if (!file || typeof file.id !== "string" || !/^[a-f0-9]{32}$/.test(file.id) || (!image && file.media_type !== "text/plain") ||
          !Number.isSafeInteger(file.size) || file.size < 1 || file.size > (image ? 2 * MiB : textLimit) ||
          !Number.isFinite(file.expires_at) || file.expires_at * 1000 <= Date.now()) {
        row.textContent = "This file is no longer available.";
        return row;
      }
      const suffix = {"image/jpeg": "jpg", "image/png": "png", "text/plain": "txt"}[file.media_type];
      const filename = "attachment." + suffix;
      const bar = make("div", null, "ticket-file-bar"), status = make("p");
      status.setAttribute("role", "status");
      status.dataset.fileStatus = "";
      bar.append(fileInfo(filename, byteLabel(file.size) + " · Expires " + new Date(file.expires_at * 1000).toLocaleDateString()));
      const preview = action("Preview", () => readFile(true), "Preview " + filename);
      const download = action("Download", () => readFile(false), "Download " + filename);
      if (image) bar.append(preview);
      bar.append(download);
      row.append(bar, status);
      async function readFile(show) {
        if (!canAttach() || !row.isConnected || fileReads.has(row)) return;
        if (file.expires_at * 1000 <= Date.now()) {
          row.textContent = "This file is no longer available.";
          return;
        }
        const controller = new AbortController();
        const generation = epoch;
        const current = () => generation === epoch && canAttach() && row.isConnected && fileReads.get(row) === controller;
        fileReads.set(row, controller);
        preview.disabled = download.disabled = true;
        fileStatus(status, show ? "Loading preview…" : "Preparing download…");
        const deadline = setTimeout(() => controller.abort(), 20000);
        try {
          // The dashboard transport adds the current CSRF and workspace headers.
          // Never follow a URL supplied by a message or put a file ID in a link.
          const response = await request(readSupportEndpoint() + "/attachment", {
            method: "POST", cache: "no-store", redirect: "error", signal: controller.signal,
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ticket_id: ticketId, attachment_id: file.id})
          });
          if (!current()) return;
          if (response.status === 401 || response.status === 403) {
            resetHistory();
            showToast("Check your session and workspace access before opening this file.", "error");
            return;
          }
          if (response.status === 404) {
            row.textContent = "This file is no longer available.";
            return;
          }
          if (response.status === 429) return fileStatus(status, "Too many file requests. Wait a minute and try again.", true);
          if (!response.ok || response.headers.get("Content-Type")?.split(";")[0] !== file.media_type) throw new Error();
          const blob = await response.blob();
          if (!current()) return;
          if (blob.size !== file.size || controller.signal.aborted) throw new Error();
          if (show) {
            const url = await previewURL(blob);
            if (!current()) return;
            const enlarge = imagePreview(url, filename);
            row.append(enlarge);
            preview.hidden = true;
            if (document.activeElement === document.body || document.activeElement === preview)
              enlarge.focus({preventScroll: true});
            fileStatus(status);
          } else {
            const link = make("a");
            link.download = filename;
            link.href = URL.createObjectURL(blob);
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            fileStatus(status, "Download requested.");
          }
        } catch {
          if (current()) fileStatus(status, "Couldn’t open this file. Check your connection and try again.", true);
        } finally {
          clearTimeout(deadline);
          if (fileReads.get(row) === controller) fileReads.delete(row);
          preview.disabled = download.disabled = false;
        }
      }
      return row;
    }

    function renderMessage(ticketId, message) {
      const admin = message.author === "admin";
      const item = make("div", null, "ticket-message rounded-xl border px-4 py-3");
      item.style.borderColor = "var(--table-border)";
      const header = make("div", null, "flex flex-wrap items-center justify-between gap-3");
      const author = make("span", admin ? "Admin Reply" : "You", "text-[10px] uppercase tracking-widest font-bold");
      author.style.color = admin ? "var(--info-color,var(--text-main))" : "var(--text-main)";
      const date = make("span", message.created_at ? new Date(message.created_at).toLocaleString() : "-", "text-[10px] font-mono-cli");
      date.style.color = "var(--text-subtle)";
      header.append(author, date);
      const body = make("div", message.body || "", "text-sm mt-2 whitespace-pre-wrap");
      body.style.color = "var(--text-main)";
      item.append(header, body);
      if (canAttach() && Array.isArray(message.attachments) && message.attachments.length) {
        const files = make("div", null, "ticket-files mt-3");
        for (const file of message.attachments.slice(0, 2)) files.append(receivedFile(ticketId, file));
        item.append(files);
      }
      return item;
    }

    function ticketCard(id) {
      const card = make("div", null, "ticket-card rounded-2xl border p-5 space-y-4 relative");
      card.style.background = "var(--nav-hover)";
      card.innerHTML = `
        <button type="button" data-ticket-action="toggle" class="w-full text-left flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span data-subject class="text-sm font-bold" style="color:var(--text-main)"></span>
              <span data-urgency></span>
              <span data-state class="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border" style="border-color:var(--table-border);color:var(--text-subtle)"></span>
              <span data-unread class="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border bg-blue-500/15 text-blue-300 border-blue-500/25">New Reply</span>
            </div>
            <div data-summary class="text-xs mt-2" style="color:var(--text-muted)"></div>
          </div>
          <div class="flex items-center gap-3">
            <span data-updated class="text-[10px] font-mono-cli" style="color:var(--text-subtle)"></span>
            <i data-lucide="chevron-down" class="w-4 h-4" style="color:var(--text-subtle)"></i>
          </div>
        </button>
        <div data-thread class="space-y-4">
          <div data-messages class="space-y-3"></div>
          <textarea maxlength="4000" rows="3" required class="ink-input w-full rounded-xl px-4 py-3 text-sm" placeholder="Reply to this ticket..."></textarea>
          <div data-reply-files></div>
          <div class="ticket-reply-actions">
            <button type="button" data-ticket-action="reply" class="btn-primary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Send Reply</button>
            <button type="button" data-ticket-action="read" class="btn-secondary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Mark Read</button>
            <button type="button" data-ticket-action="remove" class="btn-secondary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Delete</button>
          </div>
        </div>`;
      const actions = {toggle: toggleSupportTicket, reply: submitSupportReply, read: markSupportTicketRead, remove: deleteSupportTicket};
      for (const button of card.querySelectorAll("[data-ticket-action]")) {
        button.dataset.ticketId = id;
        button.addEventListener("click", () => actions[button.dataset.ticketAction](id));
      }
      card.querySelector("textarea").id = "support-reply-" + id;
      const messages = card.querySelector("[data-messages]");
      let previousMessages = "", previousHeader = "";
      function update(ticket) {
        const expanded = _supportExpanded[id] !== false, urgency = urgencyTone(ticket.urgency);
        const signature = JSON.stringify(ticket.messages);
        if (signature !== previousMessages) {
          stopFileReads(messages);
          messages.replaceChildren(...ticket.messages.map(message => renderMessage(id, message)));
          previousMessages = signature;
        }
        const subject = ticket.subject || ticket.summary || "Support Ticket";
        const header = JSON.stringify([expanded, subject, ticket.summary, ticket.urgency, ticket.status,
          ticket.unread_for_client, ticket.updated_at, canWrite(), canAttach()]);
        if (header === previousHeader) return;
        previousHeader = header;
        card.style.borderColor = ticket.unread_for_client ? "var(--accent)" : "var(--table-border)";
        card.querySelector("[data-subject]").textContent = subject;
        card.querySelector("[data-summary]").textContent = ticket.summary || "";
        card.querySelector("[data-urgency]").textContent = urgency.label;
        card.querySelector("[data-urgency]").className = "text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border " + urgency.badge;
        card.querySelector("[data-state]").textContent = ticket.status || "open";
        card.querySelector("[data-unread]").hidden = !ticket.unread_for_client;
        card.querySelector("[data-updated]").textContent = ticket.updated_at ? new Date(ticket.updated_at).toLocaleString() : "-";
        card.querySelector("[data-ticket-action=toggle]").setAttribute("aria-expanded", String(expanded));
        card.querySelector("[data-thread]").hidden = !expanded;
        card.querySelector("textarea").setAttribute("aria-label", "Reply to " + subject);
        card.querySelector("[data-ticket-action=read]").hidden = !ticket.unread_for_client;
        for (const button of card.querySelectorAll(".ticket-reply-actions button")) button.disabled = !canWrite();
        const reply = card.querySelector("[data-ticket-action=reply]");
        mountDraft(id, card.querySelector("[data-reply-files]"), reply);
        drafts.get(id)?.sync();
      }
      return {card, update};
    }

    function renderSupportTickets() {
      if (disposed) return;
      const list = document.getElementById("support-ticket-list"), count = document.getElementById("support-open-count");
      const unread = document.getElementById("support-unread-count");
      if (count) count.innerText = String(_supportTickets.filter(ticket => ticket.status === "open").length);
      if (unread) unread.innerText = String(_supportUnreadCount);
      updateUnreadCount(_supportUnreadCount, document.getElementById("user-menu-support-badge"));
      mountTicketDraft();
      if (!list) return;
      // Keep the existing textarea, file selection and focus through refreshes.
      const scrollTop = list.scrollTop, visible = new Set(_supportTickets.map(ticket => ticket.ticket_id));
      const focused = list.contains(document.activeElement) ? document.activeElement : null;
      for (const [id, view] of cards) if (!visible.has(id)) {
        stopFileReads(view.card);
        discardDraft(id);
        view.card.remove();
        cards.delete(id);
      }
      if (!visible.size) {
        list.innerHTML = '<div class="rounded-2xl border border-dashed px-6 py-10 text-center text-sm" style="border-color:var(--table-border);color:var(--text-subtle)">No support tickets yet. New tickets and replies appear here.</div>';
        return;
      }
      if (!cards.size) list.replaceChildren();
      let created = false;
      _supportTickets.forEach((ticket, index) => {
        const id = ticket.ticket_id;
        scheduleResolvedTicketCleanup(ticket);
        if (!cards.has(id)) {
          cards.set(id, ticketCard(id));
          created = true;
        }
        const view = cards.get(id);
        view.update(ticket);
        if (list.children[index] !== view.card) {
          const before = list.children[index] || null;
          if (view.card.isConnected && list.moveBefore) list.moveBefore(view.card, before);
          else list.insertBefore(view.card, before);
        }
      });
      if (created) refreshIcons();
      if (focused?.isConnected && document.activeElement === document.body) focused.focus({preventScroll: true});
      list.scrollTop = scrollTop;
    }
        async function refreshSupportTickets(notify = false) {
          if (!allowed()) return;
          const read = ++latestRead;
          activeRead?.abort();
          const controller = activeRead = new AbortController();
          const state = document.getElementById("support-history-state");
          const retry = document.getElementById("support-history-retry");
          if (state && !lastChecked) state.textContent = "Loading ticket history…";
          if (retry) retry.disabled = true;
          const deadline = setTimeout(() => controller.abort(), 10000);
          const cancelled = new Promise((_,reject) => controller.signal.addEventListener("abort", () =>
            reject(new Error("History read cancelled")), {once:true}));
          try {
            const response = await Promise.race([request(readSupportEndpoint(), {signal:controller.signal}), cancelled]);
            if (read !== latestRead || !allowed()) return;
            if (response.status === 401 || response.status === 403) {
              resetHistory();
              if (state) state.textContent = "Ticket history is unavailable. Check your session and workspace access.";
              if (retry) retry.hidden = false;
              return;
            }
            if (!response.ok) throw new Error("Ticket history unavailable");
            const data = await Promise.race([response.json(),cancelled]);
            if (read !== latestRead || !allowed()) return;
            if (controller.signal.aborted || !Array.isArray(data?.tickets) ||
                !data.tickets.every(row => typeof row?.ticket_id === "string" && row.ticket_id &&
                  Array.isArray(row.messages) && row.messages.every(message => message && typeof message === "object")) ||
                !Number.isSafeInteger(data.unread_count) || data.unread_count < 0)
              throw new Error("Incomplete ticket history");
            _supportTickets = data.tickets;
            _supportUnreadCount = data.unread_count;
            for (const [id,timer] of Object.entries(_supportResolvedTimers)) {
              if (!_supportTickets.some(row => row.ticket_id === id && row.status === "resolved")) {
                clearTimeout(timer);
                delete _supportResolvedTimers[id];
              }
            }
            renderSupportTickets();
            lastChecked = new Date().toLocaleString();
            if (state) state.textContent = "Checked " + lastChecked;
            if (retry) retry.hidden = true;
          } catch {
            if (read !== latestRead || !allowed()) return;
            const message = "Ticket history could not be refreshed." +
              (lastChecked ? " Last received " + lastChecked + "." : "");
            if (state) state.textContent = message;
            if (retry) retry.hidden = false;
            if (notify && !state) showToast(message,"error");
          } finally {
            clearTimeout(deadline);
            if (activeRead === controller) {
              activeRead = null;
              if (retry) retry.disabled = false;
            }
          }
        }
    async function submitSupportTicket() {
      const button = document.getElementById("support-create");
      if (!canWrite() || button?.disabled || pending.has("create")) return;
      const summary = document.getElementById("support-summary"), detail = document.getElementById("support-description");
      const subject = (summary?.value || "").trim(), description = (detail?.value || "").trim();
      if (!subject) return showToast("Quick description required.", "error");
      if (!description) return showToast("Full detail required.", "error");
      return send(null, readSupportEndpoint(), {
        urgency: document.getElementById("support-urgency")?.value || "normal",
        category: document.getElementById("support-category")?.value || "general",
        contact_method: document.getElementById("support-contact-method")?.value || "email_and_dashboard",
        summary: subject, description, subject
      }, button, () => {
        if (summary.value.trim() === subject && detail.value.trim() === description) {
          summary.value = "";
          detail.value = "";
        }
      });
    }
    async function submitSupportReply(id) {
      if (!canWrite() || pending.has(id)) return;
      const input = document.getElementById("support-reply-" + id), message = (input?.value || "").trim();
      if (!message) return showToast("Reply message required.", "error");
      const button = cards.get(id)?.card.querySelector("[data-ticket-action=reply]");
      return send(id, readSupportEndpoint() + "/" + encodeURIComponent(id) + "/reply", {message}, button, () => {
        if (input.value.trim() === message) input.value = "";
      });
    }
    async function send(id, endpoint, fields, button, clearText) {
      const draft = drafts.get(id), key = id ?? "create", generation = epoch;
      if (draft?.preparing || draft?.sending || (draft?.files.length && !canAttach())) return;
      pending.add(key);
      if (button) button.disabled = true;
      const withFiles = !!draft?.files.length;
      if (draft) {
        draft.sending = true;
        fileStatus(draft.status, withFiles ? "Sending message and files…" : "");
        draft.sync();
      }
      const controller = new AbortController();
      const deadline = setTimeout(() => controller.abort(), 45000);
      let failure = "Delivery wasn’t confirmed. Check ticket history before trying again.";
      try {
        const response = await request(endpoint, {...submission(fields, draft?.files), signal: controller.signal});
        const result = await response.json().catch(() => null);
        if (generation !== epoch || !allowed()) return;
        if (!response.ok || !result?.success) {
          if (response.status === 413) failure = "The upload is too large. Use smaller files and try again.";
          else if (response.status === 429) failure = "Too many support requests. Wait a minute and try again.";
          else if (typeof result?.error === "string" && result.error) failure = result.error;
          throw new Error();
        }
        clearText();
        if (drafts.get(id) === draft) sentFiles(draft);
        await refreshSupportTickets();
        if (generation === epoch && allowed()) {
          const message = id === null ? "Support ticket created." : "Reply sent.";
          if (withFiles && drafts.get(id) === draft) fileStatus(draft.status, message);
          else showToast(message, "success");
        }
      } catch {
        if (generation === epoch && allowed()) {
          if (withFiles && drafts.get(id) === draft) fileStatus(draft.status, failure, true);
          else showToast(failure, "error");
        }
      } finally {
        clearTimeout(deadline);
        pending.delete(key);
        if (generation === epoch && allowed()) {
          if (button) button.disabled = false;
          if (draft && drafts.get(id) === draft) {
            draft.sending = false;
            draft.sync();
          }
        }
      }
    }
        async function markSupportTicketRead(e) {
          if (!canWrite() || pending.has(e)) return;
          const generation = epoch;
          pending.add(e);
          try {
            const t = await request(`${readSupportEndpoint()}/${encodeURIComponent(e)}/read`, {
                method: "POST",
              }),
              n = await t.json().catch(() => ({}));
            if (generation !== epoch || !allowed()) return;
            if (!t.ok || !n.success)
              throw new Error(n.error || "Could not update ticket.");
            ((_supportUnreadCount = Number(n.unread_count || 0)),
              await refreshSupportTickets());
          } catch (e) {
            if (generation === epoch && allowed()) showToast(e.message || "Could not update ticket.", "error");
          } finally { pending.delete(e); }
        }
    function updateUnreadCount(value, badge) {
      _supportUnreadCount = Number(value || 0);
      if (badge) {
        badge.textContent = String(_supportUnreadCount);
        badge.classList.toggle("hidden", !_supportUnreadCount);
      }
    }
    function onPageHide(event) {
      if (!event.persisted) dispose();
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      resetHistory();
      for (const name of invalidations) lifecycleTarget.removeEventListener(name,resetHistory);
      lifecycleTarget.removeEventListener("pagehide", onPageHide);
    }
    lifecycleTarget.addEventListener("pagehide", onPageHide);
    const invalidations = ["infraveil:preview-role-changing","infraveil:workspace-stale","infraveil:session-expired"];
    for (const name of invalidations) lifecycleTarget.addEventListener(name,resetHistory);
    return Object.freeze({
      toggleTicket: toggleSupportTicket, deleteTicket: deleteSupportTicket,
      refresh: refreshSupportTickets, submitTicket: submitSupportTicket,
      submitReply: submitSupportReply, markRead: markSupportTicketRead,
      updateUnreadCount, dispose,
    });
  }
  const ui = window.InfraveilUI = window.InfraveilUI || {};
  ui.support = Object.freeze({ createController });
})();
