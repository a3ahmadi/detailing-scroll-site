const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const section=$('section'), car=$('#car'), base=$('#base'), panel=$('aside'), items=$('#items'), input=$('input')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const names=['کاور بدنه','شیشه دودی','سرامیک','دمپینگ و صداگیری','خلاصه خدمات']
const wraps=[
 {name:'مشکی براق',desc:'رنگ اصلی خودرو',price:0},
 {name:'خاکستری تیتانیوم',desc:'وینیل مات · GY-02',rgb:[117,122,128],shine:58,price:48},
 {name:'سبز زمردی',desc:'وینیل ساتن · GN-03',rgb:[15,110,81],shine:134,price:54},
 {name:'سبز با سقف مشکی',desc:'وینیل ساتن دورنگ · GN-04',rgb:[15,110,81],shine:134,split:true,price:59},
 {name:'آبی اقیانوسی',desc:'پلی‌اورتان براق · BL-05',rgb:[19,74,148],shine:202,price:72},
 {name:'قرمز یاقوتی',desc:'وینیل براق · RD-06',rgb:[155,16,30],shine:190,price:52},
 {name:'سفید با سقف مشکی',desc:'پلی‌اورتان دورنگ براق · WH-07',rgb:[202,202,199],shine:114,split:true,price:78}
]
const fa=n=>n.toLocaleString('fa-IR')
const options=[wraps,[0,20,35,50,70].map(t=>({name:t?fa(t)+'٪ تیرگی':'شیشه اصلی',desc:t?'عبور تقریبی نور فیلم '+fa(100-t)+'٪':'بدون فیلم',t,price:t?6:0})),
 [{name:'بدون سرامیک',price:0},{name:'سرامیک بدنه',desc:'افزایش درخشش و بازتاب بدنه',price:18}],
 [{name:'بدون صداگیری',price:0},{name:'دمپینگ درها',price:12},{name:'کف و درها',price:24},{name:'کف، درها و صندوق',price:31}]]
