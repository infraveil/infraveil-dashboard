// Product feedback owns sentiment selection and the existing submit workflow.
// Protected transport, page context, account refresh and telemetry stay root-owned.
(function () {
  "use strict";
  function createController({ document, request, readFeedbackEndpoint, readCurrentView,
      showToast, trackEvent, refreshAccount }) {
    let _selectedFeedbackSentiment = "neutral";
    // Only the same demo member returning to the same role can recover a draft.
    // Keep the note and its intended destination together, entirely in this tab.
    const drafts = new Map();
    const attempts = new Map();
    const field = name => document.getElementById("feedback-" + name);
    const key = () => {
      const workspace = window.ivWorkspace, context = workspace?.context;
      return context?.synthetic && context.experience === "teams"
        ? JSON.stringify([workspace.id,context.actor_id,context.role]) : "";
    };
    const note = message => {
      if (field("context")) field("context").textContent = message;
    };
    const matches = (attempt, page, category, message) => !!attempt &&
      attempt.page === page && attempt.category === category && attempt.message === message.trim();
    const refreshSubmitLabel = () => {
      const button = field("submit");
      if (!button || button.hasAttribute("aria-busy")) return;
      button.textContent = matches(attempts.get(key()), field("view")?.value, field("category")?.value,
        field("message")?.value || "") ? "Send again" : "Send Feedback";
    };
    function leaveRole() {
      const role = key(), page = field("view"), message = field("message"), category = field("category");
      if (!message || !page || !category) return;
      if (role && (message.value || page.dataset.explicit || category.selectedIndex > 0)) {
        drafts.set(role,{message:message.value, category:category.value, page:page.value});
      }
      message.value = "";
      category.selectedIndex = 0;
      page.replaceChildren();
      delete page.dataset.explicit;
      delete page.dataset.helpOrigin;
      note("");
    }
    function bindDestinations() {
      const role = key(), draft = drafts.get(role), page = field("view"), submit = field("submit");
      if (!page || !submit) return;
      if (!submit.hasAttribute("aria-busy")) submit.disabled = false;
      if (field("message")) field("message").oninput = refreshSubmitLabel;
      if (field("category")) field("category").onchange = refreshSubmitLabel;
      page.onchange = () => {
        page.dataset.explicit = "true";
        note("");
        if (!submit.hasAttribute("aria-busy")) submit.disabled = !page.value;
        refreshSubmitLabel();
      };
      if (!draft) {refreshSubmitLabel();return;}
      drafts.delete(role);
      field("message").value = draft.message;
      field("category").value = draft.category;
      page.value = draft.page;
      page.dataset.explicit = "true";
      if (!submit.hasAttribute("aria-busy")) submit.disabled = !page.value;
      note(!page.value ? "The previous page is unavailable. Choose the affected page before sending." :
        matches(attempts.get(role),page.value,draft.category,draft.message) ?
          "The previous send was interrupted and may have arrived. Sending this exact note again will check for an existing receipt." :
          "Restored this role’s draft.");
      refreshSubmitLabel();
    }
    async function sendNote(attempt) {
      const controller = new AbortController();
      const deadline = window.setTimeout(()=>controller.abort(),12000);
      const cancelled = new Promise((_,reject)=>controller.signal.addEventListener("abort",
        ()=>reject(new Error("Feedback delivery timed out. The note may have arrived.")),{once:true}));
      try {
        const response = await Promise.race([request(readFeedbackEndpoint(), {
          method:"POST",signal:controller.signal,
          headers:{"Content-Type":"application/json","Idempotency-Key":attempt.id},
          body:JSON.stringify({view:attempt.page,category:attempt.category,
            sentiment:attempt.sentiment,message:attempt.message}),
        }),cancelled]);
        const data=await Promise.race([response.json().catch(()=>null),cancelled]);
        if (!response.ok || data?.success!==true)throw new Error(data?.error || "Could not confirm feedback delivery.");
      } finally {
        window.clearTimeout(deadline);
      }
    }
    window.addEventListener("infraveil:preview-role-changing", leaveRole);
    // The Help rail opens Guides on the way to Feedback. Once someone
    // actually uses a guide it becomes the intended page instead.
    document.getElementById("view-docs")?.addEventListener("click",()=>{
      const page=field("view");
      if(page)delete page.dataset.helpOrigin;
    });
    for (const event of ["infraveil:workspace-stale","infraveil:session-expired"]) {
      window.addEventListener(event, () => { leaveRole(); drafts.clear(); attempts.clear(); });
    }
        function setFeedbackSentiment(e) {
          ((_selectedFeedbackSentiment = e),
            ["sharp", "confusing", "blocked"].forEach((t) => {
              const n = document.getElementById(`feedback-tone-${t}`);
              n &&
                (n.classList.toggle("btn-primary", t === e),
                n.classList.toggle("btn-secondary", t !== e));
            }));
        }
        async function submitDashboardFeedback() {
          const workspace = window.ivWorkspace, role = key();
          const current = () => workspace === window.ivWorkspace && role === key() && !workspace?.stale;
          const messageInput = document.getElementById("feedback-message"),
            submittedValue = messageInput?.value || "",
            e = submittedValue.trim(),
            t = readCurrentView(),
            n = document.getElementById("feedback-category")?.value || "ux",
            sentiment = _selectedFeedbackSentiment;
          if (e)
            try {
              let attempt=attempts.get(role);
              if (!matches(attempt,t,n,e) || attempt.sentiment!==sentiment) {
                const id=Array.from(window.crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,"0")).join("");
                attempt={id,page:t,category:n,message:e,sentiment};
                attempts.set(role,attempt);
              }
              await sendNote(attempt);
              if (attempts.get(role)===attempt) attempts.delete(role);
              if (!current()) {
                const draft = drafts.get(role);
                if (draft && draft.page === t && draft.category === n &&
                    draft.message === submittedValue) drafts.delete(role);
                return;
              }
              if (messageInput && messageInput.value === submittedValue && readCurrentView() === t &&
                  field("category")?.value === n) messageInput.value = "";
              note("Feedback received for " + ([...(field("view")?.options || [])].find(page=>page.value===t)?.text || t) + ".");
              // A failed activity refresh cannot undo a confirmed write.
              try {
                trackEvent("action", t, "submit_feedback", {category:n,sentiment});
                await refreshAccount();
              } catch (_) {
                if(current())note("Feedback received. Workspace activity could not be refreshed.");
              }
              if(current())showToast("Feedback received.", "success");
            } catch (e) {
              if (current()) {
                note("Receipt not confirmed. Your draft is still here.");
                showToast(e.message || "Could not submit feedback.", "error");
              }
            }
          else showToast("Write a short note first.", "error");
        }
    return Object.freeze({ setSentiment: setFeedbackSentiment, submit: submitDashboardFeedback, bindDestinations, refreshSubmitLabel });
  }
  const ui = window.InfraveilUI = window.InfraveilUI || {};
  ui.feedback = Object.freeze({ createController });
})();
