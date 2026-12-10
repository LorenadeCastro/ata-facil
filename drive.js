// Backup no Google Drive. Permissão "drive.file": o app só enxerga os arquivos que ele mesmo criou.
const ESCOPO = 'https://www.googleapis.com/auth/drive.file';
const API = 'https://www.googleapis.com/drive/v3/files';
let cliente = null, clienteId = '', fila = Promise.resolve(), espera_backup = null;

const lerToken = () => { const t = JSON.parse(sessionStorage.token || 'null'); return t && t.ate > Date.now() ? t.valor : null; };
const driveLigado = () => localStorage.drive === 'sim';
function statusDrive(texto) {
  $('statusDrive').textContent = texto;
  $('statusConta').textContent = driveLigado() ? `Conta: ${localStorage.email || 'conectada'}. ${texto}` : 'Backup desligado.';
}

// Precisa ser chamada a partir de um toque, senão o navegador bloqueia a janela do Google.
function conectar(escolherConta) {
  const id = localStorage.clienteId;
  if (!id) return alert('Cole o ID do cliente do Google em Ajustes.');
  if (!window.google?.accounts) return alert('O login do Google não carregou. Verifique a internet e abra o app de novo.');
  if (!cliente || clienteId !== id) {
    clienteId = id;
    cliente = google.accounts.oauth2.initTokenClient({
      client_id: id, scope: ESCOPO,
      callback: async r => {
        if (!r.access_token || !google.accounts.oauth2.hasGrantedAllScopes(r, ESCOPO)) return statusDrive('Permissão do Drive não foi concedida.');
        sessionStorage.token = JSON.stringify({ valor: r.access_token, ate: Date.now() + (r.expires_in - 60) * 1000 });
        localStorage.drive = 'sim';
        try {
          const sobre = await (await drive('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)')).json();
          localStorage.email = sobre.user.emailAddress;
        } catch (e) { /* o e-mail é só informativo */ }
        statusDrive('Conectado.');
        enviarPendentes();
      },
      error_callback: () => statusDrive('Login não concluído. Backup pendente.')
    });
  }
  cliente.requestAccessToken(escolherConta ? { prompt: 'select_account' } : { prompt: '', login_hint: localStorage.email });
}
const renovarSePreciso = () => { if (driveLigado() && !lerToken() && navigator.onLine && window.google?.accounts) conectar(false); };

async function drive(url, opcoes = {}) {
  const token = lerToken();
  if (!token) throw new Error('Toque em "Salvar no Drive agora" para entrar de novo.');
  const r = await fetch(url, { ...opcoes, headers: { ...opcoes.headers, Authorization: `Bearer ${token}` } });
  if (r.status === 401) { sessionStorage.removeItem('token'); throw new Error('O acesso ao Google expirou.'); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error?.message || `Erro ${r.status} no Drive.`);
  return r;
}
async function procurar(chave, valor) {
  const q = `appProperties has { key='${chave}' and value='${valor}' } and trashed=false`;
  return (await (await drive(`${API}?pageSize=1000&fields=files(id,name)&q=${encodeURIComponent(q)}`)).json()).files;
}
async function pasta() {
  const achada = (await procurar('chave', 'pasta'))[0];
  if (achada) return achada.id;
  const r = await drive(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Ata Fácil', mimeType: 'application/vnd.google-apps.folder', appProperties: { chave: 'pasta' } }) });
  return (await r.json()).id;
}
async function enviar(idPasta, chave, nome, blob, extra = {}, substituir = true) {
  const existente = (await procurar('chave', chave))[0];
  if (existente && !substituir) return;
  const meta = existente ? { name: nome } : { name: nome, parents: [idPasta], appProperties: { chave, ...extra } };
  const base = 'https://www.googleapis.com/upload/drive/v3/files' + (existente ? `/${existente.id}` : '');
  const inicioEnvio = await drive(`${base}?uploadType=resumable`, {
    method: existente ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': blob.type },
    body: JSON.stringify(meta)
  });
  await drive(inicioEnvio.headers.get('Location'), { method: 'PUT', headers: { 'Content-Type': blob.type }, body: blob });
}

async function copiar(id) {
  const ler = async () => (atual && atual.id === id) ? atual : op('reunioes', 'readonly', s => s.get(id));
  const r = await ler();
  if (!r || !r.pendente) return;
  const versao = r.versao, idPasta = await pasta();
  statusDrive('Salvando no Drive...');
  const nome = `ata-${r.dados.data}-${r.id}`;
  if (r.ata) {
    for (const ext of ['docx', 'pdf']) await enviar(idPasta, `${ext}-${id}`, `${nome}.${ext}`, await arquivoDe(ext, r));
  }
  if (localStorage.copiarAudio === 'sim') {
    for (const { seg: s, blob } of await segmentos(id)) {
      await enviar(idPasta, `audio-${id}-${s}`, `${nome}-audio${s + 1}.${extensao(blob.type)}`, blob, {}, false);
    }
  }
  await enviar(idPasta, `dados-${id}`, `${nome}.json`, new Blob([JSON.stringify(r)], { type: 'application/json' }), { tipo: 'dados' });
  const depois = await ler();
  if (depois && depois.versao === versao) {
    depois.pendente = false;
    await op('reunioes', 'readwrite', s => s.put(depois));
  }
  statusDrive(`Salvo no Drive às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`);
}
// Uma cópia por vez, para não criar arquivos repetidos.
function enviarPendentes() {
  if (!driveLigado()) return;
  fila = fila.then(async () => {
    const todas = await op('reunioes', 'readonly', s => s.getAll());
    const pendentes = todas.filter(r => r.pendente);
    if (!pendentes.length) return;
    if (!lerToken()) return statusDrive('Backup pendente: toque em "Salvar no Drive agora".');
    for (const r of pendentes) await copiar(r.id);
  }).catch(e => statusDrive(`Backup pendente. ${e.message}`));
}
// Chamada sempre que a ata muda: espera a pessoa parar de digitar e envia.
function marcarAlteracao() {
  atual.pendente = true;
  atual.versao = (atual.versao || 0) + 1;
  salvar();
  if (!driveLigado()) return;
  statusDrive('Há alterações para salvar no Drive.');
  clearTimeout(espera_backup);
  espera_backup = setTimeout(enviarPendentes, 5000);
}
async function restaurar() {
  if (!lerToken()) return alert('Primeiro toque em "Escolher conta Gmail".');
  try {
    let novas = 0;
    for (const f of await procurar('tipo', 'dados')) {
      const r = await (await drive(`${API}/${f.id}?alt=media`)).json();
      if (await op('reunioes', 'readonly', s => s.get(r.id))) continue;
      r.pendente = false;
      await op('reunioes', 'readwrite', s => s.put(r));
      novas++;
    }
    alert(`${novas} ata(s) restaurada(s).`);
    inicio();
  } catch (e) { alert(e.message); }
}
addEventListener('online', enviarPendentes);
