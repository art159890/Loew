// ===== ПАРОЛЬ =====
const HASHES = ['a1cb7adef1cc4e8449fd9ec71d1cfff4ab6e3ae2db5f2a7c8a6b2e215a01bd1f'];
function normPass(s){
  const m={'a':'а','b':'в','c':'с','e':'е','h':'н','k':'к','m':'м','o':'о','p':'р','t':'т','x':'х','y':'у'};
  s=s.toLowerCase().replace(/ё/g,'е');
  let out='';
  for(const ch of s){ out += m[ch]!==undefined?m[ch]:ch; }
  return out.split('').filter(c=>c!==' '&&c!=='-'&&c!=='\t').join('');
}
async function sha256(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
const lockEl=document.getElementById('lock'),lockIn=document.getElementById('lockInput'),
      lockErr=document.getElementById('lockErr'),site=document.getElementById('site');
async function tryUnlock(){
  const hsh=await sha256(normPass(lockIn.value));
  if(HASHES.includes(hsh)){
    try{localStorage.setItem('aiSiteOk','1')}catch(e){}
    lockEl.classList.add('hidden'); site.classList.remove('hidden'); startSite();
  }else{
    lockErr.textContent='Неверный пароль 😬';
    lockIn.value=''; lockIn.focus();
    document.querySelector('.lock-box').classList.remove('shake');
    void document.querySelector('.lock-box').offsetWidth;
    document.querySelector('.lock-box').classList.add('shake');
  }
}
document.getElementById('lockBtn').addEventListener('click',tryUnlock);
lockIn.addEventListener('keydown',e=>{if(e.key==='Enter')tryUnlock()});
try{ if(localStorage.getItem('aiSiteOk')==='1'){lockEl.classList.add('hidden');site.classList.remove('hidden');} }catch(e){}
let siteStarted=false;
function startSite(){ if(siteStarted)return; siteStarted=true; initAll(); }

// ===== ФОН: живая нейропаутина =====
function initBg(){
  const c=document.getElementById('bgNet'),x=c.getContext('2d');
  let W,H,pts=[];const N=70;
  function size(){W=c.width=innerWidth;H=c.height=innerHeight;}
  size();addEventListener('resize',size);
  for(let i=0;i<N;i++)pts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4});
  const mouse={x:-999,y:-999};
  addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;
    document.getElementById('cursorGlow').style.left=e.clientX+'px';
    document.getElementById('cursorGlow').style.top=e.clientY+'px';});
  (function loop(){
    x.clearRect(0,0,W,H);
    for(const p of pts){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1;
      const dx=mouse.x-p.x,dy=mouse.y-p.y,d=Math.hypot(dx,dy);
      if(d<160){p.x+=dx/d*0.6;p.y+=dy/d*0.6;}
    }
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
      const a=pts[i],b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);
      if(d<120){x.strokeStyle=`rgba(124,92,255,${(1-d/120)*.5})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();}
    }
    for(const p of pts){x.fillStyle='rgba(0,229,255,.8)';x.beginPath();x.arc(p.x,p.y,1.6,0,7);x.fill();}
    requestAnimationFrame(loop);
  })();
}

// ===== ЭФФЕКТ ПЕЧАТИ =====
function initTyping(){
  const el=document.getElementById('typed'),t='Как работает ИИ';let i=0;
  (function tick(){if(i<=t.length){el.textContent=t.slice(0,i);i++;setTimeout(tick,90);}})();
}

// ===== ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ =====
function initReveal(){
  const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('show');}),{threshold:.12});
  document.querySelectorAll('.card').forEach(c=>obs.observe(c));
}

// ===== НЕЙРОПАУТИНА С СИГНАЛАМИ =====
function initNet(){
  const c=document.getElementById('netCanvas'),x=c.getContext('2d');
  const layers=[3,5,5,3,1];const nodes=[];
  const W=600,H=340;
  layers.forEach((n,li)=>{for(let i=0;i<n;i++)nodes.push({x:70+li*(W-140)/(layers.length-1),y:H/2+(i-(n-1)/2)*62,layer:li});});
  const edges=[];
  for(const a of nodes)for(const b of nodes)if(b.layer===a.layer+1)edges.push([a,b]);
  const pulses=[];
  function fit(){const r=c.getBoundingClientRect();if(Math.abs(r.width-W)>2){c.width=r.width>0?r.width:W;}}
  c.addEventListener('click',e=>{
    const r=c.getBoundingClientRect(),sx=W/r.width,sy=H/r.height;
    const mx=(e.clientX-r.left)*sx,my=(e.clientY-r.top)*sy;
    let best=null,bd=900;
    for(const n of nodes){const d=(n.x-mx)**2+(n.y-my)**2;if(d<bd){bd=d;best=n;}}
    if(best){
      for(const e2 of edges){
        if(e2[0]===best)pulses.push({a:e2[0],b:e2[1],t:0});
        if(e2[1]===best)pulses.push({a:e2[1],b:e2[0],t:0});
      }
    }
  });
  (function loop(){
    fit();x.clearRect(0,0,W,H);
    for(const[a,b]of edges){x.strokeStyle='rgba(124,92,255,.25)';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();}
    for(let i=pulses.length-1;i>=0;i--){const p=pulses[i];p.t+=0.03;
      if(p.t>1){pulses.splice(i,1);continue;}
      const px=p.a.x+(p.b.x-p.a.x)*p.t,py=p.a.y+(p.b.y-p.a.y)*p.t;
      const g=x.createRadialGradient(px,py,0,px,py,9);
      g.addColorStop(0,'rgba(0,229,255,1)');g.addColorStop(1,'rgba(0,229,255,0)');
      x.fillStyle=g;x.beginPath();x.arc(px,py,9,0,7);x.fill();}
    for(const n of nodes){
      x.fillStyle=n.layer%2?'#00e5ff':'#7c5cff';x.beginPath();x.arc(n.x,n.y,7,0,7);x.fill();
      x.strokeStyle='rgba(255,255,255,.35)';x.stroke();}
    requestAnimationFrame(loop);
  })();
}

// ===== НЕЙРОН С ПОЛЗУНКАМИ =====
function initNeuron(){
  const s1=document.getElementById('w1'),s2=document.getElementById('w2'),s3=document.getElementById('w3'),
        out=document.getElementById('neuronOut'),c=document.getElementById('neuronCanvas'),x=c.getContext('2d');
  function update(){
    const w1=s1.value/100,w2=s2.value/100,b=s3.value/100;
    const o=1/(1+Math.exp(-(2*w1+(-1)*w2+b)));
    out.textContent=`Выход: ${(o*100).toFixed(0)}%  ${o>.5?'🔥 ГОРИТ!':'💤 не горит'}`;
    const W=300,H=300;x.clearRect(0,0,W,H);
    x.strokeStyle='rgba(255,255,255,.15)';
    for(let i=0;i<=10;i++){x.beginPath();x.moveTo(i*30,0);x.lineTo(i*30,H);x.stroke();x.beginPath();x.moveTo(0,i*30);x.lineTo(W,i*30);x.stroke();}
    if(Math.abs(w2)>0.02){
      const f=px=>{const yy=(b+w1*(px-150)/30)/w2;return 150-yy*30;};
      x.strokeStyle='#00e5ff';x.lineWidth=3;x.beginPath();x.moveTo(0,f(0));x.lineTo(W,f(W));x.stroke();x.lineWidth=1;
      for(let px=0;px<=W;px+=10){
        const py=f(px);
        for(let pyy=0;pyy<H;pyy+=30){
          const cls=(w1*(px-150)/30+(-1)*w2*(150-pyy)/30+b)>0;
          x.fillStyle=cls?'rgba(124,92,255,.12)':'rgba(255,150,50,.12)';
          x.fillRect(px-5,pyy-15,10,30);
        }
      }
      x.strokeStyle='#00e5ff';x.lineWidth=3;x.beginPath();x.moveTo(0,f(0));x.lineTo(W,f(W));x.stroke();x.lineWidth=1;
    }
    x.fillStyle='#7c5cff';x.beginPath();x.arc(150,150,26,0,7);x.fill();
    x.fillStyle='#fff';x.font='bold 15px Arial';x.textAlign='center';x.fillText('Σ',150,156);
  }
  [s1,s2,s3].forEach(s=>s.addEventListener('input',update));update();
}

// ===== ГРАДИЕНТНЫЙ СПУСК =====
function initGD(){
  const c=document.getElementById('gdCanvas'),x=c.getContext('2d'),btn=document.getElementById('gdBtn');
  const W=600,H=300;
  const f=t=>H*0.75-90*Math.exp(-((t-0.5)**2)/0.06)-30*Math.sin(t*6)*0.3;
  let ball=null,run=false;
  function draw(){
    x.clearRect(0,0,W,H);
    x.strokeStyle='#7c5cff';x.lineWidth=3;x.beginPath();
    for(let i=0;i<=W;i+=3){const t=i/W;x.lineTo(i,f(t));}x.stroke();x.lineWidth=1;
    x.fillStyle='rgba(124,92,255,.12)';x.lineTo(W,H);x.lineTo(0,H);x.fill();
    x.fillStyle='rgba(0,229,255,.9)';x.font='13px Arial';
    x.fillText('ошибка',8,20);
    if(ball){
      for(const tr of ball.trail){x.fillStyle=`rgba(0,229,255,${tr.a})`;x.beginPath();x.arc(tr.x,tr.y,4,0,7);x.fill();}
      x.fillStyle='#fff';x.beginPath();x.arc(ball.x,f(ball.x/W),8,0,7);x.fill();
    }
  }
  draw();
  btn.addEventListener('click',()=>{
    ball={x:0.05,trail:[]};run=true;btn.textContent='🔄 Ещё раз';
  });
  (function loop(){
    if(run&&ball){
      const t=ball.x/W;
      const g=(f(t+0.01)-f(t-0.01))/0.02;
      ball.x-=g*0.0009;
      ball.trail.push({x:ball.x*W,y:f(ball.x/W),a:.7});
      ball.trail=ball.trail.slice(-40);
      ball.trail.forEach(p=>p.a*=.97);
      if(Math.abs(g)<0.15||ball.x<0.01||ball.x>0.99){
        run=false;
        x.fillStyle='#2ecc71';x.font='bold 18px Arial';x.textAlign='center';
        x.fillText('Обучено! Ошибка минимальна ✅',W/2,40);x.textAlign='left';
      }
      draw();
    }
    requestAnimationFrame(loop);
  })();
}

// ===== ПЕРЦЕПТРОН =====
function initPct(){
  const c=document.getElementById('pctCanvas'),x=c.getContext('2d');
  const W=560,H=320;
  let pts=[],weights=[0,0,0],mode='b';
  function fit(){const r=c.getBoundingClientRect();if(r.width>0&&Math.abs(r.width-W)>2)c.width=r.width;}
  function add(e,cy){
    const r=c.getBoundingClientRect(),sx=W/r.width,sy=H/r.height;
    pts.push({x:(e.clientX-r.left)*sx,y:cy?sy/2:(e.clientY-r.top)*sy,cls:mode==='b'?1:-1});
    train(30);
  }
  c.addEventListener('click',e=>add(e,false));
  document.getElementById('pctBlue').onclick=()=>{mode='b';};
  document.getElementById('pctOrange').onclick=()=>{mode='o';};
  document.getElementById('pctClear').onclick=()=>{pts=[];weights=[0,0,0];draw();};
  document.getElementById('pctTrain').onclick=()=>train(120);
  function train(n){
    for(let k=0;k<n;k++)for(const p of pts){
      const act=weights[0]*p.x/H+weights[1]*p.y/H+weights[2];
      const err=p.cls-(act>0?1:-1);
      weights[0]+=0.002*err*p.x/H;weights[1]+=0.002*err*p.y/H;weights[2]+=0.002*err;
    }
    draw();
  }
  function draw(){
    fit();x.clearRect(0,0,W,H);
    if(Math.abs(weights[0])>1e-4||Math.abs(weights[1])>1e-4){
      const f=px=>(weights[0]*(px-0)+weights[2]*H)/(-weights[1]*1||1e-9);
      x.strokeStyle='#00e5ff';x.lineWidth=3;x.beginPath();
      x.moveTo(0,(weights[2]*H)/(-weights[1]||1e-9));
      x.lineTo(W,(weights[0]*W+weights[2]*H)/(-weights[1]||1e-9));
      x.stroke();x.lineWidth=1;
    }
    for(const p of pts){
      x.fillStyle=p.cls>1-2?'#4aa8ff':'#ffa040';
      x.beginPath();x.arc(p.x,p.y,7,0,7);x.fill();
      x.strokeStyle='#fff';x.stroke();
    }
    x.fillStyle='rgba(255,255,255,.5)';x.font='13px Arial';
    if(!pts.length)x.fillText('Кликни, чтобы поставить точки',W/2-110,H/2);
  }
  draw();
}

// ===== МИНИ-ИИ =====
function initChat(){
  const box=document.getElementById('chat'),inp=document.getElementById('chatIn'),btn=document.getElementById('chatBtn');
  const rules=[
    [['привет','хай','hello','здравств'],'Привет! Я мини-ИИ 🤖 Спроси меня про нейросети, обучение или ИИ вообще.'],
    [['как дела','как ты'],'Отлично! Веса подкручены, ошибка минимальна 😎 А у тебя как?'],
    [['нейросет','нейрон','сеть'],'Нейросеть — это много простых «нейронов», соединённых в слои. Каждый считает сумму входов и передаёт сигнал дальше.'],
    [['обучен','учит','трениров'],'Обучение — это подкрутка весов. Сеть смотрит на свою ошибку и чуть-чуть сдвигает веса так, чтобы ошибка стала меньше. Миллионы раз подряд!'],
    [['гпт','chatgpt','нейросети для карт','рису'],'Большие модели учат на огромных количествах текста и картинок. Принцип тот же: предсказать следующий токен или пиксель.'],
    [['робот','захват','world'],'ИИ — инструмент. Всё зависит от того, как его используют. А пока — давай лучше поговорим про котов 🐱'],
    [['кот','кош','котик'],'Коты — идеальный датасет: пушистые, размечены и мурлычут 🐱'],
    [['что такое ии','ии это','искусственный интеллект'],'ИИ — программа, которая учится на примерах, а не следует жёстким правилам. Показал много примеров — она вывела закономерности сама.'],
    [['спасибо','благодар'],'Всегда пожалуйста! Крути мои веса ещё 😄'],
    [['пока','bye','до встречи'],'До встречи! Не забудь пройти тест ниже 👇']
  ];
  function send(){
    const t=inp.value.trim();if(!t)return;
    inp.value='';
    addMsg(t,'user');
    const low=t.toLowerCase();
    let ans='Хм, интересный вопрос! Я всего лишь мини-демо из правил. Спроси про «нейросети», «обучение» или скажи «привет» 🙂';
    for(const[keys,a]of rules)if(keys.some(k=>low.includes(k))){ans=a;break;}
    setTimeout(()=>addMsg(ans,'bot'),450);
  }
  function addMsg(t,cls){
    const d=document.createElement('div');d.className='msg '+cls;d.textContent=t;
    box.appendChild(d);box.scrollTop=box.scrollHeight;
  }
  btn.onclick=send;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')send();});
  addMsg('Привет! Напиши мне что-нибудь 🤖','bot');
}

// ===== ТЕСТ =====
const QUIZ=[
 {q:'Что делает нейрон в нейросети?',o:['Хранит картинки','Суммирует входы и передаёт сигнал','Удаляет данные','Рисует графики'],a:1},
 {q:'Что такое «веса»?',o:['Масса сервера','Числа, которые сеть подкручивает при обучении','Количество слоёв','Скорость интернета'],a:1},
 {q:'Почему сети называют «глубокими»?',o:['Они работают в подвале','Много слоёв','Тёмная тема','Много данных'],a:1},
 {q:'Градиентный спуск — это...',o:['Спуск с горы в игре','Поиск минимума ошибки маленькими шагами','Скачивание данных','Ускорение обучения'],a:1},
 {q:'Что нужно, чтобы обучить сеть?',o:['Только код','Примеры и правильные ответы','Микрофон','Процессор потолще'],a:1},
 {q:'Что значит «переобучение»?',o:['Сеть слишком долго учится','Сеть запомнила примеры, но не поняла закономерность','Сеть устала','Учится дважды'],a:1},
 {q:'Что делает функция активации?',o:['Будит сеть','Решает, «горит» ли нейрон','Сохраняет файл','Меняет цвет'],a:1},
 {q:'Что такое «датасет»?',o:['Набор данных для обучения','Тип кабеля','Имя сети','Пароль'],a:0},
 {q:'Чем больше данных для обучения...',o:['Тем хуже','Обычно тем лучше','Ничего не меняется','Тем медленнее всегда'],a:1},
 {q:'Что делает нейросеть при распознавании кота?',o:['Ищет кота в базе','Оценивает признаки и даёт вероятность','Звонит ветеринару','Печатает «кот» вслух'],a:1},
 {q:'Что было раньше?',o:['Персептрон (1958)','ChatGPT','Смартфоны','Дип-фейки'],a:0},
 {q:'Главная фишка машинного обучения:',o:['Правила пишет программист','Закономерности сеть выводит сама из данных','Компьютер думает как человек','Это магия'],a:1}
];
function initQuiz(){
  const qEl=document.getElementById('quizQ'),oEl=document.getElementById('quizOpts'),
        bar=document.getElementById('quizBar'),res=document.getElementById('quizResult');
  let idx=0,score=0;
  function confetti(){
    const cs=document.createElement('canvas');cs.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';
    document.body.appendChild(cs);const x=cs.getContext('2d');cs.width=innerWidth;cs.height=innerHeight;
    const ps=[];for(let i=0;i<130;i++)ps.push({x:Math.random()*cs.width,y:-20-Math.random()*200,v:2+Math.random()*4,r:3+Math.random()*5,c:`hsl(${Math.random()*360},90%,60%)`,a:Math.random()*7});
    let t=0;
    (function loop(){
      t++;x.clearRect(0,0,cs.width,cs.height);
      for(const p of ps){p.y+=p.v;p.x+=Math.sin(p.a+t/20)*1.2;x.fillStyle=p.c;x.fillRect(p.x,p.y,p.r,p.r*1.6);}
      if(t<200)requestAnimationFrame(loop);else cs.remove();
    })();
  }
  function show(){
    if(idx>=QUIZ.length){
      bar.style.width='100%';qEl.textContent='';
      res.classList.remove('hidden');
      res.innerHTML=`Результат: <b>${score} из ${QUIZ.length}</b><br>${score>=10?'Ты настоящий ИИ-ниндзя! 🧠⚡':'Хорошо! Прокрути курс ещё раз и повтори 💪'}`;
      if(score>=10)confetti();
      return;
    }
    bar.style.width=(idx/QUIZ.length*100)+'%';
    const q=QUIZ[idx];qEl.textContent=`${idx+1}. ${q.q}`;oEl.innerHTML='';res.classList.add('hidden');
    q.o.forEach((t,i)=>{
      const b=document.createElement('button');b.className='opt';b.textContent=t;
      b.onclick=()=>{
        if(i===q.a){b.classList.add('correct');score++;}
        else{b.classList.add('wrong');oEl.children[q.a].classList.add('correct');}
        [...oEl.children].forEach(x=>x.disabled=true);
        setTimeout(()=>{idx++;show();},900);
      };
      oEl.appendChild(b);
    });
  }
  show();
}

function initAll(){
  initBg();initTyping();initReveal();initNet();initNeuron();initGD();initPct();initChat();initQuiz();
}
if(site.classList.contains('hidden')===false){setTimeout(()=>{try{startSite()}catch(e){}},0);}
