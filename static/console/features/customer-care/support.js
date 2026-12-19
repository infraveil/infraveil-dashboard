// Support Center owns ticket UI state, reply rendering and resolved timers.
// Transport/factor/access policy remains in the dashboard composition root.
(function () {
  "use strict";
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
    function resetHistory() {
      ++epoch;
      ++latestRead;
      activeRead?.abort();
      activeRead = null;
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
        function escapeTicketText(value) {
          return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
          })[char]);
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
        function renderSupportTickets() {
          if (disposed) return;
          const e = document.getElementById("support-ticket-list"),
            t = document.getElementById("support-open-count"),
            n = document.getElementById("support-unread-count"),
            o = document.getElementById("user-menu-support-badge"),
            r = Object.create(null), scrollTop = e?.scrollTop,
            focused = document.activeElement,
            replyFocus = focused?.id?.startsWith("support-reply-") ? {
              id: focused.id, start: focused.selectionStart, end: focused.selectionEnd,
              direction: focused.selectionDirection, top: focused.scrollTop, left: focused.scrollLeft
            } : null;
          if (
            (document
              .querySelectorAll('[id^="support-reply-"]')
              .forEach((e) => {
                r[e.id] = e.value || "";
              }),
            t &&
              (t.innerText = String(
                (_supportTickets || []).filter((e) => "open" === e.status)
                  .length,
              )),
            n && (n.innerText = String(_supportUnreadCount || 0)),
            o &&
              ((o.textContent = String(_supportUnreadCount || 0)),
              o.classList.toggle("hidden", !_supportUnreadCount)),
            e)
          )
            if (_supportTickets.length) {
              if (
                ((e.innerHTML = _supportTickets
                  .map((e) => {
                    const t = !1 !== _supportExpanded[e.ticket_id],
                      n = urgencyTone(e.urgency),
                      o = (e.messages || [])
                        .map((e) => {
                          const t = "admin" === e.author;
                          return `<div class="rounded-xl border px-4 py-3 ${t ? "bg-blue-500/[0.05]" : "bg-white/[0.03]"}" style="border-color: var(--table-border)">\n                        <div class="flex items-center justify-between gap-3">\n                            <div class="text-[10px] uppercase tracking-widest font-bold ${t ? "text-blue-300" : "text-white"}">${t ? "Admin Reply" : "You"}</div>\n                            <div class="text-[10px] font-mono-cli" style="color: var(--text-subtle)">${e.created_at ? new Date(e.created_at).toLocaleString() : "-"}</div>\n                        </div>\n                        <div class="text-sm mt-2 whitespace-pre-wrap" style="color: var(--text-main)">${escapeTicketText(e.body || "")}</div>\n                    </div>`;
                        })
                        .join("");
                    return (
                      scheduleResolvedTicketCleanup(e),
                      `<div class="rounded-2xl border p-5 space-y-4 relative overflow-hidden" style="border-color: ${e.unread_for_client ? "rgba(59,130,246,0.35)" : "resolved" === e.status ? "rgba(16,185,129,0.35)" : "var(--table-border)"}; background: var(--nav-hover)">\n                    ${"resolved" === e.status ? '<div class="absolute inset-0 flex items-center justify-center bg-emerald-500/12 backdrop-blur-[1px] pointer-events-none"><div class="px-5 py-2 rounded-full border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-[0.3em]">Resolved</div></div>' : ""}\n                    <button type="button" data-ticket-action="toggle" data-ticket-id="${escapeTicketText(e.ticket_id)}" class="w-full text-left flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">\n                        <div class="min-w-0">\n                            <div class="flex flex-wrap items-center gap-2">\n                                <span class="text-sm font-bold" style="color: var(--text-main)">${escapeTicketText(e.subject || e.summary || "Support Ticket")}</span>\n                                <span class="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border ${n.badge}">${n.label}</span>\n                                <span class="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border" style="border-color: var(--table-border); color: var(--text-subtle)">${escapeTicketText(e.status || "open")}</span>\n                                ${e.unread_for_client ? '<span class="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border bg-blue-500/15 text-blue-300 border-blue-500/25">New Reply</span>' : ""}\n                            </div>\n                            <div class="text-xs mt-2" style="color: var(--text-muted)">${escapeTicketText(e.summary || "")}</div>\n                        </div>\n                        <div class="flex items-center gap-3">\n                            <div class="text-[10px] font-mono-cli whitespace-nowrap" style="color: var(--text-subtle)">${e.updated_at ? new Date(e.updated_at).toLocaleString() : "-"}</div>\n                            <i data-lucide="${t ? "chevron-up" : "chevron-down"}" class="w-4 h-4" style="color: var(--text-subtle)"></i>\n                        </div>\n                    </button>\n                    <div class="${t ? "space-y-4" : "hidden"}">\n                    <div class="space-y-3">${o}</div>\n                    <div class="flex flex-col md:flex-row gap-3">\n                        <textarea id="support-reply-${escapeTicketText(e.ticket_id)}" maxlength="4000" aria-label="Reply to ${escapeTicketText(e.subject || e.summary || "workspace ticket")}" rows="3" class="ink-input flex-1 rounded-xl px-4 py-3 text-sm" placeholder="Reply to this ticket..."></textarea>\n                        <div class="flex flex-col gap-3 md:w-48">\n                            <button data-ticket-action="reply" data-ticket-id="${escapeTicketText(e.ticket_id)}" class="btn-primary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Send Reply</button>\n                            ${e.unread_for_client ? `<button data-ticket-action="read" data-ticket-id="${escapeTicketText(e.ticket_id)}" class="btn-secondary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Mark Read</button>` : ""}\n                            <button data-ticket-action="remove" data-ticket-id="${escapeTicketText(e.ticket_id)}" class="btn-secondary px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Delete</button>\n                        </div>\n                    </div>\n                    </div>\n                </div>`
                    );
                  })
                  .join("")),
                Object.entries(r).forEach(([e, t]) => {
                  const n = document.getElementById(e);
                  n && t && (n.value = t);
                }),
                replyFocus)
              ) {
                const input = document.getElementById(replyFocus.id);
                if (input) {
                  input.focus({preventScroll: true});
                  input.setSelectionRange(replyFocus.start, replyFocus.end, replyFocus.direction);
                  input.scrollTop = replyFocus.top;
                  input.scrollLeft = replyFocus.left;
                }
              }
              const actions = {toggle: toggleSupportTicket, reply: submitSupportReply, read: markSupportTicketRead, remove: deleteSupportTicket};
              e.querySelectorAll("[data-ticket-action]").forEach(button => {
                button.addEventListener("click", () => actions[button.dataset.ticketAction](button.dataset.ticketId));
                if (button.dataset.ticketAction === "toggle")
                  button.setAttribute("aria-expanded", String(_supportExpanded[button.dataset.ticketId] !== false));
                else button.disabled = !canWrite();
                if (button.dataset.ticketAction === focused?.dataset?.ticketAction && button.dataset.ticketId === focused.dataset.ticketId)
                  button.focus({preventScroll: true});
              });
              refreshIcons();
              e.scrollTop = scrollTop;
            } else
              e.innerHTML =
                '<div class="rounded-2xl border border-dashed px-6 py-10 text-center text-sm" style="border-color: var(--table-border); color: var(--text-subtle)">No support tickets yet. New tickets and replies appear here.</div>';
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
          const generation = epoch;
          const e =
              document.getElementById("support-urgency")?.value || "normal",
            t = document.getElementById("support-category")?.value || "general",
            n =
              document.getElementById("support-contact-method")?.value ||
              "email_and_dashboard",
            o = (
              document.getElementById("support-summary")?.value || ""
            ).trim(),
            r = (
              document.getElementById("support-description")?.value || ""
            ).trim();
          if (!o) return showToast("Quick description required.", "error");
          if (!r) return showToast("Full detail required.", "error");
          pending.add("create");
          if (button) button.disabled = true;
          try {
            const s = await request(readSupportEndpoint(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  urgency: e,
                  category: t,
                  contact_method: n,
                  summary: o,
                  description: r,
                  subject: o,
                }),
              }),
              a = await s.json().catch(() => ({}));
            if (generation !== epoch || !allowed()) return;
            if (!s.ok || !a.success)
              throw new Error(a.error || "Could not create support ticket.");
            const summary = document.getElementById("support-summary"), description = document.getElementById("support-description");
            if (summary.value.trim() === o && description.value.trim() === r) { summary.value = ""; description.value = ""; }
            await refreshSupportTickets();
            if (generation === epoch && allowed()) showToast("Support ticket created.", "success");
          } catch (e) {
            if (generation === epoch && allowed()) showToast(e.message || "Could not create support ticket.", "error");
          } finally {
            pending.delete("create");
            if (button && generation === epoch && allowed()) button.disabled = false;
          }
        }
        async function submitSupportReply(e) {
          if (!canWrite() || pending.has(e)) return;
          const generation = epoch;
          const t = document.getElementById(`support-reply-${e}`),
            n = (t?.value || "").trim();
          if (!n) return showToast("Reply message required.", "error");
          pending.add(e);
          try {
            const o = await request(`${readSupportEndpoint()}/${encodeURIComponent(e)}/reply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: n }),
              }),
              r = await o.json().catch(() => ({}));
            if (generation !== epoch || !allowed()) return;
            if (!o.ok || !r.success)
              throw new Error(r.error || "Could not send support reply.");
            const input = document.getElementById(`support-reply-${e}`);
            if (input && input.value.trim() === n) input.value = "";
            await refreshSupportTickets();
            if (generation === epoch && allowed()) showToast("Reply sent.", "success");
          } catch (e) {
            if (generation === epoch && allowed()) showToast(e.message || "Could not send support reply.", "error");
          } finally { pending.delete(e); }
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
