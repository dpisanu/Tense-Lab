/* TENSE LAB — no frameworks, no analytics, no cookies, no browser storage. */
'use strict';

const TRACKS = [
  { id:'simple', title:'Simple', tint:'#eef1fd', accent:'#4569e5' },
  { id:'continuous', title:'Continuous', tint:'#e9f5f1', accent:'#1a967e' },
  { id:'perfect', title:'Perfect', tint:'#f1edfa', accent:'#8f72c9' },
  { id:'perfect-continuous', title:'Perfect Continuous', tint:'#fbece9', accent:'#cf626c' }
];
const ERAS = [
  {id:'present', title:'Present', sub:'Gegenwart'},
  {id:'past', title:'Past', sub:'Vergangenheit'},
  {id:'future', title:'Future', sub:'Zukunft'}
];
const LEVELS = {easy:'Easy',medium:'Medium',hard:'Hard',difficult:'Difficult'};
const CHECKIN_SKILLS = [
  {id:'when', title:'Wann verwenden?', short:'Verwendung', prompt:'Wann benutzt du diese Zeitform? Erkläre es in eigenen Worten.'},
  {id:'signal', title:'Signalwörter', short:'Signalwörter', prompt:'Welche typischen Signalwörter fallen dir ein? Sind sie immer ein Beweis?'},
  {id:'positive', title:'Positive (+)', short:'Bejahung (+)', prompt:'Kannst du einen bejahten englischen Satz in dieser Zeitform bilden?'},
  {id:'negative', title:'Negative (−)', short:'Verneinung (−)', prompt:'Wie verneinst du einen Satz in dieser Zeitform? Wo steht not?'},
  {id:'questions', title:'Questions & short answers', short:'Fragen & Antworten', prompt:'Wie stellst du eine Ja/Nein-Frage? Und wie antwortest du ganz kurz?'}
];
const CHECKIN_STATES = {known:'Kann ich',practice:'Noch üben',open:'Noch offen'};
const PALETTE = {present:'#1a967e',past:'#e58b4d',future:'#4569e5'};
const $ = (selector, context=document) => context.querySelector(selector);
const $$ = (selector, context=document) => [...context.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const byId = id => tenses.find(item => item.id === id);
const tone = t => `--accent:${PALETTE[t.era]};--tint:${TRACKS.find(x=>x.id===t.track).tint};`;
const shuffle = arr => {const a = [...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

let tenses = [], cards = [], labCases = [], toastTimer, drag = null;
const state = {
  page:'overview', schoolOnly:true, columns:new Set(['simple','continuous','perfect']), checkinScope:'all', checkinRatings:{},
  selected:new Set(), level:'easy', deck:[], index:0, results:[], gameTenses:[], gameLevel:'easy'
};

async function boot() {
  try {
    // Fetch files when the page loads. A refresh starts an entirely new session.
    const [tensesResponse, cardsResponse, labResponse] = await Promise.all([
      fetch('./data/tenses.json', {cache:'no-store'}),
      fetch('./data/cards.json', {cache:'no-store'}),
      fetch('./data/sentence-lab.json', {cache:'no-store'})
    ]);
    if (!tensesResponse.ok || !cardsResponse.ok || !labResponse.ok) throw new Error('Die JSON-Dateien konnten nicht geladen werden.');
    [tenses,cards,labCases] = await Promise.all([tensesResponse.json(),cardsResponse.json(),labResponse.json()]);
    if (!Array.isArray(tenses) || !Array.isArray(cards) || !Array.isArray(labCases) || !tenses.length) throw new Error('Keine Zeitformen gefunden.');
    state.selected = new Set(tenses.filter(t=>t.school).map(t=>t.id));
    renderColumnFilters(); renderOverview(); renderChoices();
    renderCheckin(); buildGame();
    labState.selected = new Set(state.selected); renderLabSetup();
    bindEvents();
  } catch(error) {
    console.error('Tense Lab startup error:',error);
    const msg = 'Daten konnten nicht geladen werden. Bitte über einen lokalen Webserver oder GitHub Pages starten (nicht per Doppelklick auf index.html).';
    $('#tenseMatrix').innerHTML = `<p class="loading" role="alert">${esc(msg)}</p>`;
    $('#deck').innerHTML = `<p class="loading" role="alert">${esc(msg)}</p>`;
    $('#labTenseChoices').innerHTML = `<p class="loading" role="alert">${esc(msg)}</p>`;
  }
}

function bindEvents() {
  document.addEventListener('click', e => {
    const presetButton = e.target.closest('[data-preset-target][data-preset]');
    if(presetButton){applyTensePreset(presetButton.dataset.presetTarget,presetButton.dataset.preset);return;}
    const labCommand = e.target.closest('[data-lab-command]');
    if(labCommand){handleLabCommand(labCommand);return;}
    const labOption = e.target.closest('[data-lab-select]');
    if(labOption){chooseLabOption(labOption);return;}
    const checkinRating = e.target.closest('[data-checkin-rating]');
    if(checkinRating){setCheckinRating(checkinRating.dataset.checkinRating,checkinRating.dataset.checkinSkill,checkinRating.dataset.rating);return;}
    const checkinExplain = e.target.closest('[data-checkin-explain]');
    if(checkinExplain){showCheckinHelp(checkinExplain.dataset.checkinExplain,checkinExplain.dataset.checkinSkill);return;}
    const reveal = e.target.closest('[data-checkin-reveal]');
    if(reveal){$('#checkinAnswer').hidden=false;reveal.hidden=true;return;}
    const openTense = e.target.closest('[data-tense-open]');
    if(openTense){showTense(openTense.dataset.tenseOpen);return;}
    const report = e.target.closest('[data-report]');
    if(report){showReport(report.dataset.report);return;}
    const zoneButton = e.target.closest('[data-zone]');
    if(zoneButton){dropCard(zoneButton.dataset.zone);return;}
    const close = e.target.closest('[data-close]');
    if(close){const dialog=close.closest('dialog');if(dialog)dialog.close();return;}
  });
  $$('#tenseDialog, #reportDialog, #checkinDialog').forEach(dialog => {
    dialog.addEventListener('click', e => {if(e.target===dialog)dialog.close();});
  });
  $('#labTenseChoices').addEventListener('change',e=>{
    if(!e.target.matches('input[data-lab-choice]'))return;
    if(e.target.checked)labState.selected.add(e.target.value);else labState.selected.delete(e.target.value);
    e.target.closest('.lab-pick')?.classList.toggle('is-active',e.target.checked);
    syncPresetButtons('lab',labState.selected);
  });
  $('#labLevels').addEventListener('change',e=>{if(e.target.name==='labLevel')labState.level=e.target.value;});
  $('#labStart').addEventListener('click',startLab);
  document.addEventListener('input',e=>{if(e.target.id==='labFormInput')labState.answer.form=e.target.value;});
  $('#schoolOnly').addEventListener('change', e=>{state.schoolOnly=e.target.checked;renderOverview();});
  $('#columnFilters').addEventListener('change', e => {
    if(!e.target.matches('input[data-column]'))return;
    const id=e.target.dataset.column;
    if(e.target.checked) state.columns.add(id); else state.columns.delete(id);
    if(state.columns.size===0){state.columns.add(id);e.target.checked=true;showToast('Mindestens eine Spalte muss sichtbar bleiben.');}
    renderOverview();
  });
  $('#tenseChoices').addEventListener('change', e => {
    if(!e.target.matches('input[data-choice]'))return;
    if(e.target.checked)state.selected.add(e.target.value);else state.selected.delete(e.target.value);
    updateChoiceClasses();
  });
  $$('input[name="difficulty"]').forEach(radio=>radio.addEventListener('change',e=>{if(e.target.checked)state.level=e.target.value;}));
  $('#startGame').addEventListener('click',buildGame);
  $('#resetCheckin').addEventListener('click',()=>{
    const count=Object.keys(state.checkinRatings).length;
    if(!count){showToast('Noch keine Markierungen vorhanden.');return;}
    if(window.confirm('Alle Lernstand-Markierungen dieser Sitzung löschen?')){
      state.checkinRatings={};renderCheckin();showToast('Lernstand zurückgesetzt.');
    }
  });
  // Tap the zone to sort, or drag the top card to the zone on phones/tablets/desktop.
  const deckEl=$('#deck');
  deckEl.addEventListener('pointerdown',startDrag);
  deckEl.addEventListener('pointermove',moveDrag);
  deckEl.addEventListener('pointerup',endDrag);
  deckEl.addEventListener('pointercancel',cancelDrag);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') cancelDrag();
  });
}

function switchTab(name){
  if(!['overview','practice','checkin','lab'].includes(name))return;
  state.page=name;
  $$('.page').forEach(page=>{const active=page.id===`page-${name}`;page.hidden=!active;page.classList.toggle('is-active',active);});
  $$('.tab').forEach(tab=>{const active=tab.dataset.tab===name;tab.classList.toggle('is-active',active);if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');});
  window.scrollTo({top:0,behavior:'instant'});
}

function renderColumnFilters(){
  $('#columnFilters').innerHTML = `<legend>Spalten anzeigen</legend>` + TRACKS.map(t=>`<label class="column-toggle"><input type="checkbox" data-column="${t.id}" ${state.columns.has(t.id)?'checked':''}><span>${esc(t.title)}</span></label>`).join('');
}
function renderOverview(){
  const columns=TRACKS.filter(x=>state.columns.has(x.id));
  const parts=[`<div class="matrix-axis">TIME ↘</div>`,...columns.map(c=>`<div class="matrix-col-heading" style="--accent:${c.accent}">${esc(c.title)}</div>`)];
  for(const era of ERAS){
    parts.push(`<div class="matrix-row-heading" style="border-left:3px solid ${PALETTE[era.id]}">${esc(era.title)}<small>${esc(era.sub)}</small></div>`);
    for(const col of columns){
      const cell=tenses.filter(t=>t.era===era.id && t.track===col.id && (!state.schoolOnly||t.school));
      if(!cell.length){parts.push(`<div class="matrix-cell is-later"><strong>Not yet.</strong><span>${state.schoolOnly?'Noch kein Schulstoff':'Keine Zeitform'}</span></div>`);continue;}
      parts.push(`<div class="matrix-cell ${cell.length>1?'cell-with-two':''}">${cell.map(t=>`<button type="button" class="tense-tile ${cell.length>1?'tiny':''}" data-tense-open="${esc(t.id)}" style="${tone(t)}" aria-label="${esc(t.name)}: Regeln und Beispiele anzeigen"><div class="tile-top"><strong>${esc(t.name)}</strong><span class="tile-arrow" aria-hidden="true">↗</span></div><span class="tile-formula">${esc(t.formula)}</span><span class="tile-when">${esc(t.short)}</span>${cell.length>1?'':`<span class="tile-example">${esc(t.examples.positive)}</span>`}<span class="tile-tag">${t.school?'KLASSE 7':'EXTRA'}</span></button>`).join('')}</div>`);
    }
  }
  const el=$('#tenseMatrix');el.style.setProperty('--grid-columns',columns.length);el.innerHTML=parts.join('');
  el.style.minWidth=`${106+columns.length*220+columns.length*10}px`;
}

// All three modules share the same preset labels, interaction and active state.
// A manual selection has no highlighted preset unless it exactly matches one.
function presetFromSelection(selection){
  if(selection.size===0)return 'none';
  const school=tenses.filter(t=>t.school);
  if(selection.size===school.length && school.every(t=>selection.has(t.id)))return 'school';
  if(selection.size===tenses.length && tenses.every(t=>selection.has(t.id)))return 'all';
  return null;
}
function syncPresetButtons(target,selection){
  const active=presetFromSelection(selection);
  $$(`[data-preset-target="${target}"]`).forEach(button=>{
    const preset=button.dataset.preset;
    if(preset==='school')button.textContent=`Schulstoff (${tenses.filter(t=>t.school).length})`;
    if(preset==='all')button.textContent=`Alle (${tenses.length})`;
    const pressed=preset===active;
    button.classList.toggle('is-active',pressed);
    button.setAttribute('aria-pressed',String(pressed));
  });
}
function applyTensePreset(target,preset){
  if(!['practice','lab','checkin'].includes(target)||!['school','all','none'].includes(preset))return;
  if(target==='checkin'){
    state.checkinScope=preset;
    renderCheckin();
    return;
  }
  const ids=preset==='none'?[]:tenses.filter(t=>preset==='all'||t.school).map(t=>t.id);
  if(target==='practice')setChoices(ids);
  if(target==='lab'){
    labState.selected=new Set(ids);
    renderLabSetup();
  }
}

function renderChoices(){
  // School content goes first; advanced forms are optional.
  const ordered=[...tenses.filter(t=>t.school),...tenses.filter(t=>!t.school)];
  $('#tenseChoices').innerHTML=ordered.map(t=>`<label class="choice ${state.selected.has(t.id)?'is-checked':''} ${t.school?'':'is-advanced'}"><input type="checkbox" data-choice="1" value="${esc(t.id)}" ${state.selected.has(t.id)?'checked':''}><span><strong>${esc(t.name)}</strong><small>${esc(t.de)}${t.school?'':' · Extra'}</small></span></label>`).join('');
  syncPresetButtons('practice',state.selected);
}
function updateChoiceClasses(){
  $$('.choice',$('#tenseChoices')).forEach(label=>label.classList.toggle('is-checked',$('input',label).checked));
  syncPresetButtons('practice',state.selected);
}
function setChoices(ids){state.selected=new Set(ids);renderChoices();}

function buildGame(){
  const chosen=tenses.filter(t=>state.selected.has(t.id));
  if(!chosen.length){$('#settingsError').hidden=false;$('#tenseChoices').scrollIntoView({behavior:'smooth',block:'center'});return;}
  $('#settingsError').hidden=true;
  state.gameTenses=chosen.map(t=>t.id);state.gameLevel=state.level;
  // Fairly distribute up to three cards per selected tense, then shuffle the combined stack.
  const picked=chosen.flatMap(t=>shuffle(cards.filter(card=>card.tense===t.id&&card.difficulty===state.gameLevel)).slice(0,3));
  state.deck=shuffle(picked);state.results=[];state.index=0;
  renderZones();renderDeck();$('#finished').hidden=true;
  if(state.page==='practice')showToast(`${state.deck.length} Karten bereit. Los geht’s!`);
}
function renderSentence(card){
  const phrase=card.focus;
  if(typeof phrase!=='string'||!phrase)return esc(card.sentence);
  const i=card.sentence.indexOf(phrase);
  if(i<0)return esc(card.sentence);
  return esc(card.sentence.slice(0,i)) + `<mark class="focus-highlight">${esc(phrase)}</mark>` + esc(card.sentence.slice(i+phrase.length));
}
function renderDeck(){
  const total=state.deck.length,done=state.index;
  $('#progressLabel').textContent=`${done} / ${total} Karten`;
  $('#progressBar').style.width=total?`${100*done/total}%`:'0%';
  if(done>=total){
    $('#deck').innerHTML='<div class="deck-empty"><strong>Stack cleared ✓</strong><span>Alle Karten wurden zugeordnet.</span></div>';
    if(total>0)finishGame();
    return;
  }
  const current=state.deck[done];
  $('#deck').innerHTML=`${total-done>=3?'<div class="postit back-two" aria-hidden="true"></div>':''}${total-done>=2?'<div class="postit back-one" aria-hidden="true"></div>':''}<button type="button" class="postit current" aria-label="Karte ${done+1} von ${total}: ${esc(current.sentence)}. Ziehe sie in die richtige Zeitform oder tippe unten auf ein Feld."><span class="postit-number">CARD ${String(done+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}</span><span class="postit-sentence">${renderSentence(current)}</span><span class="postit-foot"><span>${esc(LEVELS[state.gameLevel])} MODE</span><span>DRAG ME ↗</span></span></button>`;
}
function renderZones(){
  $('#dropZones').innerHTML=state.gameTenses.map(id=>{
    const t=byId(id);const results=state.results.filter(x=>x.guessed===id);
    const good=results.filter(x=>x.correct).length,bad=results.length-good;
    return `<div class="drop-zone" data-dropzone="${esc(id)}" style="--accent:${PALETTE[t.era]}"><button type="button" class="zone-target" data-zone="${esc(id)}" aria-label="Karte zu ${esc(t.name)} zuordnen"><div class="zone-head"><span class="zone-swatch"></span><span class="zone-swatch" style="opacity:.2"></span></div><div class="zone-name">${esc(t.name)}</div><div class="zone-formula">${esc(t.formula)}</div></button><div class="zone-bottom"><div class="score-row" aria-label="${good} richtig, ${bad} falsch"><span class="score-good">✓ ${good}</span><span class="score-bad">✕ ${bad}</span></div><button type="button" class="report-btn" data-report="${esc(id)}" aria-label="Auswertung für ${esc(t.name)} anzeigen">Show me ↗</button></div></div>`;
  }).join('');
}
function dropCard(id){
  if(state.index>=state.deck.length)return;
  if(!state.gameTenses.includes(id))return;
  const card=state.deck[state.index];
  state.results.push({sentence:card.sentence,correct:card.tense===id,guessed:id,actual:card.tense,focus:card.focus||null});
  state.index++;renderZones();renderDeck();
}
function finishGame(){
  const correct=state.results.filter(r=>r.correct).length,total=state.deck.length;
  $('#finished').hidden=false;
  $('#finished').innerHTML=`<h3>Set complete<span class="period">.</span></h3><div class="finished-stats">${correct} / ${total} richtig zugeordnet</div><p>Gut gemacht – auch aus Fehlern lernt man. Öffne <strong>Show me</strong> unter den Feldern und schau dir die Begründungen an. Ein neues Set mischt die Karten neu.</p><div class="finished-actions"><button type="button" class="btn btn-accent" id="againBtn">Noch eine Runde ↗</button><button type="button" class="btn btn-dark" id="overviewBtn">Zum Spickzettel</button></div>`;
  $('#againBtn').addEventListener('click',buildGame);
  $('#overviewBtn').addEventListener('click',()=>switchTab('overview'));
}

// Self-check is an intentionally separate, session-only assessment of all 13 tenses.
// A rating is stored only in this page's JS state (never cookies, localStorage or a server).
function checkinKey(id, skill){return `${id}:${skill}`;}
function visibleCheckinTenses(){
  const visible=tenses.filter(t=>state.checkinScope==='all'||(state.checkinScope==='school'&&t.school));
  return [...visible].sort((a,b)=>{
    const eraOrder=['present','past','future'];
    return eraOrder.indexOf(a.era)-eraOrder.indexOf(b.era) ||
      (a.track==='simple' ? -1 : a.track==='continuous'? 0 : a.track==='perfect'?1:2)-
      (b.track==='simple' ? -1 : b.track==='continuous'? 0 : b.track==='perfect'?1:2) ||
      a.name.localeCompare(b.name);
  });
}
function setCheckinRating(id,skill,value){
  if(!byId(id)||!CHECKIN_SKILLS.some(item=>item.id===skill)||!['known','practice'].includes(value))return;
  const key=checkinKey(id,skill);
  if(state.checkinRatings[key]===value)delete state.checkinRatings[key];
  else state.checkinRatings[key]=value;
  renderCheckin();
  // Re-rendering the matrix must not strand keyboard users at the document root.
  if(!$('#checkinDialog').open){
    const replacement=$$('.checkin-table [data-checkin-rating]').find(button=>
      button.dataset.checkinRating===id && button.dataset.checkinSkill===skill && button.dataset.rating===value);
    if(replacement)replacement.focus({preventScroll:true});
  }
  // Rating buttons are also inside the dialog. Keep the dialog open as the student works.
  const dialog=$('#checkinDialog');
  if(dialog.open){
    $$('.checkin-dialog-rating',dialog).forEach(button=>{
      const active=state.checkinRatings[key]===button.dataset.rating;
      button.classList.toggle('is-chosen',active);
      button.setAttribute('aria-pressed',String(active));
    });
  }
}
function renderCheckin(){
  const visible=visibleCheckinTenses();
  syncPresetButtons('checkin',new Set(visible.map(t=>t.id)));
  let mastered=0, practice=0;
  visible.forEach(t=>CHECKIN_SKILLS.forEach(skill=>{
    const rating=state.checkinRatings[checkinKey(t.id,skill.id)];
    if(rating==='known')mastered++;
    if(rating==='practice')practice++;
  }));
  const total=visible.length*CHECKIN_SKILLS.length;
  const open=total-mastered-practice;
  $('#checkinMetrics').innerHTML=`
    <div class="checkin-metric"><strong>${mastered}<small> / ${total}</small></strong><span>Kann ich ✓</span><div class="metric-track"><i style="width:${total?mastered/total*100:0}%"></i></div></div>
    <div class="checkin-metric"><strong>${practice}</strong><span>Noch üben ↻</span></div>
    <div class="checkin-metric"><strong>${open}</strong><span>Noch offen ◯</span></div>
    <div class="checkin-metric view-count"><strong>${visible.length}<small> / ${tenses.length}</small></strong><span>Zeitformen sichtbar</span></div>`;
  let html=`<div class="checkin-table-head"><div class="checkin-heading-tense">I KNOW… <span>ZEITFORM</span></div>${CHECKIN_SKILLS.map(s=>`<div class="checkin-heading-skill">${esc(s.title)}</div>`).join('')}</div>`;
  let lastEra='';
  for(const t of visible){
    if(t.era!==lastEra){lastEra=t.era;const era=ERAS.find(x=>x.id===t.era);html+=`<div class="checkin-era" style="--accent:${PALETTE[t.era]}"><span class="checkin-era-bar"></span>${esc(era.title)} <small>— ${esc(era.sub)}</small></div>`;}
    html+=`<div class="checkin-row" style="--accent:${PALETTE[t.era]}"><div class="checkin-tense-name"><button class="checkin-tense-link" type="button" data-tense-open="${esc(t.id)}" aria-label="Regeln für ${esc(t.name)} öffnen"><strong>${esc(t.name)}</strong><span aria-hidden="true">↗</span></button><span class="checkin-tense-formula">${esc(t.formula)}</span>${t.school?'<span class="checkin-school-tag">KLASSE 7</span>':'<span class="checkin-extra-tag">EXTRA</span>'}</div>`;
    for(const skill of CHECKIN_SKILLS){
      const rating=state.checkinRatings[checkinKey(t.id,skill.id)]||'open';
      html+=`<div class="checkin-cell is-${rating}" data-checkin-cell="${esc(t.id)}:${skill.id}">
        <span class="checkin-mobile-label">${esc(skill.short)}</span>
        <div class="checkin-cell-action">
          <button type="button" class="checkin-toggle known ${rating==='known'?'is-chosen':''}" data-checkin-rating="${esc(t.id)}" data-checkin-skill="${skill.id}" data-rating="known" aria-pressed="${rating==='known'}" aria-label="${esc(t.name)}: ${esc(skill.title)} – kann ich" title="Kann ich">✓</button>
          <button type="button" class="checkin-toggle practice ${rating==='practice'?'is-chosen':''}" data-checkin-rating="${esc(t.id)}" data-checkin-skill="${skill.id}" data-rating="practice" aria-pressed="${rating==='practice'}" aria-label="${esc(t.name)}: ${esc(skill.title)} – noch üben" title="Noch üben">↻</button>
          <button type="button" class="checkin-cell-help" data-checkin-explain="${esc(t.id)}" data-checkin-skill="${skill.id}" aria-label="${esc(t.name)}: ${esc(skill.title)} – Mini-Check öffnen" title="Mini-Check mit Beispielen">?</button>
        </div><span class="checkin-status-label">${CHECKIN_STATES[rating]}</span></div>`;
    }
    html+='</div>';
  }
  $('#checkinTable').innerHTML=visible.length?html:'<div class="checkin-empty"><strong>Keine Zeitformen ausgewählt.</strong><p>Wähle „Schulstoff (7)“ oder „Alle (13)“, um deine Lern-Matrix anzuzeigen. Deine bisherigen Markierungen bleiben erhalten.</p></div>';
  renderCheckinFocus(visible);
}
function renderCheckinFocus(visible){
  if(!visible.length){
    $('#checkinFocus').innerHTML='<p class="checkin-empty-note">Wähle zuerst Zeitformen aus, um deinen Lernfokus anzuzeigen.</p>';
    return;
  }
  const skillTotals=CHECKIN_SKILLS.map(skill=>{
    const known=visible.filter(t=>state.checkinRatings[checkinKey(t.id,skill.id)]==='known').length;
    const practice=visible.filter(t=>state.checkinRatings[checkinKey(t.id,skill.id)]==='practice').length;
    return {...skill,known,practice,open:visible.length-known-practice};
  });
  const allUnmarked=skillTotals.every(s=>s.known===0&&s.practice===0);
  const attention=[...skillTotals].sort((a,b)=>b.practice-a.practice || b.open-a.open || a.known-b.known)[0];
  const firstNeedsPractice=visible.find(t=>state.checkinRatings[checkinKey(t.id,attention.id)]==='practice');
  const firstOpen=visible.find(t=>!state.checkinRatings[checkinKey(t.id,attention.id)]);
  const suggested=firstNeedsPractice||firstOpen;
  $('#checkinFocus').innerHTML=`<div class="checkin-focus-bars">${skillTotals.map(s=>`
    <div class="checkin-focus-item"><div class="focus-item-head"><strong>${esc(s.short)}</strong><span>${s.known} / ${visible.length} sicher</span></div>
    <div class="focus-track"><span style="width:${s.known/visible.length*100}%"></span></div>
    <small>${s.practice} zum Üben · ${s.open} offen</small></div>`).join('')}</div>
    <div class="focus-advice">${allUnmarked?'<strong>Ready when you are.</strong><p>Starte mit einer Zeitform. Überlege erst selbst und öffne dann den Mini-Check mit <b>?</b>.</p>':`<strong>${skillTotals.every(s=>s.known===visible.length)?'Alles grün. Stark!':'Dein Fokus: '+esc(attention.short)}</strong><p>${skillTotals.every(s=>s.known===visible.length)?'Alle sichtbaren Bereiche hast du als sicher markiert. Du kannst im Test me dein Wissen prüfen.':'Du hast hier '+attention.practice+' Bereiche als „Noch üben“ markiert und '+attention.open+' noch nicht eingeschätzt. Nimm dir einen davon vor.'}</p>`}
    ${suggested?`<button class="btn btn-dark" type="button" data-checkin-explain="${esc(suggested.id)}" data-checkin-skill="${attention.id}">Mini-Check: ${esc(suggested.name)} ↗</button>`:`<button class="btn btn-dark" type="button" data-tab="practice">Test me öffnen ↗</button>`}</div>`;
}
function checkinAnswer(t,skill){
  const info=t.checkin||{};
  const example=(label,sentence)=>`<div class="checkin-answer-example"><small>${label}</small><strong>${esc(sentence)}</strong></div>`;
  switch(skill){
    case 'when':return `<p>${esc(t.when)}</p>${example('WORAN ERKENNST DU ES?',t.recognition)}<div class="tip-block"><strong>Merke:</strong> ${esc(t.tip)}</div>`;
    case 'signal':return `<div class="checkin-signal-list">${t.signal.split('·').map(x=>`<span>${esc(x.trim())}</span>`).join('')}</div>${example('BEJAHTER BEISPIELSATZ',t.examples.positive)}${example('VERNEINTER BEISPIELSATZ',t.examples.negative)}<div class="tip-block"><strong>Achtung:</strong> Signalwörter sind Hinweise, keine sicheren Regeln. Entscheidend sind Bedeutung und Verbform.</div>`;
    case 'positive':return `<div class="checkin-answer-formula">${esc(t.formula)}</div>${example('BEISPIEL (+)',t.examples.positive)}<p class="checkin-note">Denk an das Subjekt und die richtige Verbform.</p>`;
    case 'negative':return `<div class="checkin-answer-formula">${esc(info.negativeFormula||t.formula)}</div>${example('BEISPIEL (−)',t.examples.negative)}<div class="tip-block"><strong>Merke:</strong> ${esc(t.tip)}</div>`;
    case 'questions':return `<div class="checkin-answer-formula">${esc(info.questionFormula||t.formula)}</div>${example('FRAGE (?)',t.examples.question)}<div class="checkin-short-answers"><div class="short-yes">✓ ${esc(info.shortAnswers?.yes||'Yes, ...')}</div><div class="short-no">✕ ${esc(info.shortAnswers?.no||'No, ...')}</div></div><p class="checkin-note">Kurzantworten wiederholen normalerweise nur das passende Hilfsverb.</p>`;
    default:return '';
  }
}
function showCheckinHelp(id,skillId){
  const t=byId(id),skill=CHECKIN_SKILLS.find(x=>x.id===skillId);
  if(!t||!skill)return;
  const rating=state.checkinRatings[checkinKey(id,skillId)]||'open';
  $('#checkinDialogContent').innerHTML=`<header class="modal-header" style="${tone(t)}"><span class="modal-eyebrow">SELF-CHECK / ${esc(skill.short.toUpperCase())}</span><button type="button" class="close-modal" data-close aria-label="Schließen">×</button><h2 id="checkinDialogTitle">${esc(t.name)}</h2><p class="modal-subtitle">${esc(skill.title)}</p></header>
  <div class="modal-body"><div class="checkin-question"><span>DEIN MINI-CHECK</span><h3>${esc(skill.prompt)}</h3><p>Erst im Kopf beantworten, dann die Lösung ansehen.</p></div>
  <button type="button" class="btn btn-accent checkin-reveal" data-checkin-reveal>Antwort aufdecken ↓</button><div id="checkinAnswer" class="checkin-answer" hidden><span class="answer-eyebrow">DIE LÖSUNG</span>${checkinAnswer(t,skillId)}</div>
  <div class="checkin-dialog-ratings"><p>Wie sicher fühlst du dich?</p><div class="checkin-dialog-actions"><button type="button" class="checkin-dialog-rating practice ${rating==='practice'?'is-chosen':''}" aria-pressed="${rating==='practice'}" data-checkin-rating="${esc(id)}" data-checkin-skill="${skillId}" data-rating="practice">↻ Noch üben</button><button type="button" class="checkin-dialog-rating known ${rating==='known'?'is-chosen':''}" aria-pressed="${rating==='known'}" data-checkin-rating="${esc(id)}" data-checkin-skill="${skillId}" data-rating="known">✓ Kann ich</button></div></div><div class="modal-close-footer"><button class="btn btn-dark" type="button" data-close>Zur Matrix ↗</button></div></div>`;
  $('#checkinDialog').showModal();
}

function showTense(id){
  const t=byId(id);if(!t)return;
  $('#tenseDialogContent').innerHTML=`<header class="modal-header" style="${tone(t)}"><span class="modal-eyebrow">${t.school?'CLASS 7 / MUST KNOW':'EXTRA / LEVEL UP'} · ${esc(t.era.toUpperCase())}</span><button type="button" class="close-modal" data-close aria-label="Schließen">×</button><h2 id="tenseDialogTitle">${esc(t.name)}</h2><p class="modal-subtitle">${esc(t.de)}</p></header><div class="modal-body"><p class="modal-intro"><strong>Wann?</strong> ${esc(t.when)}</p><div class="formula-box"><small>DIE FORMEL</small><strong>${esc(t.formula)}</strong></div><div class="formula-parts">${t.parts.map(p=>`<div class="formula-part"><span>${esc(p.label)}</span><strong>${esc(p.value)}</strong></div>`).join('')}</div><h3 class="modal-subheading">So sieht die Form aus</h3><div class="conjugation">${t.conjugation.map(line=>`<div>${esc(line)}</div>`).join('')}</div><h3 class="modal-subheading">Beispiele</h3><div class="example-list"><div class="example"><span class="example-label pos">+</span><span>${esc(t.examples.positive)}</span></div><div class="example"><span class="example-label neg">−</span><span>${esc(t.examples.negative)}</span></div><div class="example"><span class="example-label que">?</span><span>${esc(t.examples.question)}</span></div></div><h3 class="modal-subheading">Typische Signalwörter</h3><p class="signal">${esc(t.signal)}</p><div class="tip-block"><strong>Wichtig:</strong> ${esc(t.tip)}</div><div class="modal-close-footer"><button class="btn btn-dark" type="button" data-close>Verstanden ✓</button></div></div>`;
  $('#tenseDialog').showModal();
}

function showReport(id){
  const tense=byId(id);if(!tense)return;
  const items=state.results.filter(r=>r.guessed===id);
  const wrong=items.filter(r=>!r.correct),right=items.filter(r=>r.correct);
  const itemMarkup=(r,bad)=>{
    const actual=byId(r.actual);
    return `<div class="report-item ${bad?'error':'correct'}"><strong>${esc(r.sentence)}</strong>${bad?`<p><span class="actual">Hier abgelegt: ${esc(tense.name)}.</span> <span class="expected">Richtig wäre: ${esc(actual.name)}.</span></p><p><strong>Warum?</strong> ${esc(actual.recognition)} Bei ${esc(tense.name)} wäre die Form <em>${esc(tense.formula)}</em>.</p>`:`<p>Richtig: ${esc(tense.name)} · ${esc(tense.recognition)}</p>`}</div>`;
  };
  $('#reportDialogContent').innerHTML=`<header class="modal-header" style="${tone(tense)}"><span class="modal-eyebrow">RESULTS / DEIN LERNREPORT</span><button type="button" class="close-modal" data-close aria-label="Schließen">×</button><h2 id="reportDialogTitle">${esc(tense.name)}</h2><p class="modal-subtitle">So hast du die Karten in diesem Feld einsortiert.</p></header><div class="modal-body"><div class="report-stats"><div class="report-stat"><strong>${items.length}</strong><span>abgelegt</span></div><div class="report-stat good"><strong>${right.length}</strong><span>richtig</span></div><div class="report-stat bad"><strong>${wrong.length}</strong><span>falsch</span></div></div>${!items.length?'<div class="report-empty">Hier liegen noch keine Karten. Probier es aus!</div>':`${wrong.length?`<h3 class="report-section-heading">Noch mal anschauen (${wrong.length})</h3><div class="report-list">${wrong.map(r=>itemMarkup(r,true)).join('')}</div>`:'<div class="report-empty">Bisher keine Fehler in diesem Feld. Nice.</div>'}${right.length?`<h3 class="report-section-heading">Richtig zugeordnet (${right.length})</h3><div class="report-list">${right.map(r=>itemMarkup(r,false)).join('')}</div>`:''}`}<div class="modal-close-footer"><button class="btn btn-dark" type="button" data-close>Zurück zum Test ↗</button></div></div>`;
  $('#reportDialog').showModal();
}

// Pointer Events work on mouse and touch. No HTML5-only drag API needed.
function startDrag(e){
  const el=e.target.closest('.postit.current');
  if(!el||state.index>=state.deck.length||e.button!==0)return;
  drag={el,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,dragging:false,ghost:null};
  try{el.setPointerCapture(e.pointerId);}catch(_error){}
}
function moveDrag(e){
  if(!drag||e.pointerId!==drag.pointerId)return;
  if(!drag.dragging&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>10){
    drag.dragging=true;
    drag.ghost=drag.el.cloneNode(true);
    drag.ghost.classList.add('drag-ghost');
    drag.ghost.classList.remove('current');
    drag.ghost.setAttribute('aria-hidden','true');
    drag.ghost.style.cssText='position:fixed;z-index:90;inset:auto;width:min(400px,75vw);height:190px;min-height:0;pointer-events:none;transform:translate(-50%,-50%) rotate(2deg);opacity:.96;';
    document.body.appendChild(drag.ghost);
    drag.el.style.opacity='.35';
  }
  if(!drag.dragging)return;
  if(e.cancelable)e.preventDefault();
  drag.ghost.style.left=`${e.clientX}px`;
  drag.ghost.style.top=`${e.clientY}px`;
  $$('.drop-zone.is-over').forEach(el=>el.classList.remove('is-over'));
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-zone');
  if(target)target.classList.add('is-over');
}
function endDrag(e){
  if(!drag||e.pointerId!==drag.pointerId)return;
  const active=drag.dragging;
  const id=active?document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-zone')?.dataset.dropzone:null;
  cancelDrag();
  if(id)dropCard(id);
}
function cancelDrag(){
  if(!drag)return;
  if(drag.ghost)drag.ghost.remove();
  if(drag.el?.isConnected)drag.el.style.opacity='';
  $$('.drop-zone.is-over').forEach(el=>el.classList.remove('is-over'));
  drag=null;
}
function showToast(text){
  const toast=$('#toast');toast.textContent=text;toast.classList.add('is-visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('is-visible'),2300);
}

// The Sentence Lab runs wholly in memory. Cases are read-only JSON content.
const labState = {selected:new Set(),level:'easy',deck:[],index:0,score:0,results:[],
  answer:null,locked:false,clueHint:false,tenseOptions:[],formOptions:[],reasonOptions:[],feedback:null};
const LAB_RIVALS = {
  'simple-present':['present-progressive','simple-past','present-perfect'],
  'present-progressive':['simple-present','past-progressive','present-perfect'],
  'simple-past':['past-progressive','present-perfect','past-perfect'],
  'past-progressive':['simple-past','past-perfect-progressive','present-progressive'],
  'present-perfect':['simple-past','present-perfect-progressive','past-perfect'],
  'going-to-future':['will-future','future-progressive','simple-present'],
  'will-future':['going-to-future','future-progressive','simple-present'],
  'present-perfect-progressive':['present-perfect','past-perfect-progressive','present-progressive'],
  'past-perfect':['simple-past','past-progressive','present-perfect'],
  'past-perfect-progressive':['past-perfect','past-progressive','present-perfect-progressive'],
  'future-progressive':['will-future','future-perfect','going-to-future'],
  'future-perfect':['future-progressive','will-future','future-perfect-progressive'],
  'future-perfect-progressive':['future-perfect','present-perfect-progressive','future-progressive']
};
function renderLabSetup(){
  const ordered=[...tenses.filter(t=>t.school),...tenses.filter(t=>!t.school)];
  $('#labTenseChoices').innerHTML=ordered.map(t=>`<label class="lab-pick ${labState.selected.has(t.id)?'is-active':''}">
  <input data-lab-choice type="checkbox" value="${esc(t.id)}" ${labState.selected.has(t.id)?'checked':''}>
  <span>${esc(t.name)}</span><small>${t.school?'07 / SCHULE':'EXTRA'}</small></label>`).join('');
  $$('#labLevels input').forEach(el=>{el.checked=el.value===labState.level;});
  syncPresetButtons('lab',labState.selected);
}
function pickLabDeck(cases){
  const pools=shuffle([...labState.selected]).map(id=>shuffle(cases.filter(c=>c.tense===id)));
  const goal=Math.max(10,labState.selected.size),picked=[];
  while(picked.length<goal && pools.some(p=>p.length)){
    const cycle=shuffle(pools.filter(p=>p.length));
    for(const pool of cycle){if(picked.length<goal)picked.push(pool.pop());}
  }
  return shuffle(picked);
}
function startLab(){
  const err=$('#labError');err.hidden=true;
  if(!labState.selected.size){err.textContent='Wähle mindestens eine Zeitform aus.';err.hidden=false;return;}
  const available=labCases.filter(c=>labState.selected.has(c.tense)&&c.difficulty===labState.level);
  if(!available.length){err.textContent='Für diese Auswahl gibt es noch keine Fälle.';err.hidden=false;return;}
  labState.deck=pickLabDeck(available);labState.index=0;labState.score=0;labState.results=[];
  $('#labSetup').hidden=true;$('#labStage').hidden=false;
  newLabCase();$('#labStage').scrollIntoView({block:'start',behavior:'smooth'});
}
function newLabCase(){
  const c=labState.deck[labState.index];if(!c){renderLabSummary();return;}
  labState.answer={tense:'',form:'',reason:'',clues:new Set(),noSignal:false};
  labState.locked=false;labState.clueHint=false;labState.feedback=null;
  const preferred=LAB_RIVALS[c.tense]||[];
  const all=shuffle([...labState.selected].filter(id=>id!==c.tense));
  const rivals=[...new Set([...all,...preferred,...shuffle(tenses.map(t=>t.id))])].filter(id=>id!==c.tense && byId(id)).slice(0,3);
  labState.tenseOptions=shuffle([c.tense,...rivals]);
  labState.formOptions=shuffle(c.choices);
  labState.reasonOptions=shuffle(c.reasons);
  renderLabCase();
}
function labSentence(c,showSolution=false){
  return c.segments.map((seg,i)=>{
    if(seg.blank){return `<span class="lab-gap ${showSolution?'solved':''}">${showSolution?esc(c.correctForm):'________'} <small>(${esc(seg.blank)})</small></span>`;}
    const selected=labState.answer?.clues.has(i);
    const kind=showSolution ? (seg.role==='decisive'?'answer-key':seg.role==='supporting'?'answer-support':'') : selected?'is-marked':'';
    return `<button type="button" class="lab-token ${kind}" data-lab-select="clue" data-index="${i}" aria-pressed="${selected?'true':'false'}" ${labState.locked?'disabled':''} title="Textstück als Hinweis markieren">${esc(seg.text)}</button>`;
  }).join('');
}
function labButtons(name,options,selected){
  return options.map(opt=>{
    const val=typeof opt==='string'?opt:opt.id;
    const label=typeof opt==='string'?opt:opt.text_de;
    return `<button type="button" class="lab-option ${selected===val?'selected':''}" data-lab-select="${name}" data-value="${esc(val)}" aria-pressed="${selected===val}" ${labState.locked?'disabled':''}>${esc(label)}${selected===val?'<span aria-hidden="true">✓</span>':''}</button>`;
  }).join('');
}
function renderLabCase(){
  const c=labState.deck[labState.index];
  $('#labCounter').textContent=`${String(labState.index+1).padStart(2,'0')} / ${String(labState.deck.length).padStart(2,'0')}`;
  $('#labPoints').textContent=String(labState.score);
  $('#labProgressFill').style.width=`${labState.index/labState.deck.length*100}%`;
  const easy=labState.level!=='difficult';
  const formControl=easy?`<div class="lab-choices">${labButtons('form',labState.formOptions,labState.answer.form)}</div>`
    :`<label class="lab-type-label" for="labFormInput">Deine Verbform</label><input id="labFormInput" class="lab-form-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. had been waiting" value="${esc(labState.answer.form)}" ${labState.locked?'disabled':''}><p class="lab-field-note">Schreibe die ganze Form inklusive Hilfsverb(en). Rechtschreibung zählt, Groß-/Kleinschreibung nicht.</p>`;
  const main=`<div class="lab-case-paper"><div class="lab-case-top"><span>${c.mode==='story'?'STORY CASE':'SENTENCE CASE'}</span><span>${esc(LEVELS[c.difficulty]).toUpperCase()} / ${esc(byId(c.tense)?.era.toUpperCase())}</span></div>
    ${c.context_de?`<p class="lab-context"><strong>Situation:</strong> ${esc(c.context_de)}</p>`:''}
    <div class="lab-sentence" aria-label="Satz mit einer Lücke, Textteile können markiert werden">${labSentence(c,labState.locked)}</div>
    <div class="lab-mark-guide"><span class="lab-mark-dot"></span> Tippe die Textstellen an, die dir helfen. Nochmal tippen = Auswahl entfernen.</div>
    ${labState.clueHint&&!labState.locked?`<div class="lab-hint"><strong>DEIN HINWEIS</strong><p>${esc(c.hint_de)}</p></div>`:''}</div>`;
  const options=labState.locked?'':`<div class="lab-steps">
    <div class="lab-step"><div class="lab-step-caption"><span class="lab-step-index">01</span><div><h3>Welche Zeitform?</h3><p>Entscheide dich für eine Zeitform.</p></div></div><div class="lab-choices lab-tense-options">${labButtons('tense',labState.tenseOptions.map(id=>({id,text_de:byId(id)?.name||id})),labState.answer.tense)}</div></div>
    <div class="lab-step"><div class="lab-step-caption"><span class="lab-step-index">02</span><div><h3>Wie lautet das Verb?</h3><p>Setze das Verb in die richtige Form.</p></div></div>${formControl}</div>
    <div class="lab-step"><div class="lab-step-caption"><span class="lab-step-index">03</span><div><h3>Wo sind die Hinweise?</h3><p>Markiere Hinweise <strong>oben im Satz</strong>, oder wähle, dass dort kein eindeutiger steht.</p></div></div><button type="button" class="lab-none ${labState.answer.noSignal?'selected':''}" data-lab-select="noSignal" aria-pressed="${labState.answer.noSignal}">Kein eindeutiges Signalwort im Text ${labState.answer.noSignal?'✓':'○'}</button></div>
    <div class="lab-step"><div class="lab-step-caption"><span class="lab-step-index">04</span><div><h3>Warum passt die Zeitform?</h3><p>Wähle die Begründung, die zur Situation passt.</p></div></div><div class="lab-choices lab-reasons">${labButtons('reason',labState.reasonOptions,labState.answer.reason)}</div></div></div>`;
  const buttons=labState.locked
    ?`<div class="lab-feedback" id="labFeedback" role="status">${renderLabFeedback(c)}</div><button type="button" class="btn btn-accent lab-next" data-lab-command="next">${labState.index===labState.deck.length-1?'Ergebnisse ansehen':'Nächster Fall'} ↗</button>`
    :`<p class="lab-case-error" id="labCaseError" role="alert" hidden></p><div class="lab-actions"><button type="button" class="lab-hint-button" data-lab-command="hint">${labState.clueHint?'Hinweis eingeblendet':'Hinweis geben ✳'}</button><button type="button" class="btn btn-dark" data-lab-command="check">Fall prüfen ↗</button></div>`;
  $('#labCase').innerHTML=main+options+buttons;
}
function chooseLabOption(button){
  if(labState.locked || !labState.deck.length)return;
  const type=button.dataset.labSelect, val=button.dataset.value;
  if(type==='clue'){
    const idx=Number(button.dataset.index);
    if(labState.answer.clues.has(idx))labState.answer.clues.delete(idx);else labState.answer.clues.add(idx);
  }else if(type==='noSignal')labState.answer.noSignal=!labState.answer.noSignal;
  else if(['tense','form','reason'].includes(type))labState.answer[type]=val;
  renderLabCase();
  const replacement=type==='clue'?`[data-lab-select="clue"][data-index="${button.dataset.index}"]`:type==='noSignal'?'[data-lab-select="noSignal"]':`[data-lab-select="${type}"][data-value="${esc(val)}"]`;
  try{$(replacement, $('#labCase'))?.focus({preventScroll:true});}catch(_error){/* focus is optional */}
}
function normalizeLabForm(s){return String(s||'').trim().toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'');}
function checkLabCase(){
  if(labState.locked)return;
  const c=labState.deck[labState.index];
  const a=labState.answer;
  if(!a.tense || !a.form.trim() || !a.reason || (!a.clues.size&&!a.noSignal)){
    $('#labCaseError').hidden=false;
    $('#labCaseError').textContent='Es fehlt noch etwas: Zeitform, Verbform, Hinweise und Begründung ausfüllen.';return;
  }
  const needed=c.segments.map((seg,i)=>seg.role==='decisive'?i:null).filter(i=>i!==null);
  const extras=[...a.clues].filter(i=>!c.segments[i]?.clue);
  const clueOK=needed.every(i=>a.clues.has(i)) && extras.length===0 && (needed.length? !a.noSignal:a.noSignal);
  const tenseOK=a.tense===c.tense,formOK=normalizeLabForm(a.form)===normalizeLabForm(c.correctForm);
  const reasonOK=a.reason===c.reason;
  const earned=Number(tenseOK&&formOK)+Number(clueOK)+Number(reasonOK);
  labState.score+=earned;labState.locked=true;
  labState.feedback={tenseOK,formOK,clueOK,reasonOK,earned,needed,extras};
  labState.results.push({id:c.id,tense:c.tense,earned,tenseOK,formOK,clueOK,reasonOK});
  renderLabCase();
}
function renderLabFeedback(c){
  const f=labState.feedback;
  const mark=(ok)=>`<span class="${ok?'lab-yes':'lab-no'}">${ok?'✓':'×'}</span>`;
  const required=c.segments.filter(s=>s.role==='decisive').map(s=>s.text);
  const supportive=c.segments.filter(s=>s.role==='supporting').map(s=>s.text);
  return `<div class="lab-feedback-title"><span>CASE CLOSED / AUSWERTUNG</span><strong>+${f.earned} / 3 Punkte</strong></div>
    <div class="lab-feedback-grid"><div>${mark(f.tenseOK&&f.formOK)} <strong>Zeitform & Verbform</strong><small>${esc(byId(c.tense).name)} · ${esc(c.correctForm)}</small></div>
    <div>${mark(f.clueOK)} <strong>Hinweise</strong><small>${required.length?required.map(esc).join(' · '):'Kein eindeutiges Signalwort – Kontext beachten'}${supportive.length?' · Zusätzlich: '+supportive.map(esc).join(' · '):''}</small></div>
    <div>${mark(f.reasonOK)} <strong>Begründung</strong><small>${esc(c.reasons.find(r=>r.id===c.reason).text_de)}</small></div></div>
    <div class="lab-explanation"><strong>WARUM?</strong><p>${esc(c.explanation_de)}</p><p class="lab-alternative-note">Merke: In echten Texten können mehrere Zeitformen grammatisch möglich sein. Hier zählt die passendste zum beschriebenen Zusammenhang.</p></div>`;
}
function renderLabSummary(){
  $('#labProgressFill').style.width='100%';$('#labCounter').textContent='DONE';
  $('#labPoints').textContent=String(labState.score);
  const results=labState.results,total=results.length,max=3*total;
  const categories=[['Zeitform & Verb',r=>r.tenseOK&&r.formOK],['Hinweise',r=>r.clueOK],['Begründung',r=>r.reasonOK]];
  const wrong=results.filter(r=>r.earned<3).map(r=>r.id);
  $('#labCase').innerHTML=`<div class="lab-summary"><p class="section-kicker">CASE REPORT / DEIN ERGEBNIS</p><h2>Mission <span class="heading-outline">complete.</span></h2>
    <p>Du hast ${total} ${total===1?'Fall':'Fälle'} bearbeitet. Hier siehst du, <strong>welchen Teil</strong> du schon gut kannst.</p>
    <div class="lab-summary-score"><strong>${labState.score}<small> / ${max}</small></strong><span>gesammelte Punkte</span></div>
    <div class="lab-summary-bars">${categories.map(([label,fn])=>{const right=results.filter(fn).length;return `<div class="lab-summary-row"><span>${esc(label)}</span><strong>${right} / ${total}</strong><div><i style="width:${100*right/total}%"></i></div></div>`;}).join('')}</div>
    <div class="lab-summary-actions"><button type="button" class="btn btn-accent" data-lab-command="retry" ${wrong.length?'':'disabled'}>Fehler nochmal üben (${wrong.length}) ↗</button><button type="button" class="btn btn-dark" data-lab-command="new">Neues Set wählen</button></div>
    <p class="lab-summary-note">Keine Anmeldung. Keine Speicherung. Beim Aktualisieren wird dieses Ergebnis gelöscht.</p></div>`;
}
function handleLabCommand(button){
  const cmd=button.dataset.labCommand;
  if(cmd==='check')checkLabCase();
  if(cmd==='hint'&&!labState.locked){labState.clueHint=!labState.clueHint;renderLabCase();}
  if(cmd==='next'&&labState.locked){labState.index++;if(labState.index>=labState.deck.length)renderLabSummary();else newLabCase();$('#labStage').scrollIntoView({block:'start',behavior:'smooth'});}
  if(cmd==='new'){$('#labSetup').hidden=false;$('#labStage').hidden=true;$('#labSetup').scrollIntoView({block:'start',behavior:'smooth'});}
  if(cmd==='retry'){
    const wrongIds=new Set(labState.results.filter(r=>r.earned<3).map(r=>r.id));
    if(!wrongIds.size)return;
    labState.deck=shuffle(labState.deck.filter(c=>wrongIds.has(c.id)));
    labState.index=0;labState.results=[];labState.score=0;newLabCase();
  }
}

// Keep page navigation functional even if a content JSON request fails.
// Bind it before the asynchronous content initialization finishes.
function bindNavigation() {
  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-tab]');
    if (tab) switchTab(tab.dataset.tab);
  });
}
bindNavigation();
boot();
