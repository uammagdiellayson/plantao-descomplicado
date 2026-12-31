/* Relógio do plantão: começa cheio e vai apagando.
   - anel de fora: um bloco por hora; o bloco da hora em curso esmaece até apagar
   - anel de dentro: 60 traços, um por minuto da hora em curso
   Guarda só o início e a duração, então continua certo com o app fechado.
   Para mudar os botões de duração, edite ATALHOS (em horas). */
(function(raiz){
  const MIN = 60000, ATALHOS = [6, 12, 24], MAX_HORAS = 24, APAGADO = .13;
  const dois = n => String(n).padStart(2, '0');
  const hhmm = m => dois(Math.floor(m / 60)) + ':' + dois(m % 60);
  const hora = t => { const d = new Date(t); return dois(d.getHours()) + ':' + dois(d.getMinutes()); };

  // Minutos que faltam. Antes do início, a duração inteira.
  const restante = (t, agora) => Math.max(0, Math.min(t.dur, Math.ceil((t.ini + t.dur * MIN - agora) / MIN)));

  // Brilho (0 a 1) de cada bloco de hora, do primeiro a apagar ao último.
  // Se a duração não é de horas cheias, o primeiro bloco é o pedaço que sobra.
  function blocos(dur, resta){
    const n = Math.ceil(dur / 60), out = [];
    for (let k = n - 1; k >= 0; k--){
      const tam = Math.min(60, dur - k * 60);
      out.push({ tam, brilho: Math.max(0, Math.min(1, (resta - k * 60) / tam)) });
    }
    return out;
  }
  const minutosAcesos = resta => resta ? (resta - 1) % 60 + 1 : 0;

  // "07:00" vira a data de início: a próxima, se faltam até 2 h ou se a última já terminou; senão, a última.
  function inicio(txt, dur, agora){
    const [h, m] = txt.split(':').map(Number);
    const d = new Date(agora); d.setHours(h, m, 0, 0);
    if (d.getTime() > agora) d.setDate(d.getDate() - 1);
    const ultima = d.getTime(); d.setDate(d.getDate() + 1);
    const proxima = d.getTime();
    return proxima - agora <= 120 * MIN || ultima + dur * MIN <= agora ? proxima : ultima;
  }

  const ponto = (r, g) => { const a = (g - 90) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2); };
  function desenho(dur, resta){
    let g = 0, s = '';
    for (const b of blocos(dur, resta)){
      const passo = b.tam / dur * 360, vao = dur > 60 ? Math.min(3, passo / 4) : 0.5;
      const a = g + vao / 2, z = g + passo - vao / 2;
      s += `<path class="rl-h" d="M${ponto(88, a)}A88 88 0 ${z - a > 180 ? 1 : 0} 1 ${ponto(88, z)}" style="opacity:${(APAGADO + (1 - APAGADO) * b.brilho).toFixed(3)}"/>`;
      g += passo;
    }
    const acesos = minutosAcesos(resta);
    for (let i = 0; i < 60; i++)
      s += `<path class="rl-m" d="M${ponto(66, i * 6 + 3)}L${ponto(i % 5 ? 72 : 74, i * 6 + 3)}" style="opacity:${i >= 60 - acesos ? 1 : APAGADO}"/>`;
    return s;
  }

  function montar({ store, toast }){
    const $ = s => document.querySelector(s);
    const botao = $('#relogio'), painel = $('#rlPainel');
    let t = store.get('relogio', null), ultimo = '';
    if (!t || !(t.ini > 0) || !(t.dur > 0 && t.dur <= MAX_HORAS * 60)) t = null;

    painel.innerHTML = `
      <div class="rl-topo"><h2 id="rlTit">Relógio do plantão</h2><button class="icon-btn" id="rlFechar" type="button" aria-label="Fechar">×</button></div>
      <div class="rl-face"><svg id="rlSvg" viewBox="-100 -100 200 200" aria-hidden="true"></svg>
        <div class="rl-num"><strong id="rlNum"></strong><span id="rlLeg"></span></div></div>
      <p class="rl-info" id="rlInfo"></p>
      <form id="rlForm" novalidate>
        <div class="rl-at" role="group" aria-label="Duração">${ATALHOS.map(h => `<button type="button" class="tab" data-h="${h}">${h} h</button>`).join('')}</div>
        <div class="rl-campos">
          <label>Horas<input id="rlH" type="number" inputmode="numeric" min="0" max="${MAX_HORAS}" value="12"></label>
          <label>Minutos<input id="rlM" type="number" inputmode="numeric" min="0" max="59" value="0"></label>
          <label>Início<input id="rlIni" type="time"></label>
        </div>
        <p class="lock-err" id="rlErro" role="alert"></p>
        <button class="btn primary" type="submit">Iniciar</button>
      </form>
      <button class="btn" id="rlParar" type="button">Encerrar relógio</button>`;

    const lerDur = () => {
      const h = Number($('#rlH').value || 0), m = Number($('#rlM').value || 0), d = h * 60 + m;
      return Number.isInteger(h) && Number.isInteger(m) && h >= 0 && m >= 0 && m < 60 && d > 0 && d <= MAX_HORAS * 60 ? d : null;
    };

    function desenhar(forcar){
      const agora = Date.now(), dur = t ? t.dur : lerDur() || 720, resta = t ? restante(t, agora) : dur;
      const espera = !!t && agora < t.ini, fim = !!t && !resta;
      const chave = [t && t.ini, dur, resta, espera].join();
      if (chave === ultimo && !forcar) return;
      ultimo = chave;
      const cls = fim ? 'fim' : t && resta <= 60 ? 'pouco' : '';
      botao.className = 'icon-btn rl-btn ' + (t ? 'on ' : '') + cls;
      botao.textContent = !t ? '⏱' : fim ? 'Fim' : hhmm(resta);
      botao.setAttribute('aria-label', !t ? 'Relógio do plantão' : fim ? 'Relógio do plantão: terminou' : `Relógio do plantão: faltam ${Math.floor(resta / 60)} horas e ${resta % 60} minutos`);
      painel.className = 'rl ' + cls;
      $('#rlSvg').innerHTML = desenho(dur, resta);
      $('#rlNum').textContent = hhmm(resta);
      $('#rlLeg').textContent = !t ? 'duração' : fim ? 'terminou' : espera ? 'ainda não começou' : 'restantes';
      $('#rlInfo').textContent = t ? `Início ${hora(t.ini)} · Término ${hora(t.ini + t.dur * MIN)}` : '';
      $('#rlForm').hidden = !!t; $('#rlParar').hidden = !t;
      $('#rlParar').textContent = fim ? 'Novo relógio' : 'Encerrar relógio';
      const d = lerDur();
      painel.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h * 60 === d));
      if (fim && !t.avisado){
        t.avisado = true; store.set('relogio', t);
        toast('Tempo do plantão terminou');
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
    }

    botao.onclick = () => {
      if (!t) $('#rlIni').value = hora(Date.now());
      $('#rlErro').textContent = '';
      desenhar(true); painel.showModal();
    };
    $('#rlFechar').onclick = () => painel.close();
    painel.onclick = e => { if (e.target === painel) painel.close(); };
    $('.rl-at').onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b) return;
      $('#rlH').value = b.dataset.h; $('#rlM').value = 0; $('#rlErro').textContent = ''; desenhar(true);
    };
    $('#rlForm').oninput = () => { $('#rlErro').textContent = ''; desenhar(true); };
    $('#rlForm').onsubmit = e => {
      e.preventDefault();
      const dur = lerDur(), txt = $('#rlIni').value, agora = Date.now();
      if (!dur){ $('#rlErro').textContent = `Informe uma duração de 1 minuto a ${MAX_HORAS} horas.`; return; }
      // Sem horário, ou com o minuto atual, começa agora com o tempo cheio.
      t = { ini: !txt || txt === hora(agora) ? agora : inicio(txt, dur, agora), dur };
      store.set('relogio', t); desenhar(true); $('#rlFechar').focus();
    };
    $('#rlParar').onclick = () => {
      if (restante(t, Date.now()) && !confirm('Encerrar o relógio? O tempo em andamento será perdido.')) return;
      t = null; store.set('relogio', null); $('#rlIni').value = hora(Date.now()); desenhar(true);
    };
    setInterval(desenhar, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) desenhar(); });
    desenhar();
  }

  const api = { montar, restante, blocos, minutosAcesos, inicio, hhmm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Relogio = api;
})(typeof window !== 'undefined' ? window : globalThis);
