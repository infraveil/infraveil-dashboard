(function(root){
  'use strict';const {request,element,action,message}=ivTeamsUI;
  const $=name=>document.getElementById('teams-'+name);
  let snapshot=null,cursor='',quote=null,inflight=null,pendingBilling=null,billingDirty=false,quoteGeneration=0,readConsent;
  let protectedChoiceChanged=false;
  const roleName=role=>role==='billing'?'Billing-only':role[0].toUpperCase()+role.slice(1);
  let currentSection='Overview',lastRefresh='',switchingRole=false,rosterRead=0,invitationsStale=true,sendingInvitation=false;
  const reads=new Map(),checkedAt=new Map();
  const roleDrafts=new Map(),transferDrafts=new Map();
  function installSections(prior){
    const bar=$('sections');
    if(!bar || bar.childElementCount)return;
    const groups=[['Overview',['summary']],['Members',['member-management'],'members.read'],
      ['Invitations',['member-controls'],'members.manage'],['Roles',['ownership','roles-disclosure']]];
    const active=groups.filter(([,ids,permission])=>!permission||allowed(permission));
    function select(group){
      currentSection=group;
      for(const [name,ids] of groups)for(const id of ids){
        const panel=id==='roles-disclosure'?document.querySelector('.teams-roles-disclosure'):$(id);
        panel?.toggleAttribute('data-group-hidden',name!==group);
      }
      for(const item of bar.children)item.setAttribute('aria-pressed',String(item.textContent===group));
    }
    for(const [name] of active){
      const item=element('button',name,{type:'button'});
      item.onclick=()=>select(name);bar.append(item);
    }
    const next=active.some(([name])=>name===prior)?prior:'Overview';
    select(next);
    if(prior && $('preview-state')){
      $('preview-state').textContent='Previewing '+roleName(snapshot.role)+'. '+(next===prior?next+' restored.':'This role cannot open that section. Showing Overview.');
    }
  }
  function showSeatImpact() {
    const hint=$('seat-impact'), choice=$('invite-role');
    if (!hint || !choice || !snapshot) return;
    const needsSeat=['admin','operator'].includes(choice.value);
    const free=snapshot.available_operators;
    const known=Number.isSafeInteger(free)&&free>=0;
    const full=known&&needsSeat&&free===0;
    hint.textContent=full ? 'All operator seats are assigned or reserved. Viewer uses no seat.' :
      !needsSeat ? 'This role uses no operator seat.' :
      known ? 'Reserves one seat for up to 48 hours. '+(free-1)+' will remain available.' :
      'This invitation reserves one operator seat for up to 48 hours.';
    const restriction=snapshot.demo?(snapshot.synthetic?'Simulation only. Invitations cannot be sent.':'Connected evaluations cannot send invitations.'):
      snapshot.experience!=='teams'?'Invitations require a Teams workspace.':
      snapshot.invitation_term_active!==true?'Invitations require an active Teams subscription.':
      invitationsStale?'Refresh pending invitations before sending a new invitation.':'';
    $('invite-note').textContent=restriction;
    $('invite-note').hidden=!restriction;
    $('invite-form').elements.email.disabled=!!restriction;
    if(restriction)hint.textContent+=' '+restriction;
    hint.dataset.full=String(full);
    const send=$('invite-form')?.querySelector('button[type="submit"]');
    if (send) send.disabled=sendingInvitation || full || !!restriction || !allowed('members.manage');
  }
  function drawOperatorSeats() {
    const bar=$('seat-bar');
    if (!bar) return;
    const assigned=snapshot.assigned_operators, reserved=snapshot.reserved_operators, limit=snapshot.operator_capacity;
    bar.hidden=![assigned,reserved,limit].every(n=>Number.isSafeInteger(n)&&n>=0) || !limit;
    if (bar.hidden) return;
    bar.firstElementChild.style.width=Math.min(100,100*assigned/limit)+'%';
    bar.lastElementChild.style.width=Math.max(0,100*Math.min(reserved,limit-assigned)/limit)+'%';
  }
  const allowed=cap=>root.ivWorkspace.allowed(cap);
  const post=(path,body,onResponse)=>request('/client/api/teams/'+path,{method:'POST',body,protectedAction:true,onResponse});
  const money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  function button(text,work,danger=false){const node=element('button',text,{type:'button',class:'teams-button'+(danger?' danger':'')});node.addEventListener('click',()=>action(node,work));return node;}
  function roleOptions(role){return ['owner','admin','operator','viewer','billing'].filter(x=>x!=='owner'&&(snapshot.role==='owner'||!['admin','billing'].includes(x))).map(x=>element('option',roleName(x),{value:x,...(x===role?{selected:'selected'}:{})}));}
  function renderMember(member){
    const row=element('tr'),person=element('td'),role=element('td'),controls=element('td');
    person.append(element('strong',member.username),element('div',member.email,{class:'teams-muted'}));
    role.append(element('span',roleName(member.role),{class:'teams-badge'}));
    const canEdit=!snapshot.demo && member.user_id!==snapshot.actor_id && member.role!=='owner' &&
      (snapshot.role==='owner'||snapshot.role==='admin'&&!['admin','billing'].includes(member.role));
    if(canEdit){
      const select=element('select',null,{class:'teams-select','aria-label':'New role for '+member.username});select.append(...roleOptions(roleDrafts.get(member.user_id)||member.role));
      select.addEventListener('change',()=>roleDrafts.set(member.user_id,select.value));
      const buttons=element('div',null,{class:'teams-actions'});
      buttons.append(button('Save role',async()=>{await post('members/'+encodeURIComponent(member.user_id)+'/role',{role:select.value,revision:member.revision});roleDrafts.delete(member.user_id);await refresh();message('Role updated. Existing apps were not stopped.');}));
      const confirm=button('Confirm removal',async()=>{await post('members/'+encodeURIComponent(member.user_id)+'/remove',{revision:member.revision});await refresh();message('Member removed from this workspace.');},true);confirm.hidden=true;
      buttons.append(button('Remove',async()=>{confirm.hidden=!confirm.hidden;},true),confirm);
      controls.append(select,buttons);
      if(snapshot.role==='owner'){
        const details=element('details'),summary=element('summary','Transfer ownership to '+member.username);
        const after=element('select',null,{class:'teams-select','aria-label':'Your role after transfer to '+member.username});
        after.append(...roleOptions(transferDrafts.get(member.user_id)||'admin'));
        after.addEventListener('change',()=>transferDrafts.set(member.user_id,after.value));
        const label=element('label','Your role after transfer');label.append(after);
        const section=element('div',null,{class:'teams-form'});
        section.append(label,button('Propose transfer',async()=>{
          await post('transfers',{user_id:member.user_id,former_owner_role:after.value});await refresh();
          message('Ownership proposed. You remain owner until this member independently approves. Your selected former-owner role is '+after.value+'.');
        }));details.append(summary,section);controls.append(details);
      }
    }else controls.textContent=member.role==='owner'?'Protected owner':member.user_id===snapshot.actor_id?'You':snapshot.demo?'Example only':'Read-only';
    row.append(person,role,controls);return row;
  }
  // Label failed reads independently. A successful invitation read cannot
  // freshen a stale roster, and a failed roster cannot hide a billing request.
  const panels={'members':'members','pending invitations':'invitations','ownership transfers':'transfers'};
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
    if(area==='pending invitations'){
      invitationsStale=failed;
      $('invite-role').disabled=sendingInvitation||failed;
      showSeatImpact();
    }
  }
  async function read(area,path){
    const workspace=root.ivWorkspace;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    reads.set(area,{});
    try{
      const data=await request('/client/api/teams/'+path,{signal:controller.signal,onResponse:response=>{
        if(workspace===root.ivWorkspace&&!switchingRole)reads.set(area,{
          status:response.status,reference:root.ivResponseReference?.(response)||''});
      }});
      if(controller.signal.aborted||workspace!==root.ivWorkspace||workspace.stale||switchingRole)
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
      'Use Refresh to retry. Support reference · Team / '+new Date().toISOString(),true);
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
        if(!snapshot.demo&&invite.can_revoke)row.append(button('Revoke',async()=>{await post('invitations/'+invite.invite_id+'/revoke',{});await refresh();message('Invitation revoked. Check the current seat balance.');}));rows.append(row);}
      $('invitations').replaceChildren(rows);
      recordRead('pending invitations',false);
  }
  async function loadTransfers(){
    const transfers=await read('ownership transfers','transfers');
    const rows=document.createDocumentFragment();
    if(!Array.isArray(transfers.transfers)||transfers.transfers.some(item=>!item?.transfer_id||!item.to_user_id||
       !Number.isFinite(item.expires_at)))throw new Error('The transfer list was incomplete.');
    for(const transfer of transfers.transfers){const row=element('div',null,{class:'teams-row'});row.append(element('p',(transfer.to_user_id===snapshot.actor_id?'Ownership offered to you':'Awaiting the selected member’s ownership approval')+' · expires '+new Date(transfer.expires_at*1000).toLocaleString()));
      if(transfer.to_user_id===snapshot.actor_id&&!snapshot.demo)row.append(button('Accept ownership',async()=>{await post('transfers/'+transfer.transfer_id+'/accept',{});location.reload();}));rows.append(row);}
    $('transfers').replaceChildren(rows);
    recordRead('ownership transfers',false);
  }
  function renderContext(current,prior){
    const expected=root.ivWorkspace.context;
    if((current.workspace_id&&current.workspace_id!==root.ivWorkspace.id)||
       (current.revision&&current.revision!==root.ivWorkspace.revision)||
       (expected&&(current.workspace_id!==root.ivWorkspace.id||current.revision!==root.ivWorkspace.revision||
          current.actor_id!==expected.actor_id||current.role!==expected.role||current.experience!==expected.experience||
          !!current.demo!==!!expected.demo||!!current.synthetic!==!!expected.synthetic||
          ![current.assigned_operators,current.reserved_operators,current.available_operators].every(n=>Number.isSafeInteger(n)&&n>=0)))||
       !['owner','admin','operator','viewer','billing'].includes(current.role)||
       !Number.isSafeInteger(current.operator_capacity)||current.operator_capacity<1||!current.display_name)
      throw new Error('Workspace details were incomplete.');
    snapshot=current;
    for(const section of ['invite-form','leave','leave-confirm','demo-role-control'])if($(section))$(section).inert=false;
    $('name').textContent=snapshot.display_name;$('role').textContent=snapshot.role==='billing'?'Billing-only':snapshot.role[0].toUpperCase()+snapshot.role.slice(1);$('id').textContent=snapshot.workspace_id;
    const statusLabels={standard:'Single-owner workspace',pending:'Not activated',active:'Active',trialing:'Trial active',grace:'Payment grace period',canceling:'Cancellation scheduled',past_due:'Payment needs attention',unpaid:'Not paid',canceled:'Subscription ended',demo:'Demo preview'};
    $('experience').textContent=snapshot.demo&&!snapshot.synthetic?'Connected evaluation · Server controls affect your machine':(snapshot.experience==='teams'?'Teams':'Normal')+' · '+(statusLabels[snapshot.entitlement_status]||'Billing review needed');
    $('capacity').textContent=(snapshot.assigned_operators??'—')+' / '+snapshot.operator_capacity;
    $('capacity-detail').textContent=(snapshot.reserved_operators??'—')+' reserved · '+(snapshot.available_operators??'—')+' available';
    $('included-seats').textContent=snapshot.experience==='teams'?
      (snapshot.synthetic?'Sample capacity · 3 included. No paid extras.':
        '3 seats included with Teams · '+Math.max(0,snapshot.operator_capacity-3)+' additional seats.'):
      (snapshot.demo?'This evaluation has one owner.':'Normal includes one owner. Additional roles require Teams.');
    $('capacity-conflict').hidden=!snapshot.over_capacity;
    if($('demo-note')&&$('demo-role-control'))$('demo-note').hidden=$('demo-role-control').hidden=!snapshot.synthetic||snapshot.experience!=='teams';
    $('choose-workspace').hidden=!!snapshot.synthetic;
    $('id').closest('details').hidden=!!snapshot.synthetic;
    if(snapshot.demo&&!snapshot.synthetic){
      $('choose-workspace').href='/client/demos';
      $('choose-workspace').textContent='Explore other demos in a new tab';
      $('choose-workspace').target='_blank';$('choose-workspace').rel='noopener';
    }
    if($('demo-role'))$('demo-role').value=snapshot.role;$('leave').hidden=snapshot.role==='owner'||snapshot.demo;
    $('invite-role').replaceChildren(...roleOptions($('invite-role').value||'operator'));
    const billingForm=$('capacity-form');
    if(!billingDirty && !billingForm.contains(document.activeElement)){
      billingForm.elements.experience.value=snapshot.experience;billingForm.elements.operators.value=snapshot.operator_capacity;
      billingForm.elements.operators.min=snapshot.experience==='teams'?3:1;
      billingForm.elements.extra_servers.value=snapshot.extra_servers||0;billingForm.elements.extra_workloads.value=snapshot.extra_workloads||0;
    }
    drawOperatorSeats();
    showSeatImpact();
    $('capacity-form').hidden=!allowed('billing.purchase')||snapshot.demo;
    $('billing-portal').disabled=snapshot.demo;
    installSections(prior);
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
      const selector=billingForm.elements.protected_workloads;
      selector.disabled=!canChooseExtra;
      if($('protected-option'))$('protected-option').hidden=!canChooseExtra;
      if(!canChooseExtra)protectedChoiceChanged=false;
      if(!protectedChoiceChanged)selector.value=String(extraProtected);
      $('protected-billing-note').textContent='Normal and Teams each include four protected workloads on compatible servers. '+
        (extraProtected?'Your subscription also covers four additional workloads.':'Hosting and host setup are separate.');
      $('pending-billing').hidden=!pendingBilling.pending_change;
      $('pending-billing-copy').textContent=pendingBilling.pending_change?.state==='submitting'
        ?'A previous request needs provider reconciliation. Resume that same request; do not create another purchase.'
        :'A billing change is awaiting payment or reconciliation. Existing apps are unchanged.';
      const pendingTrial=Boolean(pendingBilling.trial_attempt_id);
      if(pendingTrial)$('pending-billing-copy').textContent='Check Stripe and cancel any unfinished trial checkout before closing this workspace. If checkout has completed, use Manage billing to cancel the subscription.';
      $('billing-resume').hidden=pendingTrial;
      $('billing-cancel-checkout').hidden=!pendingBilling.unfinished_checkout_id&&!pendingTrial;
      $('billing-cancel-checkout').textContent=pendingTrial?'Resolve trial checkout':'Cancel unfinished Checkout';
  }
  async function doRefresh(workspace,current,prior){
    const obsolete=()=>workspace!==root.ivWorkspace||workspace.stale||workspace.checkingAccess||switchingRole;
    try{
      const value=current||await read('workspace details','context');
      if(obsolete())return;
      renderContext(value,prior);
    }catch{
      if(obsolete())return;
      if(!snapshot)for(const field of ['role','experience','capacity'])$(field).textContent='Unavailable';
      for(const area of Object.keys(panels))recordRead(area,true);
      for(const section of ['invite-form','capacity-form','quote','pending-billing','leave','leave-confirm','demo-role-control'])if($(section))$(section).inert=true;
      reportFailures(['workspace details']);return;
    }
    const work=[];
    if(allowed('members.read'))work.push(['members',loadMembers]);
    if(allowed('members.manage'))work.push(['pending invitations',loadInvitations]);
    work.push(['ownership transfers',loadTransfers]);
    if(allowed('billing.read')&&!snapshot.demo)work.push(['billing status',loadBilling]);
    const results=await Promise.allSettled(work.map(([,load])=>load()));
    if(obsolete())return;
    const failures=work.filter((_,i)=>results[i].status==='rejected').map(([area])=>area);
    for(const area of failures)recordRead(area,true);
    for(const section of ['capacity-form','quote','pending-billing'])$(section).inert=failures.includes('billing status');
    if(failures.length){reportFailures(failures);return;}
    lastRefresh=new Date().toLocaleString();
    if($('message').dataset.error==='true')message('Updated '+lastRefresh+'.');
  }
  function refresh(current,prior){
    if(inflight)return inflight;
    if(switchingRole||root.ivWorkspace.stale||root.ivWorkspace.checkingAccess)return Promise.resolve();
    const view=document.getElementById('view-teams');
    view.setAttribute('aria-busy','true');
    const task=doRefresh(root.ivWorkspace,current,prior).finally(()=>{
      if(task===inflight){inflight=null;view.setAttribute('aria-busy','false');}
    });
    inflight=task;
    return inflight;
  }
  $('refresh').addEventListener('click',event=>action(event.currentTarget,refresh));
  $('invite-role').addEventListener('change',showSeatImpact);
  $('more').addEventListener('click',event=>action(event.currentTarget,async()=>{
    try{await loadMembers(true);}catch{if(!root.ivWorkspace.stale&&!switchingRole)reportFailures(['members']);}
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
  $('invite-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;
    const send=form.querySelector('button[type="submit"]');
    if (send.disabled || sendingInvitation || invitationsStale || !snapshot || snapshot.demo || !allowed('members.manage')) return;
    const values={email:form.elements.email.value,role:form.elements.role.value};
    sendingInvitation=true;
    form.elements.role.disabled=true;
    action(send,async()=>{
      const result=await post('invitations',values);
      if (form.elements.email.value===values.email) form.elements.email.value='';
      await refresh();
      message('Invitation queued for '+result.email+'. Delivery is not yet confirmed. No charge was created.');
    }).finally(()=>{
      sendingInvitation=false;
      form.elements.role.disabled=invitationsStale;
      showSeatImpact();
      revealFormResult(send,$('message'));
    });
  });
  $('leave').addEventListener('click',()=>{$('leave-confirm').hidden=!$('leave-confirm').hidden;});
  $('leave-apply').addEventListener('click',event=>action(event.currentTarget,async()=>{await post('leave',{revision:snapshot.membership_revision});location.assign('/client/workspaces');}));
  $('capacity-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;
    action(form.querySelector('button'),async()=>{
      const generation=quoteGeneration;
      const body={operators:Number(form.elements.operators.value),experience:form.elements.experience.value,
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
  $('quote-cancel').addEventListener('click',()=>{
    quote=null;$('quote').hidden=true;
    if(document.body?.classList?.contains('iv-signed'))
      $('capacity-form').querySelector('button[type=submit]')?.focus();
  });
  $('capacity-form').elements.experience.addEventListener('change',event=>{
    const field=$('capacity-form').elements.operators;field.min=event.target.value==='teams'?3:1;
    field.value=event.target.value==='teams'?Math.max(3,Number(field.value)):1;
    quote=null;$('quote').hidden=true;
  });
  $('capacity-form').addEventListener('input',event=>{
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
  $('quote-confirm').addEventListener('click',event=>{
    const button=event.currentTarget;
    return action(button,async()=>{
      if(!quote)throw new Error('Review a current quote first.');
      await confirmBilling(quote.quote_id,readConsent());
    }).finally(()=>{if(!quote || $('quote').hidden)button.disabled=true;});
  });
  $('billing-resume').addEventListener('click',event=>action(event.currentTarget,async()=>{
    if(!pendingBilling?.pending_change)throw new Error('Refresh billing before continuing.');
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
  document.getElementById('demo-role-shortcut')?.addEventListener('click',async()=>{
    if(root.ivWorkspace.stale)return;
    root.switchView('teams');await refresh();$('demo-role').focus();
  });
  $('demo-role')?.addEventListener('change',async event=>{
    const input=event.currentTarget,role=input.value,workspace=root.ivWorkspace;
    if(switchingRole||workspace.stale||workspace.checkingAccess||!workspace.switchPreviewRole||
        !snapshot?.synthetic||snapshot.experience!=='teams'||role===snapshot.role)return;
    const prior=currentSection,view=document.getElementById('view-teams');
    const locked=[];
    // Keep the shell and the progress announcement in place. Old navigation
    // and actions stay out of the tab order until the new scope is verified.
    for(let path=$('demo-note');path&&path!==document.body;path=path.parentElement){
      for(const node of path.parentElement.children){
        if(node!==path&&!node.inert&&node.id!=='workspace-scope-alert'){
          node.inert=true;locked.push(node);
        }
      }
    }
    switchingRole=true;input.disabled=true;
    view.setAttribute('data-changing-role','');
    $('preview-state').textContent='Checking '+roleName(role)+' access…';
    inflight=null;rosterRead++;lastRefresh='';
    reads.clear();checkedAt.clear();roleDrafts.clear();transferDrafts.clear();
    $('members').replaceChildren();$('invitations').replaceChildren();$('transfers').replaceChildren();
    $('more').hidden=true;cursor='';invitationsStale=true;
    view.querySelectorAll('.teams-read-state').forEach(node=>node.remove());
    $('sections').replaceChildren();
    $('invite-form').reset();
    message('');
    try{
      const next=await workspace.switchPreviewRole(role);
      switchingRole=false;
      const shortcut=document.getElementById('demo-role-shortcut');
      if(shortcut)shortcut.textContent=roleName(next.role)+' · Change role';
      // The verified account response already contains a current projection.
      // Section reads can complete independently without holding focus hostage.
      void refresh(next,prior);
    }catch{
      if(!root.ivWorkspace.stale){
        input.value=snapshot.role;
        $('preview-state').textContent='Access could not be checked. Refresh Team to try again.';
        switchingRole=false;void refresh();
      }
    }finally{
      view.removeAttribute('data-changing-role');
      if(!root.ivWorkspace.stale){
        for(const node of locked)node.inert=false;
        input.disabled=false;input.focus({preventScroll:true});input.scrollIntoView({block:'nearest'});
      }
    }
  });
  root.ivTeams=Object.freeze({refresh:()=>refresh(),viewChanged:view=>{if(view==='teams'||view==='billing')refresh();}});
})(window);
