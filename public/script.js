
const socket = io();

let decorations = [];
let currentItemSrc = null;
let points = 0;
let timerSeconds = 300; // 5 minutes
let timerInterval = null;
let joined = false;

const canvas = document.getElementById('treeCanvas');
const ctx = canvas.getContext('2d');
const treeImg = new Image();
treeImg.src = 'https://i.imgur.com/YfWc6Mp.png';
const bgm = document.getElementById('bgm');

document.querySelectorAll('.item').forEach(el=>{
  el.onclick = ()=> {
    currentItemSrc = el.src;
    document.querySelectorAll('.item').forEach(x=>x.style.outline='');
    el.style.outline = '3px solid #ffd166';
  }
});

canvas.addEventListener('click', e=>{
  if(!joined){ alert('لازم تنضم للغرفة أول'); return;}
  if(!currentItemSrc){ alert('اختار زينة من اليسار'); return;}
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const dec = { img: currentItemSrc, x, y, id: Date.now()+Math.random() };
  decorations.push(dec);
  socket.emit('addDecoration', dec);
  addPoints(1);
  draw();
});

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(treeImg.complete) ctx.drawImage(treeImg,0,0,canvas.width,canvas.height);
  decorations.forEach(d=>{
    const img = new Image();
    img.src = d.img;
    img.onload = ()=> ctx.drawImage(img, d.x-20, d.y-20, 40, 40);
  });
}

treeImg.onload = draw;

socket.on('addDecoration', d=>{
  decorations.push(d);
  draw();
});

socket.on('clearDecorations', ()=>{
  decorations = [];
  draw();
});

socket.on('chatMessage', msg=>{
  addChat(msg.name, msg.text);
});

document.getElementById('sendChat').onclick = ()=>{
  const text = document.getElementById('chatInput').value.trim();
  const name = document.getElementById('name').value || 'Guest';
  if(!text) return;
  socket.emit('chatMessage', { name, text });
  document.getElementById('chatInput').value = '';
};

function addChat(name, text){
  const box = document.getElementById('chatBox');
  const p = document.createElement('p');
  p.innerText = name + ': ' + text;
  box.appendChild(p);
  box.scrollTop = box.scrollHeight;
}

document.getElementById('joinBtn').onclick = ()=>{
  const name = document.getElementById('name').value || 'Guest';
  socket.emit('joinRoom', { name });
  joined = true;
  const linkP = document.getElementById('roomLink');
  linkP.innerHTML = 'شارك اللينك دا مع صاحبك: <br><code>'+location.href+'</code>';
  startTimer();
};

document.getElementById('clearBtn').onclick = ()=>{
  socket.emit('clearDecorations');
  decorations = [];
  draw();
};

document.getElementById('musicToggle').onclick = ()=>{
  if(bgm.paused){ bgm.play(); document.getElementById('musicToggle').innerText='إيقاف الموسيقى'; }
  else { bgm.pause(); document.getElementById('musicToggle').innerText='تشغيل موسيقى'; }
};

function startTimer(){
  if(timerInterval) return;
  timerInterval = setInterval(()=>{
    timerSeconds--;
    const mm = String(Math.floor(timerSeconds/60)).padStart(2,'0');
    const ss = String(timerSeconds%60).padStart(2,'0');
    document.getElementById('timer').innerText = 'الوقت: '+mm+':'+ss;
    if(timerSeconds<=0){
      clearInterval(timerInterval);
      socket.emit('timerEnded');
      alert('الوقت انتهى! نقاط الفريق: '+points);
    }
  },1000);
}

function addPoints(n){
  points += n;
  document.getElementById('points').innerText = 'نقاط: '+points;
  socket.emit('pointsUpdate', { points });
}

socket.on('pointsUpdate', data=>{
  // show team points (last update)
  document.getElementById('points').innerText = 'نقاط: '+(data.points || 0);
});
