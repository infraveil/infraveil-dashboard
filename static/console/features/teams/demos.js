(() => {
  const start=document.querySelector('.ns-intro');
  if (!start) return;
  const back=start.querySelector('#ns-entry-back');
  let step='start',creating=false;
  function show(next) {
    if (creating) return;
    step=next;
    for (const group of start.querySelectorAll('[data-choice]')) group.hidden=group.dataset.choice!==next;
    back.hidden=step==='start';
    start.querySelector('[data-choice]:not([hidden]) h1').focus();
  }
  back.onclick=()=>show(step==='mode'?'start':'mode');
  for (const control of start.querySelectorAll('[data-next]'))control.onclick=()=>show(control.dataset.next);
  const skip=start.querySelector('#ns-entry-skip');
  const open=(button,experience,protected_workloads)=>{
    if (creating) return;
    ivTeamsUI.action(button,async()=>{
      creating=true;
      try {
        const result=await ivTeamsUI.request('/client/demos',{method:'POST',body:{experience,protected_workloads}});
        ivTeamsUI.safeNavigate(result.redirect);
      } catch(error) { creating=false;throw error; }
    });
  };
  skip.onclick=()=>open(skip,'standard',false);
  for (const option of start.querySelectorAll('[data-demo-experience]')) {
    option.onclick=()=>open(option,option.dataset.demoExperience,option.dataset.demoProtected==='true');
  }
})();
