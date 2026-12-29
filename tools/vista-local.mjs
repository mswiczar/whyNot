// Desarrollo local con los mismos endpoints del asistente que usa Nginx.
// No hace falta ninguna clave para la portada, los juegos o el buzón.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAssistantServer } from '../server/assistant.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const backend = createAssistantServer({env: {...process.env, ASSISTANT_TRUST_PROXY: '0'}});
const mime = {
  '.html':'text/html; charset=utf-8', '.js':'application/javascript', '.mjs':'application/javascript',
  '.css':'text/css', '.json':'application/json', '.gz':'application/gzip', '.csv':'text/csv; charset=utf-8',
  '.md':'text/plain; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.py':'text/plain; charset=utf-8',
  '.c':'text/plain; charset=utf-8','.cpp':'text/plain; charset=utf-8','.svg':'image/svg+xml',
  '.pdf':'application/pdf'
};
const server = createServer(async (request, response) => {
  try {
    if (request.url.startsWith('/api/')) {
      backend.emit('request',request,response);
      return;
    }
    if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
    const path = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    const segments = path.split('/').filter(Boolean);
    if (segments.some(x=>x.startsWith('.')) ||
        (segments.length > 1 && !['vendor','data','hipercubo','cuadrado-magico','dimension-arbitraria','sumas-disjuntas','investigacion'].includes(segments[0]))) {
      response.writeHead(404).end(); return;
    }
    if (path.endsWith('/')) segments.push('index.html');
    const file = await realpath(resolve(root,...segments));
    const type = mime[extname(file)];
    if (!type || !file.startsWith(root+sep) || !(await stat(file)).isFile()) {
      response.writeHead(404).end(); return;
    }
    response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error',()=>response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});
server.listen(Number(process.env.PORT || 8470),'127.0.0.1',()=>{
  console.log('whyNot · http://127.0.0.1:'+server.address().port+'/');
});
