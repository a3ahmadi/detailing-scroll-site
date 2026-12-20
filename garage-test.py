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
 for name,w,h in [('garage',1440,900),('phone',390,844)]:
  call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=w<500)
  call('Page.navigate',url='http://127.0.0.1:8123')
  time.sleep(.65)
  shot(name)
  js('scrollTo(0,(document.querySelector("main").offsetHeight-innerHeight)*.31)')
  time.sleep(.25)
  shot(name+'-beam')
  js('scrollTo(0,9999)')
  time.sleep(.4)
  shot(name+'-end')
  js("document.querySelector('.pin').click()")
  js("var q=document.querySelector('input');q.value='GN04';q.oninput();document.querySelector('#items button').click()")
  time.sleep(.45)
  shot(name+'-wrap')
  js("document.querySelectorAll('#views button')[1].click()")
  time.sleep(.5)
  shot(name+'-rear')
  assert js("document.querySelector('#base').src.endsWith('rear.webp')")
  for i in [1,2,3]:
   js("document.querySelectorAll('nav button')[%d].click();document.querySelector('#items button:last-of-type').click()"%i)
  js("document.querySelector('.summary').click()")
  assert js("document.querySelector('#items').textContent.includes('۱۱۴')")
  shot(name+'-summary')
  js("scrollTo(0,0)")
  time.sleep(.5)
  assert js("document.querySelector('#base').src.endsWith('black.webp')")
  print(name,'passed')
 call('Browser.close')
finally:
 if chrome.poll() is None:chrome.terminate()
