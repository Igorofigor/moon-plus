(() => {
'use strict';
const book = window.BOOK;
const one = (sel, scope=document) => scope.querySelector(sel);
const all = (sel, scope=document) => [...scope.querySelectorAll(sel)];
const main = one('main'), modal = one('dialog');
const icons = {
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  bookmark:'<path d="M5 3h14v18l-7-5-7 5z"/>',
  dice:'<path d="m12 2 10 7-3 9-7 4-7-4-3-9zM2 9l10 4 10-4m-10 4v9M2 9l10-7 7 16M12 2 5 18"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',
  files:'<path d="M4 20h15V6H9L7 3H2v17zM19 19l3-10H6L3 20"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6m-3-3h6"/>',
  minus:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/>',
  flash:'<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>',
  globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20M4 6q8 3 16 0M4 18q8-3 16 0"/>',
  link:'<path d="m10 13.8 4-4M7.5 10 5 12.5a4.6 4.6 0 0 0 6.5 6.5l2.5-2.5M10 7.5 12.5 5a4.6 4.6 0 0 1 6.5 6.5L16.5 14"/>',
  picture:'<path d="M2 4h20v16H2zM2 17l6-6 5 5 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>'
};
const icon = (k,size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" class="ic ic-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
const button = (action,ic,title,attr='') => `<button type="button" class="icon-btn" data-action="${action}" title="${title}" aria-label="${title}" ${attr}>${icon(ic)}</button>`;
const slug = () => location.hash.slice(2).split('/');
const href = (p,b) => p.key+(b?'/'+b.key:'');
const address = (path) => `#/${path}`;
const escapeHtml = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const getText = html => {const div=document.createElement('div');div.innerHTML=html;return div.innerText || div.textContent;};
const groups = [...new Set(book.map(p=>p.group))];
const pages = group => book.filter(p=>p.group===group);
const lookup = new Map();
for(const p of book) {
  lookup.set(p.key,{p,title:p.title,body:p.desc});
  for (const b of p.blocks) lookup.set(href(p,b),{p,b,title:b.title,body:getText(b.body.replace(/<\/(?:p|li|td|th|h3|blockquote)>/g,' ')).trim()});
}
function read(key,fallback) {
  try {return JSON.parse(localStorage.getItem('moonplus.'+key)) ?? fallback;} catch { return fallback; }
}
function save(key,value) {
  try {localStorage.setItem('moonplus.'+key,JSON.stringify(value));return true;} catch {return false;}
}
const bookmarks = new Set([].concat(read('saved',[])).filter(id=>lookup.has(id)));
let view = read('view','grid')==='list'?'list':'grid';
const artworks = [
  [10,'Обложка MOON+','Боец с повязкой на глазу и спутник на орбите'],
  [5,'Чёрный человек','Одноглазый гид в скафандре'],
  [7,'Искры','Двое бойцов на фоне лун'],
  [4,'Скафандры','Лёгкий, средний и тяжёлый скафандры'],
  [1,'Чёрный человек с клинком','Проводник с обнажённым клинком'],
  [3,'Архетипы','Вооружённая группа в тесном отсеке'],
  [9,'Десантник','Десантник с катаной и реактивным ранцем'],
  [8,'Мертвоход','Подключённый к мертвосети специалист в невесомости'],
  [6,'Пост-маг','Человек управляет собственной тенью на фоне полумесяца'],
  [2,'Портрет искры','Боец в широкополой шляпе и его портрет']
];
const src = n=>'./images/image'+n+([3,6,9].includes(n)?'.jpg':'.png');
const art = n=>artworks.find(a=>a[0]===n);
const img = (n,lazy=true)=>`<img class="art a${n}" src="${src(n)}" alt="${art(n)[2]}" ${lazy?'loading="lazy"':''}>`;
const enlarge = n=>`<button class="illustration" data-image="${n}" aria-label="Открыть иллюстрацию «${art(n)[1]}»">${img(n)}${icon('zoom')}</button>`;
function markButton(path) {
  const active=bookmarks.has(path);
  return button('mark','bookmark',active?'Убрать из закладок':'Добавить в закладки',`data-path="${path}" aria-pressed="${active}"`);
}
const actions = path=>`<div class="tools">${button('copy','link','Скопировать ссылку',`data-path="${path}"`)}${markButton(path)}</div>`;
const brand=`<a href="#/" class="identity" aria-label="MOON+ на главную"><img class="orbit" src="./orbit.svg" alt=""><img src="./logo.svg" alt="MOON+"></a>`;
one('#header').innerHTML=`<div class="wrap bar">${brand}
  <nav aria-label="Главное меню"><a href="#/" data-current="home">Главная</a>
    <button class="nav-index" data-action="index" data-current="reader" aria-expanded="false" aria-controls="jump">Справочник ${icon('down',16)}</button>
    <a href="#/gallery" data-current="gallery">Галерея</a>
  </nav>
  <div class="controls">
    <button class="search" data-action="search" aria-label="Поиск по справочнику">${icon('search')}<span>Поиск по справочнику</span><kbd>/</kbd></button>
    ${button('saved','bookmark','Закладки','data-current="saved"')}
    ${button('dice','dice','Бросок костей')}
    ${button('menu','menu','Меню','aria-expanded="false" aria-controls="jump"')}
  </div></div><div id="jump" hidden></div>`;
const jump=one('#jump');
function directory(){
  return groups.map(g=>`<section><h3>${g}</h3>${pages(g).map(p=>`<a href="#/${p.key}">${p.title}</a>`).join('')}</section>`).join('');
}
jump.innerHTML=`<div class="wrap"><div class="mobile-links"><a href="#/">Главная</a><a href="#/gallery">Галерея</a><a href="#/saved">Закладки</a></div><div class="site-index">${directory()}</div></div>`;
function menu(open) {
  jump.hidden=!open;
  all('#header [aria-controls="jump"]').forEach(b=>b.setAttribute('aria-expanded',open));
}
const quickLinks = [
  ['checks/roll','Проверка к10'],['skills/chips','Фишки'],['combat/turn','Три действия'],['combat/reaction','Реакции'],
  ['damage/scale','Тяжесть последствия'],['suits/compare','Скафандры'],['movement/scene','Бой без карты'],['free/use','Свободная способность']
];
function homepage(){
  const cards=[
    [7,'intro',[['intro','Кто такие искры?'],['intro/play','Как играть'],['timeline','Хронология']]],
    [5,'checks',[['checks','Проверки навыков'],['skills','Навыки и фишки'],['free','Свободные способности']]],
    [3,'combat',[['combat','Ход и действия'],['damage','Последствия'],['suits','Скафандры'],['movement','Перемещение']]],
    [2,'types',[['marine','Десантник'],['deadwalker','Мертвоход'],['mage','Пост-маг']]]
  ];
  main.innerHTML=`<section class="hero">
  <div class="starfield" aria-hidden="true"></div>
  <div class="wrap stage">
  <button class="cover" data-image="10" aria-label="Открыть обложку целиком">${img(10,false)}</button>
  <div class="intro">
    <div class="eyebrow">${icon('globe',18)}<span>МЕРТВОСЕТЬ</span><i>//</i>ТЕКСТОВАЯ РОЛЕВАЯ ИГРА</div>
    <h1><img src="./logo.svg" alt="MOON+"></h1>
    <p class="subtitle">Приключения во Вторую Холодную</p>
    <p class="lead">Вместо Солнца над Землёй светят 63 Луны. <br>Вы — искры, наёмники бессолнечной системы.</p>
    <div class="ctas"><a class="btn primary" href="#/intro">${icon('book')}Начать чтение</a>
      <button class="btn" data-action="quick">${icon('flash',18)}Памятка игрока</button></div>
  </div></div></section>
  <section class="wrap hub" aria-label="Справочник">
    <div class="section-top"><h2>Разделы справочника</h2><div class="rule"></div>
      <div class="switch" role="group" aria-label="Вид разделов">${button('grid','grid','Сетка')}${button('list','list','Список')}</div>
    </div>
    <div class="chapters">${cards.map(([n,key,links],i)=>`<section class="chapter">
      <a class="section-link" href="#/${key}">
       <div class="thumb crop${n}">${img(n,false)}</div>
       <h3>${groups[i]}</h3>
      </a><div class="sublinks">${links.map(([k,t])=>`<a href="#/${k}">${t}</a>`).join('')}</div>
    </section>`).join('')}</div>
  </section>
  <section class="wrap shortcuts"><div class="section-top"><h2>Быстрый доступ</h2><div class="rule"></div></div>
    <div>${quickLinks.map(([k,t])=>`<a href="#/${k}">${t}</a>`).join('')}</div>
  </section>`;
  layout(view);
}
function layout(mode) {
  view=mode;save('view',mode);
  one('.chapters').classList.toggle('as-list',mode==='list');
  all('.switch button').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.action));
}

function crumbs(page){
  return `<nav class="crumbs" aria-label="Навигация по сайту"><a href="#/">Главная</a> <span>/</span> ${page}</nav>`;
}
function toc(p) {
  return groups.map(g=>`<div><h3>${g}</h3>${pages(g).map(q=>`<a href="#/${q.key}" ${p===q?'aria-current="page"':''}>${q.title}</a>
  ${q===p?`<div class="within">${q.blocks.filter(b=>!['date','feature','pair'].includes(b.kind)).map(b=>`<a href="#/${href(q,b)}">${b.title}</a>`).join('')}</div>`:''}`).join('')}</div>`).join('');
}
function article(p) {
  const pos=book.indexOf(p), prev=book[pos-1],next=book[pos+1];
  const classPage=['marine','deadwalker','mage'].includes(p.key);
  const title=classPage?'Свободная способность':'';
  main.innerHTML=`<div class="wrap reader">
    <aside aria-label="Оглавление">${toc(p)}</aside>
    <article>
      ${crumbs(p.group)}
      <div class="mast">${actions(p.key)}<h1>${p.title}</h1></div>
      ${['suits','timeline'].includes(p.key)?'':`<div class="opening"><div>${enlarge(p.art)}</div>
       <p>${p.desc}</p>
       ${p.blocks.some(b=>b.kind==='feature')?`<a href="#/${p.key}/linear">Линейные способности</a>`:''}
      </div>`}
      ${p.key==='timeline'?`<div class="years">${p.blocks.map(b=>`<a href="#/${href(p,b)}">${b.title.split(' ·')[0]}</a>`).join('')}</div>`:''}
      ${p.blocks.map((b,i)=>{
        const id=href(p,b);
        const heading=b.kind==='feature'?'h3':'h2';
        return `<section class="block ${b.kind}" id="${id}">
        ${i===0&&classPage?`<div class="overline">${title}</div>`:''}
        <div class="bhead">${actions(id)}<${heading}>${b.title}</${heading}></div>
        ${b.body}</section>`;
      }).join('')}
      <nav class="more" aria-label="Соседние главы">
        <a href="#/${prev?prev.key:''}"><small>${prev?'Предыдущая глава':'Справочник'}</small>${prev?prev.title:'Главная'}</a>
        <a href="#/${next?next.key:''}"><small>${next?'Далее':'Справочник'}</small>${next?next.title:'Главная'}</a>
      </nav>
    </article>
    <div class="mobile-toc"><button data-action="index">${icon('list',19)} Оглавление</button>
    <button data-action="contents">В этой главе ${icon('down',16)}</button></div>
  </div>`;
  all('figure[data-art]').forEach(f=>{f.innerHTML=enlarge(+f.dataset.art)});
  // На телефоне категории идут по горизонтали, параметры — по вертикали.
  if(p.key==='suits'){
    const table=one('article table'),rows=Array.from(table.rows);
    const compact=document.createElement('table');
    compact.className='compact-table';
    for(let i=0;i<rows[0].cells.length;i++){
      const row=(i===0?compact.createTHead():compact.tBodies[0]||compact.createTBody()).insertRow();
      rows.forEach((source,j)=>{
        const cell=source.cells[i].cloneNode(true);
        if(i===0)cell.scope='col';
        else if(j===0)cell.scope='row';
        row.append(cell);
      });
    }
    table.after(compact);
  }
  const current=one('aside [aria-current]');
  if(current.offsetTop>innerHeight*.63)current.closest('aside').scrollTop=current.offsetTop-70;
}
function gallery(){
  main.innerHTML=`<div class="wrap collection">${crumbs('Иллюстрации')}
  <h1>Галерея</h1><p>Иллюстрации Игоря Булычёва к MOON+</p>
  <div class="gallery">${artworks.map(([n,t])=>`<button data-image="${n}"><span>${img(n)}</span>${t}</button>`).join('')}</div></div>`;
}
function savedPage(){
  main.innerHTML=`<div class="wrap collection saved">${crumbs('Закладки')}
  <h1>Закладки</h1>${bookmarks.size?`<p>Сохранены в этом браузере</p><div class="saved-list">${[...bookmarks].reverse().map(path=>{
    const {p,title,b}=lookup.get(path);
    return `<div class="row"><a href="#/${path}"><small>${b?p.title:p.group}</small>${title}</a>${actions(path)}</div>`;
  }).join('')}</div>`:`<p>Нажмите на значок закладки рядом с названием главы или правила, чтобы сохранить его здесь.</p><a class="btn" href="#/intro">${icon('book')}Открыть справочник</a>`}</div>`;
}
function navigate(){
  menu(false);
  if(modal.open)modal.close();
  const [key,part]=slug(),p=book.find(p=>p.key===key);
  let name='home',title='Приключения во Вторую Холодную';
  if(p){
    name='reader';title=p.title;
    if(main.dataset.page!==p.key)article(p);
  } else if(key==='gallery'){name='gallery';title='Галерея';gallery()}
  else if(key==='saved'){name='saved';title='Закладки';savedPage()}
  else {homepage()}
  main.dataset.page=p?p.key:name;
  document.title=title+' · MOON+';
  all('[data-current]').forEach(el=>{
    if(el.dataset.current===name)el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  });
  const selected=p&&part&&document.getElementById(key+'/'+part);
  main.focus({preventScroll:true});
  if(selected) {
    selected.tabIndex=-1;selected.focus({preventScroll:true});
    selected.scrollIntoView({block:'start'});
  } else {window.scrollTo(0,0)}
  all('.block').forEach(el=>el.classList.toggle('selected',el===selected));
}
function dialog(title,content='',kind='') {
  if(modal.open)modal.close();
  modal.className=kind;
  modal.innerHTML=`<div class="modal-top"><h2 id="modal-heading">${title}</h2>${button('close','close','Закрыть')}</div><div class="modal-body">${content}</div>`;
  modal.showModal();
  modal.scrollTop=0;
  return one('.modal-body',modal);
}
function help() {
  dialog('Памятка игрока',[
    ['checks/roll','Проверка','Успех при к10 ≤ 5 + бонус. С преимуществом берите меньшую из двух костей, с осложнением — бо́льшую.'],
    ['skills/chips','Фишки','Применили навык со штрафом от самого навыка или депривации — получите фишку. Базовый запас до 5. В начале сессии он сгорает.'],
    ['combat/turn','Ход','Инициатива по к100, меньший результат ходит раньше. Три действия. Каждое повторение одного типа даёт ещё −2 до начала вашего следующего хода.'],
    ['movement/scene','Без карты','Опишите путь, укрытия и тех, кто в пределах досягаемости. В начале боя уточните гравитацию.'],
    ['combat/reaction','Реакция','Одна за раунд плюс бонус скафандра. На реакцию нельзя ответить реакцией.'],
    ['damage/scale','Атака','Проверка определяет тяжесть последствия. Броня отменяет последствие, защита прибавляется к результату кости. Пятое последствие выводит из игры.'],
    ['free/use','Свободная способность','Опишите действие, потратьте фишку и пройдите проверку навыка, который назначит ведущий.']
  ].map(([k,t,d])=>`<div><a href="#/${k}">${t}</a><p>${d}</p></div>`).join('')+`<button class="btn primary" data-action="dice">${icon('dice')}Бросить кости</button>`,'quick');
}
let activeArt=0;
function showArt(n) {
  activeArt = artworks.findIndex(a=>a[0]===n);
  const body=dialog(art(n)[1],`<div class="full-art">${img(n,false)}</div>
    <div class="photo-controls">${button('previous','left','Предыдущая иллюстрация')}
    <span>${activeArt+1} / ${artworks.length}</span>${button('next','right','Следующая иллюстрация')}
    ${button('zoom','zoom','Увеличить')}</div>`,'lightbox');
  one('.full-art',body).onclick=()=>one('[data-action="zoom"]',body).click();
}
const changePhoto = shift=>showArt(artworks[(activeArt+shift+artworks.length)%artworks.length][0]);
const norm = t=>t.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[‐‑–—]/g,'-').replace(/k(?=10)/g,'к');
function search(){
  const box=dialog('Поиск по справочнику',`<label class="field">${icon('search')}<input type="search" autocomplete="off" placeholder="Навык, архетип, правило…" aria-label="Поисковый запрос"></label><div class="hits"></div>`,'finder');
  const input=one('input',box),hits=one('.hits',box);
  function filter() {
    const q=norm(input.value.trim());
    if(!q){hits.innerHTML=`<small>Быстрый доступ</small>${quickLinks.map(([k,t])=>`<a href="#/${k}">${t}</a>`).join('')}`;return}
    const tokens=q.split(/\s+/);
    const results=[];
    for(const [path,{p,title,b,body}] of lookup) {
      const t=norm(title),d=norm(body),full=t+' '+d+' '+norm(p.title);
      if(!tokens.every(v=>full.includes(v))||(!tokens.some(v=>(t+' '+d).includes(v))))continue;
      const score=t===q?0:t.includes(q)?1:tokens.some(v=>t.includes(v))?2:d.includes(q)?3:4;
      const pos=Math.max(0,d.indexOf(tokens.find(v=>d.includes(v))||'')-42);
      const snippet=(pos?'…':'')+body.slice(pos,pos+136)+(pos+136<body.length?'…':'');
      results.push({path,title,score,section:b?p.title:p.group,snippet});
    }
    const highlight=s=>s.split(new RegExp('('+tokens.map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[её]/g,'[её]')).join('|')+')','ig')).map((v,i)=>i%2?'<mark>'+escapeHtml(v)+'</mark>':escapeHtml(v)).join('');
    hits.innerHTML=results.length?`<small role="status">Найдено: ${results.length}</small>`+results.sort((a,b)=>a.score-b.score).map(r=>`<a href="#/${r.path}"><small>${r.section}</small><strong>${highlight(r.title)}</strong><span>${highlight(r.snippet)}</span></a>`).join(''):'<p role="status">Совпадений нет. Попробуйте часть слова.</p>';
  }
  input.maxLength=100;
  input.addEventListener('input',filter);
  input.onkeydown=e=>{
    if(e.key==='Enter')one('a',hits)?.click();
    if(e.key==='ArrowDown'){e.preventDefault();one('a',hits)?.focus()}
  };
  filter();input.focus();
}
let timeout;
function notify(msg) {
  const toast=one('#toast');toast.textContent=msg;clearTimeout(timeout);
  timeout=setTimeout(()=>toast.textContent='',2100);
}
async function copy(path){
  const url=location.href.split('#')[0]+address(path);
  try {await navigator.clipboard.writeText(url);notify('Ссылка скопирована')}
  catch {const field=one('input',dialog('Ссылка на раздел',`<input aria-label="Ссылка на раздел" readonly value="${escapeHtml(url)}">`));field.focus();field.select()}
}
const handlers={
  grid:()=>layout('grid'),list:()=>layout('list'),
  index:()=>menu(jump.hidden),menu:()=>menu(jump.hidden),
  close:()=>modal.close(),quick:help,search,
  saved:()=>location.hash='#/saved',
  dice:()=>window.renderDice(dialog('Бросок костей')),
  mark:el=>{
    const key=el.dataset.path;
    if(bookmarks.has(key))bookmarks.delete(key);else bookmarks.add(key);
    const saved=save('saved',[...bookmarks]);
    notify((bookmarks.has(key)?'Закладка добавлена':'Закладка удалена')+(saved?'':' до перезагрузки'));
    if(main.dataset.page==='saved')savedPage();
    else {const parent=el.parentNode;el.outerHTML=markButton(key);one('[data-action="mark"]',parent)?.focus({preventScroll:true})}
  },
  copy:el=>copy(el.dataset.path),
  previous:()=>changePhoto(-1),next:()=>changePhoto(1),
  zoom:el=>{
    const holder=one('.full-art');
    const on=holder.classList.toggle('zoomed');
    el.innerHTML=icon(on?'minus':'zoom');
    el.setAttribute('aria-label',el.title=on?'Уменьшить':'Увеличить');
    holder.scrollLeft=(holder.scrollWidth-holder.clientWidth)/2;
  },
  contents:()=>{
    const p=book.find(p=>p.key===slug()[0]);
    dialog(p.title,p.blocks.map(b=>`<a href="#/${href(p,b)}">${b.title}</a>`).join(''),'contents')
  }
};
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');
  if(!e.target.closest('#jump,[aria-controls="jump"]'))menu(false);
  if(e.target===modal) {
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  }
  if(!el)return;
  if(el.matches('.skip')){e.preventDefault();main.focus();return}
  if(el.dataset.image)showArt(+el.dataset.image);
  else if(el.dataset.action)handlers[el.dataset.action](el);
  else if(el.tagName==='A'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
    menu(false);
    if(modal.open)modal.close();
    if(el.hash===location.hash){e.preventDefault();navigate()}
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(modal.open){
    if(modal.classList.contains('lightbox')){
      if(e.key==='ArrowLeft')changePhoto(-1);
      if(e.key==='ArrowRight')changePhoto(1);
    }
    return;
  }
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();menu(false);search()}
});
window.addEventListener('hashchange',navigate);
navigate();
})();
