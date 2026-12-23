const chat = document.querySelector('#chat');
const input = document.querySelector('#question');
const send = document.querySelector('#composer button');
const stage = document.querySelector('#stage-state');
const note = document.querySelector('#decision');
const sample = 'Can I use my existing ChatGPT account?';
const accounts = {tensorpass:'TensorPass',wallet:'AI Wallet',openrouter:'OpenRouter'};
const info = {
  trial:['Free answers','Set an expectation early','A specific allowance is more informative when the gateway has confirmed it. Keep the count close to the next action.'],
  'free-result':['Free answer received','Show what remains','Keep the quota status beside the composer so the next interaction has a predictable outcome.'],
  limit:['Choose an account','Protect the pending task','Say the question is waiting before showing connection choices. Explain where each path goes and let the visitor edit or cancel without clearing the conversation.'],
  waiting:['Connection in progress','Make the handoff visible','State which outside window needs attention and give the visitor a way to return or cancel. The prototype does not read account details from a wallet.'],
  error:['Connection interrupted','Keep recovery local','The selected path and question remain visible. Retry or choose another method without retyping the question.'],
  success:['Answer received','Confirm the outcome','The selected provider is visible and the pending question has become an answered turn. This is a simulated result.'],
  edit:['Edit question','Preserve agency','Editing clears the pending automatic send until the visitor submits the revised question.'],
  cancelled:['Question cancelled','Give control back','The previously answered example stays visible; only the pending request is cancelled.'],
};
const rationale = {
  trial: {evidence:'The live introduction explains free questions; the exact count appeared after the first answer.', intent:'Set expectations using confirmed quota information.', check:'Show a number only if the gateway has provided it. Otherwise retain generic free-access copy.'},
  'free-result': {evidence:'The walkthrough displayed two remaining free answers below the response; the source renders this with FreeLeft.', intent:'Make the upcoming connection requirement visible close to the next action.', check:'Update the allowance when confirmed; the next unanswered question is retained if a connection is required.'},
  limit: {evidence:'The SDK retains an unanswered question, and public issue #1091 discusses unclear account choices.', intent:'Reduce uncertainty through status, choice descriptions and explicit question controls.', check:'Use actual available routes. The question remains pending and editable until an eligible connection or cancellation.'},
  waiting: {evidence:'The SDK uses connection and sign-in states and sends the pending question on reaching an answering state.', intent:'Keep the visitor oriented during the external connection step.', check:'Make a late callback safe; one eligible pending question produces at most one send.'},
  error: {evidence:'Public first-session feedback in issue #269 reports interruption and setup recovery problems. Existing source exposes refusal and retry states.', intent:'Reduce rework by retaining the question and the selected path.', check:'Retry or choose another available route. Do not substitute or silently resend the question.'},
  success: {evidence:'The source checks whether the connected state can answer and then sends the retained request.', intent:'Confirm that the original task can continue with a visible result.', check:'Use the actual provider, preserve account ownership rules and return to the composer.'},
  edit: {evidence:'The current pending-question logic provides an internal forget operation; it is a potential implementation starting point.', intent:'Let a visitor revise their intent before the deferred request is sent.', check:'Atomically clear the old pending question, focus the prefilled composer and require a new submit.'},
  cancelled: {evidence:'The current chat can forget a pending question as part of reset. The proposed interaction targets that question only.', intent:'Offer a reversible exit without unnecessary loss of completed turns.', check:'Clear the pending request before connection callbacks can send it. Restore input and retain eligible earlier turns.'},
};
let state = {step:'limit', question:sample, account:'wallet', remaining:1, history:[]};
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const button = (label, action, kind='quiet') => `<button class="${kind}" data-action="${action}" type="button">${label}</button>`;
const option = (name, icon, title, description) => `<button class="option" data-action="choose-${name}" type="button"><span class="icon" aria-hidden="true">${icon}</span><span><b>${title}</b><small>${description}</small></span><span class="arrow" aria-hidden="true">›</span></button>`;
const question = () => `<div class="bubble">${esc(state.question)}</div>`;
const baseline = {question:'How does AI Connect work?',answer:'AI Connect lets a website answer questions with the visitor’s AI account.',provider:'Guide · example answer'};
const freeAnswer = 'AI Connect lets visitors connect an AI they already use. See the product documentation for supported accounts.';
const connectedAnswer = 'AI Connect can use a supported AI account through the wallet or account connection. Availability and usage depend on the provider and plan.';
state.history=[baseline];
const history = () => state.history.map(turn=>`<div class="bubble">${esc(turn.question)}</div><div class="answer"><strong>${esc(turn.provider)}</strong><p>${esc(turn.answer)}</p></div>`).join('');
function render(focus = false) {
  const {step, account, remaining} = state;
  stage.textContent = info[step][0];
  note.innerHTML = `<p class="decision-title">${info[step][1]}</p><p>${info[step][2]}</p><dl class="context-rationale"><dt>Evidence</dt><dd>${rationale[step].evidence}</dd><dt>Design intent</dt><dd>${rationale[step].intent}</dd><dt>Acceptance criterion</dt><dd>${rationale[step].check}</dd></dl>`;
  document.querySelectorAll('[data-start]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.start === step)));
  input.disabled = send.disabled = !['trial','free-result','edit','cancelled','success'].includes(step);
  input.placeholder = input.disabled ? 'Your question is waiting' : 'Ask about AI Connect';
  const oldAnswer=history();
  if(step==='trial') chat.innerHTML = `<div class="panel"><h2>Ask anything about AI Connect</h2><p>Try the guide without signing in. This sample has ${remaining} free answer${remaining===1?'':'s'} remaining.</p>${button('Ask a sample question','sample','primary')}</div>`;
  if(step==='free-result') chat.innerHTML = oldAnswer+`<div class="status"><b>0 free answers left</b> · Connect an account for your next question.</div>`;
  if(step==='limit') chat.innerHTML = oldAnswer + question() + `<section class="panel"><h2>Continue with your AI</h2><p>Your free answers have been used. Choose how you want to answer your next question.</p><div class="pending">◷ <span>Question waiting — sends after connection.</span></div>${option('tensorpass','T','Continue with TensorPass','Sign in to a TensorPass account; usage depends on its plan.')}${option('wallet','W','Use AI Wallet','Connect an AI account you already use; add the wallet if needed.')}${option('openrouter','O','Use OpenRouter','Sign in with your OpenRouter account and use its credits.')}<div class="actions">${button('Edit question','edit')}${button('Cancel question','cancel')}</div></section>`;
  if(step==='waiting') chat.innerHTML = oldAnswer+question()+`<section class="panel"><h2>Continue in ${accounts[account]}</h2><p>Finish connecting in the ${account==='wallet'?'wallet window':'sign-in window'}. Your question stays here while you connect.</p><div class="pending">◷ Waiting for connection</div><div class="actions">${button('Simulate connection','connected','primary')}${button('Simulate interruption','interrupted')}${button('Cancel','cancel')}</div></section>`;
  if(step==='error') chat.innerHTML = oldAnswer+question()+`<section class="panel"><h2>Connection interrupted</h2><p>${accounts[account]} did not finish connecting. Your question is still waiting.</p><div class="actions">${button('Try again','retry','primary')}${button('Choose another way','choose')}${button('Edit question','edit')}${button('Cancel question','cancel')}</div></section>`;
  if(step==='success') chat.innerHTML=oldAnswer+`<div class="status"><b>Connected</b> ${accounts[account]}</div>`;
  if(step==='edit') chat.innerHTML=oldAnswer+`<section class="panel"><h2>Edit your question</h2><p>Update the text below and send it when ready.</p></section>`;
  if(step==='cancelled') chat.innerHTML=oldAnswer+`<section class="panel"><h2>Question cancelled</h2><p>Ask a new question when you are ready.</p></section>`;
  if(focus && !input.disabled) input.focus();
  if(focus && input.disabled) chat.querySelector('button')?.focus();
  chat.scrollTop=chat.scrollHeight;
}
function recordConnectedAnswer(){state.history.push({question:state.question,answer:connectedAnswer,provider:`✓ Answered through ${accounts[state.account]} · simulation`});}
function start(step){ state={step,question:step==='cancelled'?'':sample,account:'wallet',remaining:1,history:step==='trial'?[]:[baseline]}; if(step==='success')recordConnectedAnswer();input.value=step==='edit'?sample:'';render(true); }
document.querySelector('#scenarios').addEventListener('click',e=>{const target=e.target.closest('[data-start]');if(target)start(target.dataset.start);});
document.querySelectorAll('[data-preview]').forEach(control=>control.addEventListener('click',()=>{
  start(control.dataset.preview);
  document.querySelector('#prototype').scrollIntoView({block:'start'});
}));
document.querySelector('#reset').addEventListener('click',()=>start('trial'));
chat.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
  if(action.startsWith('choose-')){state.account=action.slice(7);state.step='waiting';}
  else if(action==='sample'){submit(sample);return;}
  else if(action==='connected'){recordConnectedAnswer();state.step='success';}
  else if(action==='interrupted')state.step='error';
  else if(action==='retry')state.step='waiting';
  else if(action==='choose')state.step='limit';
  else if(action==='edit'){input.value=state.question;state.step='edit';}
  else if(action==='cancel'){state.question='';input.value='';state.step='cancelled';}
  render(true);
});
function submit(value){if(!value.trim())return;state.question=value.trim();input.value='';if(state.step==='trial'){state.remaining=0;state.history.push({question:state.question,answer:freeAnswer,provider:'Guide · simulated free answer'});state.step='free-result';}else if(state.step==='success'){recordConnectedAnswer();}else state.step='limit';render(true);}
document.querySelector('#composer').addEventListener('submit',event=>{event.preventDefault();submit(input.value);});
document.querySelector('#theme').addEventListener('click',event=>{const theme=document.documentElement.dataset.aicTheme==='dark'?'light':'dark';document.documentElement.dataset.aicTheme=theme;event.currentTarget.textContent=theme==='dark'?'Light mode':'Dark mode';});
render();
