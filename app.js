(() => {
  'use strict';
  const params = new URLSearchParams(location.search), preview = Boolean(window.HISTORY_PREVIEW), practice = params.get('practice') === '1';
  const $ = id => document.getElementById(id), submit = document.querySelector('.submit-button');
  const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const today = localDate(), first = '2026-12-11';
  const requested = params.get('date'), past = !practice && Boolean(requested), date = past ? requested : today;
  const puzzle = day => Math.round((Date.parse(day)-Date.parse(first))/864e5)+1;
  const pad = n => String(n).padStart(2,'0');
  const label = day => new Intl.DateTimeFormat('en', {dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
  const href = day => day ? `?date=${encodeURIComponent(day)}` : './';
  const hub = 'https://kavishavi.github.io/quizbook/#post-history-quiz';
  const prefix = preview ? 'history_preview_' : 'history_';
  const key = prefix+'set_'+date, statsKey = prefix+'stats', lastKey = prefix+'lastVisitDate';
  const storage = {get(k){try{return JSON.parse(localStorage.getItem(k) || 'null')}catch{return null}},put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
  const go = (h) => {location.href=h};
  const dateDiff = (a,b) => (Date.parse(a)-Date.parse(b))/864e5;
  const games = [['Hinglish Wordle','hinglishwordle'],['WordMatrix','wordmatrix'],['Daily Kavita Quiz','kavita-quiz'],['Daily AI Quiz','ai-quiz'],['Daily Metallurgy Quiz','metallurgy-quiz'],['Hindi Matrix 3×3','hindimatrix/?q=3'],['Hindi Matrix 4×4','hindimatrix/?q=4']];
  const live = !preview && !practice && !past;
  if (self !== top) document.documentElement.classList.add('qb-embed');
  if (!preview && !practice) {
    window.goatcounter = {no_onload:false};
    const code = document.createElement('script');
    code.async = true; code.src='https://gc.zgo.at/count.js';
    code.dataset.goatcounter='https://kavishavi.goatcounter.com/count'; document.head.append(code);
  }
  function event(name) {
    if (practice || preview) return;
    const path = `history/${past?'past-day-':''}${name}`, marker = prefix+path+'_'+date;
    const send = () => {if (window.goatcounter?.count && !storage.get(marker)) {window.goatcounter.count({path,event:true,referrer:false}); storage.put(marker,true)}};
    if(window.goatcounter?.count) send(); else document.head.querySelector('[data-goatcounter]')?.addEventListener('load',send,{once:true});
  }
  let dates = [], qs = [], state = [], index = 0, selected = null, quizDone = false;
  const blank = (id) => ({id,status:'open',attempts:0,guesses:[]});
  const done = a => a.status !== 'open';
  const points = a => a.status==='solved' ? 11-a.attempts : 0;
  const score = () => state.reduce((s,a)=>s+points(a),0);
  const grid = () => state.map(a=>a.status==='failed'?'🟥🟥🟥': '🟧'.repeat(a.attempts-1)+'🟩'+'⬜'.repeat(3-a.attempts)).join('\n');
  const shareText = () => `Daily Indian History Quiz${practice?' (Practice)':` #${puzzle(date)}`} ${score()}/60\n\n${grid()}\n\n${hub}`;
  const persist = () => {if (!practice) storage.put(key,state)};
  const named = (tag, cls, text) => {const el=document.createElement(tag); if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
  function stats(complete=false) {
    if (past || practice) return;
    const data = storage.get(statsKey) || {played:0,total:0,streak:0,best:0,last:null};
    if (complete && data.last !== date) {
      data.played++;data.total+=score();data.streak=dateDiff(date,data.last)===1?data.streak+1:1;data.best=Math.max(data.best,data.streak);data.last=date;
      storage.put(statsKey,data);
    }
    const streak = data.last && dateDiff(date,data.last)<=1 ? data.streak : 0;
    $('stats').replaceChildren(...[['Played',data.played],['Avg score',data.played ? Math.round(data.total/data.played) : '0'],['Streak',streak],['Best streak',data.best]].map(([l,v])=>{const el=named('div','stat-pill');el.append(named('span','stat-value',v),named('span','stat-label',l));return el}));
    $('stats').hidden=false;
  }
  function countdown(){
    if (!live || !quizDone) return;
    const t=new Date(); const next=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);
    const s=Math.max(0,Math.ceil((next-t)/1000));
    $('timer').textContent=`${pad(Math.floor(s/3600))}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`;
  }
  function render(focus = false){
    const q=qs[index], a=state[index];
    $('dots').replaceChildren(...qs.map((_,i)=>{const b=named('button',`dot ${i===index?'active':''} ${state[i].status}`,i+1);b.type='button';b.setAttribute('aria-label',`Question ${i+1}${done(state[i])?', '+state[i].status:''}`);b.setAttribute('aria-current',i===index?'step':'false');b.onclick=()=>show(i);return b}));
    $('category').textContent=q.category;$('question-text').textContent=q.question;
    $('options').replaceChildren(...[1,2,3,4].map(n=>{
      const v=String(n), button=named('button','option');button.type='button';button.append(named('span','option-label',n),named('span','',q['option_'+v]));
      button.disabled=done(a)||a.guesses.includes(v);button.classList.toggle('correct-choice',done(a)&&v===q.correct_answer);button.classList.toggle('incorrect-choice',a.guesses.includes(v)&&v!==q.correct_answer);
      button.setAttribute('aria-pressed',String(selected===v));button.classList.toggle('selected',selected===v);
      button.onclick=()=>{selected=v;[...$('options').children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i+1===n));b.classList.toggle('selected',i+1===n)});submit.disabled=false}; return button;
    }));
    submit.hidden=done(a);submit.disabled=done(a)||selected===null;
    $('feedback').textContent=done(a)?(a.status==='solved'?`Correct. +${points(a)}`:'No points.'):(a.attempts?`Try again. ${3-a.attempts} left.`:'');
    const note=$('answer-note');note.hidden=!done(a);note.replaceChildren();
    if(done(a)){const src=named('a','','View source');src.href=q.source;src.target='_blank';src.rel='noopener noreferrer';note.append(document.createTextNode(q.note+' '),src)}
    $('prev').disabled=index===0;$('next').disabled=index===qs.length-1;
    quizDone=state.length===6 && state.every(done);
    $('result-section').hidden=!quizDone;
    if(quizDone){$('result').textContent=`${score()}/60`; if (live) {stats(true);$('countdown').hidden=false;countdown()} if(!past&&!practice&&!preview)event('quiz-completed');else if(past && !preview) event('quiz-completed')}
    if(focus)$('question-text').focus({preventScroll:true});
  }
  let navToken=0;
  function show(i){if(i<0||i>=qs.length)return;index=i;selected=null;navToken++;render(true)}
  submit.onclick=()=>{
    if (!qs.length || selected===null || done(state[index])) return;
    const a=state[index]; if(a.guesses.includes(selected))return;
    event('quiz-started');a.guesses.push(selected);a.attempts++;
    if(selected===qs[index].correct_answer)a.status='solved';else if(a.attempts===3)a.status='failed';
    selected=null;persist();render();
    if(done(a)){
      const answered=index, token=++navToken;
      if(!quizDone){
        setTimeout(()=>{
          if(token!==navToken||index!==answered)return;
          const ahead=state.findIndex((x,k)=>!done(x)&&k>answered);
          const target=ahead>=0?ahead:state.findIndex(x=>!done(x));
          if(target>=0&&target!==index)show(target);
        },750);
      }
      (index===qs.length-1 ? (quizDone?$('share'):$('question-text')) : $('next')).focus({preventScroll:true});
    }
    else $('options').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  };
  $('prev').onclick=()=>show(index-1);$('next').onclick=()=>show(index+1);
  $('help').onclick=()=>$('help-panel').showModal();
  $('menu').onclick=()=>$('menu-panel').showModal();
  for(const [name,slug] of games){const li=named('li'), a=named('a','',name);a.href=`https://kavishavi.github.io/${slug.includes('?')?slug:slug+'/'}`;li.append(a);$('games').append(li)}
  $('archive-button').onclick=()=>$('archive-panel').showModal();
  $('archive-play').onclick=()=>{if($('archive-select').value)go(href($('archive-select').value))};
  $('archive-today').onclick=()=>go(href());
  $('share').onclick=async()=>{
    const text=shareText();
    if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
    $('share-text').value=text;$('copy').textContent='Copy';$('share-panel').showModal();
  };
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('share-text').value);$('copy').textContent='Copied'}catch{$('share-text').select();$('copy').textContent='Select and copy'}};
  async function load(){
    const bank = preview ? window.HISTORY_DATA : await fetch('./questions.json').then(r=>{if(!r.ok)throw Error();return r.json()});
    dates=bank.days.map(d=>d.date).filter(d=>d<today).sort().reverse();
    $('archive-select').replaceChildren(...dates.map(d=>{const o=named('option','',label(d));o.value=d;return o}));$('archive-play').disabled=!dates.length;$('archive-select').disabled=!dates.length;
    if(!dates.length)$('archive-note').textContent='No past puzzles yet.';
    if(practice||preview){$('mode').textContent=preview?'Private preview. Results are not sent to Quizbook.':'Practice round. Results are not sent to Quizbook.';$('mode').hidden=false}
    if(preview)$('archive-button').hidden=true;
    qs=practice?(preview?window.HISTORY_PRACTICE:await fetch('./practice.json').then(r=>r.json())).questions:(date<=today?bank.days.find(d=>d.date===date)?.questions:null);
    if(qs?.length!==6){$('status').textContent='No puzzle for this date.';return}
    const saved=practice?null:storage.get(key);
    state=qs.map((q,i)=>{const a=saved?.[i];return a?.id===q.id&&Array.isArray(a.guesses)&&[0,1,2,3].includes(a.attempts)&&['open','failed','solved'].includes(a.status)?a:blank(q.id)});
    $('day-label').textContent=practice?'Practice':`${label(date)} · Puzzle #${puzzle(date)}${past?' · Past day':''}`;
    $('status').hidden=true;$('question-area').hidden=false;
    if(live){storage.put(lastKey,today);stats();if(!preview){const bridge=document.createElement('script');bridge.src='./quizbook.js';document.head.append(bridge)}}
    else if(!preview && self!==top){const bridge=document.createElement('script');bridge.src='./quizbook.js';document.head.append(bridge)}
    const todo=state.findIndex(a=>!done(a));index=todo<0?0:todo;render();
    if(live){setInterval(()=>{if(localDate()!==today)location.reload();else countdown()},1000)}
  }
  load().catch(()=>{$('status').textContent='The quiz could not load. Reload to try again.'});
})();
