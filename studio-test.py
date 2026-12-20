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
 for name,w,h in [('studio',1440,900),('studio-mobile',390,844)]:
  call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=w<500)
  call('Page.navigate',url='http://127.0.0.1:8123')
  time.sleep(.65)
  shot(name)
  def click(s):js("document.querySelector('"+s+"').click()")
  click('#store')
  click('[data-add]')
  shot(name+'-shop')
  click('.primary')
  click('.primary')
  click('#exit')
  for t in [.31,.65,1]:
   js('scrollTo(0,(document.querySelector("main").offsetHeight-innerHeight)*'+str(t)+')')
   time.sleep(.65)
   shot(name+'-'+str(t))
  for i in [0,1,2,3]:
   click('.pin[data-panel="'+str(i)+'"]')
   click('#items button:nth-child(2)')
   click('#done')
  click('header .reserve')
  click('.slots button')
  shot(name+'-booking')
  click('.primary')
  print(js("document.querySelector('.primary').innerText").encode('unicode_escape'))
  assert js("document.querySelector('.primary').innerText.includes('۱۶٬۸۰۰٬۰۰۰')")
  click('.primary')
  click('#exit')
  click('header .reserve')
  assert js("document.querySelector('.slots button').disabled")
  click('#exit')
  js('scrollTo(0,0)')
  time.sleep(.7)
  assert js("!document.querySelector('section').classList.contains('ready')")
  print(name,'passed')
 call('Browser.close')
finally:
 if chrome.poll() is None:chrome.terminate()
