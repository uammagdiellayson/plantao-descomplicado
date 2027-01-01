/* Arritmias, PA elevada, IC e choque, vertigem e complicações do AVC.
   Texto próprio. Cenários revisados pelo médico responsável em 01/01/2027 (campo revisado).
   Mesmo formato de queixas.js. Paciente (p): { kg: número ou null } */
(function(){
  const n = (x, c = 1) => x.toLocaleString('pt-BR', { maximumFractionDigits: c, useGrouping: false });
  const V = '____';
  const kg = (p, f, c = 1, max) => p.kg ? n(Math.min(p.kg * f, max || Infinity), c) : V;
  const MONITOR = { on: 1, t: 'Monitorização cardíaca contínua, oximetria e PA não invasiva' };
  const SEDA = [
    { on: 1, g: 'sed', t: 'Sedação: midazolam 15 mg/3 mL + 7 mL de água destilada (1,5 mg/mL) – 1 mL EV a cada 2 a 3 min até sedar, máximo 5 mL' },
    { on: 0, g: 'sed', t: p => `Sedação: propofol 10 mg/mL – ${kg(p, 0.05)} mL (0,5 mg/kg) EV lento; repetir metade se preciso (evitar se IC ou hipotensão)` },
    { on: 0, t: 'Fentanila 50 mcg/mL – 1 mL (50 mcg) EV lento, para analgesia' } ];
  const AMIO_MANUT = { on: 0, t: 'Manutenção: amiodarona 900 mg (18 mL) + SG 5% 482 mL (1,8 mg/mL), EV em bomba a 33 mL/h por 6 h (1 mg/min); depois 17 mL/h por 18 h (0,5 mg/min)' };
  const NIPRIDE = (on, cond) => ({ on, t: p => `Nitroprussiato 50 mg + SG 5% 250 mL (200 mcg/mL), equipo fotoprotegido, EV em bomba: iniciar a ${kg(p, 0.09)} mL/h (0,3 mcg/kg/min) ${cond}` });
  const NTG = (on, cond) => ({ on, t: `Nitroglicerina 50 mg (10 mL) + SG 5% 240 mL (200 mcg/mL), EV em bomba: iniciar a 3 mL/h (10 mcg/min) e subir 3 mL/h a cada 5 min ${cond}` });
  const NORA = (on, cond) => ({ on, t: p => `Noradrenalina 16 mg (4 ampolas de 4 mg/4 mL) + SG 5% 234 mL (64 mcg/mL), EV em bomba: iniciar a ${kg(p, 0.05 * 60 / 64)} mL/h (0,05 mcg/kg/min) ${cond}; alvo PAM 65 mmHg` });
  const DOBUTA = (on, cond) => ({ on, t: p => `Dobutamina 250 mg (20 mL) + SG 5% 230 mL (1 mg/mL), EV em bomba: iniciar a ${kg(p, 0.15)} mL/h (2,5 mcg/kg/min) e subir conforme perfusão, até 10 mcg/kg/min ${cond}` });
  const ENOXA = (on, cond) => ({ on, t: p => `Enoxaparina 100 mg/mL – ${kg(p, 1, 0)} mg (${kg(p, 0.01, 2)} mL) SC, de 12/12 h (1 mg/kg) ${cond}` });

  Object.assign(window.QUEIXAS_FONTES, {
    CARDPR: ['Manual de Cardiologia na Prática 3.0 (seu PDF; fluxogramas em figura não foram lidos)', 'res'],
    NEURO: ['Manual Prático de Emergências Neurológicas, Dr. Nalcer Canedo (seu PDF; lido até a página 77)', 'res'],
    AHA25: ['AHA – Suporte avançado de vida no adulto, 2025', 'res'],
    FA23: ['ACC/AHA – Fibrilação atrial, 2023', 'res'],
    DBHA25: ['Diretriz Brasileira de Hipertensão Arterial, 2025 (via resumo)', 'res'],
    CHOQUE25: ['ACC – Choque cardiogênico, 2025', 'res'],
    GRACE3: ['SAEM – GRACE-3: tontura aguda na emergência, 2023', 'res']
  });

  window.QUEIXAS.push(
  { id: 'ps-taquiarritmia', ic: '💓', nome: 'Taquiarritmias', cid: 'R00.0',
    sin: 'taquicardia taquiarritmia arritmia palpitacao coracao acelerado fa fibrilacao atrial flutter tsv tpsv tv taquicardia ventricular cardioversao',
    gravidade: ['Dispneia por congestão, dor torácica anginosa, queda da PA ou rebaixamento: é instável.', 'QRS largo: tratar como ventricular até prova em contrário.', 'Irregular, QRS largo e FC muito alta: pensar em FA com pré-excitação.', 'Sem pulso: protocolo de parada.'],
    primeiros: ['Monitor, oxigênio se preciso, acesso venoso e ECG de 12 derivações.', 'Checar pulso e responsividade.', 'Ler na ordem: FC, QRS estreito ou largo, ritmo regular ou irregular, onda P.', 'FC abaixo de 150 raramente é a causa da instabilidade: procurar sepse, sangramento, TEP, dor ou febre.', 'Potássio, magnésio, creatinina, hemograma, troponina se dor, TSH na FA nova.'],
    cenarios: [
      { id: 'instavel', nome: 'Instável com pulso', cid: 'I49.9', sin: 'cardioversao eletrica sincronizada cve choque instavel', quando: 'Instabilidade causada pela arritmia, qualquer que seja o tempo de início.',
        rx: [ MONITOR, { on: 1, t: 'Explicar o procedimento; material de via aérea, bolsa-válvula-máscara e aspirador ao lado' } ].concat(SEDA, [
          { on: 1, g: 'joule', t: 'FA ou flutter: cardioversão elétrica SINCRONIZADA, 200 J bifásico; se falhar, subir a carga' },
          { on: 0, g: 'joule', t: 'Regular de QRS estreito, ou TV monomórfica: cardioversão elétrica SINCRONIZADA, 100 J bifásico; se falhar, subir a carga' },
          { on: 0, g: 'joule', t: 'TV polimórfica: desfibrilação NÃO sincronizada, carga máxima do aparelho' },
          { on: 1, t: 'Conferir o sincronismo antes de cada choque; ECG de 12 derivações após reverter' },
          ENOXA(0, 'na FA ou flutter, assim que possível e sem sangramento') ]),
        evitar: ['Não atrasar o choque por causa da anticoagulação.', 'Não dar adenosina em ritmo irregular com QRS largo ou em TV polimórfica.', 'Hipotensão: usar a menor dose de sedativo; etomidato é alternativa.'],
        conferir: ['O seu manual começa com 50 a 100 J no flutter e na TSV. Usei as cargas da AHA 2025: 200 J na FA e no flutter, 100 J nas regulares.', 'As cargas valem para aparelho bifásico. Qual é o do seu serviço?'], fontes: ['CARDPR', 'AHA25'] },
      { id: 'fa', nome: 'FA ou flutter estável', cid: 'I48', sin: 'fa fibrilacao atrial flutter alta resposta ventricular controle de frequencia', quando: 'Irregular (ou flutter), QRS estreito, sem instabilidade.',
        rx: [ MONITOR, { on: 1, t: 'ECG de 12 derivações, potássio, magnésio, creatinina, hemograma e TSH; ecocardiograma' },
          { on: 1, g: 'fc', t: 'Sem IC: metoprolol 1 mg/mL – 5 mL (5 mg) EV em 2 a 5 min; repetir a cada 5 min até 15 mg, alvo de FC < 110' },
          { on: 0, g: 'fc', t: 'Sem IC e com broncoespasmo: verapamil 2,5 mg/mL – 2 mL (5 mg) EV em 2 a 3 min; repetir 1 vez após 15 min' },
          { on: 0, g: 'fc', t: 'Com IC: deslanosídeo 0,2 mg/mL – 2 mL (0,4 mg) EV lento' },
          { on: 0, g: 'fc', t: 'Com IC e sem resposta: amiodarona 50 mg/mL – 3 mL (150 mg) + SG 5% 100 mL, EV em 10 min' },
          ENOXA(0, 'se não anticoagulado e sem sangramento'),
          { on: 0, t: 'Controle do ritmo, início há menos de 24 h: amiodarona 300 mg (6 mL) + SG 5% 250 mL, EV em 30 a 60 min' },
          AMIO_MANUT ],
        evitar: ['Betabloqueador e verapamil: não usar com congestão, FE reduzida, hipotensão ou pré-excitação. Nunca os dois por via venosa.', 'Tratar o gatilho: infecção, sangramento, TEP, tireotoxicose, álcool.', 'Início incerto ou acima do limite: só controlar a FC; cardioverter após 3 semanas de anticoagulação ou eco transesofágico.', 'Após cardioverter, manter anticoagulação por pelo menos 4 semanas.'],
        conferir: ['O seu manual usa o limite de 48 h para cardioverter. A diretriz europeia de 2024 baixou para 24 h. Adotei 24 h. Confirme.', 'Amiodarona também pode reverter o ritmo: risco de embolia se o paciente não estiver anticoagulado.', 'Enoxaparina: ClCr de 15 a 29, 1 mg/kg a cada 24 h; abaixo de 15, heparina não fracionada.'], fontes: ['CARDPR', 'FA23'] },
      { id: 'tsv', nome: 'TSV regular', cid: 'I47.1', sin: 'tsv tpsv taquicardia supraventricular paroxistica reentrada nodal adenosina manobra vagal', quando: 'Regular, QRS estreito, sem onda P sinusal, estável.',
        rx: [ MONITOR, { on: 1, t: 'Manobra de Valsalva modificada: soprar por 15 s semissentado; depois deitar e elevar as pernas a 45 graus por 15 s' },
          { on: 1, t: 'Se não reverter: adenosina 3 mg/mL – 2 mL (6 mg) EV em bolus rápido, veia antecubital, seguida de SF 0,9% 20 mL em bolus e braço elevado' },
          { on: 1, t: 'Se não reverter em 1 a 2 min: adenosina 3 mg/mL – 4 mL (12 mg) EV em bolus rápido, com o mesmo flush' },
          { on: 0, t: 'Sem resposta e sem IC: metoprolol 1 mg/mL – 5 mL (5 mg) EV em 2 a 5 min, até 15 mg' },
          { on: 1, t: 'Registrar ECG contínuo durante a adenosina; ECG de 12 derivações após reverter' } ],
        evitar: ['Avisar antes: a adenosina dá mal-estar e sensação de morte por alguns segundos.', 'Asma em crise: evitar adenosina.', 'Desfibrilador ao lado: pode surgir FA rápida, com risco se houver pré-excitação.', 'Falhou: rever se é flutter 2:1 (FC perto de 150) ou taquicardia sinusal.'],
        conferir: ['Dipiridamol, carbamazepina, transplante cardíaco ou acesso central: começar com 3 mg.'], fontes: ['CARDPR', 'AHA25'] },
      { id: 'tv', nome: 'TV com pulso, estável', cid: 'I47.2', sin: 'tv taquicardia ventricular qrs largo amiodarona lidocaina', quando: 'Regular, QRS ≥ 120 ms, sem instabilidade.',
        rx: [ MONITOR, { on: 1, t: 'Desfibrilador com pás instaladas; ECG de 12 derivações, potássio, magnésio e troponina' },
          { on: 1, g: 'aa', t: 'Amiodarona 50 mg/mL – 3 mL (150 mg) + SG 5% 100 mL, EV em 10 min; pode repetir' },
          { on: 0, g: 'aa', t: p => `Lidocaína 2% sem vasoconstritor (20 mg/mL) – ${kg(p, 0.05)} mL (1 mg/kg) EV em 2 a 3 min` },
          AMIO_MANUT, { on: 0, t: 'Sulfato de magnésio 50% – 4 mL (2 g) + SF 0,9% 100 mL, EV em 15 min, se magnésio baixo ou QT longo' },
          { on: 1, t: 'Internar em UTI ou unidade coronariana; ecocardiograma e investigação de isquemia' } ],
        evitar: ['Piorou ou não reverteu: cardioversão sincronizada, 100 J.', 'Não usar verapamil em taquicardia de QRS largo.'],
        conferir: ['No texto do seu manual, a lidocaína aparece como 1 mg/kg em 30 minutos. A dose de ataque é feita em 2 a 3 minutos. Confira no original.'], fontes: ['CARDPR', 'AHA25'] },
      { id: 'torsades', nome: 'Torsades / QT longo', cid: 'I47.2', sin: 'torsades de pointes qt longo polimorfica magnesio haloperidol', quando: 'TV polimórfica com QT longo, em salvas ou recorrente.',
        rx: [ MONITOR, { on: 1, t: 'Se sustentada ou sem pulso: desfibrilação NÃO sincronizada, carga máxima' },
          { on: 1, t: 'Sulfato de magnésio 50% – 4 mL (2 g) + SF 0,9% 100 mL, EV em 10 a 15 min; repetir se recorrer' },
          { on: 1, t: 'Suspender drogas que prolongam o QT (haloperidol, ondansetrona, macrolídeo, quinolona, metadona)' },
          { on: 1, t: 'Repor potássio, com alvo de 4,5 a 5,0 mEq/L' },
          { on: 0, t: 'Recorrente com bradicardia: marca-passo para FC de 90 a 110' } ],
        evitar: ['Não usar amiodarona: prolonga o QT.'], conferir: ['QT normal com TV polimórfica sugere isquemia aguda: tratar como SCA.'], fontes: ['CARDPR', 'AHA25', 'PRAT'] },
      { id: 'fa-wpw', nome: 'FA com pré-excitação', cid: 'I45.6', sin: 'wpw wolff parkinson white pre-excitacao via acessoria', quando: 'Irregular, QRS largo e variável, FC muitas vezes > 200.',
        rx: [ MONITOR, { on: 1, t: 'Desfibrilador com pás instaladas; chamar a cardiologia' } ].concat(SEDA, [
          { on: 1, t: 'Cardioversão elétrica SINCRONIZADA, 200 J bifásico: imediata se instável; se estável, é a opção mais segura no PS' },
          ENOXA(0, 'assim que possível, sem sangramento') ]),
        evitar: ['NÃO usar adenosina, betabloqueador, verapamil, diltiazem, digital nem amiodarona EV: podem levar a fibrilação ventricular.', 'Após reverter: internar e encaminhar para ablação.'],
        conferir: ['O seu manual não cita a amiodarona entre as proibidas. A diretriz americana de 2023 a inclui.'], fontes: ['CARDPR', 'FA23'] }
    ],
    destino: ['Interna: instabilidade, TV, torsades, pré-excitação, IC, isquemia ou FC não controlada.', 'Alta possível: TSV revertida, ou FA com FC controlada e anticoagulação decidida, sem gatilho grave, com retorno marcado.'],
    alta: ['fa-ambulatorial'], altaFalta: '', veja: [['ps-eletrolitos--k-baixo', 'Hipocalemia'], ['ps-dor-toracica--sem-supra', 'SCA sem supra']] },

  { id: 'ps-bradiarritmia', ic: '🐢', nome: 'Bradiarritmias', cid: 'R00.1',
    sin: 'bradicardia bradiarritmia bav bavt bloqueio atrioventricular mobitz wenckebach marca-passo marcapasso atropina',
    gravidade: ['FC < 50 com hipotensão, rebaixamento, dor anginosa, síncope ou congestão.', 'Mobitz II, BAV avançado ou BAV total, mesmo com PA normal.', 'Pausas longas ou escape de QRS largo.'],
    primeiros: ['Monitor, acesso venoso e ECG de 12 derivações (pesquisar infarto inferior).', 'Potássio na hora: hipercalemia é causa reversível comum.', 'Listar drogas: betabloqueador, verapamil, diltiazem, digoxina, amiodarona, propafenona, lítio.', 'Pás do marca-passo transcutâneo já posicionadas se o bloqueio for avançado.'],
    cenarios: [
      { id: 'instavel', nome: 'Instável', cid: 'R00.1', sin: 'atropina marca-passo transcutaneo dopamina adrenalina', quando: 'Bradicardia causando má perfusão.',
        rx: [ MONITOR,
          { on: 1, t: 'Atropina 0,25 mg/mL – 4 ampolas de 1 mL (1 mg) EV em bolus; repetir a cada 3 a 5 min, máximo 3 mg' },
          { on: 1, t: 'Marca-passo transcutâneo se não responder: FC 70, subir a corrente até capturar e deixar 10% acima; confirmar pulso' },
          { on: 1, t: 'Analgesia para o marca-passo: fentanila 50 mcg/mL – 0,5 a 1 mL EV lento, conforme a PA' },
          { on: 0, g: 'dva', t: 'Adrenalina 1 mg + SF 0,9% 100 mL (10 mcg/mL), EV em bomba a 12 mL/h (2 mcg/min), até 60 mL/h (10 mcg/min)' },
          { on: 0, g: 'dva', t: p => `Dopamina 250 mg (5 ampolas de 50 mg/10 mL) + SG 5% 200 mL (1 mg/mL), EV em bomba a ${kg(p, 0.3)} mL/h (5 mcg/kg/min), até 20 mcg/kg/min` },
          { on: 0, t: 'Gluconato de cálcio 10% – 30 mL + SF 0,9% 100 mL, EV em 5 a 10 min, se hipercalemia provável' },
          { on: 1, t: 'Acionar cardiologia para marca-passo transvenoso e UTI' } ],
        evitar: ['Em Mobitz II e BAV total, a atropina costuma falhar: não atrasar o marca-passo.', 'Captura no monitor não basta: palpar o pulso.', 'Transplante cardíaco: a atropina pode não agir.'],
        conferir: ['A ampola de atropina mais comum é de 0,25 mg. Há também de 0,5 mg. Confira o frasco.', 'A parte do fluxograma do paciente instável estava em figura no seu PDF; usei a AHA 2025.'], fontes: ['AHA25', 'CARDPR'] },
      { id: 'estavel', nome: 'Estável', cid: 'I44.3', sin: 'bradicardia assintomatica bav primeiro grau', quando: 'FC baixa com boa perfusão.',
        rx: [ MONITOR, { on: 1, t: 'ECG de 12 derivações, potássio, magnésio, cálcio, creatinina, troponina se dor e TSH' },
          { on: 1, t: 'Suspender drogas que baixam a FC' }, { on: 0, t: 'Pás do marca-passo transcutâneo posicionadas em espera (Mobitz II, BAV avançado ou total)' },
          { on: 0, t: 'Nível de digoxina, se em uso' } ],
        evitar: ['BAV de 1º grau, Mobitz I e bradicardia sinusal sem sintomas: em geral, só observar.', 'Mobitz II, BAV avançado ou total: internar monitorizado e chamar o especialista.'],
        conferir: ['BAV: 1º grau, PR > 0,20 s; Mobitz I, PR aumenta até bloquear; Mobitz II, PR fixo e bloqueio súbito; 2:1, duas P para cada QRS; avançado, três ou mais; total, P e QRS independentes.'], fontes: ['CARDPR', 'AHA25'] }
    ],
    destino: ['UTI: instabilidade, marca-passo, Mobitz II, BAV avançado ou total, intoxicação.', 'Alta possível: assintomático, sem bloqueio avançado, causa corrigida.'],
    alta: [], altaFalta: '', veja: [['ps-eletrolitos--k-alto', 'Hipercalemia'], ['ps-dor-toracica', 'Dor torácica']] },

  { id: 'ps-pa', ic: '🩺', nome: 'PA muito elevada', cid: 'I10',
    sin: 'pressao alta crise hipertensiva emergencia hipertensiva urgencia hipertensiva pico hipertensivo encefalopatia',
    gravidade: ['PA ≥ 180 x 120 COM lesão aguda de órgão-alvo: é emergência.', 'Confusão, convulsão, déficit focal, baixa visão ou papiledema.', 'Dor torácica, dor dorsal súbita ou edema agudo de pulmão.', 'Gestante ou puérpera com PA ≥ 160 x 110.'],
    primeiros: ['Repetir a medida nos dois braços, manguito certo, após repouso e analgesia.', 'O que define a conduta é a lesão de órgão-alvo, e não o número.', 'Exame neurológico, pulsos, ausculta e fundo de olho.', 'ECG, creatinina, potássio, urina e troponina se houver sintoma.'],
    cenarios: [
      { id: 'sem-lesao', nome: 'Sem lesão de órgão-alvo', cid: 'I10', sin: 'urgencia hipertensiva pseudocrise captopril clonidina', quando: 'PA muito alta, paciente bem ou com sintoma inespecífico.',
        rx: [ { on: 1, t: 'Repouso em ambiente calmo por 30 min e nova medida da PA' },
          Object.assign({}, { on: 0, t: 'Dipirona 500 mg/mL – 2 mL (1 g) + 18 mL de água destilada, EV lento, se dor' }),
          { on: 0, g: 'vo', t: 'Se persistir: captopril 25 mg – 1 comprimido VO; reavaliar em 30 a 60 min' },
          { on: 0, g: 'vo', t: 'Se persistir: clonidina 0,1 mg – 1 comprimido VO; reavaliar em 60 min' },
          { on: 1, t: 'Retomar ou ajustar o anti-hipertensivo de uso; reavaliação ambulatorial em até 7 dias' } ],
        evitar: ['Não usar medicação venosa nem nifedipina de ação rápida.', 'Não é preciso normalizar a PA antes da alta.', 'Captopril: evitar em gestante, hipercalemia ou angioedema prévio.'],
        conferir: ['O seu manual ainda usa “urgência hipertensiva”, com controle em 24 a 48 h. A diretriz brasileira de 2025 abandonou o termo e orienta retorno em 1 a 7 dias, com meta inicial abaixo de 160 x 100.'], fontes: ['DBHA25', 'CARDPR'] },
      { id: 'encefalopatia', nome: 'Encefalopatia hipertensiva', cid: 'I67.4', sin: 'encefalopatia hipertensiva press nitroprussiato papiledema', quando: 'Confusão, cefaleia, vômitos ou convulsão com PA muito alta, sem outra causa.',
        rx: [ MONITOR, { on: 1, t: 'Tomografia de crânio sem contraste antes de atribuir o quadro à PA' },
          NIPRIDE(1, 'e titular a cada 5 min; reduzir no máximo 25% da PAM na primeira hora'),
          { on: 1, t: 'Depois: 160 x 100 a 110 mmHg em 2 a 6 h; normalizar em 24 a 48 h' },
          { on: 1, t: 'PA a cada 5 min no início; de preferência invasiva; vaga de UTI' },
          { on: 0, t: 'Se convulsão: diazepam 5 mg/mL – 2 mL (10 mg) EV lento' } ],
        evitar: ['Queda brusca causa isquemia cerebral, cardíaca e renal.', 'Déficit focal isolado sugere AVC, que tem outro alvo de PA.'],
        conferir: ['O nitroprussiato pode elevar a pressão intracraniana. Há outra opção no seu serviço?'], fontes: ['DBHA25', 'CARDPR', 'NEURO'] },
      { id: 'alvos', nome: 'Alvo por órgão', cid: 'I10', sin: 'alvo de pressao meta avc disseccao edema agudo sca', quando: 'Emergência com diagnóstico definido: abrir a conduta própria.',
        rx: [ MONITOR, { on: 1, t: 'Vaga de UTI; PA a cada 5 min enquanto titula' },
          NTG(0, '– SCA ou edema agudo de pulmão'), NIPRIDE(0, '– edema agudo hipertensivo sem isquemia, ou dissecção já com betabloqueador') ],
        evitar: ['SCA: PAS < 140, sem descer de 120.', 'Edema agudo de pulmão: redução progressiva, guiada pela resposta.', 'Dissecção: FC < 60 primeiro; depois PAS entre 100 e 120.', 'AVC isquêmico: com trombólise, ≤ 185 x 110 antes e ≤ 180 x 105 depois; sem trombólise, tratar só acima de 220 x 120.', 'Hemorragia intraparenquimatosa: PAS em torno de 140.', 'Gestante: hidralazina ou nifedipino e sulfato de magnésio.'],
        conferir: ['No edema agudo, o seu manual indica PAS < 140 em 1 hora e morfina 2 mg. Mantive a conduta já existente no app, sem morfina de rotina.'], fontes: ['DBHA25', 'CARDPR', 'NEURO'] }
    ],
    destino: ['UTI: toda emergência hipertensiva.', 'Alta possível: sem lesão de órgão-alvo, mesmo com PA ainda elevada, com tratamento e retorno definidos.'],
    alta: ['pico-hipertensivo', 'has-combinacao'], altaFalta: '',
    veja: [['ps-dispneia--edema-agudo', 'Edema agudo de pulmão'], ['ps-dor-toracica--disseccao', 'Dissecção de aorta'], ['ps-avc', 'AVC'], ['ps-convulsao--eclampsia', 'Eclâmpsia']] },

  { id: 'ps-ic-choque', ic: '🫀', nome: 'IC descompensada e choque', cid: 'I50.9',
    sin: 'insuficiencia cardiaca descompensada icc congestao choque cardiogenico dobutamina furosemida perfil quente umido frio hipotensao',
    gravidade: ['PAS < 90 mmHg ou PAM < 65 mmHg.', 'Extremidades frias, enchimento capilar > 3 s, livedo, oligúria ou confusão.', 'Lactato > 2 mmol/L.', 'Dispneia em repouso com SpO₂ < 90%.'],
    primeiros: ['Duas perguntas: está congesto? Está mal perfundido?', 'ECG para excluir infarto e arritmia.', 'Ultrassom à beira do leito: linhas B, função do VE e do VD, derrame pericárdico e veia cava.', 'Lactato, troponina, creatinina, eletrólitos, TGO, TGP e gasometria.', 'Gatilho: isquemia, arritmia, infecção, má adesão, TEP, anti-inflamatório.'],
    cenarios: [
      { id: 'quente-umido', nome: 'Quente e úmido', cid: 'I50.0', sin: 'perfil b congestao furosemida', quando: 'Congesto e bem perfundido.',
        rx: [ MONITOR, { on: 1, t: 'Cabeceira elevada; oxigênio ou VNI se SpO₂ < 90%' },
          { on: 1, g: 'furo', t: 'Não usa diurético: furosemida 10 mg/mL – 4 mL (40 mg) EV' },
          { on: 0, g: 'furo', t: 'Já usa furosemida: dar EV 1 a 2 vezes a dose oral diária total (ex.: 40 mg 2 vezes ao dia = 80 mg EV)' },
          NTG(0, 'se PAS > 110 mmHg e dispneia importante'),
          { on: 1, t: 'Restrição hídrica de 1.000 mL/dia; diurese e peso diários' },
          { on: 1, t: 'Reavaliar em 2 a 6 h; resposta fraca: dobrar a dose' },
          { on: 0, t: 'Resistência: furosemida 200 mg (20 mL) + SF 0,9% 80 mL (2 mg/mL), EV em bomba a 5 mL/h (10 mg/h)' },
          { on: 0, t: 'Resistência: associar hidroclorotiazida 25 mg VO, 1 vez ao dia, vigiando sódio e potássio' } ],
        evitar: ['Meta: cerca de 1 L de diurese em 6 h, ou perda de 1 kg por dia.', 'Manter o betabloqueador de uso, se bem perfundido.', 'Não usar anti-inflamatório.'],
        conferir: ['O seu manual aceita até 2,5 vezes a dose oral e cita morfina 2 a 4 mg. Usei até 2 vezes e não incluí morfina.'], fontes: ['CARDPR', 'ESCIC'] },
      { id: 'frio-umido', nome: 'Frio e úmido, PAS ≥ 90', cid: 'I50.0', sin: 'perfil c baixo debito dobutamina', quando: 'Congesto e mal perfundido, ainda com PAS de 90 mmHg ou mais.',
        rx: [ MONITOR, DOBUTA(1, ''), { on: 1, t: 'Furosemida 10 mg/mL – 2 a 4 mL (20 a 40 mg) EV' },
          NIPRIDE(0, 'somente se PAS > 110 mmHg e com PA a cada 5 min'),
          { on: 1, t: 'Reduzir o betabloqueador pela metade; suspender IECA, BRA ou sacubitril-valsartana' },
          { on: 1, t: 'Lactato de 2/2 a 4/4 h; sonda vesical; vaga de UTI' } ],
        evitar: ['A dobutamina pode baixar a PA e causar arritmia: se PAS < 90, iniciar noradrenalina.', 'Não fazer volume em paciente congesto.'],
        conferir: ['O seu manual inicia dobutamina em 7 mcg/kg/min, até 20. O ACC 2025 trabalha com 2 a 10. Comecei em 2,5.'], fontes: ['CARDPR', 'CHOQUE25'] },
      { id: 'cardiogenico', nome: 'Choque cardiogênico', cid: 'R57.0', sin: 'choque cardiogenico noradrenalina dobutamina infarto', quando: 'PAS < 90 mmHg com má perfusão de causa cardíaca.',
        rx: [ MONITOR, { on: 1, t: 'ECG agora: se infarto, acionar a hemodinâmica imediatamente' },
          NORA(1, 'e titular'), DOBUTA(1, 'após PAM ≥ 65 mmHg'),
          { on: 1, t: 'Oxigênio; intubar se exaustão ou rebaixamento, com vasopressor já correndo' },
          { on: 0, t: 'Furosemida 10 mg/mL – 4 mL (40 mg) EV, se congesto e após recuperar a PA' },
          { on: 1, t: 'Suspender betabloqueador, IECA, BRA e vasodilatador' },
          { on: 1, t: 'Acesso central e PA invasiva; lactato seriado; transferir para centro com hemodinâmica e suporte circulatório' } ],
        evitar: ['Nitrato, nitroprussiato e volume em bolus pioram o quadro.', 'Infarto de VD é exceção: testar SF 0,9% 250 mL e evitar nitrato e diurético.', 'Excluir tamponamento, pneumotórax e TEP com o ultrassom.'],
        conferir: ['O quadro de PAS < 90 estava em figura no seu PDF. As doses são do ACC 2025.', 'Noradrenalina: o cálculo considera ampola com 4 mg de base em 4 mL.'], fontes: ['CHOQUE25', 'CARDPR'] },
      { id: 'indefinido', nome: 'Choque de causa indefinida', cid: 'R57.9', sin: 'choque indiferenciado pocus ultrassom tamponamento hipovolemico distributivo obstrutivo', quando: 'Hipotensão com má perfusão, sem causa clara.',
        rx: [ MONITOR, { on: 1, t: 'Dois acessos calibrosos; ECG; ultrassom à beira do leito; glicemia capilar' },
          { on: 1, t: 'Lactato, gasometria, hemograma, creatinina, eletrólitos, troponina, tipagem, culturas e beta-hCG quando aplicável' },
          { on: 0, t: 'Ringer lactato 250 a 500 mL EV em 15 min, se pulmão seco e veia cava colabável; reavaliar após cada etapa' },
          NORA(1, 'se PAM < 65 mmHg, sem esperar acesso central') ],
        evitar: ['Linhas B, VE ruim e cava cheia: cardiogênico.', 'Pulmão seco, VD dilatado e cava cheia: TEP.', 'Derrame pericárdico e cava cheia: tamponamento; drenar.', 'Murmúrio abolido sem deslizamento pleural: pneumotórax; descomprimir.', 'VE hiperdinâmico e cava vazia: hipovolêmico ou distributivo; procurar sangramento e sepse.'],
        conferir: ['O padrão do ultrassom orienta, mas não fecha o diagnóstico; pode haver choque misto.'], fontes: ['CARDPR', 'CHOQUE25', 'SSC'] }
    ],
    destino: ['UTI: choque, inotrópico, vasopressor ou VNI.', 'Alta possível na IC: sem ortopneia, SpO₂ > 90% em ar ambiente, boa diurese, gatilho tratado e retorno em 7 a 14 dias.'],
    alta: ['icc-alta'], altaFalta: '', veja: [['ps-dispneia--edema-agudo', 'Edema agudo de pulmão'], ['ps-dispneia--tep-choque', 'TEP com choque'], ['ps-taquiarritmia', 'Taquiarritmias']] },

  { id: 'ps-vertigem', ic: '🌀', nome: 'Vertigem aguda', cid: 'R42',
    sin: 'vertigem tontura labirintite vppb neurite vestibular hints nistagmo epley dix-hallpike cerebelar',
    gravidade: ['Não consegue ficar de pé ou andar sem ajuda.', 'Diplopia, disartria, disfagia, dismetria, déficit focal ou rebaixamento.', 'Nistagmo vertical ou que muda de direção.', 'Cefaleia ou cervicalgia súbita, ou surdez súbita.', 'Síncope, dor torácica ou arritmia: não é vertigem.'],
    primeiros: ['Separar: contínua há horas ou dias, em crises espontâneas ou desencadeada por posição.', 'Glicemia, PA, ECG e lista de medicamentos (fenitoína, carbamazepina, álcool, sedativos).', 'Fazer o paciente levantar e andar: é parte do exame.', 'Vertigem contínua COM nistagmo: HINTS. Posicional: Dix-Hallpike.'],
    cenarios: [
      { id: 'vppb', nome: 'Posicional (VPPB)', cid: 'H81.1', sin: 'vppb epley dix-hallpike posicional cristais', quando: 'Crises de menos de 1 min ao mudar de posição, Dix-Hallpike positivo.',
        rx: [ { on: 1, t: 'Manobra de Epley para o lado acometido; repetir se o Dix-Hallpike continuar positivo' },
          { on: 0, t: 'Antes da manobra, se náusea intensa: ondansetrona 2 mg/mL – 2 mL (4 mg) EV lento' } ],
        evitar: ['O tratamento é a manobra. Sedativo vestibular de uso contínuo atrasa a recuperação.', 'Sem indicação de tomografia se o quadro é típico.'],
        conferir: ['HINTS não se aplica à vertigem posicional.'], fontes: ['GRACE3'] },
      { id: 'periferica', nome: 'Contínua: neurite provável', cid: 'H81.2', sin: 'neurite vestibular sindrome vestibular aguda periferica', quando: 'Contínua, com nistagmo horizontal de direção fixa, impulso cefálico alterado, sem desvio vertical do olhar, audição normal e anda sem apoio.',
        rx: [ { on: 1, t: 'Dimenidrinato + piridoxina (DL) – 1 ampola de 10 mL + SF 0,9% 100 mL, EV em 20 min' },
          { on: 0, t: 'Ondansetrona 2 mg/mL – 4 mL (8 mg) EV lento, de 8/8 h, se vômitos' },
          { on: 0, t: 'SF 0,9% 500 mL EV em 1 h, se desidratação' },
          { on: 0, t: 'Prednisona 20 mg – 3 comprimidos (60 mg) VO, 1 vez ao dia, curso curto, se início recente' } ],
        evitar: ['TODOS os sinais devem ser periféricos. Um sinal central basta para tratar como AVC.', 'Sedativo vestibular por no máximo 3 dias; estimular a movimentação.'],
        conferir: ['HINTS só vale com vertigem contínua, nistagmo presente e examinador treinado.', 'Corticoide é opção, com evidência limitada. Quer manter na lista?'], fontes: ['GRACE3', 'CARDPR'] },
      { id: 'central', nome: 'Suspeita central (AVC)', cid: 'I63.9', sin: 'avc cerebelar fossa posterior central ataxia', quando: 'Algum sinal central, ataxia importante ou fator vascular sem explicação periférica.',
        rx: [ MONITOR, { on: 1, t: 'Protocolo de AVC: hora em que foi visto bem, NIHSS e glicemia' },
          { on: 1, t: 'Tomografia sem contraste (afasta sangue) e angiotomografia de crânio e pescoço; ressonância assim que possível' },
          { on: 1, t: 'Dieta zero até avaliar a deglutição' },
          { on: 0, t: 'Ondansetrona 2 mg/mL – 4 mL (8 mg) EV lento, se vômitos' },
          { on: 1, t: 'Avaliação da neurologia; internar' } ],
        evitar: ['Tomografia normal NÃO afasta AVC de fossa posterior.', 'O NIHSS pode ser zero no AVC cerebelar.', 'Rebaixamento ou vômitos progressivos: edema cerebelar; neurocirurgia.'],
        conferir: ['Déficit incapacitante dentro de 4,5 h: avaliar trombólise, mesmo com NIHSS baixo.'], fontes: ['GRACE3', 'NEURO', 'CARDPR'] }
    ],
    destino: ['Interna: qualquer sinal central, não anda sem ajuda ou vômitos incoercíveis.', 'Alta possível: quadro periférico típico, anda, tolera via oral e tem retorno.'],
    alta: ['vertigem', 'neurite-vestibular', 'meniere'], altaFalta: '', veja: [['ps-avc', 'AVC e AIT']] }
  );

  /* Complicações do AVC, acrescentadas à conduta já existente */
  window.QUEIXAS.find(x => x.id === 'ps-avc').cenarios.push(
    { id: 'piora-trombolise', nome: 'Piora na trombólise', cid: 'I61.9', sin: 'transformacao hemorragica sangramento pos trombolise reversao crioprecipitado', quando: 'NIHSS subiu 4 pontos ou mais, Glasgow caiu 2, cefaleia forte, vômitos ou convulsão durante ou após o trombolítico.',
      rx: [ MONITOR, { on: 1, t: 'PARAR a infusão do trombolítico AGORA' }, { on: 1, t: 'Tomografia de crânio sem contraste imediata' },
        { on: 1, t: 'Hemograma, INR, TTPa, fibrinogênio e tipagem' },
        { on: 0, g: 'rev', t: 'Sangramento sintomático: crioprecipitado 10 UI EV em 10 a 30 min; repetir se fibrinogênio < 150 mg/dL' },
        { on: 0, g: 'rev', t: 'Sem crioprecipitado: ácido tranexâmico 1.000 mg + SF 0,9% 100 mL, EV em 10 min' },
        { on: 1, t: 'Neurocirurgia e hematologia; vaga de UTI' } ],
      evitar: ['Petéquias na tomografia, sem piora clínica, não exigem reversão.', 'Hematoma parenquimatoso: sem antiagregante e sem profilaxia química na fase aguda.'],
      conferir: ['Tomografia sem sangue: o seu manual orienta retomar a alteplase. É decisão da neurologia, dentro da janela; não coloquei como item.'], fontes: ['NEURO'] },
    { id: 'angioedema', nome: 'Angioedema na trombólise', cid: 'T78.3', sin: 'angioedema orolingual alteplase ieca lingua inchada', quando: 'Edema de língua ou lábios durante ou após o trombolítico.',
      rx: [ MONITOR, { on: 1, t: 'PARAR a infusão do trombolítico; suspender IECA' },
        { on: 1, t: 'Via aérea: chamar quem tem mais experiência cedo; material de via aérea difícil ao lado' },
        { on: 1, t: 'Metilprednisolona 125 mg EV' }, { on: 1, t: 'Difenidramina 50 mg/mL – 1 mL (50 mg) EV lento' },
        { on: 0, t: 'Se progredir: adrenalina 1 mg/mL – 0,3 mL (0,3 mg) SC' } ],
      evitar: ['Edema de laringe, palato ou assoalho da boca, com avanço em menos de 30 min: alto risco de intubar.'],
      conferir: ['O seu manual inclui ranitidina 50 mg EV, retirada do mercado no Brasil. Não coloquei.', 'Adrenalina eleva a PA: pesar o risco de sangramento.'], fontes: ['NEURO'] },
    { id: 'hic', nome: 'Hipertensão intracraniana', cid: 'G93.2', sin: 'hipertensao intracraniana hic herniacao edema cerebral manitol salina hipertonica anisocoria craniectomia', quando: 'Anisocoria, rebaixamento progressivo, bradicardia com hipertensão ou desvio de linha média.',
      rx: [ MONITOR, { on: 1, t: 'Cabeceira a 30 graus, cabeça centrada; tratar dor, febre e hipóxia' },
        { on: 1, t: 'Neurocirurgia AGORA (craniectomia ou derivação); tomografia de crânio' },
        { on: 1, g: 'osm', t: 'NaCl 3% (SF 0,9% 445 mL + NaCl 20% 55 mL), EV em bomba a 30 a 50 mL/h; alvo de sódio de 145 a 155 mEq/L' },
        { on: 0, g: 'osm', t: p => `Manitol 20% – ${kg(p, 5, 0)} mL (1 g/kg) EV em 20 min; depois ${kg(p, 2.5, 0)} mL (0,5 g/kg) de 6/6 h` },
        { on: 0, t: 'Intubar se Glasgow ≤ 8 ou via aérea em risco; evitar hipotensão na indução' },
        { on: 0, t: 'Sinal de herniação: hiperventilar por pouco tempo, PaCO₂ de 30 a 35 mmHg, como ponte para a cirurgia' },
        { on: 1, t: 'Sódio de 6/6 h; glicemia de 140 a 180 mg/dL' } ],
      evitar: ['Manitol: não usar com hipotensão, hipovolemia ou insuficiência renal anúrica.', 'Não usar corticoide no AVC.', 'AVC extenso de cerebral média, até 60 anos e até 48 h: discutir craniectomia cedo.', 'Não usar soro glicosado nem soluções hipotônicas.'],
      conferir: ['O seu manual sugere propofol a 4 a 6 mg/kg/h na sedação. Acima de 4 mg/kg/h por tempo prolongado há risco de síndrome da infusão. Não coloquei a dose.'], fontes: ['NEURO'] }
  );

  /* Só o que foi revisado perde o aviso de rascunho. Ao mudar uma dose, apague a data do cenário. */
  const REVISADO = '01/01/2027';
  ['ps-taquiarritmia', 'ps-bradiarritmia', 'ps-pa', 'ps-ic-choque', 'ps-vertigem'].forEach(id =>
    window.QUEIXAS.find(x => x.id === id).cenarios.forEach(c => { c.revisado = REVISADO; }));
  window.QUEIXAS.find(x => x.id === 'ps-avc').cenarios.filter(c => ['piora-trombolise', 'angioedema', 'hic'].includes(c.id)).forEach(c => { c.revisado = REVISADO; });
})();
