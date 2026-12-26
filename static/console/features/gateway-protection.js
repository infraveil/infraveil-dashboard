/* Scoped, read-only investigation; choosing a contributor changes inspection focus. */
(() => {
  "use strict";
  const get = id => document.getElementById("ga-"+id);
  const root=document.getElementById("gateway-assessment");
  if(!root)return;
  const summaries=[...document.querySelectorAll("[data-gateway-assessment-link]")];
  const num=n=>Number(n).toLocaleString();
  const time=s=>new Date(s*1000).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const count=(n,singular,plural=singular+"s")=>num(n)+" "+(n===1?singular:plural);
  const set=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
  const el=(tag,s)=>{const n=document.createElement(tag);if(s)n.textContent=s;return n;};
  let view="",page=1,family="signals",historical=null,active,version=0,searchTimer,poll,selectedMinute=null,last=null,signature="",stopped=false;
  const eligible=()=>!stopped && !document.hidden && !window.ivDashboardAccess?.switchingPreview && window.ivWorkspace?.allowed("logs.read") &&
    (view==="security" || summaries.some(s=>s.closest(".view-section")?.id==="view-"+view));
  function clear(){
    clearTimeout(expiryTimer);last=null;signature="";selectedMinute=null;
    const impact=document.getElementById("rate-impact");if(impact)impact.hidden=true;
    const scope=window.getFleetScope?.()||{};
    set(get("scope"),scope.kind==="fleet"?"Entire workspace":scope.label||"Selected scope");
    get("earlier").disabled=true;
    get("later").hidden=get("latest").hidden=true;
    for(const key of ["coverage","point","baseline","contributors","timeline","findings"])get(key).replaceChildren();
    const wire=document.getElementById("waf-rollout");
    if(wire)wire.textContent="Gateway reports for this scope are unconfirmed.";
    get("results").hidden=true;get("status").textContent="Waiting for gateway reports.";
    for(const s of summaries)s.hidden=true;
  }
  let rolloutAt=0, expiryTimer;
  function describeRollout(){
    clearTimeout(expiryTimer);
    const wire=document.getElementById("waf-rollout");
    if(!wire)return;
    const r=last?.policy_rollout, scope=window.getFleetScope?.()||{};
    if(!r || !Number.isInteger(r.unknown))return set(wire,"Gateway version and policy adoption are unconfirmed.");
    const stamp=last.synthetic?"Sample · ":"";
    if(scope.kind==="agent"){
      const saved=document.getElementById("sec-scope-select")?.value;
      const name=scope.label||"Selected workload";
      const prefix=stamp+name+" · ";
      if(r.stale)return set(wire,prefix+"Stale gateway report. Current protection is unconfirmed.");
      if(r.unreported||!r.focused||r.focused.id!==scope.id)return set(wire,prefix+"No fresh gateway report. Current protection is unconfirmed.");
      const remaining=(90-r.focused.age)*1000-(performance.now()-rolloutAt);
      if(!(remaining>0))return set(wire,prefix+"Stale gateway report. Current protection is unconfirmed.");
      expiryTimer=setTimeout(describeRollout,Math.ceil(remaining)+1);
      const version=r.older?"Earlier gateway engine. ":r.current?"Gateway engine v1. ":"Gateway version unknown. ";
      const rev=document.getElementById("sec-waf-revision")?.textContent;
      const state=saved!==scope.id||!/^[a-f0-9]{64}$/.test(rev||"")?"Saved revision unavailable.":
        !r.focused.revision?"Firewall revision not reported.":
        r.focused.revision===rev?"Gateway reports the saved firewall revision.":"Gateway reports a different firewall revision.";
      return set(wire,prefix+version+state+" Reported at "+time(r.focused.reported_at)+".");
    }
    set(wire,stamp+"Gateway reports · "+num(r.current)+" current, "+num(r.older)+" earlier, "+num(r.unknown)+" unknown version, "+
      num(r.stale)+" stale, "+num(r.unreported-r.stale)+" unavailable. Workspace firewall · "+num(r.matching)+" matched, "+
      num(r.different)+" different, "+num(r.revision_unknown)+" unconfirmed, "+num(r.separate)+" separately configured.");
  }
  window.ivGatewayRollout=describeRollout;
  function inspect(data){
    const scope=window.getFleetScope?.()||{};
    describeRollout();
    set(get("scope"),(scope.kind==="fleet"?"Entire workspace":scope.label||"Selected scope")+" · "+new Date(data.start*1000).toLocaleDateString()+" · "+time(data.start)+"–"+time(data.end)+" "+Intl.DateTimeFormat().resolvedOptions().timeZone+(data.synthetic?" · Synthetic preview":""));
    get("earlier").disabled=data.end-300 < data.latest-3300;
    get("later").hidden=get("latest").hidden=historical===null;
    set(get("status"),data.workloads ? count(data.requests,"completed request")+" · "+num(data.signals)+" with policy signals · at least "+count(data.source_floor,"observed client address","observed client addresses") :
      "No gateway-minute reports in this scope. A reporting agent and a completed minute are required. Retained traffic and events are shown separately.");
    if(data.workloads && data.requests===0 && data.signals===0)
      set(get("status"),"No requests in the received gateway reports for these five minutes.");
    get("results").hidden=!data.workloads;
    if(!data.workloads){
      selectedMinute=null;
      for(const key of ["coverage","point","baseline","contributors","timeline","findings"])get(key).replaceChildren();
      signature="";
      return;
    }
    const idle=data.requests===0&&data.signals===0&&data.score===0;
    const score=get("score");set(score,idle?"No traffic":data.score===null?"Waiting for reports":num(data.score)+" / 100");
    const meter=get("meter");meter.hidden=idle||data.score===null;meter.value=data.score||0;
    if(data.requests>0 && data.requests<30)set(get("status"),get("status").textContent+" · Small sample");
    set(get("coverage"),count(data.complete,"workload")+" reported all five minutes. "+num(data.enrolled)+" in scope.");
    const timeline=get("timeline");
    const max=Math.max(1,...data.minutes.map(m=>m.requests||0));
    for(const [index,m] of data.minutes.entries()){
      let button=timeline.children[index];
      if(!button){
        button=el("button");button.type="button";button.append(el("i"),el("span"));
        button.onclick=()=>{selectedMinute=Number(button.dataset.minute);if(last)drawPoint(last);};timeline.append(button);
      }
      button.dataset.minute=m.minute;button.dataset.missing=m.requests===null;
      button.firstChild.style.setProperty("--volume",Math.max(2,(m.requests||0)/max*100)+"%");
      const label=time(m.minute)+" · "+(m.requests===null?"No report":count(m.requests,"request")+", "+num(m.signals)+" signaled");
      button.setAttribute("aria-label",label);set(button.lastChild,time(m.minute));
    }
    const focused=document.activeElement;
    if(timeline.contains(focused) && focused.dataset.minute)
      selectedMinute=Number(focused.dataset.minute);
    drawPoint(data);
    const findings=get("findings");findings.replaceChildren();
    for(const item of data.findings){const row=el("article");row.append(el("strong",findingTitle(item,data)),el("span",!data.cohort&&['distributed-pressure','traffic-surge'].includes(item.id)?"Too few comparable reports to confirm an increase.":item.detail));findings.append(row);}
    if(!data.findings.length)findings.append(el("p",data.requests<30?"Limited evidence in this window.":"No correlated pressure finding in the received window."));
    const drivers=get("drivers");drivers.replaceChildren();
    for(const driver of data.drivers){
      const row=el("div");row.append(el("span",driver.label),el("strong",driver.points+" points"));drivers.append(row);
    }
    const baseline=data.cohort?count(data.cohort,"comparable workload")+" · "+num(Math.round(data.current_rpm))+" requests/min now · "+num(Math.round(data.baseline_rpm))+" requests/min in the preceding hour.":"No traffic baseline yet. The same gateways must report five full minutes and the preceding hour. The 5xx rule uses this window alone.";
    set(get("baseline"),baseline);
    const familyBox=get("families"), choices=[{id:"signals",label:"All signals",requests:data.signals},...data.families,
      {id:"hotspot",label:"Traffic hotspots",requests:data.hotspot_workloads}];
    for(const [index,item] of choices.entries()){
      let b=familyBox.children[index];
      if(!b){b=el("button");b.type="button";b.onclick=()=>{family=b.dataset.family;page=1;refresh();};familyBox.append(b);}
      b.dataset.family=item.id;set(b,item.label+" · "+(item.id==="hotspot"?count(item.requests,"workload"):num(item.requests)));b.setAttribute("aria-pressed",String(family===item.id));
    }
    set(get("rules"),data.shared_rules.length?"Shared rules · "+data.shared_rules.slice(0,4).map(r=>r.id+" ("+count(r.workloads,"workload")+")").join(" · "):"");
    const list=get("contributors"),key=JSON.stringify([family,data.contributors]);
    if(signature!==key){
      const focused=document.activeElement?.closest("[data-ga-id]")?.dataset.gaId;
      const fragment=document.createDocumentFragment();
      for(const r of data.contributors){
        const li=el("li"),item=el(r.current?"button":"span",r.name);
        if(r.current){item.type="button";item.dataset.gaId=r.id;item.onclick=()=>window.ivDesk.openScope("agent",r.id,r.name,r.current_host??r.host,"security");}
        const host=el("span",r.host_name||"Host unconfirmed"),bar=el("meter");
        const metric={signals:"requests with policy signals",hotspot:"requests in hotspot minutes",waf:"requests with firewall activity",
          rate:"requests with rate-policy pressure",decoy:"requests with decoy hits",scored:"requests with rule points"}[family];
        bar.min=0;bar.max=Math.max(1,r.requests);bar.value=r.selected_count;bar.setAttribute("aria-label",r.name+" "+metric);
        bar.setAttribute("aria-valuetext",num(r.selected_count)+" of "+count(r.requests,"request"));
        bar.hidden=r.requests===0;
        li.append(item,host,bar,el("small",r.requests?num(r.selected_count)+" / "+num(r.requests)+" · "+(family==="signals"?"signaled":family==="hotspot"?"hotspot":"matched")+" / completed":"No traffic"));fragment.append(li);
      }
      list.replaceChildren(fragment);signature=key;
      if(focused)[...list.querySelectorAll("button")].find(b=>b.dataset.gaId===focused)?.focus({preventScroll:true});
    }
    page=data.page;get("prev").disabled=page<=1;get("next").disabled=page>=data.pages;
    get("prev").parentElement.hidden=data.pages<=1;
    get("search").closest("label").hidden=data.enrolled===1&&!get("search").value&&!data.matches;
    get("families").hidden=data.requests===0&&family==="signals";
    set(get("page"),data.matches?count(data.matches,"workload")+" · page "+page+" of "+data.pages:"No matching workload");
  }
  // A 5xx finding uses a fixed share of requests, independent of the hourly baseline.
  function rateImpact(data,query){
    const target=document.getElementById("rate-impact"),scope=window.getFleetScope?.();
    if(!target)return;
    target.hidden=true;
    const editor=document.getElementById("sec-scope-select")?.value;
    if(!scope||!window.ivWorkspace?.allowed("logs.read")||!window.ivWorkspace?.allowed("security.manage")||
      (scope.kind==="agent" ? !scope.id||scope.id!==editor||query.get("scope_id")!==scope.id||query.get("scope_kind")!=="agent":
        scope.kind!=="fleet"||editor!=="global"||!["fleet",null].includes(query.get("scope_kind"))))return;
    if(!Array.isArray(data.minutes)||data.minutes.length!==5||!Number.isFinite(data.start)||data.end-data.start!==300)return;
    const observed=data.minutes.filter((m,i)=>m.minute===data.start+i*60&&Number.isSafeInteger(m.limited)&&m.limited>=0&&Number.isSafeInteger(m.requests)&&m.requests>=m.limited);
    const limited=observed.reduce((n,m)=>n+m.limited,0);
    const volume=observed.reduce((n,m)=>n+m.requests,0);
    const coverage=observed.length<5||data.complete<data.enrolled?" · Partial reports":"";
    set(target,(data.synthetic?"Simulated · ":"")+time(data.start)+"–"+time(data.end)+" · "+
      (scope.kind==="agent"?scope.label||"This app":"All apps")+" · "+
      (observed.length?num(limited)+" of "+num(volume)+" requests limited across all gateway rules"+coverage:"No traffic reports"));
    target.hidden=false;
  }
  function findingTitle(item,data){
    if(item.id==='service-errors')return '5xx responses · at least 5% of requests'
    if(!data.cohort&&['distributed-pressure','traffic-surge'].includes(item.id))return 'Traffic signals · no baseline'
    return item.title
  }
  function drawPoint(data){
    const m=data.minutes.find(item=>item.minute===selectedMinute)||data.minutes[data.minutes.length-1];
    selectedMinute=m.minute;
    for(const b of get("timeline").children)b.setAttribute("aria-pressed",String(Number(b.dataset.minute)===m.minute));
    set(get("point"),time(m.minute)+" · "+(m.requests===null?"No report for this minute":num(m.requests)+" completed · "+num(m.limited)+" throttled · "+num(m.failed)+" returned 5xx"));
  }
  async function refresh(){
    if(!eligible())return;
    const seq=++version,requestedAt=performance.now();active?.abort();active=new AbortController();
    const query=window.ivDesk.sourceParams(view);query.set("page",String(page));query.set("q",view==="security"?get("search").value.trim():"");
    if(view==="security"){query.set("family",family);if(historical!==null)query.set("end",historical);}
    try{
      const response=await fetch("/client/api/security/assessment?"+query,{cache:"no-store",signal:active.signal});
      if(!response.ok)throw Error();
      const data=await response.json();if(seq!==version||!eligible())return;
      last=data;rolloutAt=requestedAt;
      if(view==="security"){inspect(data);rateImpact(data,query);}
      for(const box of summaries){
        const relevant=box.closest(".view-section")?.id==="view-"+view;
        box.hidden=!relevant || !window.ivWorkspace.canView("security") || !data.findings.length;
        if(!box.hidden)set(box.querySelector("p"),(data.synthetic?"Separate sample · ":"")+time(data.start)+"–"+time(data.end)+" · "+data.findings.map(f=>findingTitle(f,data)).join(" · ")+" · priority "+data.score+" / 100"+(!data.cohort?" · No hourly baseline":""));
      }
    }catch(e){
      if(seq!==version||e.name==="AbortError")return;
      clear();set(get("status"),"Current gateway assessment unavailable. Refresh to retry.");
    }
  }
  function change(next){
    view=next;clearInterval(poll);version++;active?.abort();
    if(!eligible())return;
    refresh();
    poll=setInterval(()=>{if(eligible())refresh();},30000);
  }
  for(const s of summaries)s.querySelector("button").onclick=()=>{
    historical=null;page=1;family="signals";selectedMinute=null;get("search").value="";
    window.switchView("security");
    const section=document.getElementById("view-security");
    if(!document.body.classList.contains("iv-signed") || !section?.classList.contains("active") ||
       !window.ivWorkspace?.canView("security") || window.ivWorkspace.stale) return;
    const tab=document.getElementById("sec-tab-overview");
    if(!tab || tab.disabled) return;
    if(!tab.classList.contains("active")) tab.click();
    const heading=get("heading");
    if(heading && heading.getClientRects().length){
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:"center",behavior:"instant"});
    }
  };
  get("refresh").onclick=refresh;
  function windowAt(end){historical=end;page=1;selectedMinute=null;refresh();}
  get("earlier").onclick=()=>{if(last)windowAt(last.end-300);};
  get("later").onclick=()=>{if(last)windowAt(last.end+300>=last.latest?null:last.end+300);};
  get("latest").onclick=()=>windowAt(null);
  get("prev").onclick=()=>{if(page>1){page--;refresh();}};
  get("next").onclick=()=>{if(last && page<last.pages){page++;refresh();}};
  get("search").addEventListener("input",()=>{
    clearTimeout(searchTimer);active?.abort();version++;page=1;searchTimer=setTimeout(refresh,180);
  });
  window.addEventListener("iv:fleet-scope-change",()=>{page=1;family="signals";get("search").value="";clear();change(view);});
  window.addEventListener("infraveil:preview-role-changing",()=>{
    historical=null;page=1;family="signals";clearTimeout(searchTimer);
    get("search").value="";clear();change("");
  });
  document.addEventListener("visibilitychange",()=>change(view));
  for(const event of ["infraveil:access-paused","infraveil:workspace-stale","infraveil:session-expired"])window.addEventListener(event,()=>{stopped=true;clear();change("");});
  window.addEventListener("infraveil:access-resumed",()=>{
    if(window.ivWorkspace?.stale||window.ivDashboardAccess?.paused)return;
    stopped=false;
    change(document.querySelector(".view-section.active")?.id.slice(5)||"");
  });
  window.ivGatewayAssessment={viewChanged:change};
  change(document.querySelector(".view-section.active")?.id.slice(5)||"");
})();

