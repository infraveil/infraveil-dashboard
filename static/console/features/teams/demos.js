(() => {
  const start=document.querySelector('.ns-intro');
  if (!start) return;
  const back=start.querySelector('#ns-entry-back');
  const progress=document.createElement('p');
  progress.setAttribute('role','status');
  progress.id='ns-entry-progress';
  progress.tabIndex=-1;
  let creating=false;
  let resumeTarget='';
  function show(next) {
    if (creating) return;
    progress.remove();
    for (const group of start.querySelectorAll('[data-choice]')) group.hidden=group.dataset.choice!==next;
    back.hidden=next==='start';
    skip.hidden=next!=='start';
    const heading=start.querySelector('[data-choice]:not([hidden]) h1');
    heading.focus({preventScroll:true});
    const header=document.querySelector('header');
    heading.style.scrollMarginTop=(Math.max(0,header?.getBoundingClientRect().bottom || 0)+16)+'px';
    heading.scrollIntoView?.({block:'start',behavior:'instant'});
  }
  back.onclick=()=>show('start');
  for (const control of start.querySelectorAll('[data-next]'))control.onclick=()=>show(control.dataset.next);
  const skip=start.querySelector('#ns-entry-skip');
  const open=(button,protected_workloads)=>{
    if (creating) return;
    ivTeamsUI.action(button,async()=>{
      creating=true;
      const choices=[...start.querySelectorAll('button')];
      for(const option of choices)option.disabled=true;
      const started=performance.now();
      const report=()=>{
        const seconds=Math.floor((performance.now()-started)/1000);
        progress.textContent='Preparing your sample'+(protected_workloads?' in Protected Workloads':'')+
          '…'+(seconds>=2?' '+seconds+' s':'');
      };
      button.after(progress);
      report();
      progress.focus({preventScroll:true});
      progress.scrollIntoView?.({block:'nearest'});
      const timer=setInterval(report,2000);
      try {
        const result=await ivTeamsUI.request('/client/demos',{method:'POST',body:{experience:'standard',protected_workloads}});
        // Only a confirmed new, synthetic workspace may skip its welcome.
        // Neither the GET nor a caller-controlled URL is a request to create one.
        let target=result.redirect;
        if (button===skip && result.synthetic===true && typeof target==='string' &&
            /^\/dashboard\?workspace=demo-[a-f0-9-]+$/i.test(target)) {
          target+='#explore-sample';
        }
        progress.textContent='Opening your sample…';
        ivTeamsUI.safeNavigate(target);
        resumeTarget=target;
        const resume=document.createElement('button');
        resume.type='button';resume.className='teams-button';
        resume.textContent='Open this sample again';
        resume.onclick=()=>ivTeamsUI.safeNavigate(target);
        setTimeout(()=>{if(creating && resumeTarget===target)progress.append(' ',resume);},10000);
      } catch(error) {
        creating=false;
        for(const option of choices)option.disabled=false;
        const uncertain=['TimeoutError','AbortError','TypeError'].includes(error.name);
        progress.textContent=uncertain?
          'We couldn’t confirm whether the sample opened. Check your connection. Choosing again creates a new sample.':
          'Could not open the sample. '+error.message;
      }finally{clearInterval(timer);}
    });
  };
  skip.onclick=()=>open(skip,false);
  window.addEventListener('pageshow',event=>{
    if(!event.persisted||!resumeTarget)return;
    const target=resumeTarget;
    resumeTarget='';creating=false;
    progress.remove();
    for(const option of start.querySelectorAll('button'))option.disabled=false;
    const link=document.createElement('button');
    link.type='button';link.className='teams-button';link.textContent='Return to your sample';
    link.onclick=()=>ivTeamsUI.safeNavigate(target);
    progress.replaceChildren(link);
    start.querySelector('[data-choice]:not([hidden])').prepend(progress);
  });
  for (const option of start.querySelectorAll('[data-demo-experience]')) {
    option.onclick=()=>open(option,option.dataset.demoProtected==='true');
  }
})();
