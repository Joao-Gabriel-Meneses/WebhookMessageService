// Webhook de TESTE para status do WhatsApp (Meta). Não usar em produção.
const http = require('http');
const { VERIFY_TOKEN, PORT = 3000 } = process.env;
if (!VERIFY_TOKEN) { console.error('Defina a variável VERIFY_TOKEN'); process.exit(1); }
 
http.createServer((req, res) => {
  const end = (code, body = '') => { res.writeHead(code, { 'Content-Type': 'text/plain' }); res.end(body); };
 
  // Verificação da URL, feita pela Meta ao salvar o callback
  if (req.method === 'GET') {
    const q = new URL(req.url, 'http://localhost').searchParams;
    if (q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === VERIFY_TOKEN) {
      console.log('WEBHOOK VERIFICADO');
      return end(200, q.get('hub.challenge') || '');
    }
    return end(403);
  }
  if (req.method !== 'POST') return end(405);
 
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    end(200); // responde rápido, processa depois
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { return console.log('Corpo recebido não é JSON'); }
    console.log('EVENTO', JSON.stringify(body));
    for (const e of body?.entry || []) for (const c of e.changes || []) {
      for (const s of c.value?.statuses || []) {
        const err = (s.errors || []).map(x => `${x.code} ${x.title}`).join('; ');
        console.log(`STATUS ${s.status} | WABA ${e.id} | ${s.id}${err ? ' | motivo: ' + err : ''}`);
      }
    }
  });
}).listen(PORT, () => console.log('Ouvindo na porta ' + PORT));
 