/* Search the authorized server-side inventory; only an explicit selection edits a draft. */
window.ivProtectionInventory = (() => {
  const mounted=new WeakMap();
  function mount(root,opts){
    if(!root)return;
    const prior=mounted.get(root);
    if(prior?.key===opts.key){prior.options=opts;prior.paint();return;}
    prior?.cancel();
    const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
    const btn=(text,fn)=>{const b=el("button",text);b.type="button";b.className="iv-button";b.onclick=fn;return b;};
    const id=r=>opts.kind==="hosts"?r.host_id:r.agent_id;
    let page=1,pages=1,rows=[],count=0,sequence=0,controller,timer,allSelected=false,busy=false,reading=false;
    const known=new Map(), label=el("label",opts.kind==="hosts"?"Find servers":"Find workloads"),input=el("input");
    input.type="search";input.autocomplete="off";input.className="ink-input";label.append(input);
    const status=el("p");status.setAttribute("role","status");const list=el("ul"),nav=el("div");
    const previous=btn("Previous",()=>{page--;load();}),next=btn("Next",()=>{page++;load();});
    const selected=btn("Show selected",()=>{allSelected=!allSelected;page=1;load();});
    const bulk=btn("Add all matches",async()=>{
      if(busy||allSelected||!state.options.addMany)return;
      const limit=opts.kind==="hosts"?2000:10000;
      if(count>limit){status.textContent="Narrow this search to "+limit+" targets or choose the entire workspace.";return;}
      const ticket=++sequence;controller?.abort();controller=new AbortController();busy=true;state.options.bulkPending?.(true);paint();
      try{
        const ids=new Set(),query=input.value.trim();
        for(let p=1;p<=Math.ceil(limit/100);p++){
          const data=await read(p,100,query,controller.signal);if(!root.isConnected||ticket!==sequence)return;
          for(const row of data.items){ids.add(id(row));known.set(id(row),row.name||id(row));}
          if(data.page.total_items>limit)throw Error("Narrow the search before adding all matches.");
          if(p>=data.page.total_pages)break;
        }
        state.options.addMany([...ids]);status.textContent=num(ids.size)+" matching targets added to the draft.";
      }catch(e){if(e.name!=="AbortError"&&ticket===sequence)status.textContent=e.message;}
      finally{if(ticket===sequence){busy=false;state.options.bulkPending?.(false);paint();}}
    });
    function num(n){return Number(n).toLocaleString();}
    function cancel(){
      sequence++;controller?.abort();clearTimeout(timer);reading=false;
      if(busy){busy=false;state.options.bulkPending?.(false);}
    }
    function paint(){
      const ids=new Set(state.options.selected?.()||[]),focused=document.activeElement?.dataset?.resourceId;
      list.replaceChildren(...rows.map(row=>{
        const key=id(row),item=el("li"),b=btn(known.get(key)||row.name||key,()=>{
          state.options.pick(key,row);if(allSelected)load();else paint();
        });
        if(opts.selected)b.setAttribute("aria-pressed",String(ids.has(key)));
        b.dataset.resourceId=key;item.append(b);
        if(opts.selected)item.append(el("small",ids.has(key)?"Selected":""));return item;
      }));
      if(focused)[...list.querySelectorAll("button")].find(b=>b.dataset.resourceId===focused)?.focus({preventScroll:true});
      previous.disabled=page<=1||busy||reading;next.disabled=page>=pages||busy||reading;selected.disabled=reading;
      selected.hidden=!opts.selected;selected.textContent=allSelected?"Show inventory":"Show selected ("+num(ids.size)+")";
      bulk.hidden=!opts.addMany||allSelected;bulk.disabled=busy||reading||!count;
    }
    async function read(p,limit,query,signal){
      const params=new URLSearchParams({kinds:opts.kind,scope_kind:"fleet",sort:"name",page:String(p),limit:String(limit),q:query});
      const r=await fetch("/client/api/fleet/resources?"+params,{cache:"no-store",signal});
      if(!r.ok)throw Error("Could not read the inventory. Retry the search.");return (await r.json()).resources[opts.kind];
    }
    async function load(){
      cancel();const ticket=sequence;controller=new AbortController();const query=input.value.trim();rows=[];count=0;reading=true;status.textContent="Looking up "+(opts.kind==="hosts"?"servers":"workloads")+"…";paint();
      try{
        if(allSelected){
          const ids=(state.options.selected?.()||[]).filter(k=>(k+" "+(known.get(k)||"")).toLowerCase().includes(query.toLowerCase()));
          count=ids.length;pages=Math.max(1,Math.ceil(count/20));page=Math.max(1,Math.min(page,pages));
          rows=ids.slice((page-1)*20,page*20).map(k=>({[opts.kind==="hosts"?"host_id":"agent_id"]:k,name:known.get(k)||k}));
        }else{
          const data=await read(page,20,query,controller.signal);if(ticket!==sequence||!root.isConnected)return;
          count=data.page.total_items;pages=Math.max(1,Math.ceil(count/20));rows=data.items;
          for(const row of rows)known.set(id(row),row.name||id(row));
        }
        reading=false;status.textContent=count?num(count)+" matches · page "+page+" of "+num(pages):"No matching "+(opts.kind==="hosts"?"servers":"workloads")+". Try a different name or ID.";paint();
      }catch(e){if(ticket===sequence){reading=false;if(e.name!=="AbortError")status.textContent=e.message;paint();}}
    }
    const state={key:opts.key,options:opts,cancel,paint};mounted.set(root,state);
    nav.append(previous,next,selected,bulk);root.replaceChildren(label,status,list,nav);
    input.oninput=()=>{cancel();page=1;timer=setTimeout(load,160);};load();
  }
  function unmount(root) {
    mounted.get(root)?.cancel();
    mounted.delete(root);
    root.replaceChildren();
  }
  return {mount, unmount};
})();

