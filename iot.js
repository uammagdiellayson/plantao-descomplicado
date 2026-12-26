/* Calculadora de intubação em sequência rápida, por peso.
   Para mudar uma dose, edite PUBLICOS. Em cada droga:
   - conc: concentração em mg/mL (ou mcg/mL, se u = 'mcg'); aps: opções de ampola
   - dose: [mínima, máxima] por kg; teto: dose máxima em mg ou mcg
   - amp: mL por ampola, para contar ampolas; dil: diluição para volumes pequenos */
(function(raiz){
  const FENTANILA = { nome: 'Fentanila', u: 'mcg', aps: [{ conc: 50 }], dose: [1, 2] };

  const PUBLICOS = {
    adulto: {
      nome: 'Adulto', min: 30, max: 300,
      pre: 'O₂ 100% em máscara com reservatório, 10 a 12 L/min ou mais, por 3 a 5 minutos.',
      secoes: [
        { id: 'pre', nome: 'Pré-medicação', opcional: true, op: [
          { drogas: [{ nome: 'Lidocaína', u: 'mg', aps: [{ conc: 20, rot: '2% sem vasoconstritor' }], dose: [1.5, 1.5], modo: 'EV em bólus' }],
            nota: 'Opcional, na hipertensão intracraniana ou no broncoespasmo. O benefício é incerto.' } ] },
        { id: 'opi', nome: 'Opioide', opcional: true, dica: 'Evite no choque ou na instabilidade hemodinâmica.', op: [
          { drogas: [{ ...FENTANILA, modo: 'EV lento, durante a pré-oxigenação' }], nota: 'Injeção rápida pode causar rigidez torácica.' },
          { drogas: [{ nome: 'Alfentanila', u: 'mcg', aps: [{ conc: 500 }], dose: [10, 30], modo: 'EV lento' }],
            nota: 'Ampola de 0,5 mg/mL (500 mcg/mL) de alfentanila, conforme a bula.' },
          { drogas: [{ nome: 'Remifentanila', u: 'mcg', aps: [{ conc: 50, rot: 'já diluída' }], dose: [0.5, 1], modo: 'EV em pelo menos 30 segundos' }],
            nota: 'O frasco é pó de 2 mg: dilua para 40 mL e obtenha 50 mcg/mL. Acima de 65 anos, use metade da dose.' } ] },
        { id: 'hip', nome: 'Hipnótico', dica: 'No choque, considere reduzir a dose do hipnótico em 25% a 50%.', op: [
          { drogas: [{ nome: 'Etomidato', u: 'mg', aps: [{ conc: 2 }], amp: 10, dose: [0.3, 0.3], teto: 60, modo: 'EV em bólus' }],
            nota: 'Opção na instabilidade. Acima de 65 anos, a bula indica 0,15 a 0,2 mg/kg. Pode suprimir a adrenal por algumas horas.' },
          { drogas: [{ nome: 'Cetamina', u: 'mg', aps: [{ conc: 50 }], dose: [0.5, 2], modo: 'EV em bólus' }],
            nota: 'Opção no broncoespasmo e na instabilidade. Cautela na hipertensão grave e na insuficiência cardíaca.' },
          { drogas: [{ nome: 'Propofol', u: 'mg', aps: [{ conc: 10, rot: '1%' }, { conc: 20, rot: '2%' }], amp: 20, dose: [1, 2], modo: 'EV em bólus' }],
            nota: 'Causa hipotensão. Evite no paciente instável.' },
          { drogas: [{ nome: 'Midazolam', u: 'mg', aps: [{ conc: 5 }, { conc: 1 }], dose: [0.2, 0.2], modo: 'EV em bólus' }],
            nota: 'Risco de hipotensão e início mais lento. Prefira outro hipnótico se houver. Reduza no idoso.' } ] },
        { id: 'bnm', nome: 'Bloqueador neuromuscular', op: [
          { drogas: [{ nome: 'Succinilcolina', u: 'mg', aps: [{ conc: 10, rot: 'já diluída' }], amp: 10, frasco: 'frasco de 100 mg', dose: [1, 1.5], modo: 'EV em bólus' }],
            prep: 'Dilua 100 mg para 10 mL de SG 5% ou SF 0,9% (10 mg/mL).',
            alerta: 'Não use: hipercalemia, história de hipertermia maligna, miopatia ou doença neuromuscular; queimadura, trauma extenso, esmagamento, lesão medular, AVC com déficit motor ou imobilização há mais de 48 a 72 horas.' },
          { drogas: [{ nome: 'Rocurônio', u: 'mg', aps: [{ conc: 10 }], amp: 5, dose: [1.2, 1.2], modo: 'EV em bólus' }],
            nota: p => `O bloqueio dura 30 a 60 minutos ou mais. Prefira quando houver sugamadex e tenha plano para via aérea difícil.${p ? ` Reversão imediata: sugamadex 16 mg/kg = ${br(+(16 * p).toFixed(0))} mg.` : ''}` } ] }
      ],
      obeso: 'No obeso, o rocurônio é calculado pelo peso ideal e a succinilcolina pelo peso real. Para os hipnóticos e a fentanila, considere o peso ajustado.'
    },
    ped: {
      nome: 'Pediatria', min: 1, max: 100,
      pre: 'O₂ 100% por 3 a 5 minutos.',
      secoes: [
        { id: 'sed', nome: 'Sedoanalgesia', dica: 'Escolha uma opção. No choque, use a menor dose.', op: [
          { rot: '1ª linha', drogas: [{ nome: 'Cetamina', u: 'mg', aps: [{ conc: 50 }], dose: [1, 2], teto: 100, novo: true, modo: 'EV em bólus',
            dil: { txt: '2 mL da ampola + 8 mL de SF 0,9%', conc: 10 } }] },
          { rot: '2ª linha', drogas: [
            { nome: 'Midazolam', u: 'mg', aps: [{ conc: 5, dil: { txt: '3 mL da ampola + 12 mL de SF 0,9%', conc: 1 } }, { conc: 1 }], dose: [0.1, 0.2], teto: 10, modo: 'EV em bólus' },
            { ...FENTANILA, teto: 50, modo: 'EV lento', dil: { txt: '2 mL da ampola + 8 mL de SF 0,9%', conc: 10 } }],
            nota: 'Pode causar hipotensão. A fentanila rápida pode causar rigidez torácica.' },
          { rot: 'Outra opção', drogas: [{ nome: 'Propofol', u: 'mg', aps: [{ conc: 10, rot: '1%' }, { conc: 20, rot: '2%' }], dose: [1, 2], teto: 100, novo: true, modo: 'EV em bólus' }],
            nota: 'Causa hipotensão. Evite na criança instável.' },
          { rot: 'Outra opção', drogas: [{ nome: 'Etomidato', u: 'mg', aps: [{ conc: 2 }], dose: [0.2, 0.4], teto: 20, modo: 'EV em bólus' }],
            nota: 'Evite na suspeita de choque séptico, pelo risco de supressão adrenal.' } ] },
        { id: 'bnm', nome: 'Bloqueador neuromuscular', op: [
          { drogas: [{ nome: 'Rocurônio', u: 'mg', aps: [{ conc: 10 }], dose: [0.6, 1.2], teto: 100, novo: true, modo: 'EV em bólus',
            dil: { txt: '1 mL da ampola + 9 mL de SF 0,9%', conc: 1 } }],
            nota: 'Para sequência rápida, use a dose maior (1,2 mg/kg). O bloqueio é prolongado: tenha plano para via aérea difícil.' },
          { drogas: [{ nome: 'Succinilcolina', u: 'mg', aps: [{ conc: 10, rot: 'já diluída' }], dose: [1, 2], teto: 150, novo: true, modo: 'EV em bólus' }],
            prep: 'Dilua 100 mg para 10 mL de SG 5% ou SF 0,9% (10 mg/mL).',
            nota: 'Até 2 anos, use 2 mg/kg; em maiores, 1 mg/kg costuma bastar. Tenha atropina pronta para bradicardia.',
            alerta: 'Não use: hipercalemia, história de hipertermia maligna, miopatia (mesmo suspeita, como Duchenne) ou doença neuromuscular; queimadura, trauma extenso, esmagamento, lesão medular ou imobilização há mais de 48 a 72 horas.' } ] }
      ]
    }
  };

  const FONTES = [
    ['SCCM. Diretriz de sequência rápida no adulto grave, 2023', 'https://www.sccm.org/clinical-resources/guidelines/guidelines/guidelines-rapid-sequence-intubation'],
    ['Barnes-Jewish Hospital. Fármacos na intubação do adulto, 2023', 'https://sites.wustl.edu/trauma/files/2023/06/BJH-Adult-Intubation-Pharmacologic-Considerations-for-ICU-and-ED-Patient-Care-Areas.pdf'],
    ["Nationwide Children's Hospital. Sequência rápida pediátrica (tetos)", 'https://www.nationwidechildrens.org/-/media/nch/for-medical-professionals/clinical-pathways/rsi-pias_pathway.pdf'],
    ['Bula da alfentanila (Cristália)', 'https://cristalia.com.br/produto/47/bula-profissional'],
    ['Bula da remifentanila (Eurofarma)', 'https://eurofarma.com.br/produtos/bulas/healthcare/pt/bula-cloridrato-de-remifentanila.pdf'],
    ['Bula da succinilcolina (Blau)', 'https://www.blau.com/media/leaflet/53781999-1597-4219-9900-33b7624c86a5-a512246d-7d8b-44be-a186-3b7feebad45b/Succit_eNJjDAL.pdf'],
    ['Bula do etomidato (Cristália)', 'https://cristalia.com.br/produto/294/bula-profissional'],
    ['Bula do rocurônio (MSD)', 'https://msd.com.br/wp-content/uploads/sites/86/2024/05/esmeron_pro.pdf']
  ];

  const br = n => String(n).replace('.', ',');
  const EPS = 1e-9;
  /* Seringa: 0,01 mL abaixo de 1 mL e 0,1 mL a partir daí. O limite superior nunca arredonda para cima. */
  function vol(x, chao){
    const f = x < 1 ? 100 : 10;
    return (chao ? Math.floor(x * f + EPS) : Math.round(x * f)) / f;
  }
  const massa = x => +x.toFixed(x < 10 ? 2 : 1);
  const faixa = (a, b, u) => (a === b ? br(a) : br(a) + ' a ' + br(b)) + ' ' + u;

  function lerPeso(txt){
    const t = String(txt).trim();
    return /^\d{1,3}([.,]\d{1,3})?$/.test(t) ? parseFloat(t.replace(',', '.')) : null;
  }

  function calcular(g, peso, iAp = 0){
    const ap = g.aps[iAp], [d1, d2] = g.dose, teto = g.teto || Infinity;
    const m1 = Math.min(d1 * peso, teto), m2 = Math.min(d2 * peso, teto);
    const conta = c => {
      const v2 = vol(m2 / c, d1 !== d2 || m2 === teto);
      return [d1 === d2 ? v2 : Math.min(vol(m1 / c), v2), v2];
    };
    const [v1, v2] = conta(ap.conc), dil = ap.dil || g.dil;
    const r = { v1, v2, volume: faixa(v1, v2, 'mL'), massa: faixa(massa(m1), massa(m2), g.u), limitado: d2 * peso > teto };
    if (g.amp){
      const n = Math.ceil(v2 / g.amp - EPS), nome = g.frasco || `ampola de ${g.amp} mL`;
      r.ampolas = `Separe ${n} ${n > 1 ? nome.replace(/^(ampola|frasco)/, '$1s') : nome}`;
    }
    if (dil && m1 / ap.conc < 0.5){
      const [x, y] = conta(dil.conc);
      r.diluido = `${dil.txt} (${br(dil.conc)} ${g.u}/mL): ${faixa(x, y, 'mL')}`;
    }
    return r;
  }

  const concTxt = (g, a) => `${br(a.conc)} ${g.u}/mL`;

  function texto(pub, peso, sel, aps){
    const P = PUBLICOS[pub], l = [`INTUBAÇÃO EM SEQUÊNCIA RÁPIDA (${P.nome.toLowerCase()}, ${br(peso)} kg)`, '', '1. Pré-oxigenação: ' + P.pre.replace('₂', '2')];
    let n = 1;
    P.secoes.forEach(s => {
      if (sel[s.id] === undefined) return;
      const o = s.op[sel[s.id]];
      o.drogas.forEach((g, k) => {
        const i = aps[[pub, s.id, sel[s.id], k].join('-')] || 0, r = calcular(g, peso, i);
        l.push(`${++n}. ${g.nome} ${concTxt(g, g.aps[i])}: ${r.volume} (${r.massa}), ${g.modo}.`);
        if (o.prep) l.push('   ' + o.prep);
        if (r.diluido) l.push('   Ou diluir ' + r.diluido + '.');
      });
    });
    return l.join('\n');
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

  function montar(d, e, op){
    let pub = 'adulto', sel = {}, aps = {};
    d.innerHTML = `
      <div class="d-head">
        <button class="back" id="back" aria-label="Voltar">←</button><div class="grow"></div>
        <button class="btn" id="iotLimpar" style="padding:7px 12px">Novo paciente</button>
        <button class="icon-btn" id="fav" title="Favoritar" aria-label="Favoritar" style="color:${op.favorito ? 'var(--star)' : 'var(--muted)'}">${op.favorito ? '★' : '☆'}</button>
      </div>
      <div class="d-body es">
        <h1 class="d-title">${esc(e.nome)}</h1>
        <div class="iot-topo">
          <div class="iot-seg" role="group" aria-label="Público">${Object.entries(PUBLICOS).map(([k, p]) => `<button type="button" data-pub="${k}">${p.nome}</button>`).join('')}</div>
          <label class="iot-peso"><span>Peso</span><input id="iotPeso" type="text" inputmode="decimal" autocomplete="off" placeholder="0"><b>kg</b></label>
        </div>
        <p class="es-aviso" id="iotAviso" role="status"></p>
        <div id="iotLista"></div>
        <div class="card"><div class="card-h"><h3>Prescrição</h3></div>
          <textarea class="rx" id="iotTexto" spellcheck="false" aria-label="Prescrição" placeholder="Digite o peso e toque nas drogas escolhidas."></textarea></div>
        <div class="ref"><b>📚 Fontes:</b><br>${FONTES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('<br>')}</div>
        <p class="disc">Apoio à decisão para profissionais médicos. Confira a concentração escrita na ampola antes de aspirar.</p>
      </div>
      <div class="es-bar neutro" id="iotBar">
        <div class="es-res" role="status"><span id="iotRes"></span></div>
        <button class="btn primary" id="iotCopiar" type="button">Copiar</button>
      </div>`;
    const $ = s => d.querySelector(s), campo = $('#iotPeso');

    function droga(s, i, g, k, peso){
      const ch = [pub, s.id, i, k].join('-'), a = aps[ch] || 0, r = peso ? calcular(g, peso, a) : null;
      const un = g.u + '/kg', dose = (g.dose[0] === g.dose[1] ? br(g.dose[0]) : br(g.dose[0]) + ' a ' + br(g.dose[1])) + ' ' + un;
      return `<div class="iot-d">
        <div class="iot-l"><strong>${esc(g.nome)}</strong><span class="iot-v">${r ? r.volume : '– mL'}</span></div>
        <div class="iot-l iot-s"><span>${dose}, ${esc(g.modo)}</span><span>${r ? r.massa : ''}</span></div>
        ${g.aps.length > 1 ? `<div class="iot-ap" role="group" aria-label="Concentração de ${esc(g.nome)}">${g.aps.map((x, j) => `<button type="button" data-ap="${ch}" data-i="${j}" aria-pressed="${j === a}">${concTxt(g, x)}</button>`).join('')}</div>`
          : `<div class="iot-s">${concTxt(g, g.aps[0])}${g.aps[0].rot ? ', ' + esc(g.aps[0].rot) : ''}</div>`}
        ${r && r.limitado ? `<div class="iot-t">Limitado ao teto de ${g.teto} ${g.u}</div>` : g.teto ? `<div class="iot-s">Teto: ${g.teto} ${g.u}</div>` : ''}
        ${r && r.ampolas ? `<div class="iot-s">${r.ampolas}</div>` : ''}
        ${r && r.diluido ? `<div class="iot-t">Volume pequeno. Dilua ${esc(r.diluido)}</div>` : ''}</div>`;
    }

    function desenhar(){
      const P = PUBLICOS[pub], txt = campo.value.trim(), lido = lerPeso(txt);
      const peso = lido !== null && lido >= P.min && lido <= P.max ? lido : null;
      d.querySelectorAll('[data-pub]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pub === pub));
      const av = txt && !peso ? `Confira o peso: aceito de ${P.min} a ${P.max} kg em ${P.nome.toLowerCase()}.`
        : peso && pub === 'ped' && peso >= 50 ? 'Peso de adolescente: compare com a aba Adulto.'
        : peso && pub === 'adulto' && peso < 40 ? 'Peso baixo para adulto. Se for criança, use a aba Pediatria.' : '';
      $('#iotAviso').textContent = av; $('#iotAviso').hidden = !av;
      $('#iotLista').innerHTML = `<div class="card iot-pre"><b>Pré-oxigenação.</b> ${P.pre}</div>` + P.secoes.map(s => `
        <div class="card es-g" role="group" aria-label="${esc(s.nome)}"><div class="iot-h">${esc(s.nome)}${s.opcional ? ' <small>opcional</small>' : ''}</div>
          ${s.dica ? `<p class="es-dica">${esc(s.dica)}</p>` : ''}
          ${s.op.map((o, i) => {
            const on = sel[s.id] === i, nota = typeof o.nota === 'function' ? o.nota(peso) : o.nota;
            return `<div class="iot-o${on ? ' on' : ''}">
              ${o.rot ? `<div class="iot-r">${o.rot}</div>` : ''}
              ${o.drogas.map((g, k) => droga(s, i, g, k, peso)).join('')}
              ${o.prep ? `<p>${esc(o.prep)}</p>` : ''}${nota ? `<p>${esc(nota)}</p>` : ''}${o.alerta ? `<p class="iot-al">${esc(o.alerta)}</p>` : ''}
              <button type="button" class="iot-b" data-s="${s.id}" data-o="${i}" aria-pressed="${on}" aria-label="${on ? 'Remover' : 'Usar'} ${esc(o.drogas.map(g => g.nome).join(' e '))}">${on ? '✓ Na prescrição' : 'Usar'}</button></div>`;
          }).join('')}</div>`).join('') + (P.obeso ? `<p class="es-dica" style="padding:0 2px 12px">${P.obeso}</p>` : '');
      const nomes = P.secoes.filter(s => sel[s.id] !== undefined).flatMap(s => s.op[sel[s.id]].drogas.map(g => g.nome));
      const falta = P.secoes.filter(s => !s.opcional && sel[s.id] === undefined).map(s => s.nome.toLowerCase());
      const pronto = peso && nomes.length;
      $('#iotRes').textContent = !peso ? 'Digite o peso' : (nomes.length ? nomes.join(' + ') : 'Toque em Usar para montar a prescrição') + (nomes.length && falta.length ? ' · falta ' + falta.join(' e ') : '');
      $('#iotCopiar').disabled = !pronto;
      const ta = $('#iotTexto'); ta.value = pronto ? texto(pub, peso, sel, aps) : '';
      ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 4) + 'px';
    }
    // Redesenhar troca os botões; devolve o foco a quem foi tocado.
    const refoco = s => { desenhar(); const b = $(s); if (b) b.focus({ preventScroll: true }); };
    campo.addEventListener('input', desenhar);
    d.querySelectorAll('[data-pub]').forEach(b => b.onclick = () => { pub = b.dataset.pub; sel = {}; aps = {}; desenhar(); });
    $('#iotLista').onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.ap){ aps[b.dataset.ap] = +b.dataset.i; refoco(`[data-ap="${b.dataset.ap}"][data-i="${b.dataset.i}"]`); }
      else { const s = b.dataset.s, o = +b.dataset.o; if (sel[s] === o) delete sel[s]; else sel[s] = o; refoco(`[data-s="${s}"][data-o="${o}"]`); }
    };
    $('#iotLimpar').onclick = () => { campo.value = ''; sel = {}; aps = {}; desenhar(); d.scrollTop = 0; campo.focus(); };
    $('#iotCopiar').onclick = () => op.copiar($('#iotTexto').value, 'Prescrição copiada');
    $('#back').onclick = op.voltar;
    $('#fav').onclick = op.favoritar;
    desenhar();
  }

  const CALCULADORA = {
    id: 'calc-iot', nome: 'Intubação (sequência rápida)', ic: '💨', tipo: 'Calculadora de doses',
    sub: 'Doses por peso, adulto e pediatria', atalhos: ['iot', 'isr', 'sri', 'tubo'],
    sin: 'iot intubacao orotraqueal sequencia rapida isr sri via aerea tubo sedacao inducao lidocaina fentanil fentanila alfentanila remifentanila propofol etomidato cetamina quetamina ketamina midazolam succinilcolina suxametonio rocuronio sugamadex crianca pediatria',
    montar
  };
  const api = { CALCULADORA, PUBLICOS, calcular, lerPeso, texto };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Iot = api;
})(typeof window !== 'undefined' ? window : globalThis);
