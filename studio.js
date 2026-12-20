const $=s=>document.querySelector(s)
const modal=$('dialog'),content=$('#content')
const fa=n=>n.toLocaleString('fa-IR')
const money=n=>fa(n)+' تومان'
const products=[['شیشه‌پاک‌کن خودرو',290000],['دستمال مایکروفایبر',180000],['واکس لاستیک و پد',390000]]
const cart=[0,0,0]
function display(title,body){
 $('#modalName').textContent=title
 content.innerHTML=body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function line(name,value){return '<div class="bill"><span>'+name+'</span><b>'+value+'</b></div>'}
function shop(review=false){
 const total=cart.reduce((sum,n,i)=>sum+n*products[i][1],0)
 display(review?'مرور سبد خرید':'فروشگاه دیتیلینگ',
 '<p>فروشگاه آزمایشی است. قیمت‌ها نمونه‌اند و خرید واقعی انجام نمی‌شود.</p>'+
 products.map(([name,price],i)=>review?(cart[i]?line(name+' × '+fa(cart[i]),money(price*cart[i])):''):
 '<div class="product"><div class="photo" style="--x:'+i*50+'%"></div><div>'+name+'<small>'+money(price)+'</small></div>'+
 '<div class="qty"><button data-add="'+i+'" aria-label="افزودن '+name+'">+</button>'+fa(cart[i])+'<button data-remove="'+i+'" aria-label="کاهش '+name+'" '+(cart[i]?'':'disabled')+'>−</button></div></div>').join('')+
 '<div class="purchase"><strong>'+money(total)+'</strong>'+(review?'<button id="edit">ویرایش</button>':'')+'<button class="primary" '+(total?'':'disabled')+'>'+(review?'خرید آزمایشی':'مرور سبد خرید')+'</button></div>')
 content.querySelectorAll('.qty button').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.add??b.dataset.remove)
  cart[i]+=b.hasAttribute('data-add')?1:-1
  shop()
 })
 if(review)$('#edit').onclick=()=>shop()
 $('.primary').onclick=()=>{
  if(!review)return shop(true)
  cart.fill(0)
  display('پایان خرید آزمایشی',line('مبلغ نمونه',money(total))+'<p>وجهی دریافت نشد و سفارشی برای ارسال ثبت نشد.</p>')
 }
}
const format=new Intl.DateTimeFormat('fa-IR',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Tehran'})
const times=['۰۹:۰۰','۱۱:۰۰','۱۴:۰۰','۱۶:۰۰']
const booked=new Set()
function booking(services,pick){
 if(!services.length){
  display('گرفتن نوبت','<p>ابتدا خدمات خودرو را انتخاب کنید تا مبلغ بیعانه مشخص شود.</p><div class="purchase"><button class="primary">انتخاب خدمات</button></div>')
  $('.primary').onclick=()=>{modal.close();pick()}
  return
 }
 const total=services.reduce((sum,item)=>sum+item.price*1000000,0)
 const deposit=total/5
 const days=Array.from({length:7},(_,i)=>format.format(Date.now()+86400000*(i+1)))
 let day=days[0],slot=''
 const costs=line('جمع خدمات',money(total))+line('بیعانهٔ ۲۰٪',money(deposit))+line('مانده پس از بیعانه',money(total-deposit))
 function schedule(){
  display('گرفتن نوبت','<p>زمان‌ها و پرداخت آزمایشی‌اند. تاریخ و ساعت به وقت تهران است.</p><label>روز مراجعه<select>'+days.map(d=>'<option>'+d+'</option>').join('')+'</select></label>ساعت مراجعه<div class="slots"></div>'+costs+'<div class="purchase"><button class="primary">ادامه برای پرداخت بیعانه</button></div>')
  const select=$('select')
  select.value=day
  select.onchange=()=>{day=select.value;slot='';slots()}
  function slots(){
   $('.slots').innerHTML=times.map(t=>'<button aria-pressed="'+(slot===t)+'" '+(booked.has(day+t)?'disabled':'')+'>'+t+'</button>').join('')
   $('.slots').querySelectorAll('button').forEach(b=>b.onclick=()=>{slot=b.textContent;slots()})
   $('.primary').disabled=!slot
  }
  slots()
  $('.primary').onclick=()=>{
   const date=line('زمان مراجعه',day+'، ساعت '+slot)
   display('تأیید نوبت آزمایشی',date+services.map(s=>line(s.name,money(s.price*1000000))).join('')+costs+'<p>این پرداخت فقط برای نمایش روند رزرو است. پولی از حساب شما کسر نمی‌شود.</p><div class="purchase"><button id="edit">تغییر زمان</button><button class="primary">پرداخت آزمایشی '+money(deposit)+'</button></div>')
   $('#edit').onclick=schedule
   $('.primary').onclick=()=>{
    booked.add(day+slot)
    display('نوبت آزمایشی تأیید شد',date+costs+'<p>این زمان فقط تا بارگذاری مجدد صفحه در همین مرورگر نگه داشته می‌شود. هیچ پرداخت یا رزرو واقعی انجام نشده است.</p>')
   }
  }
 }
 schedule()
}
export function setup(selected,pick){
 $('#exit').onclick=()=>modal.close()
 $('#store').onclick=()=>shop()
 document.querySelectorAll('.reserve').forEach(b=>b.onclick=()=>booking(selected(),pick))
}
