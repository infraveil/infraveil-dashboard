/* One document, one immutable workspace. Browser state is not authorization. */
(function (root) {
  'use strict';
  const initial = root.APP_CONFIG?.workspace_context || {};
  const id = initial.workspace_id || root.APP_CONFIG?.client_id;
  const revision = initial.revision;
  const capabilities = new Set(initial.capabilities || []);
  const allowed = capability => capabilities.has(capability);
  let stale = false;
  const viewCaps = {teams:'workspace.summary',billing:'billing.read',usage:'billing.read',scale:'billing.purchase',
    'auth-settings':'identity.manage',settings:'identity.manage',feedback:'telemetry.write',docs:'workspace.summary',
    integrations:'integrations.manage','export-data':'exports.read',support:'support.manage',security:'security.manage',
    pipelines:'security.manage','pipeline-logs':'security.manage',editor:'source.read',remediation:'mcp.self',
    rollout:'fleet.manage',updates:'release.manage','protected-workloads':'protected.read'};
  function canView(view) { return allowed(viewCaps[view] || 'workspace.read') && (view!=='protected-workloads'||root.APP_CONFIG?.protected_workloads?.available===true); }
  function applyVisibility() {
    for (const node of document.querySelectorAll('[onclick*="switchView("]')) {
      const view = /switchView\(['"]([^'"]+)/.exec(node.getAttribute('onclick') || '')?.[1];
      if (view) node.hidden = !canView(view);
    }
    for (const node of document.querySelectorAll('[data-capability]')) node.hidden = !allowed(node.dataset.capability) || node.dataset.liveOnly==='true' && initial.demo;
    const badge = document.getElementById('workspace-team-badge');
    if (badge) badge.hidden = initial.experience !== 'teams';
  }
  function invalidate(message) {
    if (stale) return;
    stale = true;
    root.dispatchEvent(new CustomEvent('infraveil:workspace-stale'));
    const banner = document.getElementById('workspace-scope-alert');
    if (banner) { banner.hidden=false; banner.querySelector('span').textContent=message; }
  }
  const baseFetch=root.fetch.bind(root);
  root.fetch = async (input, init = {}) => {
    const url=new URL(typeof input==='string' ? input : input.url, root.location.href);
    const scoped=url.origin===root.location.origin && (url.pathname.startsWith('/client/api/') ||
      url.pathname.startsWith('/client/auth/webauthn/action-'));
    if (!scoped) return baseFetch(input,init);
    if (stale) throw new DOMException('Workspace access changed. Refresh or choose another workspace.','AbortError');
    const headers=new Headers(init.headers || input?.headers || {});
    if (headers.has('X-Infraveil-Workspace-ID') && headers.get('X-Infraveil-Workspace-ID')!==id)
      throw new Error('A different workspace requires a new page.');
    headers.set('X-Infraveil-Workspace-ID',id);
    if(revision) headers.set('X-Infraveil-Workspace-Revision',revision);
    const response=await baseFetch(input,{...init,headers});
    const returned=response.headers.get('X-Infraveil-Workspace-ID');
    const returnedRevision=response.headers.get('X-Infraveil-Workspace-Revision');
    const failure=response.headers.get('X-Infraveil-Workspace-Error');
    if ((returned && returned!==id) || ['workspace_context_changed','workspace_forbidden','workspace_selection_required'].includes(failure)) {
      invalidate('Workspace access changed. Refresh this workspace or choose another. Your personal sign-in remains active.');
      throw new DOMException('Stale workspace response discarded','AbortError');
    }
    if (failure && response.status!==401) {
      const body=await response.json();
      throw new Error(body.error || 'Your workspace role does not permit this operation.');
    }
    // Membership-changing actions return their own committed outcome; do not
    // suppress success. Invalidate only subsequent work when the version changes.
    if (returnedRevision && revision && returnedRevision!==revision) invalidate('Permissions changed. Refresh to load the new workspace context.');
    return response;
  };
  root.ivWorkspace=Object.freeze({id,revision,context:Object.freeze({...initial}),allowed,canView,applyVisibility,
    get stale(){return stale;},defaultView:()=>allowed('workspace.read') ? 'overview' : 'teams'});
  document.addEventListener('DOMContentLoaded',applyVisibility);
})(window);