(() => {
  const panel=document.getElementById("ga-explore");
  if(!panel)return;
  const kind=document.getElementById("ga-kind"),picker=document.getElementById("ga-picker");
  function mount(){
    if(!panel.open)return;
    const hosts=kind.value==="hosts";
    window.ivProtectionInventory.mount(picker,{key:kind.value,kind:kind.value,pick:(id,row)=>{
      panel.open=false;
      window.ivDesk.openScope(hosts?"launcher":"agent",id,row.name||id,hosts?"":row.launcher_host_id||"","security");
      requestAnimationFrame(()=>{
        const scope=window.getFleetScope?.(),heading=document.getElementById("ga-heading");
        if(scope?.id!==id || scope.kind!==(hosts?"launcher":"agent") || panel.open || !document.getElementById("view-security")?.classList.contains("active") || !heading?.getClientRects().length)return;
        heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:"nearest"});
      });
    }});
  }
  panel.addEventListener("toggle",mount);kind.onchange=mount;
  document.getElementById("ga-entire").onclick=()=>{panel.open=false;window.ivClearFleetScope();panel.querySelector("summary").focus();};
})();

(() => {
  const form = document.getElementById("gateway-groups");
  if (!form) return;
  const get = id => document.getElementById("gg-" + id);
  const selector = get("groups"), source = document.getElementById("sec-scope-select");
  const sourcePicker = document.getElementById("policy-target-picker");
  const checks = [...form.querySelectorAll("fieldset input")];
  const sectionLabels = new Map(checks.map(box => [box.value, box.closest("label").textContent.trim()]));
  const url = "/client/api/security/groups";
  const synthetic = window.APP_CONFIG?.workspace_context?.synthetic === true;
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const quantity = (n, noun) => n.toLocaleString() + " " + noun + (n === 1 ? "" : "s");
  const targetCount = group => quantity(group.target_count, group.kind === "hosts" ? "launcher host" : "workload");
  let editor = null, preview = null, reloadId = "", loadRequest, previewRequest, saving = false, pickerVersion = 0;

  function status(...lines) {
    get("status").replaceChildren(...lines.filter(Boolean).map(line => {
      const paragraph = document.createElement("p");
      paragraph.className = "iv-caption";
      paragraph.textContent = line;
      return paragraph;
    }));
  }
  function controls() {
    for (const input of [get("name"), get("kind"), ...checks]) input.disabled = !editor || saving;
    selector.disabled = get("reload").disabled = saving;
    get("targets").toggleAttribute("inert", saving);
    get("preview").disabled = get("remove").disabled = !editor || saving || editor.stale || editor.bulkPending;
    get("remove").hidden = !selector.value;
    get("apply").disabled = !preview || synthetic || saving || !!previewRequest;
    get("reload").textContent = editor?.dirty ? "Discard draft and reload" : "Reload groups";
  }
  function invalidate() {
    previewRequest?.abort();
    previewRequest = null;
    preview = null;
    controls();
  }
  function edited() {
    if (!editor || saving) return;
    editor.dirty = true;
    invalidate();
    if (!editor.stale) status();
  }
  function payload(operation) {
    return {operation, id: editor.id, expected_generation: editor.generation, name: get("name").value.trim(),
      kind: get("kind").value, target_ids: [...editor.targets].sort(), source: source.value,
      sections: checks.filter(box => box.checked).map(box => box.value)};
  }
  function sameDraft(operation, serialized) {
    return editor && editor.id === selector.value && serialized === JSON.stringify(payload(operation));
  }
  function mountTargets() {
    const owner = editor, key = ++pickerVersion;
    window.ivProtectionInventory.mount(get("targets"), {key, kind: get("kind").value,
      selected: () => [...owner.targets],
      pick(id) {
        if (editor !== owner || pickerVersion !== key || saving) return;
        if (owner.targets.has(id)) owner.targets.delete(id);
        else owner.targets.add(id);
        edited();
      },
      addMany(ids) {
        if (editor !== owner || pickerVersion !== key || saving) return;
        for (const id of ids) owner.targets.add(id);
        edited();
      },
      bulkPending(pending) {
        if (editor !== owner || pickerVersion !== key || saving) return;
        owner.bulkPending = pending;
        if (pending) invalidate();
        else controls();
        if (!owner.stale) status(pending ? "Adding matching targets to the draft…" : "");
      }});
  }
  async function request(path, options, failure) {
    const response = await fetch(path, options);
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw Object.assign(new Error(result.error || failure), {status: response.status, code: result.code});
    }
    return response.json();
  }
  async function loadGroup(id, refreshList = false, receipt = "") {
    reloadId = id;
    loadRequest?.abort();
    const controller = loadRequest = new AbortController();
    const options = {cache: "no-store", signal: controller.signal};
    editor = null;
    invalidate();
    window.ivProtectionInventory.unmount(get("targets"));
    get("name").value = "";
    get("kind").value = "";
    for (const box of checks) box.checked = false;
    status(receipt, "Loading protection groups…");
    try {
      let missing = false;
      if (refreshList) {
        const list = await request(url, options, "Group inventory unavailable.");
        if (controller.signal.aborted) return;
        selector.replaceChildren(new Option("New group", ""),
          ...list.groups.map(g => new Option(g.name + " · " + targetCount(g), g.id)));
        missing = id && !list.groups.some(g => g.id === id);
        if (missing) id = "";
        selector.value = reloadId = id;
      }
      const group = id ? await request(url + "?id=" + encodeURIComponent(id), options, "This group could not be loaded.")
        : {id: "", generation: 0, name: "", kind: "hosts", sections: ["waf"], target_ids: []};
      if (controller.signal.aborted || selector.value !== id) return;
      if (group.id !== id || !count(group.generation)) throw Error("The saved group version could not be confirmed.");
      get("name").value = group.name;
      get("kind").value = group.kind;
      for (const box of checks) box.checked = group.sections.includes(box.value);
      editor = {id, generation: group.generation, sections: group.sections, targets: new Set(group.target_ids), dirty: false, stale: false};
      mountTargets();
      controls();
      status(receipt, missing ? "The selected group is absent from the current inventory. New group is selected."
        : id ? "Gateways reporting current group revision " + group.generation + " · " +
          group.reporting_current_revision + " of " + quantity(group.workloads, "current workload") + "." : "");
    } catch (error) {
      if (!controller.signal.aborted) status(receipt, error.message + " Reload groups to retry.");
    }
  }
  function showImpact(result, progress = "") {
    const sections = result.sections.map(key => sectionLabels.get(key)).join(", ");
    const removing = result.operation === "remove";
    const released = editor.sections.filter(key => !result.sections.includes(key)).map(key => sectionLabels.get(key));
    const heading = removing ? "Remove " + result.name + " from " + targetCount(result) + ". Settings released · " + sections
      : "Save " + result.name + " for " + targetCount(result) + ". Copy " + sections + " from " + source.selectedOptions[0].textContent + "." +
        (editor.id && released.length ? " Release " + released.join(", ") + " from this group." : "");
    const priority = result.higher_priority_overrides
      ? "Higher-priority settings cover reviewed fields on " + quantity(result.higher_priority_overrides, "workload") +
        " (" + result.workload_group_overrides + " with a workload group, " + result.individual_overrides + " with an individual override)."
      : "No higher-priority settings cover the reviewed fields.";
    status(heading, quantity(result.workloads, "workload") + " in scope · " + result.added_workloads + " joining · " +
      result.removed_workloads + " leaving · " + result.retained_workloads + " retained.",
      "Effective settings change for " + quantity(result.changed_workloads, "workload") + ". " + priority,
      progress || (synthetic ? "This interface preview supports review only." : "Gateways receive saved changes on their next sync."));
  }
  function failed(error, requestedId = "") {
    invalidate();
    if (error.status === 409) {
      editor.stale = error.code !== "review_changed";
      status(editor.stale ? "The saved group changed. Reload groups to use the current membership and settings."
        : "The reviewed impact changed. Review the current targets again.");
    } else if (requestedId && error.name === "NotAllowedError") {
      status("Passkey approval cancelled. Review the group again to retry.");
    } else if (requestedId && (!error.status || error.status >= 500)) {
      editor.stale = true;
      status("The group change could not be confirmed. Reload groups to check the saved state.");
    } else {
      status(error.message);
    }
    if (requestedId && editor.stale) reloadId = requestedId;
    controls();
  }
  async function review(operation) {
    if (!editor || saving || editor.stale || editor.bulkPending || editor.id !== selector.value) return;
    invalidate();
    const controller = previewRequest = new AbortController();
    const doc = payload(operation), serialized = JSON.stringify(doc);
    status("Reviewing the selected targets and effective settings…");
    try {
      const result = await request(url + "/preview", {method: "POST", signal: controller.signal,
        headers: {"Content-Type": "application/json", [window.APP_CONFIG.csrf_header || "X-Infraveil-CSRF"]: window.APP_CONFIG.csrf_token},
        body: serialized}, "Group preview unavailable.");
      if (controller.signal.aborted) return;
      if (!sameDraft(operation, serialized)) {
        status("The group draft changed. Review the current targets again.");
        return;
      }
      if (result.generation !== doc.expected_generation) {
        throw Object.assign(new Error("The saved group changed."), {status: 409, code: "group_changed"});
      }
      if (result.operation !== operation || !result.id || (doc.id && result.id !== doc.id) || typeof result.revision !== "string" || !result.revision ||
          result.workloads !== result.added_workloads + result.removed_workloads + result.retained_workloads ||
          ![result.target_count, result.workloads, result.added_workloads, result.removed_workloads, result.retained_workloads, result.changed_workloads,
            result.higher_priority_overrides, result.workload_group_overrides, result.individual_overrides].every(count)) {
        throw Error("The full impact of this change could not be confirmed. Review the targets again.");
      }
      showImpact(result);
      preview = {operation, serialized, result, body: JSON.stringify({...doc, revision: result.revision})};
    } catch (error) {
      if (!controller.signal.aborted) failed(error);
    } finally {
      if (previewRequest === controller) previewRequest = null;
      controls();
    }
  }
  get("apply").onclick = () => {
    const reviewed = preview;
    if (!reviewed || synthetic || saving || previewRequest) return;
    showActionPrompt("Approve " + reviewed.operation + " for " + reviewed.result.name, async approval => {
      if (preview !== reviewed || saving) return;
      if (!sameDraft(reviewed.operation, reviewed.serialized)) {
        invalidate();
        status("The group draft changed. Review the current targets again.");
        return;
      }
      // The passkey and the actual POST share one fetch. Keep its draft locked until the outcome is known.
      saving = true;
      const sourceWasInert = sourcePicker.hasAttribute("inert");
      sourcePicker.setAttribute("inert", "");
      controls();
      showImpact(reviewed.result, "Waiting for approval and confirmation of this change.");
      try {
        const result = await request(url, {method: "POST",
          headers: {"Content-Type": "application/json", "X-Infraveil-Approval": approval}, body: reviewed.body}, "Group change failed.");
        if (!result.saved || result.id !== reviewed.result.id || result.operation !== reviewed.operation ||
            result.revision !== reviewed.result.revision || !count(result.generation)) throw Error("Unconfirmed group change.");
        const removed = result.operation === "remove";
        const receipt = removed ? "Removed " + result.name + "." : "Saved " + result.name + " at revision " + result.generation + ".";
        if (typeof fetchSecuritySettings === "function") fetchSecuritySettings();
        await loadGroup(removed ? "" : result.id, true, receipt);
      } catch (error) {
        failed(error, reviewed.result.id);
      } finally {
        saving = false;
        if (!sourceWasInert) sourcePicker.removeAttribute("inert");
        controls();
      }
    });
  };
  selector.onchange = () => {
    if (!saving) loadGroup(selector.value);
    else selector.value = reloadId;
  };
  get("reload").onclick = () => { if (!saving) loadGroup(reloadId, true); };
  get("preview").onclick = () => review("save");
  get("remove").onclick = () => review("remove");
  get("kind").onchange = () => {
    if (!editor || saving) return;
    editor.targets.clear();
    editor.bulkPending = false;
    edited();
    mountTargets();
  };
  get("name").oninput = edited;
  for (const box of checks) box.onchange = edited;
  source.addEventListener("change", edited);
  let opened = false;
  window.addEventListener("infraveil:preview-role-changing", () => {
    loadRequest?.abort();
    editor=null;reloadId="";opened=false;form.open=false;
    invalidate();
    window.ivProtectionInventory.unmount(get("targets"));
    get("name").value="";
    selector.replaceChildren(new Option("New group",""));
    for(const box of checks)box.checked=false;
    status();
  });
  form.addEventListener("toggle", () => {
    if (form.open && !opened) { opened = true; loadGroup("", true); }
  });
})();
