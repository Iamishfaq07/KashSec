/* A small orientation guide connecting existing lessons, experiments and cases. */
window.KashLearningGuide = (()=>{
  const EXPERIENCES=[
    {id:'new',title:'I’m starting from scratch',desc:'Begin with everyday ideas and a small experiment.'},
    {id:'some',title:'I know some basics',desc:'Connect a concept to a lesson and practical work.'},
    {id:'practice',title:'I want to practise',desc:'Begin with a challenge, then revisit the reasoning.'}
  ];
  const FOCUSES=[
    {id:'basics',title:'Build foundations',desc:'Understand computers, networks, and how data is represented.',icon:'compass'},
    {id:'web',title:'Understand web & API security',desc:'Explore requests, identity, and access to another customer’s data.',icon:'swap'},
    {id:'defense',title:'Investigate suspicious activity',desc:'Follow evidence and explain the limits of your findings.',icon:'shield'}
  ];
  const experiment=(id,title,why)=>({kind:'experiment',id,title,why,href:`#/playground/${id}`});
  const lesson=(path,id,why)=>({kind:'lesson',path,id,why,href:`#/lesson/${path}/${id}`});
  const investigation=(id,title,why)=>({kind:'case',id,title,why,href:`#/investigations/${id}`});
  const network=()=>experiment('network','Follow a web request','See the difference between finding an address and asking a server for a page.');
  const encoding=()=>experiment('encoding','Turn text into bytes','Change a message and reverse its Base64 representation.');
  const access=()=>experiment('access','Who can open this invoice?','Switch customers and observe what an ownership check changes.');
  const mailbox=()=>investigation('mailbox-takeover','The invoice that opened a mailbox','Use three evidence files to explain an unrecognised sign-in and a mailbox rule.');
  const api=()=>investigation('cross-tenant-api','A valid token, the wrong customer','Apply the ownership idea to an API investigation with evidence and hints.');
  const cloud=()=>investigation('exposed-cloud-key','The key that outlived the commit','Separate confirmed actions from attempted actions in cloud audit evidence.');
  const ROUTES={
    basics:{
      new:{path:'00-fresher-basics',reason:'Start with a familiar picture of a computer, then explore how a page loads and how text is represented.',steps:[lesson('00-fresher-basics','what-is-a-computer','Put hardware, software, and the operating system into everyday words.'),network(),lesson('00-fresher-basics','how-internet-works','Connect the experiment to a plain-language account of the internet.'),encoding()]},
      some:{path:'02-networking',reason:'Build on the basics by connecting names, addresses, and data representation.',steps:[network(),lesson('02-networking','dns','Read how a readable name becomes a network address.'),encoding(),lesson('06-crypto-fundamentals','what-is-cryptography','Distinguish representation from encryption and hashing.')]},
      practice:{path:'02-networking',reason:'Use the experiments to check your intuition, then examine the protocol details.',steps:[network(),lesson('02-networking','http-https','Explore the web request and the secure channel in more depth.'),encoding(),lesson('06-crypto-fundamentals','what-is-cryptography','Explain which transformations do and do not protect a secret.')]}
    },
    web:{
      new:{path:'11-web-security',reason:'Get comfortable with a request before exploring who should be allowed to read the response.',steps:[network(),lesson('01-introduction','what-is-cybersecurity','Start with what security protects and why access matters.'),access(),lesson('11-web-security','idor','Put a name to the ownership mistake you just explored.')]},
      some:{path:'21-api-security',reason:'Move from an access-control experiment to the same mistake in a realistic evidence set.',steps:[access(),lesson('21-api-security','bola-and-bfla','Connect object ownership and allowed actions to API authorisation.'),api()]},
      practice:{path:'21-api-security',reason:'Start with the API evidence, then revisit the underlying access boundary.',steps:[api(),lesson('21-api-security','bola-and-bfla','Use the lesson to explain the access failure and the durable fix.'),access()]}
    },
    defense:{
      new:{path:'10-fundamentals',reason:'Begin with familiar email safety before following a short incident investigation.',steps:[lesson('00-fresher-basics','email-basics-and-safety','Learn why messages and links deserve a careful look.'),network(),lesson('10-fundamentals','phishing','Recognise the human side of a suspicious message.'),mailbox()]},
      some:{path:'10-fundamentals',reason:'Connect a response framework to a case, then investigate a different kind of credential.',steps:[lesson('10-fundamentals','incident-response-basics','Build a vocabulary for organising a response.'),mailbox(),cloud()]},
      practice:{path:'16-advanced',reason:'Use two evidence sets to practise scoping an incident without overclaiming what happened.',steps:[cloud(),lesson('16-advanced','iam-deep-dive','Review the permissions behind a cloud identity.'),mailbox()]}
    }
  };
  /* A fixed first week for complete beginners: one short lesson and one
     hands-on activity a day. Ticks come from progress already saved. */
  const lab=id=>({kind:'lab',id,href:`#/labs/${id}`});
  const FIRST_WEEK=[
    {focus:'How a computer works',lesson:lesson('00-fresher-basics','what-is-a-computer'),activity:experiment('network','Follow a web request')},
    {focus:'How the internet works',lesson:lesson('00-fresher-basics','how-internet-works'),activity:lab('terminal')},
    {focus:'Browsing safely',lesson:lesson('00-fresher-basics','how-to-use-a-browser-safely'),activity:experiment('encoding','Turn text into bytes')},
    {focus:'Passwords',lesson:lesson('00-fresher-basics','passwords-accounts'),activity:lab('passwordcrack')},
    {focus:'Email and phishing',lesson:lesson('00-fresher-basics','email-basics-and-safety'),activity:lab('phishing')},
    {focus:'Scams',lesson:lesson('00-fresher-basics','common-tech-scams-for-beginners'),activity:lab('ai-scamspot')},
    {focus:'What security is',lesson:lesson('01-introduction','what-is-cybersecurity'),activity:lab('ai-safeshare')}
  ];
  function weekItem(step){
    if(step.kind==='lesson'){
      const ctx=findSubContext(step.path,step.id);
      return {...step,title:ctx?ctx.sub.title:step.id,label:'Read',done:isComplete(step.path,step.id)};
    }
    if(step.kind==='lab'){
      const found=LABS.find(item=>item.id===step.id);
      return {...step,title:found?found.title:step.id,label:'Lab',done:!!STATE.labsCompleted[step.id]};
    }
    return {...step,label:'Try',done:!!STATE.playgroundCompleted[step.id]};
  }
  function firstWeekHtml(){
    const days=FIRST_WEEK.map((day,i)=>{const items=[weekItem(day.lesson),weekItem(day.activity)];return {...day,n:i+1,items,done:items.every(item=>item.done)};});
    const doneDays=days.filter(day=>day.done).length;
    const today=days.find(day=>!day.done);
    return `<section class="sg-week" id="firstWeek" aria-labelledby="sgWeekHeading">
      <div class="sg-week-head"><div><div class="sec-eyebrow">New to all of this?</div><h2 id="sgWeekHeading">Your first week</h2><p>Seven short days. Each one is a lesson and a hands-on activity, about 20 minutes in total. Days tick off on their own as you finish them.</p></div>
      <div class="sg-week-count" role="status"><strong>${doneDays}/7</strong><span>days done</span></div></div>
      <ol class="sg-week-days">${days.map(day=>`<li class="sg-day${day.done?' is-done':''}${today&&day.n===today.n?' is-today':''}" data-day="${day.n}">
        <div class="sg-day-top"><span class="sg-day-n">${day.done?'✓ ':''}Day ${day.n}</span>${today&&day.n===today.n?'<span class="sg-day-flag">Up next</span>':''}</div>
        <h3>${escapeHtml(day.focus)}</h3>
        <ul>${day.items.map(item=>`<li class="${item.done?'is-done':''}"><a href="${item.href}"><span class="sg-day-kind">${item.done?'✓ ':''}${item.label}</span>${escapeHtml(item.title)}</a></li>`).join('')}</ul>
      </li>`).join('')}</ol>
      ${today?`<p><a class="btn-amber" href="${today.items.find(item=>!item.done).href}" id="sgWeekContinue">Continue day ${today.n} →</a></p>`:`<p class="sg-week-done"><strong>You finished your first week.</strong> Keep going with <a href="#/course">Stage 1 on the course page</a> and take its stage check.</p>`}
    </section>`;
  }
  const kindLabel=kind=>({lesson:'Lesson',experiment:'Experiment',case:'Investigation'})[kind];
  function stepInfo(step){
    if(step.kind==='lesson'){
      const ctx=findSubContext(step.path,step.id);
      return {...step,title:ctx.sub.title,done:isComplete(step.path,step.id),status:'Read and marked complete'};
    }
    if(step.kind==='experiment')return {...step,done:!!STATE.playgroundCompleted[step.id],status:'Experiment completed'};
    return {...step,done:(STATE.investigations[step.id]?.attempts || 0)>0,status:'Case reviewed'};
  }
  function render(){
    app.innerHTML=`<section class="sec sg-page"><div class="sec-head"><div class="sec-eyebrow">Start here</div><h1>Find a clear next step.</h1><p class="sec-lead">Tell us where you are and what interests you. Get a short route that brings experiments, lessons, and investigations together.</p><p class="sg-week-jump"><button type="button" class="btn-ghost sm" id="sgWeekJump">Brand new? See your first-week plan ↓</button></p></div>
      <div class="sg-layout"><section class="sg-choices" aria-labelledby="sgChoicesHeading"><h2 id="sgChoicesHeading">Choose your starting point</h2><p class="pg-hint">Your choices shape the suggested order. You can open any step and change direction whenever you like.</p><form id="sgForm">
        <fieldset><legend><span>1</span> What feels closest to you?</legend>${EXPERIENCES.map(item=>`<label class="sg-option"><input type="radio" name="experience" value="${item.id}" required><span><strong>${item.title}</strong><span>${item.desc}</span></span></label>`).join('')}</fieldset>
        <fieldset><legend><span>2</span> What would you like to explore?</legend>${FOCUSES.map(item=>`<label class="sg-option"><input type="radio" name="focus" value="${item.id}" required><span><strong>${item.title}</strong><span>${item.desc}</span></span></label>`).join('')}</fieldset>
        <fieldset><legend><span>3</span> Optional: a goal and a time</legend><p class="pg-hint">Leave this blank to keep only the route above. A beginner goal starts with an existing lesson, not an expert lab.</p>${[['','No additional goal'],['unsure','Not sure yet'],['pentest','Pentest'],['soc','SOC'],['appsec','AppSec'],['cloud','Cloud'],['ai','AI security'],['cert','A certification'],['grc','GRC']].map(([value,label])=>`<label class="sg-option"><input type="radio" name="goal" value="${value}"${value===''?' checked':''}><span><strong>${label}</strong></span></label>`).join('')}${[15,30,60].map(value=>`<label class="sg-option"><input type="radio" name="minutes" value="${value}"><span><strong>${value===60?'60 minutes or more':value+' minutes'}</strong></span></label>`).join('')}</fieldset>
        <div class="sg-form-actions"><button type="submit" class="btn-amber" id="sgSave">Save my route</button><button type="button" class="btn-ghost" id="sgJump">See my route ↓</button></div><p id="sgStatus" class="pg-hint" role="status"></p></form><p class="pg-hint">Saved choices are included in progress backups and optional account sync.</p></section>
        <section class="sg-result" aria-labelledby="sgRouteHeading" id="sgResult"></section></div>
      <div id="sgWeekWrap">${firstWeekHtml()}</div>
      <p class="sg-footer"><a class="pg-link" href="#/course">Browse every course path →</a><a class="pg-link" href="#/career-quiz">Explore career interests →</a></p><p class="pg-hint">This guide works offline after your first visit. Open or save the linked activities in advance to use those offline too.</p></section>`;
    const form=document.getElementById('sgForm');
    const status=document.getElementById('sgStatus');
    const result=document.getElementById('sgResult');
    let dirty=false;
    function readSaved(){
      form.elements.experience.value=STATE.learningGuide.experience;
      form.elements.focus.value=STATE.learningGuide.focus;
      form.elements.goal.value=STATE.learningGuide.goal || '';
      if([15,30,60].includes(STATE.learningGuide.minutes)) form.elements.minutes.value=String(STATE.learningGuide.minutes);
    }
    function choices(){return {experience:form.elements.experience.value,focus:form.elements.focus.value};}
    function paint(){
      const {experience,focus}=choices();
      const route=ROUTES[focus][experience];
      const steps=route.steps.map(stepInfo);
      const done=steps.filter(step=>step.done).length;
      const next=steps.find(step=>!step.done);
      const focusInfo=FOCUSES.find(item=>item.id===focus);
      const experienceInfo=EXPERIENCES.find(item=>item.id===experience);
      const focusHref=result.contains(document.activeElement)?document.activeElement.getAttribute('href'):null;
      result.innerHTML=`<div class="sg-result-head"><div class="sec-eyebrow">Your starting route · ${steps.length} steps</div><h2 id="sgRouteHeading" tabindex="-1">${focusInfo.title}</h2><p class="sg-context">${experienceInfo.title}</p><p>${route.reason}</p><div class="sg-progress-label"><strong id="sgProgressCount">${done} of ${steps.length} explored</strong><span>Follow your own pace</span></div><progress class="study-progress" max="${steps.length}" value="${done}" aria-label="Starting route progress"></progress></div>
        <div class="sg-next" id="sgNext">${next?`<span class="sec-eyebrow">Next unfinished step</span><h3>${escapeHtml(next.title)}</h3><a class="btn-amber" href="${next.href}" id="sgContinue">Continue with this ${kindLabel(next.kind).toLowerCase()} →</a>`:`<h3>You’ve explored every step in this route.</h3><p>Revisit anything below, choose another interest, or continue through the course.</p><a class="btn-amber" href="#/lesson/${route.path}">Continue through the course →</a>`}</div>
        <ol class="sg-steps">${steps.map((step,i)=>`<li class="${step.done?'is-done':''}" data-step="${step.kind}/${step.id}"><span class="sg-step-number" aria-hidden="true">${step.done?'✓':i+1}</span><div><span class="sg-step-kind">${kindLabel(step.kind)}${step.done?' · '+step.status:''}</span><h3>${escapeHtml(step.title)}</h3><p>${step.why}</p><a href="${step.href}" aria-label="${step.done?'Revisit':'Open'} ${escapeHtml(step.title)}">${step.done?'Revisit this step':'Open this step'} →</a></div></li>`).join('')}</ol>
        <section class="sg-planner"><h3>Keep going with a daily goal</h3><p>Suggested course path: <strong>${escapeHtml(findPath(route.path).title)}</strong>. You can use this focus in the study planner and keep your existing daily goal.</p><button type="button" class="btn-ghost" id="sgUsePlanner">Use this course path in my planner</button><p id="sgPlannerStatus" class="pg-hint" role="status"></p><a class="pg-link" href="#/planner">Open study planner →</a></section><div id="sgStudio"></div>`;
      if(focusHref)[...result.querySelectorAll('a')].find(link=>link.getAttribute('href')===focusHref)?.focus({preventScroll:true});
      paintStudio();
    }
    function paintStudio(){
      const box=document.getElementById('sgStudio');
      const goal=form.elements.goal.value;
      if(!box) return;
      if(!goal){ box.replaceChildren(); return; }
      const minutes=Number(form.elements.minutes.value || STATE.learningGuide.minutes || 15);
      const experience=form.elements.experience.value;
      import('./studio/model.js').then(({buildStartRoute})=>{
        if(!box.isConnected || form.elements.goal.value!==goal || form.elements.experience.value!==experience || Number(form.elements.minutes.value || STATE.learningGuide.minutes || 15)!==minutes) return;
        const mapped=experience==='new'?'beginner':experience==='some'?'some':'experienced';
        const route=buildStartRoute({experience:mapped,goal,minutes});
        const group=(title,items)=>`<section><h4>${title}</h4>${items.length?`<ol class="sg-steps">${items.map(item=>`<li><div><h3>${escapeHtml(item.title)}</h3><p>${item.minutes} minutes</p><p>${escapeHtml(item.why)}</p><a href="${item.href}">Open this step →</a></div></li>`).join('')}</ol>`:'<p>No steps remaining.</p>'}</section>`;
        box.innerHTML=`<section class="sg-planner"><h3>Also fits this goal</h3><p>${escapeHtml(route.reason)}</p><p><a class="btn-amber" href="${route.first.href}">${escapeHtml(route.first.title)}</a></p>${group('Today',route.today)}${group('Later',route.later)}</section>`;
      }).catch(()=>{ box.textContent='The goal route could not load. The route above still works.'; });
    }
    readSaved();paint();
    status.textContent=STATE.learningGuide.updatedAt?'Your saved route is ready.':'Preview your choices, then save this route to return to it.';
    form.addEventListener('change',()=>{dirty=true;paint();status.textContent='Preview updated. Save this route to keep these choices.';});
    document.getElementById('sgWeekJump').addEventListener('click',()=>{
      const week=document.getElementById('firstWeek');week.scrollIntoView({block:'start',behavior:'instant'});
      const heading=document.getElementById('sgWeekHeading');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
    });
    document.getElementById('sgJump').addEventListener('click',()=>{
      result.scrollIntoView({block:'start',behavior:'instant'});document.getElementById('sgRouteHeading').focus({preventScroll:true});
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!form.reportValidity())return;
      STATE.learningGuide={...choices(),goal:form.elements.goal.value||'',minutes:[15,30,60].includes(Number(form.elements.minutes.value))?Number(form.elements.minutes.value):15,updatedAt:Date.now()};dirty=false;
      status.textContent=saveState()?'Your starting route is saved.':'This route is ready for this session. Choices could not be saved locally.';
    });
    result.addEventListener('click',event=>{
      if(!event.target.closest('#sgUsePlanner'))return;
      const {experience,focus}=choices();
      const pathId=ROUTES[focus][experience].path;
      STATE.studyPlan={...STATE.studyPlan,pathId,updatedAt:Date.now()};
      document.getElementById('sgPlannerStatus').textContent=saveState()?`Planner focus saved. Your daily goal remains ${STATE.studyPlan.dailyGoal} lesson${STATE.studyPlan.dailyGoal===1?'':'s'}.`:'The planner focus changed for this session, but could not be saved locally.';
    });
    currentStartGuideRefresh=()=>{
      if(!dirty){readSaved();status.textContent=STATE.learningGuide.updatedAt?'Your saved route is up to date.':'Preview your choices, then save this route to return to it.';}
      paint();
      const week=document.getElementById('sgWeekWrap');if(week)week.innerHTML=firstWeekHtml();
    };
  }
  return {EXPERIENCES,FOCUSES,ROUTES,FIRST_WEEK,stepInfo,render};
})();