const chosen=[0,0,0,0]
let active=-1,rear=false,revision=0,progress=0,scrollFrame=0,targetPanel=-1,lastTime=0
const smooth=t=>t*t*(3-2*t)
const ramp=(a,b)=>smooth(Math.min(1,Math.max(0,(progress-a)/(b-a))))
function draw(time){
 scrollFrame=0
 const target=reduce.matches?1:Math.max(0,Math.min(1,scrollY/Math.max(1,$('main').offsetHeight-section.offsetHeight)))
 if(!time||reduce.matches||Math.abs(target-progress)<.002)progress=target
 else{
  progress+=(target-progress)*(1-Math.exp(-Math.min(50,time-lastTime)/78))
  update()
 }
 lastTime=time||performance.now()
 const ease=smooth(progress),ready=progress>.986
 section.classList.toggle('ready',ready)
 const mobile=matchMedia('(max-width:850px),(orientation:portrait)').matches
 // Approach the headlight, track along the fender and settle on the entire car.
 const approach=ramp(0,.39), settle=ramp(.47,1), focus=approach-settle
 const track=ramp(.27,.67)-ramp(.67,1)
 const zoom=1+.035*(1-ease)+focus*(mobile?1.38:.92)
 const x=(mobile?15:9)*focus-(mobile?37:30)*track
 const y=(mobile?9:2)*(1-ease)-focus*(mobile?3:6)+track*3
 car.style.transform='translate('+x+'%, '+y+'svh) scale('+zoom+')'
 $('#beam').style.opacity=rear?0:(ramp(.245,.31)-ramp(.33,.51))*.94
 $('#reflection').style.opacity=rear?0:focus*.43
 $('#reflection').style.transform='translateX('+(ramp(.24,.86)*350-70)+'%) skewX(-24deg)'
 $('#intro').style.opacity=1-ramp(0,.16)
 $('#intro').style.transform='translateY('+(-28*ramp(0,.16))+'px)'
 $('#hint').style.opacity=1-ramp(0,.12)
 $('#intro').inert=progress>.16
 $('#progress').style.setProperty('--pct',5+95*progress+'%')
 if(ready&&targetPanel>=0){openPanel(targetPanel);targetPanel=-1}
 if(!ready&&active>=0)closePanel()
 if(!ready&&rear)changeView(false)
}
function update(){if(!scrollFrame)scrollFrame=requestAnimationFrame(draw)}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
reduce.onchange=()=>draw()
function enter(id=-1){
 targetPanel=id
 if(progress>.994)draw()
 else scrollTo({top:$('main').offsetHeight,behavior:reduce.matches?'instant':'smooth'})
}
$('#start').onclick=()=>enter()
all('[data-panel]').forEach(b=>b.onclick=()=>enter(+b.dataset.panel))
const front=base.src
let back
async function changeView(next){
 if(next===rear)return
 const token=++revision
 if(next){
  if(!back){back=new Image();back.src='assets/rear.webp'}
  await back.decode()
  if(token!==revision||progress<.994)return
 }
 rear=next
 car.classList.toggle('rear',rear)
 base.src=rear?back.src:front
 base.alt='مرسدس CLS 53 از '+(rear?'عقب':'جلو')
 all('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',i===+rear))
 await render()
 if(!reduce.matches)car.animate([{opacity:.55},{opacity:1}],{duration:270})
}
all('#views button').forEach((b,i)=>b.onclick=()=>changeView(!!i))
let touch
car.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
car.addEventListener('touchend',e=>{
 const end=e.changedTouches[0]
 if(touch&&progress>.994&&Math.abs(end.clientX-touch.clientX)>Math.max(55,2*Math.abs(end.clientY-touch.clientY)))changeView(!rear)
},{passive:true})
async function render(){
 const token=++revision
 const [module]=await Promise.all([import('./coating.js'),base.decode()])
 if(token!==revision)return
 const layer=$('canvas')
 module.apply(layer.getContext('2d',{willReadFrequently:true}),base,rear,wraps[chosen[0]],options[1][chosen[1]].t,chosen[2])
 if(!reduce.matches)layer.animate([{opacity:.55},{opacity:1}],{duration:220})
}
function normalize(s){return s.toLowerCase().replace(/ك/g,'ک').replace(/ي/g,'ی').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[\s‌-]/g,'')}
function list(){
 const previous=items.scrollTop
 items.replaceChildren()
 if(active===4){
  let total=0
  chosen.forEach((v,i)=>{
   const item=options[i][v]
   total+=item.price
   items.insertAdjacentHTML('beforeend','<button class="line"><span>'+names[i]+'<small>'+item.name+'</small></span><b>'+(item.price?fa(item.price):'—')+'</b></button>')
   items.lastChild.onclick=()=>openPanel(i)
  })
  items.insertAdjacentHTML('beforeend','<div class="line"><b>جمع نمونه</b><b>'+fa(total)+' میلیون تومان</b></div><p>همهٔ مبالغ نمونه و به میلیون تومان هستند. تعرفهٔ قطعی پس از بررسی خودرو مشخص می‌شود.</p>')
  return
 }
 const words=input.value.split(/\s+/).map(normalize)
 options[active].forEach((item,i)=>{
  const data=normalize(item.name+' '+item.desc+' '+(item.split?'ترکیبی دو رنگ':'')+(i===1?'طوسی':''))
  if(!words.every(w=>data.includes(w)))return
  const b=document.createElement('button')
  b.setAttribute('aria-pressed',chosen[active]===i)
  if(active===0){
   const sw=document.createElement('i'),rgb='rgb('+(item.rgb||[19,19,20]).join(',')+')'
   sw.style.background='linear-gradient(145deg,'+(item.split?'#111 35%,':'')+rgb+' 36%,#ffffff66 54%,'+rgb+' 80%),'+rgb
   b.append(sw)
  }
  b.insertAdjacentHTML('beforeend','<span>'+item.name+'<small>'+(item.desc||'')+'</small></span>')
  b.onclick=()=>{
   chosen[active]=i
   $('.summary b').textContent=fa(chosen.filter(Boolean).length)
   all('#items button').forEach(node=>node.setAttribute('aria-pressed',node===b))
   if(active!==3)render()
  }
  items.append(b)
 })
 if(!items.children.length)items.textContent='کاوری پیدا نشد.'
 if(active<3)items.insertAdjacentHTML('beforeend','<p>'+['رنگ و پرداخت کاورها شبیه‌سازی شده‌اند.','درصدها برای مقایسهٔ بصری تیرگی شیشه‌های جانبی هستند.','درخشش نمایش‌داده‌شده تقریبی است.'][active]+'</p>')
 items.scrollTop=previous
}
function openPanel(id){
 active=id
 section.classList.add('editing')
 panel.hidden=false
 $('h2').textContent=names[id]
 $('aside .reserve').hidden=id!==4
 input.hidden=id!==0
 input.value=''
 items.scrollTop=0
 list()
 all('nav button').forEach((b,i)=>b.classList.toggle('active',i===id))
 $('#done').textContent=id===4?'بازگشت به گاراژ':'تأیید و بازگشت'
}
function closePanel(){
 active=-1
 panel.hidden=true
 section.classList.remove('editing')
 all('nav button').forEach(b=>b.classList.remove('active'))
}
input.oninput=list
$('#close').onclick=$('#done').onclick=closePanel
addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()})
draw()
import {setup} from './studio.js'
setup(()=>chosen.flatMap((v,i)=>v?[options[i][v]]:[]),()=>{closePanel();enter(0)})
