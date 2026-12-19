/* One document, one workspace. Only Teams samples can replace their role. */
(function (root) {
  'use strict';
  const initial = root.APP_CONFIG?.workspace_context || {};
  const id = initial.workspace_id || root.APP_CONFIG?.client_id;
  let revision = initial.revision, capabilities = new Set(initial.capabilities || []);
  const preview=initial.demo===true&&initial.synthetic===true&&initial.experience==='teams';
  let switching=false,reads=preview?new AbortController():null;
  const allowed = capability => !switching&&capabilities.has(capability);
  let stale = false, checking = false, pausedAtDeadline = false;
  const demo=Boolean(initial.demo||initial.synthetic);
  // Mirror route_policy.py on controls rendered by legacy inline handlers,
  // including row actions added on a later poll. The server still authorizes.
  const requirements={
    'workloads.control':['sendSelectedNodeCommand','sendNodeCommand','sendAgentCommand','sendSingleAgentCommand'],
    'deployments.write':['deleteSelectedWorkloads','deleteAgentNode','createAgentNode'],
    'fleet.manage':['sendLauncherCommand','sendSelectedLauncherCommand','runLauncherDoctor','createLauncherHost',
      'deleteSelectedLauncherHost','deleteSelectedLauncherHosts','clearAllLaunchers','runCapacityDiagnostic'],
    'release.manage':['openLauncherInstallDialog','generateLauncherCommand'],
    'audit.read':['exportAuditEvidence'],
    'exports.read':['exportFullCustomerData','exportProofPacket'],
    'workspace.delete':['confirmDeleteAccount']
  };
  const deniedControls=()=>Object.entries(requirements).filter(([cap])=>!allowed(cap)).flatMap(([,names])=>names)
    .map(name=>'[onclick*="'+name+'("]').join(',');
  let denied=deniedControls();
  const restricted=new WeakMap();
  const missingCapability=node=>!allowed(node.dataset.capability)||node.dataset.liveOnly==='true'&&demo;
  function restrictControl(item){
    if((denied&&item.matches(denied))||(item.hasAttribute('data-capability')&&missingCapability(item))){
      if(preview&&!restricted.has(item))restricted.set(item,{hidden:item.hidden,disabled:item.disabled});
      item.hidden=true;
      if('disabled' in item)item.disabled=true;
      item.dataset.roleDenied='true';
    }else if(restricted.has(item)){
      const previous=restricted.get(item);
      restricted.delete(item);
      delete item.dataset.roleDenied;
      item.hidden=previous.hidden;
      if('disabled' in item)item.disabled=previous.disabled;
    }
  }
  function restrict(node){
    if(node.nodeType!==1)return;
    if(node.hasAttribute('onclick')||node.hasAttribute('data-capability'))restrictControl(node);
    if(node.childElementCount)node.querySelectorAll(denied?denied+',[data-capability]':'[data-capability]').forEach(restrictControl);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    restrict(document.body);
    new MutationObserver(changes=>{
      for(const change of changes){
        if(change.type==='attributes')restrictControl(change.target);
        else for(const node of change.addedNodes)restrict(node);
      }
    }).observe(document.body,{subtree:true,childList:true,attributeFilter:['onclick','data-capability','data-live-only']});
  });
  const viewCaps = {teams:'workspace.summary',billing:'billing.read',usage:'billing.read',scale:'billing.purchase',
    'auth-settings':'identity.manage',settings:'identity.manage',feedback:'telemetry.write',docs:'workspace.summary',
    integrations:'integrations.manage','export-data':'exports.read',support:'support.manage',security:'security.manage',
    pipelines:'security.manage','pipeline-logs':'security.manage',editor:'source.read',remediation:'mcp.self',
    rollout:'fleet.manage',updates:'release.manage','protected-workloads':'protected.read'};
  function canView(view) { return !stale&&!pausedAtDeadline&&allowed(viewCaps[view] || 'workspace.read') && (view!=='protected-workloads'||root.APP_CONFIG?.protected_workloads?.available===true); }
  function applyVisibility() {
    for (const node of document.querySelectorAll('[onclick*="switchView("]')) {
      const view = /switchView\(['"]([^'"]+)/.exec(node.getAttribute('onclick') || '')?.[1];
      if (view) node.hidden = !canView(view);
    }
    for (const node of document.querySelectorAll('[data-capability]')) node.hidden = missingCapability(node);
    const badge = document.getElementById('workspace-team-badge');
    if (badge) badge.hidden = initial.experience !== 'teams';
  }
  function showRecovery(message,temporary=false) {
    const banner=document.getElementById('workspace-scope-alert');
    if(!banner)return;
    banner.hidden=false;
    banner.querySelector('span').textContent=message;
    for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close('cancel');
    // Keep only the recovery choices in the keyboard path. A failed deadline
    // check can be undone without discarding forms or changing permissions.
    for(let path=banner;path&&path!==document.body;path=path.parentElement){
      for(const sibling of path.parentElement.children){
        if(sibling===path)continue;
        if(temporary)sibling.setAttribute('data-checking-access','');
        else{
          sibling.hidden=true;
          // A permanent context change ends the previous view. Clear the
          // navigation state that otherwise keeps its layout and controls live.
          if(sibling.classList.contains('view-section')){
            sibling.classList.remove('active');
            sibling.style.display='none';
          }
          if(demo)sibling.inert=true;
          sibling.setAttribute('data-expired-workspace','');
        }
      }
    }
    banner.tabIndex=-1;
    banner.scrollIntoView?.({block:'nearest'});
    banner.focus?.({preventScroll:true});
  }
  function invalidate(message,changedRole=false) {
    if (stale) return;
    stale = true;
    root.dispatchEvent(new CustomEvent('infraveil:workspace-stale'));
    document.getElementById('demo-retry-access')?.remove();
    if(demo)document.documentElement.setAttribute('data-demo-ended','');
    showRecovery(message);
    if(changedRole){
      const reload=document.createElement('button');
      reload.type='button';reload.id='reload-preview-role';reload.className='teams-button';
      reload.textContent='Refresh this demo';
      reload.addEventListener('click',()=>root.location.reload());
      document.querySelector('#workspace-scope-alert span')?.after(reload);
    }
  }
  // The server still authorizes every request. A local clock only describes
  // the preview deadline, never a membership decision or personal sign-in.
  let deadline=demo ? Number(initial.preview_expires_at)*1000 : 0;
  let skew=initial.demo_server_time?Number(initial.demo_server_time)*1000-Date.now():0;
  const remaining=()=>Math.max(0,Math.ceil((deadline-Date.now()-skew)/1000));
  const demoMessage=(expired=false)=>expired||deadline>0&&!remaining() ?
    initial.synthetic?'This demo has ended. Start a new preview to keep exploring.':
      'This connected demo has ended. You can’t reopen its reports or unsaved edits here. The launcher is asked to stop the starter and agents. Check your server to confirm they stopped and remove the evaluation installation when finished.' :
    'This demo is no longer available. Start a new preview to continue.';
  async function verifyDeadline(){
    if(stale||checking||!pausedAtDeadline)return;
    checking=true;
    const banner=document.getElementById('workspace-scope-alert');
    const before=document.getElementById('demo-retry-access');
    if(before)before.disabled=true;
    showRecovery('The scheduled demo time has passed. Checking access…',true);
    const controller=new AbortController();
    const timeout=root.setTimeout(()=>controller.abort(),8000);
    try{
      const response=await root.fetch('/client/api/teams/context',{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw new Error();
      const current=await response.json();
      if(stale)return;
      if(controller.signal.aborted)throw new Error();
      const until=Number(current.preview_expires_at),now=Number(current.demo_server_time);
      if(current.workspace_id!==id||current.revision!==revision||current.demo!==true||
        !Number.isFinite(now)||now<=0||!Number.isFinite(until)||until<=now)throw new Error();
      // An extension or a resumed device with a changed clock. Only an
      // authorized response for the same workspace and revision can resume it.
      deadline=until*1000;
      skew=now*1000-Date.now();
      pausedAtDeadline=false;
      before?.remove();
      if(banner)banner.hidden=true;
      document.querySelectorAll('[data-checking-access]').forEach(node=>node.removeAttribute('data-checking-access'));
      display();
      root.dispatchEvent(new CustomEvent('infraveil:demo-access-restored'));
    }catch{
      if(stale||!banner)return;
      banner.querySelector('span').textContent='The scheduled demo time has passed. We could not verify access. '+
        (initial.synthetic?'Check your connection and try again.':'Check your server to confirm whether the starter and agents stopped.');
      if(!before){
        const retry=document.createElement('button');
        retry.type='button';retry.id='demo-retry-access';retry.className='teams-button';
        retry.textContent='Check access again';
        retry.addEventListener('click',verifyDeadline);
        banner.querySelector('span').after(retry);
      }
    }finally{
      root.clearTimeout(timeout);
      if(before)before.disabled=false;
      checking=false;
    }
  }
  function display(){
    if(stale||switching||pausedAtDeadline||!demo||!Number.isFinite(deadline)||deadline<=0)return;
    const badge=document.getElementById("ns-demo-time"),until=new Date(deadline),seconds=remaining();
    const end=until.toLocaleTimeString([], {hour:'numeric',minute:'2-digit',timeZoneName:'short'});
    if(badge){
      badge.dateTime=until.toISOString();
      const caption=seconds?'Ends at '+end+(seconds<=300?' · '+seconds+'s left':''):'Checking access…';
      if(badge.textContent!==caption)badge.textContent=caption;
      const warning=document.getElementById('demo-expiry-warning');
      if(warning){
        warning.hidden=!seconds||seconds>300;
        if(!warning.hidden){
          const label=(seconds<=60?'Less than a minute remains. ':'This demo ends soon. ')+
            (initial.synthetic?'Save any sample reports before '+end+'.':'Save reports by '+end+'. The launcher will be asked to stop the starter and agents.');
          if(warning.textContent!==label)warning.textContent=label;
        }
      }
    }
    const text=(id,value)=>{const node=document.getElementById(id);if(node&&node.textContent!==value)node.textContent=value;};
    text('billing-expiry-date',until.toLocaleDateString()+' · '+end);
    text('billing-expiry-meta',seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+seconds%60+'s remaining':'Checking access…');
    text('billing-expiry-state',initial.synthetic?'Sample':'Evaluation');
    if(!seconds&&initial.demo_server_time){
      pausedAtDeadline=true;
      root.dispatchEvent(new CustomEvent('infraveil:demo-deadline'));
      void verifyDeadline();
    }
  }
  if(demo&&deadline>0&&Number.isFinite(deadline)){
    document.addEventListener('DOMContentLoaded',display);
    document.addEventListener('visibilitychange',display);
    root.addEventListener('pageshow',display);
    root.addEventListener('online',verifyDeadline);
    const timer=root.setInterval(()=>{if(stale)root.clearInterval(timer);else if(!document.hidden)display();},1000);
  }
  const baseFetch=root.fetch.bind(root);
  async function switchPreviewRole(role){
    if(!preview||stale||switching||pausedAtDeadline||root.ivDashboardAccess?.paused||
       !['owner','admin','operator','viewer','billing'].includes(role)||!revision)
      throw new Error('A Teams sample with current access is required to change roles.');
    const previous=revision;
    switching=true;
    reads.abort();
    root.dispatchEvent(new CustomEvent('infraveil:preview-role-changing'));
    const controller=new AbortController();
    const timeout=root.setTimeout(()=>controller.abort(),12000);
    // Use the same CSRF transport, but do not queue behind reads we just
    // cancelled. Never resend a role change with an uncertain outcome.
    async function checked(path,expected,options={}){
      const response=await baseFetch('/client/api/'+path,{...options,cache:'no-store',credentials:'same-origin',
        redirect:'error',signal:controller.signal,headers:{'Accept':'application/json','Content-Type':'application/json',
          'X-Infraveil-Workspace-ID':id,'X-Infraveil-Workspace-Revision':expected}});
      if(response.headers.get('X-Infraveil-Demo-Expired')==='1')invalidate(demoMessage(true));
      else if(response.status===401||response.headers.get('X-Infraveil-Workspace-Error')==='workspace_forbidden')
        invalidate(demoMessage());
      if(stale||response.status!==200||response.headers.has('X-Infraveil-Workspace-Error')||
         response.headers.get('X-Infraveil-Workspace-ID')!==id||
         response.headers.get('X-Infraveil-Workspace-Revision')!==expected)throw new Error();
      return response.json();
    }
    try{
      const changed=await checked('teams/demo',previous,{method:'POST',body:JSON.stringify({role})});
      if(changed.success!==true||changed.workspace_id!==id||changed.role!==role||changed.synthetic!==true||
          !/^[0-9a-f]{64}$/.test(changed.revision)||changed.revision===previous)throw new Error();
      // The action result alone is not authority. Reopen the same sample under
      // its committed revision and require the matching account projection.
      const account=await checked('account-info',changed.revision);
      const next=account.workspace_context;
      if(stale||controller.signal.aborted||root.ivDashboardAccess?.paused||account.workspace_locked!==false||
          account.payment_required===true||typeof account.payment_status!=='string'||
          !account.billing||typeof account.billing!=='object'||Array.isArray(account.billing)||
          !next||next.workspace_id!==id||next.actor_id!==initial.actor_id||next.role!==role||
          next.revision!==changed.revision||next.demo!==true||next.synthetic!==true||next.experience!=='teams'||
          !next.display_name||!Number.isSafeInteger(next.operator_capacity)||next.operator_capacity<1||
          ![next.assigned_operators,next.reserved_operators,next.available_operators].every(n=>Number.isSafeInteger(n)&&n>=0)||
          !Array.isArray(next.capabilities)||!next.capabilities.includes('workspace.summary')||
          !Number.isFinite(next.demo_server_time)||!Number.isFinite(next.preview_expires_at)||
          next.preview_expires_at<=next.demo_server_time)throw new Error();
      revision=next.revision;
      capabilities=new Set(next.capabilities);
      deadline=next.preview_expires_at*1000;
      skew=next.demo_server_time*1000-Date.now();
      reads=new AbortController();
      switching=false;
      denied=deniedControls();
      publish(next);
      for(const config of [root.APP_CONFIG,root.APP_STATE]){
        if(!config)continue;
        config.workspace_context=root.ivWorkspace.context;
        config.runtime_changelog=allowed('release.manage')&&Array.isArray(account.runtime_changelog)?account.runtime_changelog:[];
      }
      document.getElementById('app-config-json')?.remove();
      document.querySelectorAll('[onclick],[data-capability]').forEach(restrictControl);
      applyVisibility();
      display();
      root.dispatchEvent(new CustomEvent('infraveil:preview-role-changed',{detail:{account}}));
      return next;
    }catch{
      invalidate('Could not verify the new preview role. Refresh the demo to load its current permissions.',true);
      throw new DOMException('Preview access could not be verified.','AbortError');
    }finally{root.clearTimeout(timeout);}
  }
  root.fetch = async (input, init = {}) => {
    const url=new URL(typeof input==='string' ? input : input.url, root.location.href);
    const scoped=url.origin===root.location.origin && (url.pathname.startsWith('/client/api/') ||
      url.pathname.startsWith('/client/auth/webauthn/action-'));
    if (!scoped) return baseFetch(input,init);
    if (stale||switching) throw new DOMException('Workspace access changed. Refresh or choose another workspace.','AbortError');
    const requested=revision;
    const read=['GET','HEAD'].includes(String(init.method||input?.method||'GET').toUpperCase());
    if(pausedAtDeadline&&!read)throw new DOMException('Check demo access before continuing.','AbortError');
    const headers=new Headers(init.headers || input?.headers || {});
    if (headers.has('X-Infraveil-Workspace-ID') && headers.get('X-Infraveil-Workspace-ID')!==id)
      throw new Error('A different workspace requires a new page.');
    if(preview&&headers.has('X-Infraveil-Workspace-Revision')&&headers.get('X-Infraveil-Workspace-Revision')!==revision)
      throw new DOMException('Previous preview request discarded','AbortError');
    headers.set('X-Infraveil-Workspace-ID',id);
    if(revision) headers.set('X-Infraveil-Workspace-Revision',revision);
    if(read&&preview){
      const prior=init.signal||input?.signal;
      if(!prior||AbortSignal.any)init={...init,signal:prior?AbortSignal.any([prior,reads.signal]):reads.signal};
    }
    const response=await baseFetch(input,{...init,headers});
    if(switching||requested!==revision)throw new DOMException('Previous preview response discarded','AbortError');
    if(stale&&read)throw new DOMException('Stale workspace response discarded','AbortError');
    const returned=response.headers.get('X-Infraveil-Workspace-ID');
    const returnedRevision=response.headers.get('X-Infraveil-Workspace-Revision');
    const failure=response.headers.get('X-Infraveil-Workspace-Error');
    if ((returned && returned!==id) || ['workspace_context_changed','workspace_forbidden','workspace_selection_required'].includes(failure)) {
      const roleChanged=initial.synthetic&&failure==='workspace_context_changed'&&
        (!returned||returned===id)&&remaining()>0;
      if(roleChanged)invalidate('This preview role is no longer available in this tab. Refresh the demo to load the current role.',true);
      else invalidate(demo ? demoMessage(failure==='workspace_forbidden'&&response.headers.get('X-Infraveil-Demo-Expired')==='1') :
        'Workspace access changed. Refresh this workspace or choose another.');
      throw new DOMException('Stale workspace response discarded','AbortError');
    }
    if(demo && response.status===401){
      invalidate(demoMessage());
      throw new DOMException('Preview unavailable','AbortError');
    }
    if (failure && response.status!==401) {
      const body=await response.json();
      throw new Error(body.error || 'Your workspace role does not permit this operation.');
    }
    // Membership-changing actions return their own committed outcome; do not
    // suppress success. Invalidate only subsequent work when the version changes.
    if (returnedRevision && revision && returnedRevision!==revision){
      invalidate(demo ? demoMessage() : 'Permissions changed. Refresh to load the new workspace context.');
      if(read)throw new DOMException('Stale workspace response discarded','AbortError');
    }
    return response;
  };
  function publish(value){
    const context=Object.freeze({...value,get preview_expires_at(){return demo?deadline/1000:value.preview_expires_at;}});
    const published=revision;
    root.ivWorkspace=Object.freeze({id,revision,context,
      allowed:cap=>published===revision&&allowed(cap),
      canView:view=>published===revision&&canView(view),applyVisibility,refreshDeadline:display,
      ...(preview?{switchPreviewRole:role=>published===revision?switchPreviewRole(role):
        Promise.reject(new DOMException('Previous preview role discarded','AbortError'))}:{}),
      get checkingAccess(){return (switching||pausedAtDeadline)&&!stale;},
      get stale(){return stale||published!==revision;},defaultView:()=>allowed('workspace.read') ? 'overview' : 'teams'});
  }
  publish(initial);
  document.addEventListener('DOMContentLoaded',applyVisibility);
})(window);
