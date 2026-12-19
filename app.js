const $ = s => document.querySelector(s)
const panel = $('dialog'), search = $('input'), list = $('#list'), quick = $('#quick')
const canvas = $('canvas'), base = $('#base')
const wraps = [
 ['مشکی براق','BK-01','linear-gradient(135deg,#090909 20%,#696969 42%,#111 56%)'],
 ['خاکستری مات','GY-02','linear-gradient(135deg,#aaa,#585b60)','طوسی'],
 ['سبز ساتن','GN-03','linear-gradient(135deg,#164434,#60a783,#124032)','ساتین'],
 ['سبز با سقف مشکی','GN-04','linear-gradient(155deg,#111 35%,#60a783 36%,#124032)','ساتین ساتن براق']
]
let selected = 0, version = 0
// Optional, matching full frames in wrap order. Keep null for the local simulation.
const renders = [null, null, null, null]
const frames = new Map()
function option([name,code,paint],i,details){
 const button = document.createElement('button')
 button.title = name
 button.setAttribute('aria-label',name)
 button.setAttribute('aria-pressed',selected===i)
 button.style.setProperty('--paint',paint)
 button.innerHTML = '<i class="swatch"></i>' + (details ? name+'<b dir="ltr">'+code+'</b>' : '')
 button.onclick = () => select(i)
 return button
}
function normalize(s){
 return s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[-‌]/g,'')
}
function results(){
 list.replaceChildren()
 const words = normalize(search.value).trim().split(/\s+/)
 wraps.forEach((w,i)=>{
  if(words.every(t=>normalize([w[0],w[1],w[3]].join(' ')).includes(t))) list.append(option(w,i,true))
 })
 if(!list.children.length) list.textContent='کاوری پیدا نشد.'
}
async function select(i){
 const request = ++version
 if(i){
  let frame
  if(renders[i]){
   frame=frames.get(i) || new Image()
   if(!frame.src) frame.src=renders[i]
   try {
    await frame.decode()
    if(frame.naturalWidth!==canvas.width||frame.naturalHeight!==canvas.height) frame=null
    else frames.set(i,frame)
   } catch { frame=null }
  }
  if(request!==version) return
  if(frame) canvas.getContext('2d').drawImage(frame,0,0)
  else {
   const [material] = await Promise.all([import('./material.js'),base.decode()])
   if(request!==version) return
   material.paint(canvas,base,i)
  }
 }
 canvas.hidden=!i
 selected=i
 $('#current').textContent=wraps[i][0]
 base.alt='مرسدس CLS 53 با کاور '+wraps[i][0]
 ;[...quick.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 ;[...list.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',b.title===wraps[i][0]))
}
wraps.forEach((w,i)=>quick.append(option(w,i,false)))
select(0)
search.oninput=results
document.querySelectorAll('.open').forEach(button=>button.onclick=()=>{
 search.value=''
 results()
 panel.showModal()
})
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{
 if(e.target!==panel) return
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom) panel.close()
}
if(!document.fullscreenEnabled) $('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()

// Enable only after matching the last frame against black.webp.
const clip = null // 'assets/cls53.mp4'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const connection=navigator.connection
const video=$('video'), main=$('main')
function configure(){
 const enabled=clip&&!reduce.matches&&!connection?.saveData&&!/2g|3g/.test(connection?.effectiveType)
 main.style.height=enabled?'350svh':''
 if(!enabled){
  window.onscroll=window.onresize=null
  video.style.visibility='hidden'
  main.classList.remove('moving')
  return
 }
 const sync=()=>{
  const progress=Math.min(1,Math.max(0,scrollY/Math.max(1,main.offsetHeight-$('section').offsetHeight)))
  if(!video.src){
   if(progress>0) video.src=clip
   return
  }
  if(!Number.isFinite(video.duration)) return
  if(progress<1&&selected) select(0)
  main.classList.toggle('moving',progress<1)
  video.currentTime=progress*video.duration
  video.style.visibility=progress<1?'visible':'hidden'
 }
 video.onloadeddata=sync
 video.onerror=()=>{main.style.height='';main.classList.remove('moving');video.style.visibility='hidden';window.onscroll=window.onresize=null}
 window.onscroll=window.onresize=sync
 sync()
}
reduce.onchange=configure
connection?.addEventListener('change',configure)
configure()
