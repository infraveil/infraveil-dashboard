/* Shared personal/workspace forms. Every sensitive mutation has an exact passkey proof. */
(function(root){
  'use strict';
  const config=root.APP_CONFIG || {};
  let csrf=config.csrf_token || document.querySelector('meta[name="csrf-token"]')?.content || '';
  async function request(path,{method='GET',body,protectedAction=false,signal,onResponse}={}) {
    if(path==='/client/demos'&&method==='POST'&&!signal)signal=AbortSignal.timeout(15000);
    const headers=new Headers({'Accept':'application/json'});
    if(method!=='GET') {headers.set('Content-Type','application/json');headers.set('X-Infraveil-CSRF',csrf);}
    if(root.ivWorkspace && (path.startsWith('/client/api/') || path.startsWith('/client/auth/webauthn/action-'))) {
      headers.set('X-Infraveil-Workspace-ID',root.ivWorkspace.id);
      headers.set('X-Infraveil-Workspace-Revision',root.ivWorkspace.revision);
    }
    const frozen=new Request(new URL(path,location.href),{method,headers,credentials:'same-origin',cache:'no-store',
      ...(body===undefined?{}:{body:JSON.stringify(body)})});
    if(protectedAction) frozen.headers.set('X-Infraveil-Approval',await passkeys.approveRequest(frozen));
    const response=await fetch(frozen,signal?{signal}:undefined);
    onResponse?.(response);
    let data;
    try {data=await response.json();}
    catch {throw new Error(method==='GET'
      ?'The server response could not be read. Refresh to check the current status.'
      :'The request outcome could not be confirmed. Check its current status before retrying; do not start a duplicate request.');}
    if(!data || typeof data!=='object' || Array.isArray(data))throw new Error('The server response could not be verified. Check the current status before continuing.');
    if(data.csrf_token)csrf=data.csrf_token;
    if(!response.ok){
      const error=new Error(data.error || 'The request could not be completed.');
      error.code=data.code;throw error;
    }
    return data;
  }
  const passkeys=InfraveilPasskeys.create((path,body)=>request(path,{method:'POST',body}));
  function element(tag,text,attrs={}) {
    const node=document.createElement(tag);if(text!==null && text!==undefined)node.textContent=text;
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));return node;
  }
  function message(text,error=false) {
    for(const id of ['teams-message','teams-billing-message']){
      const target=document.getElementById(id);
      if(target){target.textContent=text;target.dataset.error=String(error);}
    }
  }
  function paidConsent(container, quote, button) {
    container.replaceChildren();
    const required=Boolean(quote.paid_offer||quote.commercial_offer);
    container.hidden=!required;
    button.disabled=required;
    if(!required)return ()=>undefined;
    const terms=element('input',null,{type:'checkbox','data-paid-terms':''});
    const renewal=element('input',null,{type:'checkbox','data-paid-renewal':''});
    const termsLabel=element('label'),renewalLabel=element('label');
    const offer=quote.commercial_offer;
    const link=element('a','Terms of Service',{href:offer?'/client/legal/'+encodeURIComponent(offer.version)+'/terms':'https://infraveil.com/terms',target:'_blank',rel:'noopener noreferrer'});
    const amount=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(quote.monthly_total_cents/100);
    termsLabel.append(terms,' I accept the ',link,'.');
    renewalLabel.append(renewal,' I authorize '+amount+' per month, plus applicable tax, renewing until I cancel. The charge or proration due now is shown separately.');
    container.append(termsLabel,renewalLabel);
    const refresh=()=>{button.disabled=!(terms.checked&&renewal.checked);};
    terms.addEventListener('change',refresh);renewal.addEventListener('change',refresh);
    return ()=>{
      if(!terms.checked||!renewal.checked)throw new Error('Accept the terms and monthly charges before continuing.');
      return {...quote.paid_offer,terms_accepted:true,renewal_accepted:true,...(offer?{commercial_assent:{version:offer.version,sha256:offer.sha256,accepted:true},quote_id:quote.quote_id,monthly_total_cents:quote.monthly_total_cents}:{})};
    };
  }
  async function action(button,work) {
    button.disabled=true;message('');
    try {await work();}catch(error){message(['NotAllowedError','AbortError'].includes(error.name)?'Cancelled or access changed. Nothing will be retried automatically.':error.message,true);}
    finally{button.disabled=false;}
  }
  function safeNavigate(value) {
    const url=new URL(value,location.href);
    if(url.origin!==location.origin || !['/dashboard','/client/workspaces','/client/invitation'].includes(url.pathname))throw new Error('Invalid account destination.');
    location.assign(url.href);
  }
  root.ivTeamsUI=Object.freeze({request,passkeys,element,message,action,safeNavigate,paidConsent});
})(window);
