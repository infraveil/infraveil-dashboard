document.querySelectorAll('[data-demo-experience]').forEach(button=>button.addEventListener('click',()=>ivTeamsUI.action(button,async()=>{
    const result=await ivTeamsUI.request('/client/demos',{method:'POST',body:{experience:button.dataset.demoExperience,protected_workloads:button.dataset.demoProtected==='true'}});
  ivTeamsUI.safeNavigate(result.redirect);
})));
