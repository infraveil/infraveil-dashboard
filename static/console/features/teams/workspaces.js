(async function(){
  'use strict';const {request,element,action,safeNavigate,message}=ivTeamsUI;
  const list=document.getElementById('workspace-list');
  document.getElementById('workspace-signout').addEventListener('click',event=>action(event.currentTarget,async()=>{
    await request('/client/logout',{method:'POST',body:{}});location.assign('/client/login');
  }));
  try{
    const data=await request('/client/account/workspaces');list.replaceChildren();
    if(data.person){
      document.getElementById('workspace-person').textContent='Signed in as '+data.person.username+' · '+data.person.email;
    }
    if(!data.workspaces.length)list.append(element('p','You have no active memberships. Accept an invitation or create a workspace.'));
    for(const row of data.workspaces){
      const link=element('a',null,{class:'teams-card teams-workspace-link',href:'/dashboard?workspace='+encodeURIComponent(row.workspace_id)});
      link.append(element('h2',row.display_name),element('p',(row.experience==='teams'?'Teams':'Normal')+' · '+row.role),element('small',row.workspace_id,{class:'teams-muted'}));list.append(link);
      if(row.has_setup_plan)list.append(element('a','Review planned billing and invitations',{class:'teams-button',href:'/client/setup?workspace='+encodeURIComponent(row.workspace_id)}));
    }
  }catch(error){list.replaceChildren(element('p','Memberships could not be loaded.'));message(error.message,true);}
  finally{list.setAttribute('aria-busy','false');}
  document.getElementById('workspace-create').addEventListener('submit',event=>{
    event.preventDefault();const form=event.currentTarget;
    action(form.querySelector('button'),async()=>{const data=await request('/client/account/workspaces',{method:'POST',protectedAction:true,
      body:{name:form.elements.name.value,experience:form.elements.experience.value,...window.ivCommercial?.read("workspace-admission")}});safeNavigate(data.redirect);});
  });
})();
