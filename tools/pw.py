import http.server,threading,functools,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s): s.send_header('Cache-Control','no-store');super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude'));PORT=srv.server_port
threading.Thread(target=srv.serve_forever,daemon=True).start()
_p=sync_playwright().start();_b=_p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--ignore-gpu-blocklist'])
def page(w=800,h=600,**k):
    c=_b.new_context(viewport={'width':w,'height':h},**k);pg=c.new_page();pg.set_default_timeout(180000)
    pg.route(lambda u:'127.0.0.1' not in u and not u.startswith(('data:','blob:')),lambda r:r.abort())
    pg.on('console',lambda m:print('[c]',m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_' not in m.text else None);pg.on('pageerror',lambda e:print('[E]',str(e)[:1500]))
    return pg
def img(d): return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
def sheet(ims,cols):
    w,h=ims[0].size;r=-(-len(ims)//cols);o=Image.new('RGB',(w*cols,h*r));[o.paste(x,((i%cols)*w,(i//cols)*h)) for i,x in enumerate(ims)];return o
