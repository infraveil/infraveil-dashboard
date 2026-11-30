(function(){
  'use strict';const {request,passkeys,action,safeNavigate,message}=ivTeamsUI;
  // Keep the bearer capability out of HTTP paths, referrers and localStorage.
  const token=location.hash.slice(1);history.replaceState(null,'',location.pathname);
  let username='',credential='';
  const $=id=>document.getElementById('invitation-'+id);
  async function registerFirstPasskey(){
    const enrolled=await passkeys.register({name:'Personal passkey'});credential=enrolled.credential_id;
    $('recovery').hidden=true;$('enroll').hidden=true;$('actions').hidden=true;$('verify').hidden=false;
    message('Passkey created. Verify it once to join this workspace.');
  }
  async function inspect(){
    const data=await request('/client/invitations/inspect',{method:'POST',body:{token}});
    $('name').textContent=data.invitation.workspace_name || data.invitation.display_name;
    $('detail').textContent='Invited as '+data.invitation.role+' for '+data.invitation.email+'. Expires '+new Date(data.invitation.expires_at*1000).toLocaleString()+'.';
    $('actions').hidden=false;$('accept').hidden=!data.person;$('login').hidden=!!data.person;$('enroll').hidden=!!data.person;
  }
  $('accept').addEventListener('click',event=>action(event.currentTarget,async()=>{
    const data=await request('/client/account/invitations/accept',{method:'POST',protectedAction:true,body:{token,...window.ivCommercial?.read("invitation-admission")}});safeNavigate(data.redirect);
  }));
  $('login').addEventListener('click',event=>action(event.currentTarget,async()=>{await passkeys.login();await inspect();}));
  $('enroll').addEventListener('submit',event=>{
    event.preventDefault();const form=event.currentTarget;
    action(form.querySelector('button'),async()=>{
      const data=await request('/client/invitations/enroll',{method:'POST',body:{token,username:form.elements.username.value,...window.ivCommercial?.read("invitation-admission")}});
      username=data.username;
      // Initial authority is bound to this claimed contact and browser, not to
      // an arbitrary workspace selected by the invite sender.
      if (data.recovery_saved) await registerFirstPasskey();
      else {
        if (typeof data.recovery_code!=='string' || data.recovery_code.length<40) throw new Error('A recovery code was not provided. Restart invitation setup.');
        $('recovery-code').textContent=data.recovery_code;$('recovery-entry').value='';
        $('enroll').hidden=true;$('actions').hidden=true;$('recovery').hidden=false;
        $('recovery-heading').focus();
      }
    });
  });
  $('recovery-confirm').addEventListener('click',event=>action(event.currentTarget,async()=>{
    const code=$('recovery-entry').value.trim();
    if(!code)throw new Error('Enter the code you saved.');
    const result=await request('/client/auth/recovery-code/confirm',{method:'POST',body:{code}});
    if(!result.saved)throw new Error('Recovery code confirmation failed.');
    $('recovery-code').textContent='';$('recovery-entry').value='';
    await registerFirstPasskey();
  }));
  $('verify').addEventListener('click',event=>action(event.currentTarget,async()=>{
    const result=await passkeys.login(username,credential);safeNavigate(result.redirect || '/client/workspaces');
  }));
  inspect().catch(error=>{$('detail').textContent='This invitation cannot currently be used.';message(error.message,true);});
})();
