/* Neurologia, segunda parte: HSA, líquor, vertigem em crises, rebaixamento e morte encefálica.
   Texto próprio. Cenários revisados pelo médico responsável em 01/01/2027 (campo revisado).
   Carregar depois de cardio-neuro.js. Paciente (p): { kg: número ou null } */
(function(){
  const n = (x, c = 1) => x.toLocaleString('pt-BR', { maximumFractionDigits: c, useGrouping: false });
  const kg = (p, f, c = 1, max) => p.kg ? n(Math.min(p.kg * f, max || Infinity), c) : '____';
  const MONITOR = { on: 1, t: 'Monitorização cardíaca contínua, oximetria e PA não invasiva' };
  const NORA = (on, cond) => ({ on, t: p => `Noradrenalina 16 mg (4 ampolas de 4 mg/4 mL) + SG 5% 234 mL (64 mcg/mL), EV em bomba: iniciar a ${kg(p, 0.05 * 60 / 64)} mL/h (0,05 mcg/kg/min) ${cond}` });
  const queixa = id => window.QUEIXAS.find(x => x.id === id);
  const cenario = (q, id) => queixa(q).cenarios.find(c => c.id === id);
  const F = window.QUEIXAS_FONTES;

  F.NEURO = ['Manual Prático de Emergências Neurológicas, Dr. Nalcer Canedo (seu PDF)', 'ok'];
  Object.assign(F, {
    CFM2173: ['Resolução CFM nº 2.173/2017 – critérios de morte encefálica', 'ok'],
    TOX23: ['AHA – Intoxicações graves, 2023', 'res']
  });

  /* ── HSA ── */
  const hsa = cenario('ps-avc', 'hsa');
  hsa.rx.push(
    { on: 1, t: 'Suspender antiagregante e anticoagulante; reverter o anticoagulante' },
    { on: 1, t: 'Compressão pneumática intermitente; heparina profilática só depois de tratar o aneurisma' },
    { on: 1, t: 'Hemograma, coagulograma, sódio, troponina e ECG; angiotomografia arterial de crânio' },
    { on: 0, t: p => `Alto risco de crise ou crise documentada: levetiracetam ${kg(p, 20, 0)} mg (20 mg/kg) EV ou por sonda; depois 1 g de 12/12 h, por até 7 dias` });
  hsa.evitar.push('Não usar ácido tranexâmico de rotina: sem benefício funcional.',
    'Anticonvulsivante não é para todos. Alto risco: aneurisma de cerebral média, Hunt-Hess > 3, hematoma intraparenquimatoso, hidrocefalia ou infarto cortical.',
    'Piora da consciência nas primeiras horas: ressangramento ou hidrocefalia. Repetir a tomografia e chamar a neurocirurgia.');
  hsa.conferir = [ 'O seu manual oferece fenitoína como opção na HSA. A diretriz AHA/ASA 2023 recomenda evitá-la, por pior evolução. Deixei só levetiracetam.',
    'Hunt-Hess: 1 cefaleia mínima; 2 cefaleia moderada a intensa e rigidez de nuca; 3 letargia ou confusão; 4 torpor com déficit focal; 5 coma.',
    'WFNS: 1 Glasgow 15; 2 Glasgow 13-14 sem déficit motor; 3 Glasgow 13-14 com déficit; 4 Glasgow 7-12; 5 Glasgow 3-6.',
    'Fisher modificado: 0 sem sangue; 1 fina sem sangue ventricular; 2 fina com sangue ventricular; 3 espessa sem; 4 espessa com.',
    'Vasoespasmo: entre o 3º e o 14º dia.' ];
  hsa.fontes = ['HSA', 'NEURO', 'PRANCH'];

  queixa('ps-avc').cenarios.push(
    { id: 'hsa-piora', nome: 'HSA: piora tardia', cid: 'I60.9', sin: 'vasoespasmo isquemia cerebral tardia dci hsa milrinona hipertensao induzida', quando: 'HSA com déficit novo por mais de 1 h ou queda de 2 pontos no Glasgow, em geral do 3º ao 14º dia.',
      rx: [ MONITOR, { on: 1, t: 'Glicemia, sódio, gasometria, hemograma e rastreio infeccioso; corrigir o que estiver alterado' },
        { on: 1, t: 'Tomografia de crânio agora (ressangramento, hidrocefalia, infarto) e angiotomografia para vasoespasmo' },
        { on: 1, t: 'Manter nimodipino 60 mg de 4/4 h, euvolemia e normotermia' },
        { on: 1, t: 'Neurocirurgia e neurorradiologia intervencionista; UTI' },
        Object.assign({ g: 'vaso' }, NORA(0, 'e subir a PAS 20 mmHg a cada 30 a 60 min até reverter o déficit; máximo de 200 a 220 mmHg. SÓ com vasoespasmo confirmado e aneurisma tratado')),
        { on: 0, g: 'vaso', t: p => `Milrinona (UTI, protocolo de Montreal): ${kg(p, 0.1)} mg (0,1 mg/kg) EV em bolus lento; depois 20 mg (20 mL) + SF 0,9% 80 mL (0,2 mg/mL), EV em bomba a ${kg(p, 0.225)} mL/h (0,75 mcg/kg/min)` } ],
      evitar: ['Não induzir hipertensão sem vasoespasmo documentado, nem de forma preventiva: piora o desfecho.', 'Aneurisma não tratado: não induzir hipertensão.', 'Escolher uma estratégia; não começar as duas juntas. Com milrinona, noradrenalina só se a PA cair.', 'Sem resposta em 30 min: arteriografia de urgência.'],
      conferir: ['O bolus de milrinona desse protocolo é maior que o usado na IC. Alinhe com a UTI e a neurocirurgia antes de usar.'], fontes: ['NEURO', 'HSA'] });

  /* ── Meningite e líquor ── */
  const men = cenario('ps-cefaleia', 'meningite');
  men.evitar.push('Confusão, convulsão, sinal focal ou rebaixamento sugerem encefalite: associar aciclovir até sair o resultado.');
  men.conferir.push('O seu manual calcula a dexametasona por peso (0,15 mg/kg por dose), o que dá 10 mg para cerca de 67 kg. Mantive a dose fixa de 10 mg.',
    'O seu manual suspende a dexametasona se o agente não for pneumococo, e também usa 50 anos como corte da ampicilina.');
  men.fontes.push('NEURO');
  queixa('ps-cefaleia').cenarios.push(
    { id: 'liquor', nome: 'Líquor: coletar e interpretar', cid: 'R51', sin: 'liquor lcr puncao lombar meningite viral bacteriana herpetica xantocromia', quando: 'Suspeita de meningite, encefalite, ou HSA com tomografia normal.',
      rx: [ { on: 1, t: 'Checar contraindicações antes de puncionar; se houver, tratar primeiro' },
        { on: 1, t: 'Punção lombar com medida da pressão de abertura; glicemia capilar no mesmo momento' },
        { on: 1, t: 'Líquor: celularidade total e diferencial, proteína, glicose, bacterioscopia (Gram) e cultura' },
        { on: 0, t: 'PCR para enterovírus e herpes simples' }, { on: 0, t: 'Pesquisa de BAAR e teste molecular para tuberculose, se suspeita' },
        { on: 0, t: 'Suspeita de HSA: três tubos numerados, com contagem de hemácias no primeiro e no último, e pesquisa de xantocromia' } ],
      evitar: ['Tomografia antes se: rebaixamento, déficit focal, convulsão, papiledema, anisocoria ou imunossupressão.',
        'Não puncionar: infecção de pele no local, instabilidade, INR > 1,4, plaquetas < 50.000 ou anticoagulação plena.',
        'Não puncionar se a tomografia mostrar lesão com efeito de massa, desvio, hidrocefalia obstrutiva ou herniação.',
        'O antibiótico nunca espera pelo líquor.'],
      conferir: ['Bacteriana: > 500 células, proteína > 100, glicose < 40% da sérica.', 'Viral: 5 a 500 células, proteína < 120, glicose normal.', 'Herpética: perfil viral com PCR positivo para herpes simples.', 'HSA: xantocromia, ou hemácias que não caem entre os tubos.',
        'Os valores se sobrepõem: líquor inicial de meningite bacteriana pode parecer viral. Na dúvida, manter o antibiótico.', 'Heparina: dose profilática, esperar 4 a 6 h (não fracionada) ou 12 h (enoxaparina); dose plena, 24 h. AAS não impede. Clopidogrel, 5 a 7 dias. Anticoagulante direto, 3 dias.'], fontes: ['NEURO', 'MENI'] });

  /* ── Vertigem ── */
  queixa('ps-vertigem').gravidade[1] = 'Diplopia, disartria, disfagia, disfonia, dismetria, disestesia, déficit focal ou rebaixamento.';
  const vppb = cenario('ps-vertigem', 'vppb');
  vppb.conferir.push('Epley: sentado, cabeça a 45 graus para o lado afetado; deitar com a cabeça pendente; girar 90 graus para o outro lado; girar mais 90 graus com o corpo de lado; sentar. Esperar 30 s em cada posição.');
  vppb.fontes.push('NEURO');
  const neurite = cenario('ps-vertigem', 'periferica');
  neurite.rx.splice(1, 0, { on: 0, t: 'Meclizina 25 mg – 1 comprimido VO, de 8/8 h, por até 3 dias, se tolerar via oral' });
  neurite.evitar.push('Atenção: no impulso cefálico, o teste NORMAL em vertigem contínua é o que sugere AVC.', 'Hipoacusia nova junto com a vertigem sugere isquemia da cerebelar anterior inferior.');
  neurite.conferir.push('O seu manual também cita clonazepam e diazepam em dose baixa. Não incluí: atrasam a compensação e aumentam quedas.');
  neurite.fontes.push('NEURO');
  queixa('ps-vertigem').cenarios.splice(2, 0,
    { id: 'episodica', nome: 'Em crises: Menière ou migrânea', cid: 'H81.0', sin: 'meniere migranea vestibular zumbido episodica recorrente', quando: 'Crises espontâneas de minutos a horas, já repetidas, com exame neurológico normal.',
      rx: [ { on: 1, t: 'Dimenidrinato + piridoxina (DL) – 1 ampola de 10 mL + SF 0,9% 100 mL, EV em 20 min' },
        { on: 0, t: 'Ondansetrona 2 mg/mL – 4 mL (8 mg) EV lento, se vômitos' },
        { on: 0, t: 'Com cefaleia de padrão migranoso: dipirona 500 mg/mL – 2 mL (1 g) + 18 mL de água destilada, EV lento' } ],
      evitar: ['Menière: crises de 20 min a 12 h, com zumbido, plenitude e perda auditiva flutuante.', 'Migrânea vestibular: minutos a dias, com história de enxaqueca.', 'Primeira crise em pessoa com risco vascular: pensar em AIT de fossa posterior.'],
      conferir: ['A betaistina previne crises, com benefício incerto; não trata a crise. Encaminhar ao otorrino.'], fontes: ['NEURO', 'GRACE3'] });

  /* ── Hipertensão intracraniana ── */
  const hic = cenario('ps-avc', 'hic');
  hic.evitar.push('Terapia osmótica é ponte: o seu manual limita a 24 h. O tratamento é resolver a causa.', 'Corticoide só em tumor ou em neuroinfecção específica.');
  hic.conferir.push('Alvo de pressão de perfusão cerebral acima de 60 mmHg; manter PAM de pelo menos 65 mmHg, e mais alta no hipertenso crônico.',
    'Bainha do nervo óptico no ultrassom, 3 mm atrás do globo: < 5 mm, normal; 5 a 6, duvidosa; > 6, sugere pressão elevada.',
    'O seu manual traz PaCO₂ de 30 a 35 em uma página e de 26 a 30 em outra. Mantive 30 a 35: abaixo disso há risco de isquemia.');

  window.QUEIXAS.push(
  { id: 'ps-coma', ic: '😶', nome: 'Rebaixamento e coma', cid: 'R40.2',
    sin: 'coma rebaixamento do nivel de consciencia inconsciente torpor sonolencia nao acorda glasgow intoxicacao naloxona',
    gravidade: ['Glasgow ≤ 8, vômitos ou via aérea desprotegida.', 'Anisocoria, pupila fixa ou postura de descerebração.', 'FR < 10, SpO₂ < 90% ou padrão respiratório irregular.', 'Febre com rigidez de nuca ou petéquias.', 'Trauma, anticoagulante ou início súbito.'],
    primeiros: ['Via aérea, oxigênio, acesso e GLICEMIA CAPILAR.', 'Como começou: súbito, gradual ou flutuante? Trauma, febre, cefaleia, remédios, drogas?', 'Glasgow, pupilas, olhar, resposta à dor nos quatro membros e nuca.', 'Procurar cartela, seringa, adesivo de opioide e sinais de trauma.', 'Tomografia de crânio sem contraste, cedo.'],
    cenarios: [
      { id: 'inicial', nome: 'Causa indefinida', cid: 'R40.2', sin: 'coma indiferenciado toxico metabolico', quando: 'Rebaixamento sem causa clara na chegada.',
        rx: [ MONITOR, { on: 1, t: 'Glicemia capilar agora' },
          { on: 0, t: 'Tiamina 300 mg EV, se etilista ou desnutrido, sem atrasar a glicose' },
          { on: 0, t: 'Glicose 50% – 50 mL (25 g) EV, se glicemia < 70 mg/dL; repetir a glicemia em 15 min' },
          { on: 1, t: 'Oxigênio se SpO₂ < 94%; cabeceira a 30 graus, se não houver choque' },
          { on: 0, t: 'Intubar se não protege a via aérea, insuficiência respiratória ou instabilidade, e a causa não reverte logo' },
          { on: 1, t: 'Tomografia de crânio sem contraste' },
          { on: 1, t: 'Hemograma, sódio, potássio, cálcio, magnésio, ureia, creatinina, TGO, TGP, coagulograma, lactato, gasometria e beta-hCG quando aplicável; ECG' },
          { on: 0, t: 'Rastreio toxicológico e nível sérico de medicamentos em uso' } ],
        evitar: ['Não usar flumazenil como teste: pode causar convulsão.', 'Glasgow ≤ 8 isolado não obriga a intubar se a causa reverte em minutos (glicose, opioide, pós-ictal).', 'Exame assimétrico sugere lesão estrutural; simétrico com pupilas reagentes sugere causa tóxica ou metabólica.', 'Anotar o exame neurológico antes de sedar.'],
        conferir: ['Olhar desviado: no AVC, para o lado da lesão; na crise, para o lado oposto ao foco.', 'Pupilas puntiformes: opioide ou ponte. Midríase fixa de um lado: herniação.'], fontes: ['NEURO', 'TOX23'] },
      { id: 'opioide', nome: 'Suspeita de opioide', cid: 'T40.2', sin: 'opioide morfina metadona fentanil heroina naloxona miose bradipneia', quando: 'Rebaixamento com FR baixa, com ou sem miose.',
        rx: [ { on: 1, t: 'Ventilar com bolsa-válvula-máscara e oxigênio ANTES do antídoto' }, MONITOR,
          { on: 1, g: 'nal', t: 'Naloxona 0,4 mg/mL – 1 mL + 9 mL de SF 0,9% (0,04 mg/mL): 1 a 2 mL EV a cada 2 a 3 min, até FR ≥ 12' },
          { on: 0, g: 'nal', t: 'Parada respiratória: naloxona 0,4 mg/mL – 1 mL (0,4 mg) EV ou IM; repetir a cada 2 a 3 min, até 2 mg, e reavaliar o diagnóstico' },
          { on: 0, t: 'Recorrência: bomba com dois terços da dose que acordou o paciente, por hora' },
          { on: 1, t: 'Observar após a última dose: a naloxona dura menos que muitos opioides' } ],
        evitar: ['O alvo é respirar bem, e não acordar por completo: dose alta provoca abstinência e agitação.', 'Metadona, adesivo ou liberação lenta: internar.', 'Sem resposta: procurar outra causa.'],
        conferir: ['Intoxicação pode ter sido intencional: perguntar e pedir avaliação de saúde mental quando acordar. Orientação: Ciatox 0800 722 6001.'], fontes: ['TOX23', 'NEURO'] },
      { id: 'tc-normal', nome: 'Tomografia normal', cid: 'R40.2', sin: 'coma tomografia normal status nao convulsivo encefalite oclusao basilar', quando: 'Continua rebaixado, com glicemia corrigida e tomografia sem causa.',
        rx: [ MONITOR, { on: 1, t: 'Angiotomografia arterial e venosa de crânio e pescoço (oclusão de basilar, trombose venosa)' },
          { on: 1, t: 'Eletroencefalograma, se disponível (estado de mal não convulsivo)' },
          { on: 1, t: 'Punção lombar, se não houver contraindicação' },
          { on: 0, t: 'Febre ou suspeita de infecção: dexametasona 10 mg EV e, em seguida, ceftriaxona 2 g EV, sem esperar o líquor' },
          { on: 0, t: p => `Suspeita de encefalite: aciclovir ${kg(p, 10, 0)} mg (10 mg/kg) EV + SF 0,9% 250 mL, em 1 h, de 8/8 h` },
          { on: 1, t: 'Amônia, TSH e cortisol conforme o contexto; internar em UTI' } ],
        evitar: ['Oclusão de basilar pode ter tomografia normal e é tratável: não atrasar a angiotomografia.', 'Cativeiro imita coma: pedir para piscar e olhar para cima e para baixo.', 'Catatonia também imita coma.'],
        conferir: ['Prognóstico após parada cardíaca: não concluir antes de 72 h, sem sedação e com temperatura normal.'], fontes: ['NEURO'] }
    ],
    destino: ['UTI: via aérea em risco, causa estrutural, infecção, estado de mal ou causa indefinida.', 'Alta só com causa resolvida, de volta ao basal e após observação adequada.'],
    alta: [], altaFalta: '', veja: [['ps-glicemia--hipo', 'Hipoglicemia grave'], ['ps-avc--hic', 'Hipertensão intracraniana'], ['ps-cefaleia--meningite', 'Meningite'], ['ps-convulsao', 'Convulsão'], ['calc-iot', 'Doses para intubação']] },

  { id: 'ps-me', ic: '📋', nome: 'Morte encefálica: protocolo', cid: 'G93.8',
    sin: 'morte encefalica protocolo me teste de apneia doacao de orgaos cfm 2173 coma nao perceptivo',
    gravidade: ['Qualquer reflexo de tronco ou movimento respiratório: NÃO é morte encefálica; interromper o protocolo.', 'Hipotensão, hipoxemia ou arritmia no teste de apneia: interromper e reconectar.'],
    primeiros: ['Coma não perceptivo, sem reatividade supraespinhal e em apneia.', 'Causa conhecida, irreversível e capaz de provocar o quadro.', 'Comunicar a família sobre a abertura e notificar a central de transplantes: a notificação é obrigatória.', 'São necessários: dois exames clínicos, um teste de apneia e um exame complementar.'],
    cenarios: [
      { id: 'abertura', nome: 'Pré-requisitos', cid: 'G93.8', sin: 'abertura protocolo sedacao meia-vida', quando: 'Antes do primeiro exame clínico.',
        rx: [ { on: 1, t: 'Causa documentada por imagem ou história; observação de pelo menos 6 h (24 h se encefalopatia hipóxico-isquêmica)' },
          { on: 1, t: 'Temperatura > 35 °C, SpO₂ > 94% e PAS ≥ 100 mmHg ou PAM ≥ 65 mmHg' },
          { on: 1, t: 'Suspender sedativos e bloqueadores e esperar 4 a 5 meias-vidas' },
          { on: 1, t: 'Sódio, potássio, glicemia, gasometria, função renal e hepática; corrigir distúrbios graves' },
          { on: 1, t: 'Comunicar a família e notificar a central de transplantes' } ],
        evitar: ['Não abrir o protocolo com hipotermia, choque, distúrbio metabólico grave ou efeito de sedativo.'],
        conferir: ['Espera mínima com função renal e hepática normais: midazolam, propofol e fentanila, 10 h; cetamina, 12,5 h; etomidato, 15 h; tiopental, 60 h; rocurônio, 5 h; succinilcolina, 50 min.', 'Insuficiência renal ou hepática, hipotermia terapêutica ou suspeita de superdose: esperar mais de 5 meias-vidas e preferir exame de fluxo ao eletroencefalograma.'], fontes: ['CFM2173', 'NEURO'] },
      { id: 'exame', nome: 'Exames clínicos', cid: 'G93.8', sin: 'exame clinico reflexos de tronco pupilar corneopalpebral oculocefalico vestibulo-ocular tosse', quando: 'Pré-requisitos cumpridos. Repetir por outro médico capacitado.',
        rx: [ { on: 1, t: 'Glasgow 3, sem resposta à dor supraorbitária e no leito ungueal' }, { on: 1, t: 'Pupilas fixas, sem reação à luz intensa' },
          { on: 1, t: 'Reflexo corneopalpebral ausente dos dois lados' }, { on: 1, t: 'Reflexo oculocefálico ausente (não testar se houver suspeita de lesão cervical)' },
          { on: 1, t: 'Reflexo vestíbulo-ocular ausente: otoscopia antes; cabeceira a 30 graus; 50 a 100 mL de água fria; observar 1 min; 3 min entre os lados' },
          { on: 1, t: 'Reflexo de tosse ausente à aspiração traqueal' },
          { on: 1, t: 'Segundo exame por outro médico, após no mínimo 1 h (acima de 2 anos de idade)' } ],
        evitar: ['Nenhum dos dois médicos pode ser da equipe de transplante.', 'Reflexos medulares (flexão tripla, sinal de Lázaro, movimento dos dedos) não invalidam o diagnóstico. Explicar à família.'],
        conferir: ['Capacitação exigida de cada médico: 1 ano de experiência com pacientes em coma E 10 determinações acompanhadas ou realizadas, ou curso de capacitação.', 'Um dos dois deve ser especialista em medicina intensiva, neurologia, neurocirurgia ou medicina de emergência; na falta, outro médico capacitado.', 'Intervalo em crianças: 7 dias a 2 meses incompletos, 24 h; 2 a 24 meses incompletos, 12 h.'], fontes: ['CFM2173', 'NEURO'] },
      { id: 'apneia', nome: 'Teste de apneia', cid: 'G93.8', sin: 'teste de apneia paco2 55 gasometria', quando: 'Uma única vez, junto do primeiro ou do segundo exame.',
        rx: [ { on: 1, t: 'Ventilar com FiO₂ de 100% por 10 min; alvo de PaO₂ ≥ 200 e PaCO₂ de 35 a 45 mmHg' }, { on: 1, t: 'Gasometria arterial inicial' },
          { on: 1, t: 'Desconectar o ventilador e manter oxigênio a 6 L/min por cateter traqueal na altura da carina' },
          { on: 1, t: 'Observar tórax e abdome por 8 a 10 min' }, { on: 1, t: 'Gasometria arterial final e reconectar o ventilador' } ],
        evitar: ['Interromper se PAS < 100 mmHg, PAM < 65 mmHg, hipoxemia significativa ou arritmia; colher a gasometria antes de reconectar.'],
        conferir: ['Confirma apneia: PaCO₂ final > 55 mmHg sem movimento respiratório.', 'Inconclusivo: PaCO₂ ≤ 55 sem movimento. Repetir o teste após estabilizar.', 'Qualquer movimento respiratório, mesmo fraco: NÃO há apneia.'], fontes: ['CFM2173', 'NEURO'] },
      { id: 'conclusao', nome: 'Exame complementar e cuidados', cid: 'G93.8', sin: 'exame complementar doppler transcraniano eletroencefalograma manutencao doador', quando: 'Exames clínicos e teste de apneia compatíveis.',
        rx: [ { on: 1, t: 'Um exame complementar: Doppler transcraniano, eletroencefalograma, angiografia ou cintilografia, com laudo de especialista' },
          { on: 1, t: 'Manter temperatura > 35 °C, PAM ≥ 65 mmHg, ventilação protetora e eletrólitos corrigidos' },
          NORA(0, 'para PAM ≥ 65 mmHg'), { on: 1, t: 'Preencher o Termo de Declaração de Morte Encefálica, assinado pelos médicos' },
          { on: 1, t: 'Informar a família; a conversa sobre doação é da equipe treinada' } ],
        evitar: ['O suporte completo continua até a definição sobre a doação.', 'Poliúria com sódio subindo: pensar em diabetes insípido.'],
        conferir: ['A hora do óbito é a da conclusão do último procedimento do protocolo.', 'Causa externa ou suspeita: o atestado de óbito é do IML.'], fontes: ['CFM2173', 'NEURO'] }
    ],
    destino: ['UTI durante todo o protocolo.', 'Se algum critério não se confirma: tratar como coma e reavaliar.'],
    alta: [], altaFalta: '', veja: [['ps-coma', 'Rebaixamento e coma']] }
  );

  /* Só o que foi revisado perde o aviso de rascunho. Ao mudar uma dose, apague a data do cenário. */
  [hsa, men, vppb, neurite, hic, cenario('ps-avc', 'hsa-piora'), cenario('ps-cefaleia', 'liquor'), cenario('ps-vertigem', 'episodica')]
    .concat(queixa('ps-coma').cenarios, queixa('ps-me').cenarios).forEach(c => { c.revisado = '01/01/2027'; });
})();
