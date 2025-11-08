const persons = [
  { name: "Чынгыз Айтматов", img: "02ec080dd081effbd40e85e26b017cbf_i_id=be228387e98976f270d426f85726aab2d52780c9-6961512-images-thumbs&n=13.webp" },
  { name: "Саякбай Каралаев", img: "e0c5086f5328a86bdd8b60ef4708c035_maxresdefault.jpg" },
  { name: "Алынбек Датка", img: "5d45084ef4a8d9641621fba37cebe5e1_alymbek_datka_resize=780%2C445&ssl=1.jpg" },
  { name: "Рысбай Исаков", img: "f05f978a0198f70a1c1adc7691158d08_i_id=584bcb58107d0a9cb680bde72312d5e633489005-5338223-images-thumbs&n=13.webp" },
  { name: "Искак Разаков", img: "7cb223fa3ec42939941541ed17a8df42_i_id=2fe2d65469088d4955baa62fd67deb202c7a24a5-10126215-images-thumbs&n=13.webp" },
  { name: "Курманжандатка", img: "08122524de8ac99db44ec8f7317f8ef5_i_id=2d6862682fa0f3986b736201d5ecfc84_l-5886231-images-thumbs&n=13.webp" },
  { name: "Садыр Жапаров", img: "4a63fe53ab212ff099938df2bf923743_i_id=2d2d16770da1fae3308d1980c2fbf68cbf99b8ff-12325301-images-thumbs&n=13.webp" }
];

const board=document.getElementById('board');
const personImg=document.getElementById('personImg');
const tilesEl=document.getElementById('tiles');
const colsSelect=document.getElementById('colsSelect');
const openedEl=document.getElementById('opened');
const totalEl=document.getElementById('total');
const timeEl=document.getElementById('time');
const wordArea=document.getElementById('wordArea');
const letterInput=document.getElementById('letterInput');
const guessBtn=document.getElementById('guessBtn');
const solveBtn=document.getElementById('solveBtn');
const shuffleBtn=document.getElementById('shuffleBtn');
const revealAllBtn=document.getElementById('revealAllBtn');
const hintBtn=document.getElementById('hintBtn');
const mistakesEl=document.getElementById('mistakes');
const maxMistakesEl=document.getElementById('maxMistakes');
const guessedCountEl=document.getElementById('guessedCount');
const resultEl=document.getElementById('result');
const musicFile=document.getElementById('musicFile');
const musicToggle=document.getElementById('musicToggle');

let cols=6,tiles=[],revealed=new Set(),opened=0,totalTiles=cols*cols,current=null,normalized="",displayChars=[],guessed=new Set(),mistakes=0,maxMistakes=7,timer=null,seconds=0,bgAudio=null,bgPlaying=false;

