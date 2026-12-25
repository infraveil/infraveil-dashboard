(function(root){
  'use strict';const {request,element,action,message}=ivTeamsUI;
  const $=name=>document.getElementById('teams-'+name);
  let snapshot=null,cursor='',quote=null,inflight=null,pendingBilling=null,billingDirty=false,quoteGeneration=0,readConsent;
  let protectedChoiceChanged=false;
  const roleName=role=>role==='billing'?'Billing-only':role[0].toUpperCase()+role.slice(1);
  let lastRefresh='',rosterRead=0;
  const reads=new Map(),checkedAt=new Map();
  const existingAccess=!!document.getElementById('view-teams');
  const allowed=cap=>root.ivWorkspace.allowed(cap);
  const post=(path,body,onResponse)=>request('/client/api/teams/'+path,{method:'POST',body,protectedAction:true,onResponse});
  const money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  function button(text,work,danger=false){const node=element('button',text,{type:'button',class:'teams-button'+(danger?' danger':'')});node.addEventListener('click',()=>action(node,work));return node;}
  function renderMember(member){
    const row=element('tr'),person=element('td'),role=element('td'),controls=element('td');
    person.append(element('strong',member.username),element('div',member.email,{class:'teams-muted'}));
    role.append(element('span',roleName(member.role),{class:'teams-badge'}));
    const canEdit=!snapshot.demo && member.user_id!==snapshot.actor_id && member.role!=='owner' &&
      (snapshot.role==='owner'||snapshot.role==='admin'&&!['admin','billing'].includes(member.role));
    if(canEdit){
      const buttons=element('div',null,{class:'teams-actions'});
      const confirm=button('Confirm removal',async()=>{await post('members/'+encodeURIComponent(member.user_id)+'/remove',{revision:member.revision});await refresh();message('Member removed from this workspace.');},true);confirm.hidden=true;
      buttons.append(button('Remove',async()=>{confirm.hidden=!confirm.hidden;},true),confirm);
      controls.append(buttons);
    }else controls.textContent=member.role==='owner'?'Protected owner':member.user_id===snapshot.actor_id?'You':snapshot.demo?'Example only':'Read-only';
    row.append(person,role,controls);return row;
  }
  // Label failed reads independently. A successful invitation read cannot
  // freshen a stale roster, and a failed roster cannot hide a billing request.
  const panels={'members':'members','pending invitations':'invitations'};
  function recordRead(area,failed){
    const target=$(panels[area]);
    if(!target)return;
    if(!failed)checkedAt.set(area,new Date().toLocaleString());
    const at=checkedAt.get(area);
    let label=$(panels[area]+'-read');
    if(!label){
      label=element('p','',{class:'teams-read-state',id:'teams-'+panels[area]+'-read',role:'status'});
      (target.closest('table')?.parentElement||target).before(label);
    }
    label.dataset.error=String(failed);
    label.textContent=failed?(at?'Last known '+area+' · '+at+'. Changes are disabled until refreshed.':
      'Could not load '+area+'. Use Refresh to retry.'):'Checked '+at+'.';
    target.inert=failed;
    if(area==='members')$('more').disabled=failed;
  }
  async function read(area,path){
    const workspace=root.ivWorkspace;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    reads.set(area,{});
    try{
      const data=await request('/client/api/teams/'+path,{signal:controller.signal,onResponse:response=>{
        if(workspace===root.ivWorkspace)reads.set(area,{
          status:response.status,reference:root.ivResponseReference?.(response)||''});
      }});
      if(controller.signal.aborted||workspace!==root.ivWorkspace||workspace.stale)
        throw new DOMException('Read no longer current','AbortError');
      return data;
    }finally{clearTimeout(timer);}
  }
  function reportFailures(areas){
    const details=areas.map(area=>{
      const info=reads.get(area);
      return area+(info?.status>=400?' (HTTP '+info.status+')':'')+(info?.reference?' · '+info.reference:'');
    });
    message('Could not refresh '+details.join(', ')+'. '+(lastRefresh?'Last complete refresh '+lastRefresh+'. ':'Some details may be missing. ')+
      'Use Refresh to retry. Support reference · Workspace / '+new Date().toISOString(),true);
  }
  async function loadMembers(append=false){
    const requestId=++rosterRead;
    const data=await read('members','members'+(append?'?after='+encodeURIComponent(cursor):''));
    if(requestId!==rosterRead||root.ivWorkspace.stale)return;
    if(!Array.isArray(data.members)||data.members.some(member=>!member?.user_id||!member.username||
      !['owner','admin','operator','viewer','billing'].includes(member.role)||!Number.isSafeInteger(member.revision)))
      throw new Error('The membership list was incomplete. Refresh to check current members.');
    if(!append && $('members').contains(document.activeElement))return;
    const rows=data.members.map(renderMember);
    if(append)$('members').append(...rows);
    else $('members').replaceChildren(...rows);
    cursor=data.next_cursor;$('more').hidden=!cursor;
    if(!append)recordRead('members',false);
  }
  async function loadInvitations(){
      const data=await read('pending invitations','invitations');
      const rows=document.createDocumentFragment();
      if(!Array.isArray(data.invitations)||data.invitations.some(item=>!item?.invite_id||!item.email||
          !['admin','operator','viewer','billing'].includes(item.role)))throw new Error('The invitation list was incomplete.');
      if(!data.invitations.length)rows.append(element('p','No pending invitations.',{class:'teams-muted'}));
      for(const invite of data.invitations){const row=element('div',null,{class:'teams-row'});row.append(element('span',invite.email+' · '+roleName(invite.role)));
        if(!snapshot.demo&&invite.can_revoke)row.append(button('Revoke',async()=>{await post('invitations/'+invite.invite_id+'/revoke',{});await refresh();message('Invitation revoked.');}));rows.append(row);}
      $('invitations').replaceChildren(rows);
      recordRead('pending invitations',false);
  }
  function renderContext(current){
    const expected=root.ivWorkspace.context;
    if(!expected||current.workspace_id!==root.ivWorkspace.id||current.revision!==root.ivWorkspace.revision||
       current.actor_id!==expected.actor_id||current.role!==expected.role||current.experience!==expected.experience||
       !!current.demo!==!!expected.demo||!!current.synthetic!==!!expected.synthetic||
       !['owner','admin','operator','viewer','billing'].includes(current.role)||!current.display_name)
      throw new Error('Workspace details were incomplete.');
    snapshot=current;
    for(const key of ['leave','leave-confirm'])if($(key))$(key).inert=false;
    if($('leave'))$('leave').hidden=snapshot.role==='owner'||snapshot.demo;
    const form=$('capacity-form');
    if(form&&!billingDirty&&!form.contains(document.activeElement)){
      form.elements.extra_servers.value=snapshot.extra_servers||0;
      form.elements.extra_workloads.value=snapshot.extra_workloads||0;
    }
    $('billing-portal').disabled=snapshot.demo;
    root.ivWorkspace.applyVisibility();
  }
  async function loadBilling(){
      const billingForm=$('capacity-form');
      pendingBilling=await read('billing status','billing/status');
      if(!Object.hasOwn(pendingBilling,'pending_change'))throw new Error('Missing billing status.');
      if(typeof refreshBillingOffer==='function')void refreshBillingOffer();
      const protectedAccess=pendingBilling.protected_workloads||{};
      const extraProtected=protectedAccess.extra_workloads>0;
      const canChooseExtra=protectedAccess.purchase_enabled===true||extraProtected;
      if(billingForm){
        const selector=billingForm.elements.protected_workloads;
        selector.disabled=!canChooseExtra;
        $('protected-option').hidden=!canChooseExtra;
        if(!canChooseExtra)protectedChoiceChanged=false;
        if(!protectedChoiceChanged)selector.value=String(extraProtected);
        $('protected-billing-note').textContent='Normal includes four protected workloads on compatible servers. '+
          (extraProtected?'Your subscription also covers four additional workloads.':'Hosting and host setup are separate.');
      }
      $('pending-billing').hidden=!pendingBilling.pending_change;
      $('pending-billing-copy').textContent=pendingBilling.pending_change?.state==='submitting'
        ?'A previous request needs provider reconciliation. Resume that same request; do not create another purchase.'
        :'A billing change is awaiting payment or reconciliation. Existing apps are unchanged.';
      const pendingTrial=Boolean(pendingBilling.trial_attempt_id);
      if(pendingTrial)$('pending-billing-copy').textContent='Check Stripe and cancel any unfinished trial checkout before closing this workspace. If checkout has completed, use Manage billing to cancel the subscription.';
      const checkoutComplete=pendingBilling.pending_change?.checkout_complete===true;
      if(checkoutComplete)$('pending-billing-copy').textContent='Checkout is complete. Payment confirmation is pending. Use Manage invoices and payment to check the invoice.';
      $('billing-resume').hidden=pendingTrial||checkoutComplete||!billingForm||pendingBilling.pending_change?.unavailable===true;
      if(pendingBilling.pending_change?.unavailable)
        $('pending-billing-copy').textContent='This previous order cannot be resumed. Contact support to reconcile its status.';
      $('billing-cancel-checkout').hidden=!pendingBilling.unfinished_checkout_id&&!pendingTrial;
      $('billing-cancel-checkout').textContent=pendingTrial?'Resolve trial checkout':'Cancel unfinished Checkout';
  }
  async function doRefresh(workspace){
    const obsolete=()=>workspace!==root.ivWorkspace||workspace.stale||workspace.checkingAccess;
    try{
      const value=await read('workspace details','context');
      if(obsolete())return;
      renderContext(value);
    }catch{
      if(obsolete())return;
      for(const area of Object.keys(panels))recordRead(area,true);
      for(const section of ['capacity-form','quote','pending-billing','leave','leave-confirm'])if($(section))$(section).inert=true;
      reportFailures(['workspace details']);return;
    }
    const work=[];
    if(existingAccess&&allowed('members.read'))work.push(['members',loadMembers]);
    if(existingAccess&&allowed('members.manage'))work.push(['pending invitations',loadInvitations]);
    if(allowed('billing.read')&&!snapshot.demo)work.push(['billing status',loadBilling]);
    const results=await Promise.allSettled(work.map(([,load])=>load()));
    if(obsolete())return;
    const failures=work.filter((_,i)=>results[i].status==='rejected').map(([area])=>area);
    for(const area of failures)recordRead(area,true);
    for(const section of ['capacity-form','quote','pending-billing'])if($(section))$(section).inert=failures.includes('billing status');
    if(failures.length){reportFailures(failures);return;}
    lastRefresh=new Date().toLocaleString();
    if(($('message')||$('billing-message'))?.dataset.error==='true')message('Updated '+lastRefresh+'.');
  }
  function refresh(){
    if(inflight)return inflight;
    if(root.ivWorkspace.stale||root.ivWorkspace.checkingAccess)return Promise.resolve();
    const view=document.getElementById('view-teams')||$('billing');
    view.setAttribute('aria-busy','true');
    const task=doRefresh(root.ivWorkspace).finally(()=>{
      if(task===inflight){inflight=null;view.setAttribute('aria-busy','false');}
    });
    inflight=task;
    return inflight;
  }
  $('refresh')?.addEventListener('click',event=>action(event.currentTarget,refresh));
  $('more')?.addEventListener('click',event=>action(event.currentTarget,async()=>{
    try{await loadMembers(true);}catch{if(!root.ivWorkspace.stale)reportFailures(['members']);}
  }));
  function revealFormResult(button, result, reading=null) {
    if(!document.body?.classList?.contains('iv-signed') || root.ivWorkspace?.stale ||
       !button?.getClientRects().length || !result?.getClientRects().length ||
       button.closest('[inert]') || document.querySelector('dialog[open]'))return;
    const focus=document.activeElement;
    if(focus && focus!==document.body && focus!==button)return;
    if(reading){
      reading.tabIndex=-1;
      reading.focus({preventScroll:true});
    }
    result.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  }
  $('leave')?.addEventListener('click',()=>{$('leave-confirm').hidden=!$('leave-confirm').hidden;});
  $('leave-apply')?.addEventListener('click',event=>action(event.currentTarget,async()=>{await post('leave',{revision:snapshot.membership_revision});location.assign('/client/workspaces');}));
  $('capacity-form')?.addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;
    action(form.querySelector('button'),async()=>{
      const generation=quoteGeneration;
      const body={operators:1,experience:'standard',
        extra_servers:Number(form.elements.extra_servers.value),extra_workloads:Number(form.elements.extra_workloads.value)};
      // Omission preserves the provider item. Base access is never a purchase choice.
      const extra=form.elements.protected_workloads;
      if(protectedChoiceChanged&&!extra.disabled)body.protected_workloads=extra.value==='true';
      const result=await request('/client/api/teams/billing/quote',{method:'POST',body});
      if(generation!==quoteGeneration){message('Inputs changed while the quote was loading. Review the updated price again.');return;}quote=result;
      $('quote-rejection')?.remove();form.querySelector('button[type=submit]')?.removeAttribute('aria-describedby');
      $('quote').hidden=false;$('quote-copy').textContent=quote.summary+' Monthly total: '+money(quote.monthly_total_cents)+'. '+quote.payment_summary;
      readConsent=ivTeamsUI.paidConsent($('quote-consent'),quote,$('quote-confirm'));
      revealFormResult(form.querySelector('button[type=submit]'),$('quote'),$('quote-copy'));
    });});
  $('quote-cancel')?.addEventListener('click',()=>{
    quote=null;$('quote').hidden=true;
    if(document.body?.classList?.contains('iv-signed'))
      $('capacity-form').querySelector('button[type=submit]')?.focus();
  });
  $('capacity-form')?.addEventListener('input',event=>{
    if(event.target?.name==='protected_workloads')protectedChoiceChanged=true;
    billingDirty=true;quoteGeneration+=1;quote=null;$('quote').hidden=true;
  });
  async function billingResult(result){
    if(result.url){const url=new URL(result.url);if(url.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com','invoice.stripe.com'].includes(url.hostname))throw new Error('Unexpected payment destination.');location.assign(url.href);}
    else{quote=null;billingDirty=false;protectedChoiceChanged=false;$('quote').hidden=true;
      if(ivWorkspace.stale){location.reload();return;}
      await refresh();message(result.message||'Billing request recorded. Capacity changes only after provider verification.');}
  }
  async function confirmBilling(quoteId,consent){
    let responseStatus=0;
    const reviewing=quote?.quote_id===quoteId && !pendingBilling?.pending_change;
    try{
      const result=await post('billing/confirm',{quote_id:quoteId,...(consent?{consent}:{})},
        response=>{responseStatus=response.status;});
      await billingResult(result);
    }catch(error){
      // Only retire the reviewed quote after a definitive rejection. A missing
      // reply, an ambiguous payment or a resume uses the original durable ID.
      const rejected=reviewing && quote?.quote_id===quoteId &&
        (responseStatus===409 && ['teams_conflict','consent_required','seat_capacity_conflict'].includes(error.code) ||
         responseStatus===404 && error.code==='teams_conflict');
      if(rejected){
        quoteGeneration++;
        quote=null;
        readConsent=null;
        billingDirty=true;
        $('quote').hidden=true;
        $('quote-copy').textContent='';
        $('quote-consent').replaceChildren();
        $('quote-consent').hidden=true;
        $('quote-confirm').disabled=true;
      }
      await refresh();
      if(rejected && !quote && !pendingBilling?.pending_change && !root.ivWorkspace.stale &&
         !root.ivWorkspace.checkingAccess && allowed('billing.purchase')){
        const button=$('capacity-form').querySelector('button[type="submit"]');
        if(button && !button.disabled && button.getClientRects().length && !button.closest('[inert]')){
          const notice=$('quote-rejection')||element('p',null,{id:'teams-quote-rejection'});
          notice.textContent=error.message||'This quote changed. Review the new price and timing.';
          button.before(notice);
          button.setAttribute('aria-describedby',notice.id);
          button.focus({preventScroll:true});
          button.scrollIntoView({block:'center',behavior:'instant'});
        }
      }
      throw error;
    }
  }
  $('quote-confirm')?.addEventListener('click',event=>{
    const button=event.currentTarget;
    return action(button,async()=>{
      if(!quote)throw new Error('Review a current quote first.');
      await confirmBilling(quote.quote_id,readConsent());
    }).finally(()=>{if(!quote || $('quote').hidden)button.disabled=true;});
  });
  $('billing-resume').addEventListener('click',event=>action(event.currentTarget,async()=>{
    if(!pendingBilling?.pending_change||pendingBilling.pending_change.unavailable||!$('capacity-form'))throw new Error('Refresh billing before continuing.');
    await confirmBilling(pendingBilling.pending_change.quote_id);
  }));
  $('billing-cancel-checkout').addEventListener('click',event=>action(event.currentTarget,async()=>{
    if(!pendingBilling?.unfinished_checkout_id&&!pendingBilling?.trial_attempt_id)throw new Error('Refresh Billing to check the current checkout.');
    const body=pendingBilling.trial_attempt_id?{trial_attempt_id:pendingBilling.trial_attempt_id}:{checkout_session_id:pendingBilling.unfinished_checkout_id};
    const result=await post('billing/cancel-checkout',body);await refresh();message(result.message);
  }));
  $('billing-portal').addEventListener('click',event=>action(event.currentTarget,async()=>{
    const result=await request('/client/api/billing/portal-session',{method:'POST',body:{},protectedAction:true});
    const url=new URL(result.url);if(url.protocol!=='https:'||url.hostname!=='billing.stripe.com')throw new Error('Unexpected billing destination.');location.assign(url.href);
  }));
  root.ivTeams=Object.freeze({refresh:()=>refresh(),viewChanged:view=>{if(view==='teams'||view==='billing')refresh();}});
})(window);
