/* Condutas de sala por queixa (pronto-socorro adulto).
   Texto próprio. Rascunho: cada cenário depende da revisão do médico.
   Item da prescrição: { on: marcado ao abrir, g: grupo de escolha única, t: texto ou função do paciente }
   Paciente (p): { kg: número ou null, idoso: true se tiver 75 anos ou mais } */
(function(){
  const n = (x, c = 1) => x.toLocaleString('pt-BR', { maximumFractionDigits: c, useGrouping: false });
  const VAZIO = '____';
  // dose por kg, com teto opcional; sem peso, deixa a lacuna visível
  const mg = (p, porKg, max) => p.kg ? Math.min(Math.round(p.kg * porKg), max || Infinity) : null;
  const v = (x, c) => x === null ? VAZIO : n(x, c);
  const ml = (dose, conc, c = 1) => dose === null ? VAZIO : n(dose / conc, c);
  const vaz = (p, fator) => p.kg ? n(p.kg * fator) : VAZIO;

  // itens repetidos
  const MONITOR = { on: 1, t: 'Monitorização cardíaca contínua, oximetria e PA não invasiva' };
  const JEJUM = { on: 1, t: 'Jejum até reavaliação' };
  const DIPIRONA = { on: 1, t: 'Dipirona 500 mg/mL – 2 mL (1 g) + 18 mL de água destilada, EV lento, agora; repetir de 6/6 h se dor' };
  const ONDA = { on: 0, t: 'Ondansetrona 2 mg/mL – 4 mL (8 mg), EV lento, de 8/8 h se náusea ou vômito' };
  const MORFINA = { on: 0, t: 'Morfina 10 mg/mL – 1 mL + 9 mL de água destilada (1 mg/mL): 2 a 4 mL EV lento se dor intensa; reavaliar em 15 min' };
  const CETO = { on: 1, t: 'Cetoprofeno 100 mg EV + SF 0,9% 100 mL, em 20 minutos, dose única' };
  const NTG = on => ({ on, t: 'Nitroglicerina 50 mg (10 mL) + SG 5% 240 mL (200 mcg/mL), EV em bomba: iniciar a 3 mL/h (10 mcg/min) e subir 3 mL/h a cada 5 min conforme dor e PA; suspender se PAS < 90 mmHg' });
  const NIPRIDE = (on, cond) => ({ on, t: p => `Nitroprussiato 50 mg + SG 5% 250 mL (200 mcg/mL), equipo fotoprotegido, EV em bomba: iniciar a ${vaz(p, 0.09)} mL/h (0,3 mcg/kg/min) ${cond}` });
  const NORA = (on, cond) => ({ on, t: p => `Noradrenalina 16 mg (4 ampolas de 4 mg/4 mL) + SG 5% 234 mL (64 mcg/mL), EV em bomba: iniciar a ${vaz(p, 0.05 * 60 / 64)} mL/h (0,05 mcg/kg/min) ${cond}; alvo PAM 65 mmHg` });
  const ENOXA = on => ({ on, t: p => { const d = mg(p, 1); return `Enoxaparina 100 mg/mL – ${v(d)} mg (${ml(d, 100, 2)} mL) SC, de 12/12 h (1 mg/kg)`; } });

  const tnk = p => {
    if (!p.kg) return null;
    const cheia = p.kg < 60 ? 30 : p.kg < 70 ? 35 : p.kg < 80 ? 40 : p.kg < 90 ? 45 : 50;
    return p.idoso ? cheia / 2 : cheia;
  };

  // situação da fonte: ok = conteúdo aberto; res = lido em resumo ou trecho; nao = citada sem abrir o texto
  const F = {
    SBC25: ['SBC – Diretriz de avaliação de dor torácica na emergência, 2025', 'res'],
    ESC23: ['ESC – Síndromes coronarianas agudas, 2023', 'res'],
    ACC25: ['ACC/AHA – Síndromes coronarianas agudas, 2025', 'res'],
    CARD23: ['Guia de Prescrições: Emergências Cardiovasculares, 2023 (seu PDF)', 'ok'],
    CASAL: ['Prescrições CasalMed, 2025 (seu PDF)', 'ok'],
    RAPIDO: ['Prescrição com Acesso Rápido (seu PDF)', 'ok'],
    AORTA: ['ACC/AHA – Doenças da aorta, 2022', 'res'],
    GINA: ['GINA, 2023 (via ABEM Practice Advance)', 'res'],
    GOLD: ['GOLD, 2026', 'nao'],
    CAEP: ['CAEP – Prescrição padrão para exacerbação de DPOC, 2025', 'ok'],
    ESCIC: ['ESC – Insuficiência cardíaca, 2021', 'nao'],
    PE26: ['AHA/ACC – Embolia pulmonar aguda, 2026', 'res'],
    ATS: ['ATS – Pneumonia adquirida na comunidade, 2025', 'res'],
    SSC: ['Surviving Sepsis Campaign, 2026', 'res'],
    RCUK: ['Resuscitation Council UK – Anafilaxia, 2021 (via revisão de 2022)', 'res'],
    EAU: ['EAU – Urolitíase, 2026', 'ok'],
    ACG: ['ACG – Pancreatite aguda, 2024', 'res'],
    WSES: ['WJES – Infecções intra-abdominais (consenso italiano), 2024', 'res'],
    TG18: ['Tokyo Guidelines – Colecistite e colangite, 2018', 'nao'],
    AHS: ['American Headache Society – Enxaqueca na emergência, 2025', 'res'],
    EMRA: ['EMRA Pain Guide – Enxaqueca', 'ok'],
    HSA: ['AHA/ASA – Hemorragia subaracnóidea, 2023', 'res'],
    MENI: ['Revisão de meningite bacteriana comunitária do adulto (PMC13819621)', 'ok'],
    EINS: ['Hospital Israelita Albert Einstein – Protocolo de meningite', 'ok'],
    EAN: ['EAN – Cefaleia em salvas, 2023', 'nao'],
    AES: ['American Epilepsy Society – Estado de mal convulsivo, 2016', 'ok'],
    ACEP: ['ACEP – Crises convulsivas, 2024', 'ok'],
    ACEP14: ['ACEP – Primeira crise convulsiva, 2014', 'nao'],
    FENI: ['Bula de fenitoína injetável (Fenital)', 'ok'],
    FEBR: ['FEBRASGO – Fluxograma de eclâmpsia', 'ok'],
    MSEC: ['Ministério da Saúde – Cartaz de manejo da eclâmpsia', 'ok']
  };

  window.QUEIXAS = [
  /* ───────────── DOR TORÁCICA ───────────── */
  {
    id: 'ps-dor-toracica', nome: 'Dor torácica', cid: 'R07.4', ic: '🫀',
    sin: 'dor no peito dor toracica precordial precordialgia aperto no peito pressao no peito angina',
    gravidade: [
      'PAS < 90 mmHg, má perfusão, síncope ou rebaixamento',
      'Supra de ST, bloqueio de ramo novo com clínica típica ou arritmia',
      'Dor súbita e intensa, irradiada para o dorso, com diferença de pulso ou de PA entre os braços',
      'SpO₂ < 90%, estertores ou esforço respiratório',
      'Dor após vômitos com enfisema subcutâneo (ruptura de esôfago)',
      'Turgência jugular com murmúrio abolido de um lado (pneumotórax hipertensivo) ou bulhas abafadas (tamponamento)'
    ],
    primeiros: [
      'ECG de 12 derivações lido em até 10 minutos. Se a dor persistir, repetir a cada 10 a 20 minutos.',
      'Supra inferior: fazer V3R, V4R, V7 e V8 antes de dar nitrato.',
      'PA nos dois braços, pulsos, ausculta e SpO₂.',
      'Perguntar sobre sildenafila ou tadalafila, anticoagulante e sangramento recente.',
      'Troponina na chegada e nova coleta no intervalo do ensaio do seu hospital.'
    ],
    cenarios: [
      {
        id: 'inicial', nome: 'Causa indefinida', cid: 'R07.4', sin: 'dor toracica indiferenciada',
        quando: 'Dor suspeita, sem supra de ST e ainda sem diagnóstico.',
        rx: [ MONITOR,
          { on: 1, t: 'ECG de 12 derivações agora; repetir em 10 a 20 min se a dor persistir ou voltar' },
          { on: 1, t: 'Troponina agora e nova dosagem no intervalo do ensaio local' },
          { on: 1, t: 'Hemograma, creatinina, eletrólitos, glicemia e radiografia de tórax' },
          { on: 0, t: 'AAS 100 mg – 3 comprimidos (300 mg) VO, mastigados, dose única' },
          { on: 0, t: 'Dinitrato de isossorbida 5 mg – 1 comprimido SL; repetir a cada 5 min até 3 doses se dor e PAS > 100 mmHg' },
          Object.assign({}, DIPIRONA, { on: 1 }),
          { on: 0, t: 'Oxigênio por cateter nasal 2 a 4 L/min se SpO₂ < 90%' } ],
        evitar: [ 'AAS vem desmarcado: marque se a suspeita for coronariana e a dissecção parecer improvável.',
          'Nitrato é contraindicado com PAS baixa, infarto de ventrículo direito ou inibidor de fosfodiesterase nas últimas 24 h (48 h para tadalafila).',
          'Melhora com nitrato ou antiácido não confirma nem afasta causa coronariana.' ],
        conferir: [ 'O intervalo entre troponinas (0/1 h, 0/2 h ou 0/3 h) depende do ensaio. Qual é o do seu serviço?',
          'Limite de PAS de 100 mmHg para o nitrato SL: valor prudente que adotei. Os PDFs variam entre 90 e 110.' ],
        fontes: ['SBC25', 'CASAL', 'CARD23']
      },
      {
        id: 'sem-supra', nome: 'SCA sem supra', cid: 'I21.4', sin: 'infarto iam iamsst scassst angina instavel sindrome coronariana aguda sem supra',
        quando: 'Troponina com curva, ou angina instável com ECG sugestivo.',
        rx: [ MONITOR, { on: 1, t: 'Repouso no leito e jejum até definir o cateterismo' },
          { on: 1, t: 'AAS 100 mg – 3 comprimidos (300 mg) VO, mastigados, agora; depois 100 mg/dia' },
          ENOXA(1),
          { on: 0, g: 'p2y12', t: 'Clopidogrel 75 mg – 4 comprimidos (300 mg) VO, agora; depois 75 mg/dia' },
          { on: 0, g: 'p2y12', t: 'Ticagrelor 90 mg – 2 comprimidos (180 mg) VO, agora; depois 90 mg de 12/12 h' },
          { on: 1, t: 'Atorvastatina 80 mg VO, 1 vez ao dia' },
          { on: 0, t: 'Dinitrato de isossorbida 5 mg SL a cada 5 min, até 3 doses, se dor e PAS > 100 mmHg' },
          NTG(0),
          { on: 0, t: 'Metoprolol tartarato 25 mg VO de 12/12 h, nas primeiras 24 h, se não houver contraindicação' },
          MORFINA ],
        evitar: [ 'Instabilidade, dor refratária, arritmia grave ou IC aguda: cateterismo imediato (< 2 h). Alto risco: em até 24 h.',
          'Escolha só um inibidor de P2Y12 e combine com a hemodinâmica. Se o cateterismo for em menos de 24 h, a dose pode ficar para a sala.',
          'Betabloqueador: não usar com congestão, baixo débito, FC < 60, BAV ou broncoespasmo.',
          'Evite anti-inflamatórios.' ],
        conferir: [ 'Enoxaparina com ClCr entre 15 e 29 mL/min: 1 mg/kg a cada 24 h. Abaixo de 15, preferir heparina não fracionada.',
          'O guia cardiovascular de 2023 reduz a enoxaparina para 0,75 mg/kg em > 75 anos também na SCA sem supra. Essa redução é a do esquema com trombolítico; mantive 1 mg/kg. Confirme.' ],
        fontes: ['ESC23', 'ACC25', 'CARD23', 'CASAL']
      },
      {
        id: 'supra-trombolise', nome: 'IAM com supra: trombólise', cid: 'I21.9', idade: true, sin: 'infarto iam iamcst iamcsst supra st trombolise tenecteplase fibrinolitico',
        quando: 'Supra de ST, sintomas há menos de 12 h e angioplastia impossível em até 120 min do diagnóstico.',
        rx: [ MONITOR,
          { on: 1, t: 'Dois acessos venosos periféricos; desfibrilador ao lado do leito' },
          { on: 1, t: 'AAS 100 mg – 3 comprimidos (300 mg) VO, mastigados, agora; depois 100 mg/dia' },
          { on: 1, t: p => p.idoso ? 'Clopidogrel 75 mg – 1 comprimido VO, agora (75 anos ou mais: sem dose de ataque); depois 75 mg/dia'
                                   : 'Clopidogrel 75 mg – 4 comprimidos (300 mg) VO, agora; depois 75 mg/dia' },
          { on: 1, t: p => { const d = tnk(p); return `Tenecteplase 5 mg/mL – ${v(d)} mg (${ml(d, 5)} mL) EV em bolus único de 5 a 10 segundos${p.idoso ? ' (meia dose: 75 anos ou mais)' : ''}; lavar o acesso com SF 0,9% antes e depois`; } },
          { on: 1, t: p => { if (p.idoso){ const d = mg(p, 0.75, 75); return `Enoxaparina 100 mg/mL – ${v(d)} mg (${ml(d, 100, 2)} mL) SC, de 12/12 h (0,75 mg/kg, sem bolus EV; máximo de 75 mg nas 2 primeiras doses)`; }
              const d = mg(p, 1, 100); return `Enoxaparina 30 mg EV em bolus; 15 min depois, ${v(d)} mg (${ml(d, 100, 2)} mL) SC, de 12/12 h (1 mg/kg; máximo de 100 mg nas 2 primeiras doses)`; } },
          { on: 1, t: 'ECG 60 a 90 min após o trombolítico' },
          { on: 1, t: 'Solicitar agora transferência para serviço com hemodinâmica' },
          { on: 0, t: 'Atorvastatina 80 mg VO, 1 vez ao dia' },
          MORFINA ],
        evitar: [ 'Não trombolisar se houver: sangramento intracraniano prévio, AVC isquêmico recente, tumor ou malformação vascular cerebral, TCE ou neurocirurgia recentes, sangramento ativo, diátese hemorrágica ou suspeita de dissecção.',
          'Pesar o risco se: PA > 180/110 mmHg persistente, anticoagulante oral, gestação, cirurgia grande recente, RCP prolongada ou punção não compressível.',
          'Queda do supra menor que 50% em 60 a 90 min, dor mantida ou instabilidade: angioplastia de resgate imediata.',
          'Se reperfundiu: cateterismo entre 2 e 24 h.' ],
        conferir: [ 'Meia dose de tenecteplase: a ESC 2023 sugere acima de 75 anos. O botão do app começa em 75 anos completos. Confirme o corte.',
          'Enoxaparina com ClCr < 30: 1 mg/kg a cada 24 h.',
          'Qual trombolítico existe no seu serviço? Alteplase e estreptoquinase têm outro esquema e ainda não estão aqui.' ],
        fontes: ['ESC23', 'ACC25', 'CARD23', 'CASAL']
      },
      {
        id: 'supra-angioplastia', nome: 'IAM com supra: angioplastia', cid: 'I21.9', sin: 'infarto iam iamcst iamcsst supra st angioplastia icp primaria cateterismo hemodinamica',
        quando: 'Supra de ST e hemodinâmica disponível em até 120 min do diagnóstico.',
        rx: [ MONITOR,
          { on: 1, t: 'Acionar a hemodinâmica agora; jejum; dois acessos venosos, poupando o punho direito' },
          { on: 1, t: 'AAS 100 mg – 3 comprimidos (300 mg) VO, mastigados, agora' },
          { on: 0, g: 'p2y12', t: 'Ticagrelor 90 mg – 2 comprimidos (180 mg) VO, agora' },
          { on: 0, g: 'p2y12', t: 'Clopidogrel 75 mg – 8 comprimidos (600 mg) VO, agora' },
          { on: 0, t: p => `Heparina não fracionada 5.000 UI/mL – ${v(mg(p, 70))} UI EV em bolus (70 UI/kg), se a hemodinâmica pedir antes da sala` },
          { on: 0, t: 'Dinitrato de isossorbida 5 mg SL a cada 5 min, até 3 doses, se dor e PAS > 100 mmHg' },
          MORFINA ],
        evitar: [ 'Não atrase a transferência à espera de troponina.',
          'Supra inferior com hipotensão: pensar em infarto de VD. Evitar nitrato, morfina e diurético; testar SF 0,9% 250 mL.',
          'Combine o segundo antiagregante e a heparina com o hemodinamicista.' ],
        conferir: [ 'Qual é o antiagregante padrão da sua hemodinâmica de referência? Deixo ele marcado.' ],
        fontes: ['ESC23', 'ACC25', 'CARD23']
      },
      {
        id: 'disseccao', nome: 'Dissecção de aorta', cid: 'I71.0', sin: 'disseccao aorta sindrome aortica aguda dor dilacerante',
        quando: 'Dor súbita, máxima desde o início, com déficit de pulso, sopro aórtico novo, déficit neurológico ou mediastino alargado.',
        rx: [ MONITOR, JEJUM,
          { on: 1, t: 'Angiotomografia de tórax, abdome e pelve agora; chamar cirurgia cardíaca ou vascular' },
          { on: 1, t: 'Tipagem e reserva de sangue, hemograma, creatinina, lactato e coagulograma' },
          { on: 1, t: 'Fentanila 50 mcg/mL – 1 mL (50 mcg) EV lento; repetir a cada 5 min até controlar a dor, se PAS > 90 mmHg' },
          { on: 1, g: 'bb', t: p => `Esmolol em solução de 10 mg/mL – ${ml(mg(p, 0.5), 10)} mL (0,5 mg/kg) EV em 1 min; depois bomba a ${vaz(p, 0.3)} mL/h (50 mcg/kg/min), subindo a cada 4 min até FC < 60 (máximo 200 mcg/kg/min)` },
          { on: 0, g: 'bb', t: 'Metoprolol 1 mg/mL – 5 mL (5 mg) EV lento a cada 5 min, até 15 mg, com alvo de FC < 60' },
          NIPRIDE(0, 'somente depois de FC < 60, se PAS ainda > 120 mmHg') ],
        evitar: [ 'Alvo: primeiro dor, depois FC < 60, depois PAS entre 100 e 120 mmHg.',
          'Vasodilatador antes do betabloqueador causa taquicardia reflexa e pode piorar a dissecção.',
          'Não dar AAS, anticoagulante nem trombolítico.',
          'Hipotensão sugere ruptura ou tamponamento: volume cauteloso e cirurgia imediata, sem betabloqueador.' ],
        conferir: [ 'ATENÇÃO à apresentação: existe esmolol 10 mg/mL (pronto) e 250 mg/mL (concentrado). O concentrado precisa ser diluído: 2.500 mg (10 mL) + 240 mL de SF 0,9% = 10 mg/mL.',
          'A FC alvo da ACC/AHA 2022 é de 60 a 80; a europeia é ≤ 60. Usei < 60, como nos seus PDFs.' ],
        fontes: ['AORTA', 'CASAL', 'CARD23']
      }
    ],
    destino: [ 'Interna: ECG alterado, troponina com curva, instabilidade, dor persistente ou causa grave não afastada.',
      'Alta possível: dor resolvida, ECGs sem isquemia, troponinas seriadas negativas, baixo risco (HEART < 4, sem doença coronariana prévia) e retorno marcado.' ],
    alta: ['costocondrite', 'angina-estavel', 'pericardite', 'drge', 'gastrite', 'ansiedade', 'fratura-costela', 'herpes-zoster'],
    veja: [['ps-dispneia--tep', 'Suspeita de TEP'], ['ps-dispneia--edema-agudo', 'Edema agudo de pulmão']],
    remume: 'AAS 100 mg, propatilnitrato 10 mg, atenolol, carvedilol, enalapril, losartana e sinvastatina. Não constam: clopidogrel e atorvastatina.'
  },

  /* ───────────── DISPNEIA ───────────── */
  {
    id: 'ps-dispneia', nome: 'Dispneia', cid: 'R06.0', ic: '🌬️',
    sin: 'dispneia falta de ar cansaco dificuldade para respirar dessaturacao insuficiencia respiratoria chiado',
    gravidade: [
      'SpO₂ < 90%, FR > 30 ou fala entrecortada',
      'Uso de musculatura acessória, tiragem ou respiração paradoxal',
      'Sonolência, confusão ou exaustão (sugere retenção de CO₂)',
      'Tórax silencioso, cianose ou estridor',
      'PAS < 90 mmHg ou má perfusão',
      'Edema de lábios ou língua, ou urticária com hipotensão'
    ],
    primeiros: [
      'Sentar o paciente, monitorizar e pegar acesso venoso.',
      'Oxigênio com alvo: 93 a 95% na asma, 88 a 92% no DPOC ou em retentor de CO₂, ≥ 90% nos demais.',
      'Ausculta: sibilo, estertor, murmúrio abolido ou pulmão limpo mudam o caminho.',
      'ECG e radiografia de tórax; ultrassom à beira do leito, se houver.',
      'Gasometria se houver sonolência, DPOC ou SpO₂ baixa apesar do oxigênio.'
    ],
    cenarios: [
      {
        id: 'asma', nome: 'Crise de asma', cid: 'J45.9', sin: 'asma crise asmatica broncoespasmo sibilo chiado',
        quando: 'Sibilos com história de asma. Grave: fala por palavras, FR > 30, FC > 120 ou SpO₂ < 90%.',
        rx: [ MONITOR,
          { on: 1, t: 'Oxigênio para manter SpO₂ entre 93 e 95%' },
          { on: 1, g: 'saba', t: 'Salbutamol 100 mcg/jato com espaçador – 4 a 10 jatos a cada 20 min na primeira hora' },
          { on: 0, g: 'saba', t: 'Nebulização: salbutamol 5 mg/mL – 1 mL (5 mg) + ipratrópio 0,25 mg/mL – 2 mL (0,5 mg) + SF 0,9% 3 mL, a cada 20 min, 3 vezes' },
          { on: 1, g: 'cort', t: 'Prednisona 20 mg – 2 comprimidos (40 mg) VO, agora' },
          { on: 0, g: 'cort', t: 'Hidrocortisona 200 mg EV, agora, se não conseguir usar a via oral' },
          { on: 0, t: 'Sulfato de magnésio 50% – 4 mL (2 g) + SF 0,9% 100 mL, EV em 20 min, dose única, se grave ou sem resposta na primeira hora' } ],
        evitar: [ 'Corticoide na primeira hora.', 'Reavaliar a cada 20 min na primeira hora. Sonolência ou tórax silencioso: preparar via aérea.',
          'Crise grave: usar a nebulização com ipratrópio.', 'Não sedar o paciente agitado por hipóxia fora do contexto de intubação.' ],
        conferir: [ 'Erro no PDF “Prescrição com Acesso Rápido”: ele indica 10 mL de MgSO₄ 10% como 2 g. Dez mL a 10% são 1 g; para 2 g são 20 mL.',
          'O mesmo PDF cita salbutamol a 2,5 mg/mL na prescrição e a 5 mg/mL no texto. Usei 5 mg/mL. Confira o frasco do seu serviço.' ],
        fontes: ['GINA', 'CASAL', 'RAPIDO']
      },
      {
        id: 'dpoc', nome: 'DPOC exacerbado', cid: 'J44.1', sin: 'dpoc enfisema bronquite cronica exacerbacao retentor',
        quando: 'Piora de dispneia, volume ou purulência do escarro em paciente com DPOC.',
        rx: [ MONITOR,
          { on: 1, t: 'Oxigênio em baixo fluxo (cateter 1 a 2 L/min ou Venturi 24 a 28%) para SpO₂ entre 88 e 92%' },
          { on: 1, t: 'Nebulização em ar comprimido: salbutamol 5 mg/mL – 0,5 mL (2,5 mg) + ipratrópio 0,25 mg/mL – 2 mL (0,5 mg) + SF 0,9% 3 mL, a cada 20 min, até 3 vezes; depois de 4/4 a 6/6 h' },
          { on: 1, t: 'Prednisona 20 mg – 2 comprimidos (40 mg) VO, 1 vez ao dia, por 5 dias' },
          { on: 0, g: 'atb', t: 'Amoxicilina + clavulanato 875/125 mg – 1 comprimido VO de 12/12 h, por 5 dias' },
          { on: 0, g: 'atb', t: 'Ceftriaxona 2 g EV na primeira dose; depois 1 g EV a cada 24 h, por 5 dias no total' },
          { on: 0, t: 'Ventilação não invasiva em dois níveis (BiPAP): IPAP 10 a 12 e EPAP 5 cmH₂O, ajustando; nova gasometria em 1 h' },
          { on: 1, t: 'Gasometria arterial, radiografia de tórax, ECG, hemograma, eletrólitos e creatinina' } ],
        evitar: [ 'Antibiótico se houver escarro purulento com aumento de dispneia ou de volume, ou se precisar de ventilação.',
          'VNI se pH ≤ 7,35 com PaCO₂ > 45 mmHg, ou fadiga importante, sem contraindicação.',
          'Oxigênio em excesso pode aumentar a retenção de CO₂. Titule; não retire.' ],
        conferir: [ 'O Acesso Rápido usa ceftriaxona de 12/12 h. Adotei a dose diária.', 'Corticoide por 5 dias, sem desmame, em vez dos até 14 dias citados no PDF.' ],
        fontes: ['CAEP', 'GOLD', 'RAPIDO']
      },
      {
        id: 'edema-agudo', nome: 'Edema agudo de pulmão', cid: 'J81', sin: 'edema agudo de pulmao eap insuficiencia cardiaca descompensada icc congestao estertores',
        quando: 'Dispneia súbita com estertores e congestão. Os itens marcados são para PAS > 110 mmHg.',
        rx: [ MONITOR,
          { on: 1, t: 'Cabeceira elevada, pernas pendentes; oxigênio se SpO₂ < 90%' },
          { on: 1, t: 'CPAP 5 a 10 cmH₂O (ou BiPAP) se FR > 25 ou SpO₂ < 90%, com paciente acordado' },
          { on: 1, t: 'Furosemida 10 mg/mL – 4 mL (40 mg) EV; se já usa, dar 1 a 2 vezes a dose oral diária' },
          { on: 1, t: 'Dinitrato de isossorbida 5 mg SL enquanto prepara a bomba, se PAS > 110 mmHg' },
          NTG(1),
          NIPRIDE(0, 'se hipertensão grave sem suspeita de isquemia (não associar à nitroglicerina)'),
          { on: 1, t: 'ECG, troponina, radiografia de tórax, creatinina e eletrólitos' } ],
        evitar: [ 'Não usar nitrato com PAS < 90 mmHg, estenose aórtica grave, infarto de VD ou inibidor de fosfodiesterase recente.',
          'Morfina não é rotina: associa-se a depressão respiratória e mais intubação.',
          'PAS < 90 com congestão é choque cardiogênico: vasopressor ou inotrópico e UTI, sem vasodilatador.',
          'Reavaliar diurese e congestão em até 2 h; se resposta fraca, dobrar a furosemida.' ],
        conferir: [ 'Seus PDFs preferem nitroprussiato no edema agudo hipertensivo. Deixei a nitroglicerina marcada por ser mais fácil de titular e segura na isquemia. Qual você usa?',
          'As doses vieram dos PDFs. Não consegui abrir o capítulo agudo da ESC 2021 nesta rodada.' ],
        fontes: ['ESCIC', 'CARD23', 'RAPIDO']
      },
      {
        id: 'tep', nome: 'TEP estável', cid: 'I26.9', sin: 'tep embolia pulmonar tromboembolismo',
        quando: 'Dispneia ou dor pleurítica com pulmão limpo, fator de risco e PAS normal.',
        rx: [ MONITOR,
          { on: 1, t: 'Angiotomografia de tórax. Se probabilidade baixa ou intermediária, D-dímero antes (corte ajustado por idade acima de 50 anos: idade × 10 ng/mL)' },
          { on: 1, t: 'Troponina, BNP, creatinina, hemograma e ECG; ecocardiograma à beira do leito, se houver' },
          ENOXA(1),
          { on: 0, t: 'Oxigênio se SpO₂ < 90%' },
          Object.assign({}, DIPIRONA, { on: 0 }) ],
        evitar: [ 'Probabilidade alta: anticoagular antes da imagem, se o risco de sangramento for aceitável.',
          'Troponina ou VD alterados: internar e vigiar piora nas primeiras 24 a 48 h.' ],
        conferir: [ 'ClCr < 30: enoxaparina 1 mg/kg a cada 24 h ou heparina não fracionada.',
          'Baixo risco pode ter alta com anticoagulante oral direto. O app ainda não tem receita de alta de TEP, só de TVP. Quer que eu crie?' ],
        fontes: ['PE26', 'SBC25', 'RAPIDO']
      },
      {
        id: 'tep-choque', nome: 'TEP com choque', cid: 'I26.0', sin: 'tep macico embolia pulmonar alto risco choque obstrutivo trombolise alteplase',
        quando: 'TEP confirmado ou muito provável com PAS < 90 mmHg persistente ou necessidade de vasopressor.',
        rx: [ MONITOR, JEJUM,
          { on: 1, t: p => { const d = p.kg && p.kg < 65 ? Math.round(p.kg * 1.5) : 100; return `Alteplase 50 mg/frasco – ${d} mg EV em bomba, em 2 horas${p.kg ? '' : ' (se < 65 kg: 1,5 mg/kg)'}`; } },
          { on: 1, t: p => { const d = mg(p, 80, 5000); return `Heparina não fracionada 5.000 UI/mL – ${v(d)} UI EV em bolus (80 UI/kg, máximo 5.000 UI)`; } },
          { on: 1, t: p => `Heparina 25.000 UI (5 mL) + SF 0,9% 245 mL (100 UI/mL), EV em bomba a ${vaz(p, 0.18)} mL/h (18 UI/kg/h); TTPa em 6 h` },
          NORA(1, 'se PAS < 90 mmHg'),
          { on: 0, t: 'SF 0,9% 250 mL EV em 15 a 30 min, uma vez, se a cava não estiver cheia' } ],
        evitar: [ 'Rever as contraindicações de trombólise (as mesmas do IAM). Se houver, chamar cirurgia ou hemodinâmica.',
          'Excesso de volume piora o ventrículo direito.', 'Evitar intubar, se possível: a indução pode levar a parada.' ],
        conferir: [ 'Manter ou pausar a heparina durante a alteplase varia entre serviços. Defina o seu.',
          'O teto de 5.000 UI no bolus vem de uma revisão recente; o seu PDF usa 80 UI/kg sem teto.',
          'Noradrenalina: o cálculo considera ampola com 4 mg de base em 4 mL.' ],
        fontes: ['PE26', 'RAPIDO', 'CARD23']
      },
      {
        id: 'pneumonia', nome: 'Pneumonia para internar', cid: 'J18.9', sin: 'pneumonia pac sepse pulmonar febre tosse',
        quando: 'Infiltrado novo com CURB-65 ≥ 2, SpO₂ < 90%, sepse ou falha de tratamento oral.',
        rx: [ MONITOR,
          { on: 1, t: 'Oxigênio se SpO₂ < 90%' },
          { on: 1, t: 'Hemoculturas (2 amostras), lactato, hemograma, creatinina e eletrólitos, sem atrasar o antibiótico; testar influenza e covid-19' },
          { on: 1, t: 'Ceftriaxona 2 g EV + SF 0,9% 100 mL, em 30 min, agora; depois a cada 24 h' },
          { on: 1, g: 'macro', t: 'Azitromicina 500 mg – 1 comprimido VO, agora; depois a cada 24 h' },
          { on: 0, g: 'macro', t: 'Azitromicina 500 mg EV + SF 0,9% 250 mL, em 60 min, a cada 24 h' },
          { on: 0, t: p => `Ringer lactato ${p.kg ? n(Math.round(p.kg * 30 / 50) * 50) : VAZIO} mL (30 mL/kg) EV nas primeiras 3 h, se hipotensão ou sinais de má perfusão, reavaliando a cada 500 mL` },
          { on: 0, t: 'Hidrocortisona 50 mg EV de 6/6 h, se pneumonia grave (UTI) e sem influenza' },
          Object.assign({}, DIPIRONA, { on: 0 }) ],
        evitar: [ 'Com sepse provável ou choque, antibiótico na primeira hora.',
          'Ringer lactato e ceftriaxona não devem correr juntos no mesmo equipo.',
          'QT longo: evitar azitromicina.' ],
        conferir: [ 'Hidrocortisona na pneumonia grave é sugestão condicional da ATS 2025. A dose de 200 mg/dia é a dos estudos; confirme se quer manter.' ],
        fontes: ['ATS', 'SSC']
      },
      {
        id: 'anafilaxia', nome: 'Anafilaxia', cid: 'T78.2', sin: 'anafilaxia choque anafilatico alergia grave adrenalina edema de glote',
        quando: 'Início rápido com via aérea, respiração ou circulação comprometida, com ou sem lesão de pele.',
        rx: [ { on: 1, t: 'Adrenalina 1 mg/mL – 0,5 mL (0,5 mg) IM na face lateral da coxa, AGORA; repetir em 5 min se não melhorar' },
          MONITOR,
          { on: 1, t: 'Deitar com pernas elevadas (sentar se dispneia); suspender o agente; oxigênio 10 a 15 L/min em máscara com reservatório' },
          { on: 1, t: 'SF 0,9% 500 mL EV rápido se hipotensão ou se precisar da segunda dose; repetir conforme resposta' },
          { on: 0, t: 'Salbutamol 100 mcg/jato com espaçador – 4 a 10 jatos, se broncoespasmo persistir após a adrenalina' },
          { on: 0, t: p => `Adrenalina 1 mg + SF 0,9% 100 mL (10 mcg/mL), EV em bomba a ${vaz(p, 0.3)} mL/h (0,05 mcg/kg/min), se refratária a 2 doses IM` },
          { on: 0, t: 'Hidrocortisona 200 mg EV, se asma associada ou quadro refratário' },
          { on: 0, t: 'Loratadina 10 mg VO, para urticária, após estabilizar' } ],
        evitar: [ 'Adrenalina IM é o tratamento. Anti-histamínico e corticoide não substituem nem devem atrasar.',
          'Não fazer adrenalina EV em bolus em quem tem pulso.',
          'Observar no mínimo 6 h se precisou de 2 doses e 12 h se foi grave ou precisou de mais de 2.' ],
        conferir: [ 'A diluição em bomba segue o CasalMed, começando em 0,05 mcg/kg/min (metade da dose do PDF). Confirme.' ],
        fontes: ['RCUK', 'CASAL']
      }
    ],
    destino: [ 'Interna: oxigênio necessário para manter o alvo, sem resposta após 1 a 2 h, VNI, sepse ou causa grave não afastada.',
      'Alta possível: confortável em ar ambiente ou no basal, fala frases, caminha sem dessaturar e tem medicação e retorno garantidos.' ],
    alta: ['asma', 'dpoc', 'pneumonia', 'icc-alta', 'anafilaxia-alta', 'tvp', 'covid', 'gripe', 'ansiedade', 'asma-manutencao'],
    veja: [['ps-dor-toracica--sem-supra', 'SCA sem supra'], ['calc-iot', 'Doses para intubação']],
    remume: 'prednisona 5 e 20 mg, amoxicilina + clavulanato 500/125 mg, azitromicina 500 mg, furosemida 40 mg e oseltamivir (farmácias restritas). Não constam: salbutamol e corticoide inalatório.'
  },

  /* ───────────── DOR ABDOMINAL ───────────── */
  {
    id: 'ps-dor-abdominal', nome: 'Dor abdominal', cid: 'R10.4', ic: '🩻',
    sin: 'dor abdominal dor na barriga dor de barriga abdome epigastralgia colica dor no estomago',
    gravidade: [
      'Abdome em tábua, descompressão dolorosa ou defesa',
      'PAS < 90 mmHg, taquicardia persistente, lactato alto ou má perfusão',
      'Dor intensa desproporcional ao exame (isquemia mesentérica)',
      'Massa pulsátil ou dor com síncope em pessoa acima de 60 anos (aneurisma)',
      'Mulher em idade fértil com atraso menstrual, sangramento ou síncope (gravidez ectópica)',
      'Febre com icterícia, vômitos fecaloides ou parada de gases e fezes'
    ],
    primeiros: [
      'Beta-hCG em toda pessoa que possa engravidar, antes de radiação.',
      'ECG na dor epigástrica, no diabético e em quem tem mais de 40 anos.',
      'Analgesia logo: não atrapalha o diagnóstico.',
      'Hemograma, creatinina, eletrólitos, lipase, bilirrubinas, TGO, TGP e urina; lactato se grave.',
      'Ultrassom para via biliar, pelve e aorta; tomografia se peritonite, idoso ou dúvida.'
    ],
    cenarios: [
      {
        id: 'inicial', nome: 'Causa indefinida', cid: 'R10.4', sin: 'dor abdominal indiferenciada analgesia',
        quando: 'Sem diagnóstico ainda, enquanto os exames saem.',
        rx: [ JEJUM, DIPIRONA, ONDA,
          { on: 0, t: 'Escopolamina 20 mg/mL – 1 mL (20 mg) + SF 0,9% 100 mL, EV em 15 min, se cólica' },
          MORFINA,
          { on: 0, t: 'Ringer lactato 500 mL EV em 1 h, se desidratação' },
          { on: 1, t: 'Hemograma, creatinina, eletrólitos, lipase, bilirrubinas, TGO, TGP, urina e beta-hCG quando aplicável' },
          { on: 0, t: 'ECG de 12 derivações' },
          { on: 1, t: 'Reexaminar o abdome em 1 a 2 h' } ],
        evitar: [ 'Evite anti-inflamatório até afastar sangramento, úlcera, lesão renal e gestação.',
          'Evite escopolamina se houver suspeita de obstrução, glaucoma, retenção urinária ou taquiarritmia.' ],
        conferir: [ 'Confira alergia a dipirona antes de copiar.' ],
        fontes: ['RAPIDO', 'CASAL']
      },
      {
        id: 'colica-renal', nome: 'Cólica renal', cid: 'N23', sin: 'colica renal nefrolitiase calculo pedra no rim ureter lombar flanco',
        quando: 'Dor em flanco irradiada para a virilha, inquietação, com ou sem hematúria.',
        rx: [ CETO, DIPIRONA, ONDA, MORFINA,
          { on: 1, t: 'Urina tipo I, creatinina, hemograma e beta-hCG quando aplicável' },
          { on: 1, t: 'Ultrassom de rins e vias urinárias ou tomografia sem contraste' } ],
        evitar: [ 'Febre com obstrução é emergência: culturas, ceftriaxona 2 g EV e desobstrução urgente pela urologia.',
          'Anti-inflamatório: não usar em lesão renal, rim único, gestação ou sangramento digestivo.',
          'Hidratar em excesso não expulsa o cálculo. Repor só se desidratado.',
          'Acima de 60 anos com primeira “cólica renal”: pensar em aneurisma de aorta.' ],
        conferir: [ 'A receita de alta do app inclui tansulosina por até 30 dias para todos. A EAU 2026 só a sugere em cálculo ureteral distal de 5 a 10 mm, fora da bula. Quer ajustar a receita?' ],
        fontes: ['EAU', 'CASAL']
      },
      {
        id: 'biliar', nome: 'Colecistite e via biliar', cid: 'K81.0', sin: 'colecistite colica biliar vesicula colangite murphy ictericia hipocondrio direito',
        quando: 'Dor em hipocôndrio direito. Colecistite: dor > 6 h, Murphy, febre ou leucocitose.',
        rx: [ JEJUM, DIPIRONA, CETO, ONDA, MORFINA,
          { on: 0, t: 'Ceftriaxona 2 g EV + SF 0,9% 100 mL, em 30 min, a cada 24 h' },
          { on: 0, t: 'Metronidazol 500 mg/100 mL EV, em 30 min, de 8/8 h' },
          { on: 1, t: 'Ultrassom de abdome superior, hemograma, bilirrubinas, FA, GGT, TGO, TGP e lipase' },
          { on: 0, t: 'Avaliação da cirurgia geral' } ],
        evitar: [ 'Cólica simples, que passa e não tem febre, não precisa de antibiótico.',
          'Colecistite: antibiótico e colecistectomia, de preferência em até 7 dias do início.',
          'Febre, icterícia e dor sugerem colangite: antibiótico na hora e drenagem biliar em até 24 h (antes, se choque).' ],
        conferir: [ 'Os itens de antibiótico vêm desmarcados. Marque na colecistite ou na colangite.', 'Confirme o esquema com a CCIH do seu hospital.' ],
        fontes: ['WSES', 'TG18']
      },
      {
        id: 'pancreatite', nome: 'Pancreatite aguda', cid: 'K85', sin: 'pancreatite lipase amilase dor em faixa alcool',
        quando: 'Dor epigástrica intensa, em faixa, com lipase acima de 3 vezes o limite.',
        rx: [ MONITOR,
          { on: 0, t: p => `Ringer lactato ${p.kg ? n(p.kg * 10) : VAZIO} mL (10 mL/kg) EV em 2 h, se hipovolemia` },
          { on: 1, t: p => `Ringer lactato EV em bomba a ${vaz(p, 1.5)} mL/h (1,5 mL/kg/h); reavaliar em 6 h` },
          DIPIRONA, Object.assign({}, ONDA, { on: 1 }), Object.assign({}, MORFINA, { on: 1 }),
          { on: 1, t: 'Dieta oral pobre em gordura assim que tolerar, nas primeiras 24 a 48 h' },
          { on: 1, t: 'Ultrassom de vias biliares, cálcio, triglicerídeos, creatinina, ureia, hematócrito e bilirrubinas' } ],
        evitar: [ 'Hidratação agressiva aumentou a sobrecarga de volume sem benefício. Cuidado com cardiopata e nefropata.',
          'Sem antibiótico profilático, mesmo no quadro grave.', 'CPRE em até 24 h só se houver colangite.' ],
        conferir: [ 'O Acesso Rápido traz bolus de 5 a 10 mL/kg/h. Usei o esquema moderado do estudo WATERFALL e da ACG 2024.' ],
        fontes: ['ACG', 'RAPIDO']
      },
      {
        id: 'cirurgico', nome: 'Apendicite e peritonite', cid: 'R10.0', sin: 'apendicite peritonite abdome agudo perfuracao obstrucao cirurgico fossa iliaca direita sepse abdominal',
        quando: 'Dor migratória para a fossa ilíaca direita, irritação peritoneal ou sepse de foco abdominal.',
        rx: [ MONITOR, { on: 1, t: 'Jejum absoluto' },
          { on: 1, t: 'Avaliação imediata da cirurgia geral' },
          DIPIRONA, MORFINA, ONDA,
          { on: 1, t: 'Ceftriaxona 2 g EV + SF 0,9% 100 mL, em 30 min, agora; depois a cada 24 h' },
          { on: 1, t: 'Metronidazol 500 mg/100 mL EV, em 30 min, agora; depois de 8/8 h' },
          { on: 0, t: p => `Ringer lactato ${p.kg ? n(Math.round(p.kg * 30 / 50) * 50) : VAZIO} mL (30 mL/kg) EV nas primeiras 3 h, se hipotensão ou má perfusão, reavaliando a cada 500 mL` },
          NORA(0, 'se PAM < 65 mmHg apesar do volume'),
          { on: 0, t: 'Sonda nasogástrica aberta, se obstrução com vômitos' },
          { on: 1, t: 'Hemograma, lactato, creatinina, eletrólitos, coagulograma, tipagem e tomografia de abdome' } ],
        evitar: [ 'Com choque séptico, antibiótico na primeira hora.', 'Instável com peritonite: não atrasar o centro cirúrgico por causa da tomografia.',
          'Ringer lactato e ceftriaxona não devem correr juntos no mesmo equipo.' ],
        conferir: [ 'Infecção hospitalar ou uso recente de antibiótico pede espectro maior, segundo a CCIH.' ],
        fontes: ['WSES', 'SSC']
      }
    ],
    destino: [ 'Interna: peritonite, sepse, dor não controlada, vômitos que impedem via oral, gestação ectópica possível ou idoso sem diagnóstico.',
      'Alta possível: dor controlada, abdome inocente em dois exames, tolera líquidos e sabe que deve voltar em 12 a 24 h se piorar.' ],
    alta: ['colica-renal', 'colica-biliar', 'gastrite', 'gastroenterite', 'diverticulite', 'constipacao', 'pielonefrite', 'dip', 'dismenorreia', 'gases', 'ulcera-peptica', 'intox-alimentar'],
    veja: [['ps-dor-toracica', 'Dor epigástrica pode ser infarto']],
    remume: 'escopolamina 10 mg, dipirona gotas, ibuprofeno 600 mg, omeprazol 20 mg, simeticona gotas, ciprofloxacino 500 mg, metronidazol 250 mg e sais de reidratação. Não constam: ondansetrona e tansulosina.'
  },

  /* ───────────── CEFALEIA ───────────── */
  {
    id: 'ps-cefaleia', nome: 'Cefaleia', cid: 'R51', ic: '🧠',
    sin: 'cefaleia dor de cabeca enxaqueca migranea',
    gravidade: [
      'Início súbito, máxima em menos de 1 minuto, ou a pior da vida',
      'Febre com rigidez de nuca, petéquias ou confusão',
      'Déficit focal, crise convulsiva, rebaixamento ou papiledema',
      'Primeira cefaleia após os 50 anos, ou mudança clara do padrão',
      'Trauma recente, anticoagulante, câncer ou imunossupressão',
      'Gestação ou puerpério, olho vermelho com baixa visão, ou dor ao mastigar'
    ],
    primeiros: [
      'Exame neurológico com nuca, pupilas, marcha e fundo de olho.',
      'PA, temperatura e glicemia capilar.',
      'PA alta com dor é muitas vezes consequência. Tratar a dor e medir de novo.',
      'Qualquer sinal de gravidade: tomografia de crânio sem contraste.',
      'Gestante ou puérpera com PA ≥ 140/90: pensar em pré-eclâmpsia.'
    ],
    cenarios: [
      {
        id: 'enxaqueca', nome: 'Enxaqueca na sala', cid: 'G43.9', sin: 'enxaqueca migranea crise cefaleia primaria tensional',
        quando: 'Padrão habitual do paciente, exame neurológico normal e nenhum sinal de gravidade.',
        rx: [ { on: 1, t: 'Ambiente escuro e silencioso' },
          { on: 1, t: 'Metoclopramida 5 mg/mL – 2 mL (10 mg) + SF 0,9% 100 mL, EV em 15 min' },
          CETO, DIPIRONA,
          { on: 0, t: 'Dexametasona 4 mg/mL – 2,5 mL (10 mg) EV lento, dose única, para reduzir recorrência' },
          { on: 0, t: 'Sumatriptana 6 mg/0,5 mL SC, dose única' },
          { on: 0, t: 'Clorpromazina 5 mg/mL – 2,5 mL (12,5 mg) + SF 0,9% 250 mL, EV em 30 min, com PA monitorizada, se refratária' } ],
        evitar: [ 'Não usar opioide: piora o desfecho e favorece recorrência.',
          'Sumatriptana é contraindicada em doença coronariana, AVC prévio, HAS não controlada ou ergotamina nas últimas 24 h.',
          'Metoclopramida rápida causa acatisia. Se ocorrer: biperideno ou difenidramina.',
          'Clorpromazina: fazer ECG antes (QT) e manter deitado, pelo risco de hipotensão.' ],
        conferir: [ 'A diretriz de 2025 dá preferência a proclorperazina EV e bloqueio do occipital maior. A proclorperazina injetável não costuma existir no Brasil; por isso usei metoclopramida.',
          'O anti-inflamatório estudado é o dexcetoprofeno. O cetoprofeno é adaptação à disponibilidade.',
          'O CasalMed se contradiz: indica clorpromazina IM na enxaqueca e proíbe a via EV em outro capítulo. A infusão EV lenta está no guia da EMRA. Você quer mantê-la?' ],
        fontes: ['AHS', 'EMRA', 'CASAL']
      },
      {
        id: 'subita', nome: 'Súbita: suspeita de HSA', cid: 'I60.9', sin: 'hemorragia subaracnoidea hsa aneurisma cefaleia em trovoada thunderclap subita avc hemorragico',
        quando: 'Dor explosiva, com síncope, vômitos, rigidez de nuca ou déficit.',
        rx: [ MONITOR, JEJUM, { on: 1, t: 'Cabeceira a 30 graus e repouso; avaliação neurológica a cada hora' },
          { on: 1, t: 'Tomografia de crânio sem contraste AGORA' },
          { on: 1, t: 'Hemograma, coagulograma, sódio e creatinina' },
          DIPIRONA,
          { on: 0, t: 'Fentanila 50 mcg/mL – 0,5 mL (25 mcg) EV lento, se dor intensa; repetir em 10 min se preciso' },
          Object.assign({}, ONDA, { on: 1 }),
          { on: 0, t: 'Nimodipino 30 mg – 2 comprimidos (60 mg) VO ou por sonda, de 4/4 h por 21 dias, se HSA confirmada' },
          NIPRIDE(0, 'se PAS > 160 mmHg após analgesia, com HSA confirmada') ],
        evitar: [ 'Tomografia normal em até 6 h do início, com exame normal, torna HSA muito improvável. Depois de 6 h, completar com punção lombar.',
          'Sangramento confirmado: angiotomografia e neurocirurgia já.',
          'Alvo prático: PAS < 160 mmHg, sem quedas bruscas nem hipotensão.',
          'Não usar anti-inflamatório, AAS ou anticoagulante. Reverter o anticoagulante em uso.' ],
        conferir: [ 'O nitroprussiato pode aumentar a pressão intracraniana. Use só se não houver opção melhor, como o labetalol. O que existe no seu serviço?' ],
        fontes: ['HSA', 'CASAL']
      },
      {
        id: 'meningite', nome: 'Suspeita de meningite', cid: 'G03.9', sin: 'meningite encefalite rigidez de nuca febre petequias meningococo',
        quando: 'Dois ou mais: cefaleia, febre, rigidez de nuca, alteração mental.',
        rx: [ MONITOR, { on: 1, t: 'Precaução para gotículas por 24 h de antibiótico' },
          { on: 1, t: 'Hemoculturas (2 amostras), hemograma, lactato, glicemia, creatinina e coagulograma' },
          { on: 1, t: 'Dexametasona 4 mg/mL – 2,5 mL (10 mg) EV, antes ou junto da primeira dose de antibiótico; depois de 6/6 h por 4 dias' },
          { on: 1, t: 'Ceftriaxona 2 g EV + SF 0,9% 100 mL, em 30 min, AGORA; depois de 12/12 h' },
          { on: 0, t: 'Ampicilina 2 g EV + SF 0,9% 100 mL, em 30 min, de 4/4 h (acima de 50 anos, gestante, imunossuprimido ou etilista)' },
          { on: 0, t: p => { const d = mg(p, 15); return `Vancomicina ${v(d)} mg (15 mg/kg) EV, diluída em SF 0,9% até 5 mg/mL, no máximo 1 g/h, de 12/12 h, se risco de pneumococo resistente`; } },
          { on: 0, t: p => { const d = mg(p, 10); return `Aciclovir ${v(d)} mg (10 mg/kg) EV + SF 0,9% 250 mL, em 1 h, de 8/8 h, se suspeita de encefalite`; } },
          { on: 1, t: 'Punção lombar assim que segura; notificar a vigilância' } ],
        evitar: [ 'Se a punção for atrasar, dar o antibiótico primeiro.',
          'Tomografia antes da punção se: rebaixamento, déficit focal, crise convulsiva, papiledema ou imunossupressão.',
          'Contatos próximos de doença meningocócica: usar a receita de quimioprofilaxia do app.' ],
        conferir: [ 'Corte de idade da ampicilina: 60 anos na revisão consultada, 50 na prática mais comum. Usei 50.',
          'Suspender a dexametasona se o agente não for pneumococo ou hemófilo é conduta a alinhar com a infectologia.',
          'Função renal: ajustar ampicilina, vancomicina e aciclovir.' ],
        fontes: ['MENI', 'EINS']
      },
      {
        id: 'salvas', nome: 'Cefaleia em salvas', cid: 'G44.0', sin: 'cefaleia em salvas cluster trigemino autonomica lacrimejamento',
        quando: 'Dor orbitária unilateral, 15 a 180 min, com lacrimejamento, congestão nasal e agitação.',
        rx: [ { on: 1, t: 'Oxigênio 100%, 12 a 15 L/min, em máscara com reservatório, por 15 min, sentado' },
          { on: 0, t: 'Sumatriptana 6 mg/0,5 mL SC, dose única; pode repetir após 1 h (máximo 12 mg em 24 h)' } ],
        evitar: [ 'Primeira crise: investigar com imagem.', 'Sumatriptana: mesmas contraindicações da enxaqueca.', 'Analgésico comum e opioide ajudam pouco.' ],
        conferir: [ 'O CasalMed usa 8 a 10 L/min. Usei 12 a 15 L/min.', 'A receita de alta de cefaleia em salvas está com dose de prednisona em revisão. Confira antes de usar.' ],
        fontes: ['EAN', 'CASAL']
      }
    ],
    destino: [ 'Interna: causa secundária, déficit, dor refratária após duas linhas ou suspeita não esclarecida.',
      'Alta possível: dor controlada, exame neurológico normal, sem sinais de gravidade e com orientação de retorno.' ],
    alta: ['enxaqueca', 'cefaleia', 'cefaleia-salvas', 'cefaleia-abuso', 'sinusite', 'tce-leve', 'pico-hipertensivo', 'cefaleia-gestante', 'cefaleia-pos-raqui', 'dengue', 'profilaxia-meningo'],
    veja: [['ps-convulsao--eclampsia', 'Eclâmpsia']],
    remume: 'paracetamol 500 mg, dipirona gotas, ibuprofeno 600 mg, propranolol 40 mg, amitriptilina 25 mg e ácido valproico 250 mg. Não consta: triptano.'
  },

  /* ───────────── CONVULSÃO ───────────── */
  {
    id: 'ps-convulsao', nome: 'Convulsão', cid: 'R56.8', ic: '⚡',
    sin: 'convulsao crise convulsiva epilepsia crise epileptica convulsionando abalos ataque',
    gravidade: [
      'Crise com 5 minutos ou mais, ou crises repetidas sem recuperar a consciência: é estado de mal',
      'Hipoglicemia, SpO₂ < 90% ou via aérea em risco',
      'Gestante ou puérpera: eclâmpsia até prova em contrário',
      'Febre, rigidez de nuca, déficit focal ou trauma de crânio',
      'Anticoagulante, câncer ou imunossupressão',
      'Não recupera o nível de consciência em 30 a 60 minutos'
    ],
    primeiros: [
      'Marcar a hora do início. Lateralizar, proteger, aspirar e dar oxigênio. Nada na boca.',
      'Glicemia capilar imediata.',
      'Acesso venoso. Se não conseguir logo, usar midazolam IM.',
      'Benzodiazepínico aos 5 minutos, em dose cheia. Dose baixa é erro comum.',
      'Coletar sódio, cálcio, magnésio, creatinina, hemograma, beta-hCG e nível do anticonvulsivante.'
    ],
    cenarios: [
      {
        id: 'em-crise', nome: 'Em crise agora', cid: 'R56.8', sin: 'convulsionando diazepam midazolam benzodiazepinico primeira linha',
        quando: 'Crise em curso. Escolher um benzodiazepínico conforme a via.',
        rx: [ { on: 1, g: 'bzd', t: 'Diazepam 5 mg/mL – 2 mL (10 mg) EV lento, em 2 min; repetir 1 vez após 5 min se a crise continuar' },
          { on: 0, g: 'bzd', t: 'Midazolam 5 mg/mL – 2 mL (10 mg) IM, dose única, se > 40 kg e sem acesso venoso' },
          { on: 1, t: 'Glicemia capilar agora' },
          { on: 0, t: 'Glicose 50% – 50 mL EV, se glicemia < 60 mg/dL; repetir a glicemia em 15 min' },
          { on: 0, t: 'Tiamina 100 mg/mL – 1 mL (100 mg) EV antes da glicose, se etilista ou desnutrido' },
          { on: 1, t: 'Oxigênio em máscara; aspirador e material de via aérea ao lado' },
          MONITOR ],
        evitar: [ 'Diazepam IM tem absorção irregular. Sem acesso, a escolha é midazolam IM.',
          'Benzodiazepínico deprime a respiração. A crise prolongada também.',
          'Se não parou após a segunda dose, ir para a segunda linha sem esperar.' ],
        conferir: [ 'O Acesso Rápido permite até 3 doses de diazepam (30 mg). A diretriz americana repete só 1 vez (total de 20 mg). Usei a segunda.',
          'Em idoso frágil, o guia de 2023 aceita metade da dose. Você quer essa opção?' ],
        fontes: ['AES', 'ACEP', 'RAPIDO', 'CARD23']
      },
      {
        id: 'estado-de-mal', nome: 'Estado de mal: 2ª linha', cid: 'G41.9', idade: true, rotIdade: '75 anos ou mais, ou cardiopata', sin: 'estado de mal epileptico status fenitoina hidantal levetiracetam valproato fenobarbital segunda linha',
        quando: 'Crise mantida após benzodiazepínico em dose adequada. Escolher UM.',
        rx: [ { on: 1, g: 'seg', t: p => { const d = mg(p, 20, 1500), r = p.idoso ? 25 : 50; return `Fenitoína 50 mg/mL – ${v(d)} mg (${ml(d, 50)} mL) + SF 0,9% 250 mL, EV em ${d === null ? VAZIO : Math.ceil(d / r)} min ou mais (20 mg/kg, máximo ${r} mg/min), com ECG contínuo`; } },
          { on: 0, g: 'seg', t: p => { const d = mg(p, 60, 4500); return `Levetiracetam 100 mg/mL – ${v(d)} mg (${ml(d, 100)} mL) + SF 0,9% 100 mL, EV em 10 a 15 min (60 mg/kg, máximo 4.500 mg)`; } },
          { on: 0, g: 'seg', t: p => { const d = mg(p, 40, 3000); return `Valproato 100 mg/mL – ${v(d)} mg (${ml(d, 100)} mL) + SF 0,9% 100 mL, EV em 10 a 15 min (40 mg/kg, máximo 3.000 mg)`; } },
          { on: 0, g: 'seg', t: p => { const d = mg(p, 15); return `Fenobarbital 100 mg/mL – ${v(d)} mg (${ml(d, 100)} mL) + SF 0,9% 100 mL, EV em ${d === null ? VAZIO : Math.ceil(d / 50)} min ou mais (15 mg/kg, máximo 50 mg/min)`; } },
          MONITOR,
          { on: 1, t: 'Solicitar vaga de UTI; tomografia de crânio após controlar a crise' } ],
        evitar: [ 'Levetiracetam, valproato e fenitoína têm eficácia parecida. Use o que estiver à mão mais rápido.',
          'Fenitoína: só em soro fisiológico, em acesso próprio. Contraindicada em bradicardia sinusal e BAV de 2º ou 3º grau.',
          'Valproato: evitar em gestante, hepatopata ou suspeita de doença mitocondrial.',
          'Fenobarbital após benzodiazepínico: estar pronto para intubar.' ],
        conferir: [ 'Erro no CasalMed: a dose máxima do levetiracetam aparece como “45000 mg”. O correto é 4.500 mg.',
          'A bula brasileira da fenitoína traz ataque de 10 a 15 mg/kg. As diretrizes e os seus PDFs usam 20 mg/kg. Adotei 20, com teto de 1.500 mg (teto da fosfenitoína).',
          'Fenobarbital: há ampola de 200 mg em 1 mL e em 2 mL. O cálculo usa 100 mg/mL.' ],
        fontes: ['ACEP', 'AES', 'FENI', 'RAPIDO', 'CASAL']
      },
      {
        id: 'refratario', nome: 'Refratário: intubar', cid: 'G41.9', sin: 'estado de mal refratario intubacao sedacao continua midazolam propofol uti',
        quando: 'Crise mantida após benzodiazepínico e segunda linha, em geral com mais de 30 a 40 min.',
        rx: [ { on: 1, t: 'Intubação em sequência rápida e ventilação mecânica' },
          { on: 1, g: 'sed', t: p => { const d = mg(p, 0.2); return `Midazolam 5 mg/mL – ${v(d)} mg (${ml(d, 5)} mL) EV em bolus lento (0,2 mg/kg); depois midazolam 100 mg (20 mL) + SF 0,9% 80 mL (1 mg/mL), EV em bomba: iniciar a ${vaz(p, 0.05)} mL/h (0,05 mg/kg/h) e subir até cessar a crise`; } },
          { on: 0, g: 'sed', t: p => { const d = mg(p, 1); return `Propofol 10 mg/mL – ${v(d)} mg (${ml(d, 10)} mL) EV (1 mg/kg); depois bomba a ${vaz(p, 0.18)} mL/h (30 mcg/kg/min)`; } },
          NORA(0, 'se PAM < 65 mmHg pela sedação'),
          { on: 1, t: 'Vaga de UTI com EEG; tomografia de crânio; punção lombar se febre ou causa indefinida' } ],
        evitar: [ 'O bloqueador neuromuscular esconde a crise. Prefira o de curta ação e peça EEG.',
          'Mantenha o anticonvulsivante de base.', 'Procure a causa: AVC, infecção, sódio, intoxicação ou abstinência.' ],
        conferir: [ 'Doses de bomba dos seus PDFs. O teto usual do midazolam é 2 mg/kg/h.' ],
        fontes: ['AES', 'CASAL', 'CARD23']
      },
      {
        id: 'pos-crise', nome: 'Crise que já parou', cid: 'R56.8', sin: 'pos-ictal primeira crise epilepsia conhecida ja parou',
        quando: 'Crise única, já resolvida, em recuperação.',
        rx: [ MONITOR, { on: 1, t: 'Decúbito lateral e observação até voltar ao nível de consciência basal' },
          { on: 1, t: 'Glicemia capilar, sódio, cálcio, magnésio, creatinina e beta-hCG quando aplicável; ECG' },
          { on: 0, t: 'Tomografia de crânio sem contraste (primeira crise, déficit, trauma, febre, anticoagulante ou câncer)' },
          { on: 0, t: 'Dar agora a dose habitual do anticonvulsivante de uso, se houve esquecimento' },
          { on: 1, t: 'Se nova crise: diazepam 5 mg/mL – 2 mL (10 mg) EV lento, em 2 min' } ],
        evitar: [ 'Crise parada não precisa de benzodiazepínico.',
          'Primeira crise não provocada, com exame normal e no basal: em geral não se inicia anticonvulsivante na emergência; encaminhar à neurologia.',
          'Crise provocada: tratar a causa (glicemia, sódio, abstinência, infecção).',
          'Síncope com abalos imita convulsão. O ECG ajuda.' ],
        conferir: [ 'Orientar por escrito: não dirigir, não nadar sozinho e evitar altura até a avaliação da neurologia.' ],
        fontes: ['ACEP14', 'CASAL']
      },
      {
        id: 'eclampsia', nome: 'Eclâmpsia', cid: 'O15.9', sin: 'eclampsia gestante puerpera sulfato de magnesio pre-eclampsia gravida',
        quando: 'Convulsão em gestante a partir de 20 semanas ou puérpera, sem outra causa evidente.',
        rx: [ { on: 1, t: 'Decúbito lateral esquerdo, oxigênio em máscara e dois acessos venosos; chamar a obstetrícia' },
          { on: 1, t: 'Sulfato de magnésio 50% – 8 mL (4 g) + 12 mL de água destilada, EV lento, em 20 min' },
          { on: 1, t: 'Manutenção: sulfato de magnésio 50% – 20 mL (10 g) + SF 0,9% 480 mL, EV em bomba a 50 mL/h (1 g/h), até 24 h após o parto' },
          { on: 1, t: 'Vigiar de hora em hora: reflexo patelar presente, FR ≥ 16 e diurese ≥ 25 mL/h (sonda vesical)' },
          { on: 1, t: 'Gluconato de cálcio 10% – 10 mL à beira do leito; EV lento se intoxicação por magnésio' },
          { on: 0, g: 'has', t: 'Hidralazina 20 mg/mL – 1 mL + 19 mL de água destilada (1 mg/mL): 5 mL (5 mg) EV lento a cada 20 min, até 20 mg, se PA ≥ 160/110 mmHg' },
          { on: 0, g: 'has', t: 'Nifedipino 10 mg VO (cápsula de liberação imediata, não sublingual), repetir em 30 min se PA ≥ 160/110 mmHg' },
          { on: 1, t: 'Hemograma com plaquetas, TGO, TGP, DHL, bilirrubinas, creatinina e proteinúria' } ],
        evitar: [ 'Magnésio é a primeira escolha, no lugar de diazepam ou fenitoína.',
          'Nova convulsão: mais 2 g EV (10 mL da solução de ataque).',
          'Reflexo abolido, FR < 16 ou diurese < 25 mL/h: suspender o magnésio.',
          'Estabilizar a mãe antes do parto.' ],
        conferir: [ 'O cartaz do Ministério usa manutenção de 2 g/h; a FEBRASGO aceita 1 a 2 g/h. Usei 1 g/h. Qual é o padrão da sua maternidade?' ],
        fontes: ['FEBR', 'MSEC']
      }
    ],
    destino: [ 'Interna: estado de mal, crises repetidas, exame anormal, causa aguda, gestante ou quem não voltou ao basal.',
      'Alta possível: crise única, de volta ao basal, exames sem causa aguda, acompanhante e consulta de neurologia encaminhada.' ],
    alta: ['abstinencia-alcool', 'tce-leve', 'polineuropatia-alcoolica'],
    altaFalta: 'O app ainda não tem receita de alta para epilepsia. Uma sugestão para a próxima etapa.',
    veja: [['ps-cefaleia--meningite', 'Suspeita de meningite'], ['calc-iot', 'Doses para intubação']],
    remume: 'fenitoína 100 mg, carbamazepina 200 mg, ácido valproico 250 mg, fenobarbital 100 mg e gotas, clonazepam. Não consta: levetiracetam.'
  }
  ];
  window.QUEIXAS_FONTES = F;
})();