function normalizeForCompare(s){
  return s.trim().toLowerCase().replace(/\s+/g,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}

function createTilesGrid(nCols){
  cols=nCols;
  document.documentElement.style.setProperty('--cols', cols);
  tilesEl.innerHTML='';
  tiles=[];
  revealed.clear();
  opened=0;
  openedEl.textContent=opened;
  totalTiles=cols*cols;
  totalEl.textContent=totalTiles;
  for(let i=0;i<totalTiles;i++){
    const t=document.createElement('div');
    t.className='tile';
    t.dataset.idx=i;
    t.addEventListener('click',()=>revealTile(i));
    tilesEl.appendChild(t);
    tiles.push(t);
  }
}

function revealTile(idx){
  if(revealed.has(idx)) return;
  revealed.add(idx);
  const t=tiles[idx];
  if(t) t.classList.add('revealed');
  opened++;
  openedEl.textContent=opened;
  checkAutoWin();
}

function shuffleArray(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function revealRandomTiles(n){
  const closed=[];
  for(let i=0;i<totalTiles;i++) if(!revealed.has(i)) closed.push(i);
  shuffleArray(closed);
  for(let i=0;i<Math.min(n, closed.length);i++) revealTile(closed[i]);
}

function pickRandomPerson(){
  current=persons[Math.floor(Math.random()*persons.length)];
  personImg.src=current.img;
  normalized=normalizeForCompare(current.name);
  displayChars=current.name.split('').map(c=>c===' '? ' ' : '_');
  renderWord();
  guessed.clear();
  mistakes=0;
  mistakesEl.textContent=mistakes;
  guessedCountEl.textContent=0;
  resultEl.textContent='—';
  createTilesGrid(cols);
  seconds=0;
  clearInterval(timer);
  timer=setInterval(updateTimer,1000);
}

function renderWord(){
  wordArea.innerHTML='';
  displayChars.forEach(c=>{
    const span=document.createElement('div');
    span.className=c===' ' ? 'space' : 'char';
    span.textContent=c===' ' ? ' ' : c;
    wordArea.appendChild(span);
  });
  guessedCountEl.textContent=displayChars.filter(c=>c!=='_').length;
}

function guessLetter(){
  const l=letterInput.value.trim();
  if(!l) return;
  letterInput.value='';
  let found=false;
  for(let i=0;i<current.name.length;i++){
    if(normalizeForCompare(current.name[i])===normalizeForCompare(l) && displayChars[i]==='_'){
      displayChars[i]=current.name[i];
      found=true;
    }
  }
  if(found){
    renderWord();
    checkAutoWin();
  } else {
    mistakes++;
    mistakesEl.textContent=mistakes;
    if(mistakes>=maxMistakes){
      revealAllWord();
      resultEl.textContent='Проиграл!';
    }
  }
}

function checkAutoWin(){
  if(displayChars.join('')===current.name){
    resultEl.textContent='Вы угадали!';
    revealAllTiles();
    clearInterval(timer);
  }
}

function revealAllWord(){
  displayChars=current.name.split('');
  renderWord();
}

function revealAllTiles(){
  for(let i=0;i<tiles.length;i++) revealTile(i);
}

function updateTimer(){
  seconds++;
  const m=Math.floor(seconds/60).toString().padStart(2,'0');
  const s=(seconds%60).toString().padStart(2,'0');
  timeEl.textContent=`${m}:${s}`;
}

guessBtn.addEventListener('click',guessLetter);
letterInput.addEventListener('keypress',e=>{if(e.key==='Enter') guessLetter();});
solveBtn.addEventListener('click',()=>{
  const answer=prompt('Введите полное имя и фамилию:');
  if(answer && normalizeForCompare(answer)===normalized){
    displayChars=current.name.split('');
    renderWord();
    resultEl.textContent='Вы угадали!';
    revealAllTiles();
    clearInterval(timer);
  } else {
    mistakes++;
    mistakesEl.textContent=mistakes;
    if(mistakes>=maxMistakes){
      revealAllWord();
      resultEl.textContent='Проиграл!';
    }
  }
});
shuffleBtn.addEventListener('click',pickRandomPerson);
revealAllBtn.addEventListener('click',revealAllTiles);
hintBtn.addEventListener('click',()=>revealRandomTiles(2));
colsSelect.addEventListener('change',()=>createTilesGrid(Number(colsSelect.value)));

musicToggle.addEventListener('click',()=>{
  if(!bgAudio) return;
  if(bgPlaying){bgAudio.pause(); bgPlaying=false; musicToggle.textContent='Включить музыку';}
  else{bgAudio.play(); bgPlaying=true; musicToggle.textContent='Выключить музыку';}
});

musicFile.addEventListener('change',(e)=>{
  if(bgAudio){bgAudio.pause(); bgAudio=null;}
  const file=e.target.files[0];
  if(file){
    bgAudio=new Audio(URL.createObjectURL(file));
    bgAudio.loop=true;
    bgAudio.play();
    bgPlaying=true;
    musicToggle.textContent='Выключить музыку';
  }
});

// Инициализация
pickRandomPerson();
createTilesGrid(cols);