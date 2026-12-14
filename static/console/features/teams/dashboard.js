(function(root){
  'use strict';const {request,element,action,message}=ivTeamsUI;
  const $=name=>document.getElementById('teams-'+name);
  let snapshot=null,cursor='',quote=null,inflight=null,pendingBilling=null,billingDirty=false,quoteGeneration=0,readConsent;
  const roleDrafts=new Map(),transferDrafts=new Map();
  function installSections(){
    const bar=$('sections');
    if(!bar || bar.childElementCount)return;
    const groups=[['Overview',['summary']],['Members',['member-management'],'members.read'],
      ['Invitations',['member-controls'],'members.manage'],['Roles',['ownership','roles-disclosure']]];
    const active=groups.filter(([,ids,permission])=>!permission||allowed(permission));
    function select(group){
      for(const [name,ids] of active)for(const id of ids){
        const panel=id==='roles-disclosure'?document.querySelector('.teams-roles-disclosure'):$(id);
        panel?.toggleAttribute('data-group-hidden',name!==group);
      }
      for(const item of bar.children)item.setAttribute('aria-pressed',String(item.textContent===group));
    }
    for(const [name] of active){
      const item=element('button',name,{type:'button'});
      item.onclick=()=>select(name);bar.append(item);
    }
    select('Overview');
  }
  function showSeatImpact() {
    const hint=$('seat-impact'), choice=$('invite-role');
    if (!hint || !choice || !snapshot) return;
    const needsSeat=['admin','operator'].includes(choice.value);
    const free=snapshot.available_operators;
    const known=Number.isSafeInteger(free)&&free>=0;
    const full=known&&needsSeat&&free===0;
    hint.textContent=full ? 'All operator seats are assigned or reserved. Revoke an invitation or choose a free role.' :
      !needsSeat ? 'This role uses no operator seat.' :
      known ? 'Reserves one seat for up to 48 hours. '+(free-1)+' will remain available.' :
      'This invitation reserves one operator seat for up to 48 hours.';
    hint.dataset.full=String(full);
    const send=$('invite-form')?.querySelector('button[type="submit"]');
    if (send) send.disabled=full || snapshot.demo || snapshot.experience!=='teams' || snapshot.entitlement_status!=='active' || !allowed('members.manage');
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
  const post=(path,body)=>request('/client/api/teams/'+path,{method:'POST',body,protectedAction:true});
  const money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  function button(text,work,danger=false){const node=element('button',text,{type:'button',class:'teams-button'+(danger?' danger':'')});node.addEventListener('click',()=>action(node,work));return node;}
  function roleOptions(role){return ['owner','admin','operator','viewer','billing'].filter(x=>x!=='owner'&&(snapshot.role==='owner'||!['admin','billing'].includes(x))).map(x=>element('option',x[0].toUpperCase()+x.slice(1),{value:x,...(x===role?{selected:'selected'}:{})}));}
  function renderMember(member){
    const row=element('tr'),person=element('td'),role=element('td'),controls=element('td');
    person.append(element('strong',member.username),element('div',member.email,{class:'teams-muted'}));
    role.append(element('span',member.role,{class:'teams-badge'}));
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
    }else controls.textContent=member.role==='owner'?'Protected owner':member.user_id===snapshot.actor_id?'You':'Read-only';
    row.append(person,role,controls);return row;
  }
  async function loadMembers(append=false){
    const data=await request('/client/api/teams/members'+(append?'?after='+encodeURIComponent(cursor):''));
    if(!append && $('members').contains(document.activeElement))return;
    if(!append)$('members').replaceChildren();for(const member of data.members)$('members').append(renderMember(member));
    cursor=data.next_cursor;$('more').hidden=!cursor;
  }
  async function renderManagement(){
    if(allowed('members.read'))await loadMembers();
    if(allowed('members.manage')){
      const data=await request('/client/api/teams/invitations');$('invitations').replaceChildren();
      if(!data.invitations.length)$('invitations').append(element('p','No pending invitations.',{class:'teams-muted'}));
      for(const invite of data.invitations){const row=element('div',null,{class:'teams-row'});row.append(element('span',invite.email+' · '+invite.role));
        if(!snapshot.demo)row.append(button('Revoke',async()=>{await post('invitations/'+invite.invite_id+'/revoke',{});await refresh();message('Invitation revoked; its reserved seat is available.');}));$('invitations').append(row);}
    }
    const transfers=await request('/client/api/teams/transfers');$('transfers').replaceChildren();
    for(const transfer of transfers.transfers){const row=element('div',null,{class:'teams-row'});row.append(element('p',(transfer.to_user_id===snapshot.actor_id?'Ownership offered to you':'Awaiting the selected member’s ownership approval')+' · expires '+new Date(transfer.expires_at*1000).toLocaleString()));
      if(transfer.to_user_id===snapshot.actor_id&&!snapshot.demo)row.append(button('Accept ownership',async()=>{await post('transfers/'+transfer.transfer_id+'/accept',{});location.reload();}));$('transfers').append(row);}
  }
  async function doRefresh(){
    snapshot=await request('/client/api/teams/context');
    $('name').textContent=snapshot.display_name;$('role').textContent=snapshot.role==='billing'?'Billing-only':snapshot.role[0].toUpperCase()+snapshot.role.slice(1);$('id').textContent=snapshot.workspace_id;
    const statusLabels={standard:'Single-owner workspace',pending:'Not activated',active:'Active',trialing:'Trial active',past_due:'Payment needs attention',unpaid:'Not paid',canceled:'Subscription ended',demo:'Demo preview'};
    $('experience').textContent=(snapshot.experience==='teams'?'Teams':'Normal')+' · '+(statusLabels[snapshot.entitlement_status]||'Billing review needed');
    $('capacity').textContent=(snapshot.assigned_operators??1)+' / '+snapshot.operator_capacity;
    $('capacity-detail').textContent=(snapshot.reserved_operators||0)+' reserved · '+(snapshot.available_operators??0)+' available';
    $('capacity-conflict').hidden=!snapshot.over_capacity;$('demo-note').hidden=!snapshot.synthetic;
    $('demo-experience').textContent=snapshot.experience==='teams'?'Teams':'Normal';
    $('demo-description').textContent=snapshot.experience==='teams'
      ?'Explore role visibility without sending invitations, charging a card or controlling a real application.'
      :'Review the single-owner Normal experience without taking payment or controlling a real application.';
    $('demo-id').textContent=snapshot.synthetic?snapshot.workspace_id:'';
    $('demo-role-control').hidden=!snapshot.synthetic||snapshot.experience!=='teams';
    $('choose-workspace').href=snapshot.synthetic?'/client/demos':'/client/workspaces';
    $('choose-workspace').textContent=snapshot.synthetic?'Choose another demo':'Choose another workspace';
    $('demo-role').value=snapshot.role;$('leave').hidden=snapshot.role==='owner'||snapshot.demo;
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
    if(allowed('billing.read')){
      pendingBilling=await request('/client/api/teams/billing/status');
      if(typeof refreshBillingOffer==='function')void refreshBillingOffer();
      const protectedAccess=pendingBilling.protected_workloads||{};
      billingForm.elements.protected_workloads.disabled=!protectedAccess.purchase_enabled&&!protectedAccess.available;
      if(!billingDirty&&!billingForm.contains(document.activeElement))billingForm.elements.protected_workloads.value=String(protectedAccess.available===true);
      $('protected-billing-note').textContent=protectedAccess.purchase_enabled?'Optional add-on, separate from hosting. Removing it never stops an existing VM or removes host isolation.':'Protected Workloads purchasing is not enabled yet. The demo is available; no charge can be submitted.';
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
    root.ivWorkspace.applyVisibility();
    await renderManagement();
    installSections();
  }
  function refresh(){if(inflight)return inflight;document.getElementById('view-teams').setAttribute('aria-busy','true');inflight=doRefresh().catch(error=>message(error.message,true)).finally(()=>{inflight=null;document.getElementById('view-teams').setAttribute('aria-busy','false');});return inflight;}
  $('refresh').addEventListener('click',event=>action(event.currentTarget,refresh));
  $('invite-role').addEventListener('change',showSeatImpact);
  $('more').addEventListener('click',event=>action(event.currentTarget,()=>loadMembers(true)));
  $('invite-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;
    const send=form.querySelector('button[type="submit"]');
    if (send.disabled || !snapshot || snapshot.demo || !allowed('members.manage')) return;
    const values={email:form.elements.email.value,role:form.elements.role.value};
    form.elements.role.disabled=true;
    action(send,async()=>{
      const result=await post('invitations',values);
      if (form.elements.email.value===values.email) form.elements.email.value='';
      await refresh();
      message('Invitation queued for '+result.email+'. Delivery is not yet confirmed. No charge was created.');
    }).finally(()=>{
      form.elements.role.disabled=false;
      showSeatImpact();
    });
  });
  $('leave').addEventListener('click',()=>{$('leave-confirm').hidden=!$('leave-confirm').hidden;});
  $('leave-apply').addEventListener('click',event=>action(event.currentTarget,async()=>{await post('leave',{revision:snapshot.membership_revision});location.assign('/client/workspaces');}));
  $('capacity-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;
    action(form.querySelector('button'),async()=>{const generation=quoteGeneration;const result=await request('/client/api/teams/billing/quote',{method:'POST',body:{operators:Number(form.elements.operators.value),experience:form.elements.experience.value,extra_servers:Number(form.elements.extra_servers.value),extra_workloads:Number(form.elements.extra_workloads.value),...(form.elements.protected_workloads.disabled?{}:{protected_workloads:form.elements.protected_workloads.value==='true'})}});
      if(generation!==quoteGeneration){message('Inputs changed while the quote was loading. Review the updated price again.');return;}quote=result;
      $('quote').hidden=false;$('quote-copy').textContent=quote.summary+' Monthly total: '+money(quote.monthly_total_cents)+'. '+quote.payment_summary;
      readConsent=ivTeamsUI.paidConsent($('quote-consent'),quote,$('quote-confirm'));});});
  $('quote-cancel').addEventListener('click',()=>{quote=null;$('quote').hidden=true;});
  $('capacity-form').elements.experience.addEventListener('change',event=>{
    const field=$('capacity-form').elements.operators;field.min=event.target.value==='teams'?3:1;
    field.value=event.target.value==='teams'?Math.max(3,Number(field.value)):1;
    quote=null;$('quote').hidden=true;
  });
  $('capacity-form').addEventListener('input',()=>{billingDirty=true;quoteGeneration+=1;quote=null;$('quote').hidden=true;});
  async function billingResult(result){
    if(result.url){const url=new URL(result.url);if(url.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com','invoice.stripe.com'].includes(url.hostname))throw new Error('Unexpected payment destination.');location.assign(url.href);}
    else{quote=null;billingDirty=false;$('quote').hidden=true;
      if(ivWorkspace.stale){location.reload();return;}
      await refresh();message(result.message||'Billing request recorded. Capacity changes only after provider verification.');}
  }
  async function confirmBilling(quoteId,consent){
    try{await billingResult(await post('billing/confirm',{quote_id:quoteId,...(consent?{consent}:{})}));}
    catch(error){
      if(error.code==='consent_required'){quote=null;$('quote').hidden=true;$('quote-consent').replaceChildren();}
      await refresh();throw error;
    }
  }
  $('quote-confirm').addEventListener('click',event=>action(event.currentTarget,async()=>{
    if(!quote)throw new Error('Review a current quote first.');await confirmBilling(quote.quote_id,readConsent());
  }));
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
  $('demo-role').addEventListener('change',event=>{
    const input=event.currentTarget,role=input.value;
    action(input,async()=>{
      if(!snapshot?.synthetic || snapshot.experience!=='teams')return;
      // A role switch replaces the current permission revision. Finish reads
      // under the old revision before asking the server to make the change.
      const access=root.ivDashboardAccess;
      if(access){
        access.switchingPreview=true;
        await Promise.allSettled([...access.requests.values()].map(entry=>entry.promise));
      }
      try{
        await request('/client/api/teams/demo',{method:'POST',body:{role}});
        root.dispatchEvent(new CustomEvent('infraveil:preview-role-changed'));
        location.reload();
      }catch(error){
        input.value=snapshot.role;
        if(access)access.switchingPreview=false;
        throw error;
      }
    });
  });
  root.ivTeams=Object.freeze({refresh,viewChanged:view=>{if(view==='teams'||view==='billing')refresh();}});
})(window);
