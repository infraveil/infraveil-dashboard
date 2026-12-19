(() => {
  const start=document.querySelector('.ns-intro');
  if (!start) return;
  const back=start.querySelector('#ns-entry-back');
  const progress=document.createElement('p');
  progress.setAttribute('role','status');
  progress.id='ns-entry-progress';
  progress.tabIndex=-1;
  let step='start',creating=false;
  function show(next) {
    if (creating) return;
    progress.remove();
    step=next;
    for (const group of start.querySelectorAll('[data-choice]')) group.hidden=group.dataset.choice!==next;
    back.hidden=step==='start';
    const heading=start.querySelector('[data-choice]:not([hidden]) h1');
    heading.focus({preventScroll:true});
    const header=document.querySelector('header');
    heading.style.scrollMarginTop=(Math.max(0,header?.getBoundingClientRect().bottom || 0)+16)+'px';
    heading.scrollIntoView?.({block:'start',behavior:'instant'});
  }
  back.onclick=()=>show(step==='mode'?'start':'mode');
  for (const control of start.querySelectorAll('[data-next]'))control.onclick=()=>show(control.dataset.next);
  const skip=start.querySelector('#ns-entry-skip');
  const open=(button,experience,protected_workloads)=>{
    if (creating) return;
    ivTeamsUI.action(button,async()=>{
      creating=true;
      const choices=[...start.querySelectorAll('button')];
      for(const option of choices)option.disabled=true;
      const label=experience==='teams'?'Teams':'Normal';
      const started=performance.now();
      const report=()=>{
        progress.textContent='Preparing the '+label+' sample'+(protected_workloads?' in Protected Workloads':'')+
          '… '+Math.floor((performance.now()-started)/1000)+' s';
      };
      button.after(progress);
      report();
      progress.focus({preventScroll:true});
      progress.scrollIntoView?.({block:'nearest'});
      const timer=setInterval(report,2000);
      try {
        const result=await ivTeamsUI.request('/client/demos',{method:'POST',body:{experience,protected_workloads}});
        progress.textContent='Opening your '+label+' sample…';
        ivTeamsUI.safeNavigate(result.redirect);
        const resume=document.createElement('button');
        resume.type='button';resume.className='teams-button';
        resume.textContent='Open this sample again';
        resume.onclick=()=>ivTeamsUI.safeNavigate(result.redirect);
        setTimeout(()=>{if(creating)progress.append(' ',resume);},10000);
      } catch(error) {
        creating=false;
        for(const option of choices)option.disabled=false;
        progress.textContent=error.name==='TimeoutError'||error.name==='AbortError'||error.name==='TypeError'?
          'We could not confirm whether the sample opened. Check your connection. Choose a preview again to start a new sample.':
          'Could not open the sample. '+error.message;
      }finally{clearInterval(timer);}
    });
  };
  skip.onclick=()=>open(skip,'standard',false);
  for (const option of start.querySelectorAll('[data-demo-experience]')) {
    option.onclick=()=>open(option,option.dataset.demoExperience,option.dataset.demoProtected==='true');
  }
})();
