(function (root) {
  'use strict';
  function prepare(scope) {
    const names = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([document.documentElement.lang || 'en'], {type: 'region'}) : null;
    for (const select of scope.querySelectorAll('select[data-country], select[data-host-country]')) {
      if (select.dataset.localized || !names) continue;
      const choices = [...select.options].filter(option => option.value);
      for (const opt of choices) opt.textContent = opt.value === 'CN' ? 'China (mainland)' : names.of(opt.value);
      choices.sort((a,b) => a.textContent.localeCompare(b.textContent)).forEach(opt => select.append(opt));
      select.dataset.localized = '1';
    }
    for (const panel of scope.querySelectorAll('[data-commercial-declaration]')) {
      const kind = panel.querySelector('[data-customer-type]');
      if (!kind || kind.dataset.bound) continue;
      kind.dataset.bound='1';
      const sync=() => {
        const org=kind.value==='organization', box=panel.querySelector('[data-authority]');
        panel.querySelector('[data-authority-row]').hidden=!org;
        box.required=org; box.disabled=!org;
        if (!org) box.checked=false;
        const entity=panel.querySelector('[data-entity]');
        if(entity){panel.querySelector('[data-entity-row]').hidden=!org;entity.required=org;entity.disabled=!org;}
      };
      kind.addEventListener('change',sync); sync();
    }
  }
  function read(section) {
    const panel=document.getElementById(section);
    if (!panel) return {};
    if (!panel.dataset.digest) throw new Error('New activation is on hold. Contact support.');
    for (const field of panel.querySelectorAll('input:not(:disabled),select:not(:disabled)')) {
      if (!field.reportValidity()) { field.focus(); throw new Error('Complete the service eligibility fields.'); }
    }
    const pick=key=>panel.querySelector('[data-country="'+key+'"]').value;
    const extra=panel.querySelector('[data-other-countries]').value.trim().toUpperCase();
    const codes=[...new Set([pick('host'),...(extra?extra.split(/[,\s]+/).filter(Boolean):[])])];
    const validCodes = new Set([...panel.querySelector('[data-country="host"]').options].map(o=>o.value).filter(Boolean));
    if (codes.length>16 || !codes.every(code=>validCodes.has(code))) throw new Error('Enter up to sixteen distinct server countries using two-letter codes.');
    const kind=panel.querySelector('[data-customer-type]').value;
    const entity=panel.querySelector('[data-entity]')||document.getElementById('signup-business');
    return {commercial_declaration:{customer_type:kind,...(kind==='organization'?{organization_name:entity.value.trim()}:{}),contracting_country:pick('contracting'),service_country:pick('service'),
      host_countries:codes,age_and_capacity_confirmed:panel.querySelector('[data-capacity]').checked,
      organization_authority_confirmed:kind==='organization'&&panel.querySelector('[data-authority]').checked},
      commercial_assent:{version:panel.dataset.version,sha256:panel.dataset.digest,accepted:panel.querySelector('[data-contract]').checked}};
  }
  function host(id) {
    const field=document.getElementById(id);
    if (!field) return {};
    if (!field.value) {field.focus();throw new Error('Choose the physical server location before continuing.');}
    return {host_country:field.value};
  }
  function prepareBilling() {
    const panel=document.getElementById('billing-admission'), state=document.getElementById('billing-review-state');
    if (!panel||!state||!root.ivTeamsUI||panel.dataset.hooked) return;
    panel.dataset.hooked='1';
    const controls=panel.closest('details'), save=document.getElementById('billing-review-submit');
    let edited=false, hydrated=false, generation=0;
    const markEdited=()=>{edited=true;};
    panel.addEventListener('input',markEdited);
    panel.addEventListener('change',markEdited);
    const update=data=>{
      const labels={pending:'Awaiting review',approved:'Approved for the reviewed scope',denied:'Not approved',expired:'Review expired',off:'Not active'};
      state.textContent=labels[data.status]||'Review status unavailable';
      const d=data.commercial_declaration;
      if(!d||edited||hydrated||panel.contains(document.activeElement))return;
      const kind=panel.querySelector('[data-customer-type]');
      if(!kind)return;
      hydrated=true;kind.value=d.customer_type;kind.dispatchEvent(new Event('change'));edited=false;
      panel.querySelector('[data-country="contracting"]').value=d.contracting_country;
      panel.querySelector('[data-country="service"]').value=d.service_country;
      const hosts=Array.isArray(d.host_countries)?d.host_countries:[];
      panel.querySelector('[data-country="host"]').value=hosts[0]||'';
      panel.querySelector('[data-other-countries]').value=hosts.slice(1).join(', ');
      const entity=panel.querySelector('[data-entity]');if(entity)entity.value=d.organization_name||'';
      // Restore facts for correction, never pre-check legal declarations or assent.
    };
    controls.addEventListener('toggle',async()=>{
      if(!controls.open)return;
      const current=++generation;
      try{const data=await root.ivTeamsUI.request('/client/api/commercial/eligibility');if(current===generation)update(data);}
      catch(e){if(current===generation)state.textContent=e.message;}
    });
    save?.addEventListener('click',async()=>{
      save.disabled=true;const current=++generation;
      try {
        const payload=read('billing-admission');
        if(document.getElementById('billing-review-again')?.checked)payload.request_rereview=true;
        const data=await root.ivTeamsUI.request('/client/api/commercial/eligibility',{method:'POST',body:payload});
        if(current===generation)update(data);
      } catch(e) {if(current===generation)state.textContent=e.message;} finally {save.disabled=false;}
    });
  }
  const start=()=>{prepare(document);prepareBilling();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  root.ivCommercial=Object.freeze({read,host,prepare});
})(window);
