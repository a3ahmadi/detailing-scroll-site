import subprocess,sys,time,json,base64,urllib.request,tempfile
sys.path.insert(0,'.browser')
import websocket
from PIL import Image
profile=tempfile.mkdtemp()
chrome=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--disable-gpu','--disable-extensions','--no-first-run','about:blank'],stderr=None)
try:
 for _ in range(60):
  try:
   port=open(profile+'/DevToolsActivePort').readline().strip()
   page=json.load(urllib.request.urlopen('http://127.0.0.1:'+port+'/json/list'))[0]
   break
  except Exception:time.sleep(.15)
 ws=websocket.create_connection(page['webSocketDebuggerUrl'],suppress_origin=True,timeout=8)
 def call(method,**params):
  ws.send(json.dumps(dict(id=1,method=method,params=params)))
  while True:
   r=json.loads(ws.recv())
   if 'id' in r:return r['result']
 def js(expression):
  r=call('Runtime.evaluate',expression=expression,returnByValue=True,awaitPromise=True)
  if 'exceptionDetails' in r:raise Exception(r)
  return r['result'].get('value')
 def shot(name):
  time.sleep(.22)
  path='shots/'+name+'.png'
  open(path,'wb').write(base64.b64decode(call('Page.captureScreenshot')['data']))
  im=Image.open(path);im.thumbnail((850,600));im.save('shots/'+name+'-small.png')
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=w<500)
  call('Page.navigate',url='http://127.0.0.1:8123')
  time.sleep(.7)
  print(js("performance.getEntriesByType('resource').map(e=>e.name)"))
  shot(name)
  for y in [900,0]:
   js('scrollTo(0,%s)'%y)
   print(js('[scrollY,document.querySelector("video").currentTime]'))
  js("document.querySelector('.pin').click()")
  for term in ['مات','سبز','gn04','مشکی براق','']:
   count=js("var s=document.querySelector('input');s.value='"+term+"';s.oninput();document.querySelectorAll('#list button').length")
   print(count)
   assert count==[1,2,1,2,4][['مات','سبز','gn04','مشکی براق',''].index(term)]
  for i in [1,3,2,0]:
   js("document.querySelectorAll('#list button')[%d].click()"%i)
   time.sleep(.25)
   print(js('[current.textContent.length,document.querySelector("canvas").hidden]'))
   assert js('document.querySelector("dialog").open')
   assert js('document.querySelectorAll("#list button")[%d].getAttribute("aria-pressed")'%i)=='true'
   if i==3:shot(name+'-roof')
   if i==1:shot(name+'-gray')
   if i==2:shot(name+'-panel')
  js("document.querySelector('#close').click();quick.children[2].click()")
  shot(name+'-green')
  call('Emulation.setEmulatedMedia',features=[dict(name='prefers-reduced-motion',value='reduce')])
  js("document.querySelector('.cta').click();document.querySelector('#list button').click()")
  assert js('document.querySelector("dialog").open && !document.querySelector("video").src && document.querySelector("canvas").hidden')
  call('Emulation.setEmulatedMedia',features=[])
 call('Browser.close')
finally:
 if chrome.poll() is None:chrome.terminate()

