/* Calculadoras de escores do Plantão Descomplicado.
   Para incluir um escore novo, acrescente um objeto em ESCORES:
   - grupos: perguntas de uma escolha (todas obrigatórias, salvo opcional: true)
   - restante: true mostra o botão que marca como 0 os grupos sem resposta
   - itens:  critérios de marcar (não marcado = ausente)
   - calcular(v): recebe as respostas e devolve { pontos, faixa, nivel, linhas }
     nivel: 'baixo' | 'medio' | 'alto' | 'neutro' */
(function(raiz){
  const br = n => String(n).replace('.', ',').replace('-', '−');
  const soma = (e, v) => (e.itens || []).reduce((t, i) => t + (v[i.id] ? i.p : 0), 0);

  const ESCORES = [
    {
      id: 'escore-heart', nome: 'HEART', ic: '💔', max: 10,
      sub: 'Dor torácica: risco de evento em 6 semanas',
      sin: 'dor toracica dor no peito sca sindrome coronariana aguda infarto iam angina troponina',
      aviso: 'Não use com supra de ST, instabilidade hemodinâmica ou diagnóstico que já exija internação.',
      grupos: [
        { id: 'h', nome: 'História', op: [
          { p: 0, t: 'Pouco suspeita', d: 'Predomínio de características atípicas' },
          { p: 1, t: 'Moderadamente suspeita', d: 'Mistura de características típicas e atípicas' },
          { p: 2, t: 'Altamente suspeita', d: 'Predomínio de características típicas de isquemia' } ] },
        { id: 'e', nome: 'ECG', op: [
          { p: 0, t: 'Normal' },
          { p: 1, t: 'Alteração inespecífica da repolarização', d: 'Inclui bloqueio de ramo esquerdo, HVE e efeito digitálico' },
          { p: 2, t: 'Desvio significativo do ST', d: 'Não explicado por bloqueio de ramo, HVE ou digital' } ] },
        { id: 'a', nome: 'Idade', op: [
          { p: 0, t: 'Menos de 45 anos' }, { p: 1, t: '45 a 64 anos' }, { p: 2, t: '65 anos ou mais' } ] },
        { id: 'r', nome: 'Fatores de risco', dica: 'HAS, dislipidemia, diabetes, obesidade (IMC > 30), tabagismo atual ou parado há até 3 meses, história familiar precoce.', op: [
          { p: 0, t: 'Nenhum' }, { p: 1, t: '1 ou 2 fatores' },
          { p: 2, t: '3 ou mais, ou doença aterosclerótica conhecida', d: 'IAM, ICP ou cirurgia de revascularização, AVC/AIT ou doença arterial periférica' } ] },
        { id: 't', nome: 'Troponina inicial', dica: 'Use o limite de referência do kit do seu hospital.', op: [
          { p: 0, t: 'Até o limite normal' }, { p: 1, t: 'Entre 1 e 3 vezes o limite' }, { p: 2, t: 'Mais de 3 vezes o limite' } ] }
      ],
      calcular(v){
        const pontos = v.h + v.e + v.a + v.r + v.t;
        const r = pontos <= 3 ? { faixa: 'Risco baixo', nivel: 'baixo', linhas: ['Evento cardíaco maior em 6 semanas: 1,7% na validação de 2013.', 'Alta com seguimento ambulatorial pode ser considerada se não houver doença coronariana conhecida, o ECG não for isquêmico e a troponina seriada descartar infarto.'] }
          : pontos <= 6 ? { faixa: 'Risco moderado', nivel: 'medio', linhas: ['Evento cardíaco maior em 6 semanas: 16,6% na validação de 2013.', 'Observação, troponina seriada e investigação adicional antes de decidir a alta.'] }
          : { faixa: 'Risco alto', nivel: 'alto', linhas: ['Evento cardíaco maior em 6 semanas: 50,1% na validação de 2013.', 'Internação e avaliação cardiológica para estratégia invasiva precoce.'] };
        if (pontos <= 3 && v.t > 0) r.linhas.push('Atenção: a troponina está acima do limite. A pontuação baixa não autoriza alta sem esclarecer essa alteração.');
        if (pontos <= 3 && v.e === 2) r.linhas.push('Atenção: há desvio do ST. A pontuação baixa não autoriza alta com ECG isquêmico.');
        return { pontos, ...r };
      },
      fontes: [
        ['Backus BE et al. Int J Cardiol, 2013 (validação prospectiva)', 'https://pubmed.ncbi.nlm.nih.gov/23465250/'],
        ['SBC. Diretriz Brasileira de Dor Torácica na Unidade de Emergência, 2025', 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf']
      ],
      fonteCurta: 'Backus 2013; SBC 2025'
    },
    {
      id: 'escore-wells-tep', nome: 'Wells para TEP', ic: '🫁',
      sub: 'Probabilidade pré-teste de embolia pulmonar',
      sin: 'embolia pulmonar tromboembolismo tep tev dispneia falta de ar dor toracica pleuritica d-dimero angiotomografia',
      aviso: 'Use só quando há suspeita clínica de TEP e o paciente está estável. Não foi feito para gestantes.',
      itens: [
        { id: 'tvp', p: 3, t: 'Sinais clínicos de TVP', d: 'No mínimo edema da perna e dor à palpação das veias profundas' },
        { id: 'alt', p: 3, t: 'TEP mais provável que outro diagnóstico' },
        { id: 'fc', p: 1.5, t: 'FC maior que 100 bpm' },
        { id: 'imo', p: 1.5, t: 'Imobilização por mais de 3 dias ou cirurgia nas últimas 4 semanas' },
        { id: 'pre', p: 1.5, t: 'TEP ou TVP prévios' },
        { id: 'hem', p: 1, t: 'Hemoptise' },
        { id: 'can', p: 1, t: 'Câncer ativo', d: 'Em tratamento, tratado nos últimos 6 meses ou paliativo' }
      ],
      calcular(v){
        const pontos = soma(this, v);
        const tres = pontos < 2 ? 'baixa (< 2)' : pontos <= 6 ? 'moderada (2 a 6)' : 'alta (> 6)';
        return pontos <= 4
          ? { pontos, faixa: 'TEP improvável', nivel: 'baixo', linhas: ['TEP confirmado em 12,1% desse grupo no estudo Christopher.', 'Dosar D-dímero. Se negativo, TEP descartado; se positivo, angiotomografia.', 'No modelo de três níveis: probabilidade ' + tres + '.'] }
          : { pontos, faixa: 'TEP provável', nivel: 'alto', linhas: ['TEP confirmado em 37,1% desse grupo no estudo Christopher.', 'Angiotomografia de tórax direto, sem D-dímero. Avaliar anticoagulação enquanto aguarda, se o risco de sangramento permitir.', 'No modelo de três níveis: probabilidade ' + tres + '.'] };
      },
      fontes: [
        ['Wells PS et al. Thromb Haemost, 2000 (modelo original)', 'https://www.thieme-connect.de/products/all/doi/10.1055/s-0037-1613830'],
        ['Estudo Christopher. JAMA, 2006 (corte em 4 pontos)', 'https://researchinformation.umcutrecht.nl/en/publications/effectiveness-of-managing-suspected-pulmonary-embolism-using-an-a/']
      ],
      fonteCurta: 'Wells 2000; Christopher 2006'
    },
    {
      id: 'escore-wells-tvp', nome: 'Wells para TVP', ic: '🦵',
      sub: 'Probabilidade pré-teste de trombose venosa profunda',
      sin: 'trombose venosa profunda tvp tev edema de perna perna inchada dor na panturrilha d-dimero doppler',
      aviso: 'Se houver sintomas nas duas pernas, avalie a mais sintomática.',
      itens: [
        { id: 'can', p: 1, t: 'Câncer ativo', d: 'Em tratamento, tratado nos últimos 6 meses ou paliativo' },
        { id: 'par', p: 1, t: 'Paralisia, paresia ou imobilização recente da perna com gesso' },
        { id: 'aca', p: 1, t: 'Acamado há mais de 3 dias ou cirurgia de grande porte nas últimas 12 semanas' },
        { id: 'dor', p: 1, t: 'Dor à palpação do trajeto venoso profundo' },
        { id: 'ede', p: 1, t: 'Edema de toda a perna' },
        { id: 'pan', p: 1, t: 'Panturrilha 3 cm ou mais maior que a outra', d: 'Medir 10 cm abaixo da tuberosidade da tíbia' },
        { id: 'cac', p: 1, t: 'Edema com cacifo só na perna sintomática' },
        { id: 'col', p: 1, t: 'Veias superficiais colaterais, não varicosas' },
        { id: 'pre', p: 1, t: 'TVP prévia documentada' },
        { id: 'alt', p: -2, t: 'Outro diagnóstico tão ou mais provável que TVP', d: 'Celulite, cisto de Baker roto, lesão muscular' }
      ],
      calcular(v){
        const pontos = soma(this, v);
        const tres = pontos <= 0 ? 'baixa (até 0), TVP em cerca de 5%' : pontos <= 2 ? 'moderada (1 ou 2), TVP em cerca de 17%' : 'alta (3 ou mais), TVP em cerca de 53%';
        return pontos <= 1
          ? { pontos, faixa: 'TVP improvável', nivel: 'baixo', linhas: ['Dosar D-dímero. Se negativo, TVP descartada; se positivo, ultrassom com Doppler.', 'No modelo de três níveis: probabilidade ' + tres + '.'] }
          : { pontos, faixa: 'TVP provável', nivel: 'alto', linhas: ['Ultrassom com Doppler. Avaliar anticoagulação enquanto aguarda, se o exame demorar e o risco de sangramento permitir.', 'No modelo de três níveis: probabilidade ' + tres + '.'] };
      },
      fontes: [
        ['Wells PS et al. N Engl J Med, 2003 (dois níveis, com TVP prévia)', 'https://www.scilit.com/publications/c83d6c6bda271c13d3dd447079106e04'],
        ['Wells PS et al. JAMA, 2006 (frequência por nível)', 'https://pubmed.ncbi.nlm.nih.gov/16403932/']
      ],
      fonteCurta: 'Wells 2003 e 2006'
    },
    {
      id: 'escore-curb65', nome: 'CURB-65', ic: '🌬️', max: 5,
      sub: 'Pneumonia: gravidade e local de tratamento',
      sin: 'pneumonia pac pneumonia adquirida na comunidade crb-65 crb65 internacao ureia',
      aviso: 'Não considera SpO₂, comorbidades nem condição social. Hipoxemia ou descompensação indicam internação mesmo com pontuação baixa.',
      itens: [
        { id: 'c', p: 1, t: 'Confusão mental nova', d: 'Desorientação em pessoa, lugar ou tempo' },
        { id: 'u', p: 1, t: 'Ureia maior que 50 mg/dL', some: 'semU' },
        { id: 'r', p: 1, t: 'FR de 30 irpm ou mais' },
        { id: 'b', p: 1, t: 'PAS menor que 90 ou PAD de 60 mmHg ou menos' },
        { id: 'i', p: 1, t: 'Idade de 65 anos ou mais' }
      ],
      modo: { id: 'semU', t: 'Ureia não disponível (calcular CRB-65)' },
      notas: 'O corte de 50 mg/dL é o da diretriz brasileira. O artigo original usa ureia acima de 7 mmol/L, cerca de 42 mg/dL.',
      calcular(v){
        const sem = !!v.semU;
        const pontos = soma(this, sem ? { ...v, u: false } : v);
        if (sem){
          const base = { pontos, max: 4, nome: 'CRB-65' };
          return pontos === 0 ? { ...base, faixa: 'Risco baixo', nivel: 'baixo', linhas: ['Tratamento ambulatorial pode ser considerado.'] }
            : pontos <= 2 ? { ...base, faixa: 'Risco intermediário', nivel: 'medio', linhas: ['Considerar avaliação e tratamento hospitalar. Colher ureia para completar o CURB-65.'] }
            : { ...base, faixa: 'Risco alto', nivel: 'alto', linhas: ['Internação urgente.'] };
        }
        return pontos <= 1 ? { pontos, faixa: 'Risco baixo', nivel: 'baixo', linhas: ['Mortalidade em 30 dias: cerca de 1,5%.', 'Tratamento ambulatorial pode ser considerado.'] }
          : pontos === 2 ? { pontos, faixa: 'Risco intermediário', nivel: 'medio', linhas: ['Mortalidade em 30 dias: cerca de 9,2%.', 'Considerar tratamento hospitalar.'] }
          : { pontos, faixa: 'Risco alto', nivel: 'alto', linhas: ['Mortalidade em 30 dias: cerca de 22% no grupo de 3 a 5 pontos.', pontos >= 4 ? 'Internação como pneumonia grave. Avaliar UTI.' : 'Internação como pneumonia grave.'] };
      },
      fontes: [
        ['Lim WS et al. Thorax, 2003 (estudo original)', 'https://thorax.bmj.com/content/58/5/377.abstract'],
        ['SBPT. Recomendações para o manejo da pneumonia adquirida na comunidade, 2018', 'https://www.scielo.br/j/jbpneu/a/9S7zVZvTdSw5DBs7nC3JV5J/?lang=en']
      ],
      fonteCurta: 'Lim 2003; SBPT 2018'
    },
    {
      id: 'escore-glasgow', nome: 'Glasgow', ic: '🧠', max: 15,
      sub: 'Nível de consciência, com pupilas opcional',
      sin: 'glasgow ecg gcs coma consciencia rebaixamento tce trauma craniano traumatismo pupilas gcs-p',
      aviso: 'Registre a melhor resposta de cada item. Em intubado, use NT na verbal.',
      grupos: [
        { id: 'o', nome: 'Abertura ocular', sigla: 'O', op: [
          { p: 4, t: 'Espontânea' }, { p: 3, t: 'Ao som' }, { p: 2, t: 'À pressão' }, { p: 1, t: 'Ausente' }, { p: 'NT', t: 'Não testável', d: 'Edema palpebral, por exemplo' } ] },
        { id: 'v', nome: 'Resposta verbal', sigla: 'V', op: [
          { p: 5, t: 'Orientada' }, { p: 4, t: 'Confusa' }, { p: 3, t: 'Palavras soltas' }, { p: 2, t: 'Sons' }, { p: 1, t: 'Ausente' }, { p: 'NT', t: 'Não testável', d: 'Intubado, por exemplo' } ] },
        { id: 'm', nome: 'Resposta motora', sigla: 'M', op: [
          { p: 6, t: 'Obedece a comandos' },
          { p: 5, t: 'Localiza o estímulo', d: 'Leva a mão acima da clavícula' },
          { p: 4, t: 'Flexão normal', d: 'Rápida, afasta o braço do corpo' },
          { p: 3, t: 'Flexão anormal', d: 'Lenta e estereotipada (decorticação)' },
          { p: 2, t: 'Extensão', d: 'Descerebração' }, { p: 1, t: 'Ausente' }, { p: 'NT', t: 'Não testável', d: 'Bloqueio neuromuscular, por exemplo' } ] },
        { id: 'p', nome: 'Pupilas (opcional)', opcional: true, op: [
          { p: 0, t: 'As duas reagem à luz' }, { p: 1, t: 'Só uma reage' }, { p: 2, t: 'Nenhuma reage' } ] }
      ],
      calcular(v){
        const partes = `O${v.o} V${v.v} M${v.m}`;
        if ([v.o, v.v, v.m].includes('NT'))
          return { pontos: null, rotulo: partes, faixa: 'Total não calculado', nivel: 'neutro', linhas: ['Há item não testável. Registre e acompanhe os componentes separados.'] };
        const pontos = v.o + v.v + v.m, linhas = [partes + '.'];
        if (v.p !== undefined) linhas.push(`Glasgow com pupilas (GCS-P): ${pontos - v.p}, de 1 a 15.`);
        return pontos >= 13 ? { pontos, faixa: 'Leve (13 a 15)', nivel: 'baixo', linhas: [...linhas, pontos < 15 ? 'Abaixo de 15 ainda exige investigar a causa e reavaliar em série.' : 'Pontuação máxima.'] }
          : pontos >= 9 ? { pontos, faixa: 'Moderado (9 a 12)', nivel: 'medio', linhas: [...linhas, 'Reavaliar em série e investigar a causa.'] }
          : { pontos, faixa: 'Grave (3 a 8)', nivel: 'alto', linhas: [...linhas, 'Avaliar proteção de via aérea e causa reversível, incluindo glicemia.'] };
      },
      notas: 'As faixas leve, moderado e grave foram definidas para trauma craniano em adultos.',
      fontes: [
        ['Glasgow Coma Scale. Guia oficial de avaliação, 2014', 'https://www.glasgowcomascale.org/gcs-aid/'],
        ['StatPearls. Glasgow Coma Scale (faixas, NT e GCS-P de 2018)', 'https://www.ncbi.nlm.nih.gov/books/NBK513298/']
      ],
      fonteCurta: 'Teasdale 1974, revisão 2014'
    },
    {
      id: 'escore-nihss', nome: 'NIHSS', ic: '🧠', max: 42, compacto: true, restante: true,
      sub: 'AVC: gravidade do déficit neurológico',
      sin: 'nihss nih avc ave acidente vascular cerebral isquemico derrame deficit focal hemiparesia afasia trombolise trombectomia',
      aviso: 'Pontue o que o paciente faz, não o que você acha que ele consegue fazer. Vale a primeira tentativa. Marque os itens alterados e toque em "Restante normal".',
      grupos: [
        { id: 'n1a', sigla: '1a', nome: '1a. Nível de consciência', op: [
          { p: 0, t: 'Alerta' }, { p: 1, t: 'Sonolento, desperta com estímulo leve' }, { p: 2, t: 'Exige estímulo repetido ou doloroso' },
          { p: 3, t: 'Coma', d: 'Só respostas reflexas ou nenhuma resposta' } ] },
        { id: 'n1b', sigla: '1b', nome: '1b. Perguntas: mês e idade', dica: 'Intubado ou com barreira de fala sem afasia: 1. Afásico ou torporoso que não compreende: 2.', op: [
          { p: 0, t: 'Acerta as duas' }, { p: 1, t: 'Acerta uma' }, { p: 2, t: 'Não acerta nenhuma' } ] },
        { id: 'n1c', sigla: '1c', nome: '1c. Comandos: abrir e fechar olhos e mão', dica: 'Use a mão não parética. Pode demonstrar por gestos.', op: [
          { p: 0, t: 'Executa os dois' }, { p: 1, t: 'Executa um' }, { p: 2, t: 'Não executa nenhum' } ] },
        { id: 'n2', sigla: '2', nome: '2. Olhar conjugado horizontal', op: [
          { p: 0, t: 'Normal' }, { p: 1, t: 'Paralisia parcial', d: 'Desvio que se corrige ou paresia isolada de III, IV ou VI' },
          { p: 2, t: 'Desvio forçado ou paralisia total', d: 'Não se corrige com a manobra oculocefálica' } ] },
        { id: 'n3', sigla: '3', nome: '3. Campos visuais', op: [
          { p: 0, t: 'Sem perda' }, { p: 1, t: 'Hemianopsia parcial', d: 'Inclui quadrantanopsia e extinção visual' }, { p: 2, t: 'Hemianopsia completa' },
          { p: 3, t: 'Hemianopsia bilateral ou cegueira', d: 'Cegueira de qualquer causa' } ] },
        { id: 'n4', sigla: '4', nome: '4. Paralisia facial', op: [
          { p: 0, t: 'Ausente' }, { p: 1, t: 'Leve', d: 'Sulco nasolabial apagado, sorriso assimétrico' }, { p: 2, t: 'Parcial', d: 'Paralisia total ou quase total da face inferior' },
          { p: 3, t: 'Completa', d: 'Faces superior e inferior, em um ou nos dois lados' } ] },
        ...[['5a', 'Braço esquerdo'], ['5b', 'Braço direito']].map(([k, n]) => ({ id: 'n' + k, sigla: k, nome: `${k}. ${n}`, dica: '90° sentado ou 45° deitado, por 10 segundos.', op: [
          { p: 0, t: 'Sem queda' }, { p: 1, t: 'Oscila ou cai antes de 10 s, sem tocar o leito' }, { p: 2, t: 'Cai até o leito, com algum esforço contra a gravidade' },
          { p: 3, t: 'Sem esforço contra a gravidade' }, { p: 4, t: 'Nenhum movimento' }, { p: 'NT', t: 'Não testável', d: 'Amputação ou fusão do ombro' } ] })),
        ...[['6a', 'Perna esquerda'], ['6b', 'Perna direita']].map(([k, n]) => ({ id: 'n' + k, sigla: k, nome: `${k}. ${n}`, dica: '30°, sempre deitado, por 5 segundos.', op: [
          { p: 0, t: 'Sem queda' }, { p: 1, t: 'Oscila ou cai antes de 5 s, sem tocar o leito' }, { p: 2, t: 'Cai até o leito, com algum esforço contra a gravidade' },
          { p: 3, t: 'Sem esforço contra a gravidade' }, { p: 4, t: 'Nenhum movimento' }, { p: 'NT', t: 'Não testável', d: 'Amputação ou fusão do quadril' } ] })),
        { id: 'n7', sigla: '7', nome: '7. Ataxia de membros', dica: 'Só pontue se for desproporcional à fraqueza. Paralisado ou sem compreensão: 0.', op: [
          { p: 0, t: 'Ausente' }, { p: 1, t: 'Em um membro' }, { p: 2, t: 'Em dois membros' }, { p: 'NT', t: 'Não testável', d: 'Amputação ou fusão articular' } ] },
        { id: 'n8', sigla: '8', nome: '8. Sensibilidade', dica: 'Em coma: 2.', op: [
          { p: 0, t: 'Normal' }, { p: 1, t: 'Perda leve a moderada' }, { p: 2, t: 'Perda grave ou total', d: 'Inclui perda bilateral por AVC de tronco' } ] },
        { id: 'n9', sigla: '9', nome: '9. Linguagem', dica: 'Em coma: 3. Intubado: peça para escrever.', op: [
          { p: 0, t: 'Sem afasia' }, { p: 1, t: 'Afasia leve a moderada' }, { p: 2, t: 'Afasia grave' }, { p: 3, t: 'Mudo ou afasia global' } ] },
        { id: 'n10', sigla: '10', nome: '10. Disartria', op: [
          { p: 0, t: 'Ausente' }, { p: 1, t: 'Leve a moderada', d: 'Arrastada, mas compreensível' }, { p: 2, t: 'Grave, ininteligível ou mudo' }, { p: 'NT', t: 'Não testável', d: 'Intubado ou outra barreira física' } ] },
        { id: 'n11', sigla: '11', nome: '11. Extinção ou desatenção', op: [
          { p: 0, t: 'Ausente' }, { p: 1, t: 'Em uma modalidade', d: 'Visual, tátil, auditiva, espacial ou corporal' }, { p: 2, t: 'Grave ou em mais de uma modalidade', d: 'Não reconhece a própria mão ou se orienta só para um lado' } ] }
      ],
      calcular(v){
        const pontos = this.grupos.reduce((t, g) => t + (v[g.id] === 'NT' ? 0 : v[g.id]), 0);
        const nt = this.grupos.filter(g => v[g.id] === 'NT').map(g => g.sigla), linhas = [];
        if (v.n1a === 3 && (v.n8 !== 2 || v.n9 !== 3)) linhas.push('Confira: em coma (1a = 3), a regra da escala é 8 = 2 e 9 = 3.');
        if (nt.length) linhas.push(`Não testável, sem somar pontos: ${nt.join(', ')}. Registre o motivo.`);
        const r = pontos === 0 ? { faixa: 'Sem déficit pontuável', nivel: 'baixo' } : pontos <= 4 ? { faixa: 'AVC leve (1 a 4)', nivel: 'baixo' }
          : pontos <= 15 ? { faixa: 'AVC moderado (5 a 15)', nivel: 'medio' } : pontos <= 20 ? { faixa: 'AVC moderado a grave (16 a 20)', nivel: 'alto' } : { faixa: 'AVC grave (21 a 42)', nivel: 'alto' };
        linhas.push(pontos <= 4 ? 'Pontuação baixa não exclui AVC, sobretudo de circulação posterior, nem reperfusão se o déficit for incapacitante, como afasia.'
          : 'Acionar o protocolo de AVC: horário do último momento bem, glicemia, imagem imediata e avaliação para reperfusão.');
        return { pontos, ...r, linhas };
      },
      notas: 'Repita a escala nas reavaliações. Aumento de 4 pontos ou mais sugere piora importante e, após trombólise, possível sangramento intracraniano.',
      fontes: [
        ['NINDS/NIH. NIH Stroke Scale, edição de 2024 (itens e regras)', 'https://www.ninds.nih.gov/sites/default/files/2024-05/KnowStroke_NIHStrokeScale_May2024_508c.pdf'],
        ['HC-UFMG/Ebserh. Protocolo de trombólise no AVC agudo, versão 3 (termos em português e uso clínico)', 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_042_Trombolise_AVC_agudo_V03.pdf'],
        ['Radiopaedia. NIHSS (faixas de gravidade)', 'https://radiopaedia.org/articles/nihss?lang=us']
      ],
      fonteCurta: 'NINDS/NIH 2024'
    },
    {
      id: 'escore-cha2ds2-vasc', nome: 'CHA₂DS₂-VASc', ic: '❤️', max: 9,
      sub: 'Fibrilação atrial: risco de AVC, com CHA₂DS₂-VA',
      sin: 'cha2ds2-vasc cha2ds2vasc cha2ds2-va chads vasc fibrilacao atrial fa flutter avc anticoagulacao anticoagulante',
      aviso: 'Prótese valvar mecânica, estenose mitral moderada a grave, cardiomiopatia hipertrófica e amiloidose cardíaca indicam anticoagulação sem depender do escore.',
      grupos: [
        { id: 'a', nome: 'Idade', op: [ { p: 0, t: 'Menos de 65 anos' }, { p: 1, t: '65 a 74 anos' }, { p: 2, t: '75 anos ou mais' } ] },
        { id: 's', nome: 'Sexo', op: [ { p: 0, t: 'Masculino' }, { p: 1, t: 'Feminino' } ] }
      ],
      itens: [
        { id: 'c', p: 1, t: 'Insuficiência cardíaca ou disfunção de VE' },
        { id: 'h', p: 1, t: 'Hipertensão arterial' },
        { id: 'd', p: 1, t: 'Diabetes' },
        { id: 'v2', p: 2, t: 'AVC, AIT ou embolia sistêmica prévios' },
        { id: 'vas', p: 1, t: 'Doença vascular', d: 'IAM prévio, doença arterial periférica ou placa aórtica' }
      ],
      calcular(v){
        const va = soma(this, v) + v.a, pontos = va + v.s;
        const ini = `CHA₂DS₂-VA (sem o ponto do sexo): ${va}/8.`;
        return va === 0 ? { pontos, faixa: 'Risco baixo', nivel: 'baixo', linhas: [ini, 'Anticoagulação não é necessária de rotina.'] }
          : va === 1 ? { pontos, faixa: 'Risco intermediário', nivel: 'medio', linhas: [ini, 'Considerar anticoagulação oral, pesando sangramento e preferência do paciente.'] }
          : { pontos, faixa: 'Risco alto', nivel: 'alto', linhas: [ini, 'Anticoagulação oral recomendada, se não houver contraindicação.'] };
      },
      notas: 'A conduta segue o CHA₂DS₂-VA, adotado pela ESC em 2024 e pela SBC em 2025. O ponto do sexo feminino aparece na pontuação, mas não muda a conduta.',
      fontes: [
        ['SBC. Diretriz Brasileira de Fibrilação Atrial, 2025', 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0618_Diretriz-de-Fibrilacao-Atrial_port.x66747.pdf'],
        ['ESC. Diretriz de fibrilação atrial, 2024 (resumo do ACC)', 'https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2024/09/17/04/05/2024-esc-guidelines-for-af-esc-2024']
      ],
      fonteCurta: 'SBC 2025; ESC 2024'
    }
  ];

  const faltam = (e, v) => (e.grupos || []).filter(g => !g.opcional && v[g.id] === undefined).map(g => g.nome);

  function resultado(e, v){
    const f = faltam(e, v);
    if (f.length) return { faltam: f };
    const r = e.calcular(v);
    return { nome: e.nome, max: e.max, ...r, rotulo: r.rotulo || (r.max || e.max ? `${br(r.pontos)}/${r.max || e.max}` : `${br(r.pontos)} ${Math.abs(r.pontos) === 1 ? 'ponto' : 'pontos'}`) };
  }

  function textoProntuario(e, v){
    const r = resultado(e, v);
    if (r.faltam) return '';
    const l = [`${r.nome}: ${r.rotulo} — ${r.faixa}`];
    if (e.compacto) l.push(e.grupos.map(g => `${g.sigla}: ${v[g.id]}`).join(' | '));
    for (const g of e.grupos || []){
      if (e.compacto && !v[g.id]) continue; // na escala longa, detalha só o que está alterado
      const o = g.op.find(o => o.p === v[g.id]);
      if (o) l.push(`- ${g.nome.replace(' (opcional)', '')}: ${o.t.toLowerCase()} (${e.compacto ? '' : g.sigla || ''}${g.id === 'p' && e.id === 'escore-glasgow' ? '−' : ''}${o.p})`);
    }
    if (e.itens){
      const val = i => !(i.some && v[i.some]);
      const sim = e.itens.filter(i => val(i) && v[i.id]);
      l.push(sim.length ? 'Critérios presentes:' : 'Nenhum critério presente.');
      sim.forEach(i => l.push(`- ${i.t} (${i.p > 0 ? '+' : ''}${br(i.p)})`));
    }
    l.push(...r.linhas, `Fonte: ${e.fonteCurta}`);
    return l.join('\n');
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

  /* Desenha a calculadora. op = { copiar(texto, msg), voltar(), favorito, favoritar() } */
  function montar(d, e, op){
    let v = {};
    const pt = p => p === 'NT' ? 'NT' : (p > 0 ? '+' : '') + br(p);
    const linha = (tipo, nome, valor, t, det, p) => `
      <label class="es-op"><input type="${tipo}" name="${nome}" value="${valor}">
        <span class="es-tx">${esc(t)}${det ? `<small>${esc(det)}</small>` : ''}</span>${p === null ? '' : `<b>${p}</b>`}</label>`;
    d.innerHTML = `
      <div class="d-head">
        <button class="back" id="back" aria-label="Voltar">←</button><div class="grow"></div>
        <button class="btn" id="esLimpar" style="padding:7px 12px">Limpar</button>
        <button class="icon-btn" id="fav" title="Favoritar" aria-label="Favoritar" style="color:${op.favorito ? 'var(--star)' : 'var(--muted)'}">${op.favorito ? '★' : '☆'}</button>
      </div>
      <div class="d-body es">
        <h1 class="d-title">${esc(e.nome)}</h1>
        <p class="es-sub">${esc(e.sub)}</p>
        <p class="es-aviso">${esc(e.aviso)}</p>
        <form id="esForm">
          ${(e.grupos || []).map(g => `<fieldset class="card es-g"><legend>${esc(g.nome)}</legend>
            ${g.dica ? `<p class="es-dica">${esc(g.dica)}</p>` : ''}
            ${g.op.map(o => linha('radio', g.id, o.p, o.t, o.d, g.opcional && o.p ? '−' + o.p : e.id === 'escore-glasgow' ? o.p : pt(o.p))).join('')}</fieldset>`).join('')}
          ${e.itens ? `<fieldset class="card es-g"><legend>Marque o que estiver presente</legend>
            ${e.modo ? linha('checkbox', e.modo.id, 1, e.modo.t, '', null) : ''}
            ${e.itens.map(i => linha('checkbox', i.id, 1, i.t, i.d, pt(i.p))).join('')}</fieldset>` : ''}
        </form>
        <div class="card"><div class="card-h"><h3>Texto para o prontuário</h3></div>
          <textarea class="rx" id="esTexto" spellcheck="false" aria-label="Texto para o prontuário"></textarea></div>
        ${e.notas ? `<p class="es-dica" style="padding:0 2px 12px">${esc(e.notas)}</p>` : ''}
        <div class="ref"><b>📚 Fontes:</b><br>${e.fontes.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('<br>')}</div>
        <p class="disc">Apoio à decisão para profissionais médicos. O escore não substitui o julgamento clínico nem o protocolo do serviço.</p>
      </div>
      <div class="es-bar" id="esBar" role="status" aria-live="polite">
        <div class="es-res"><strong id="esPt"></strong><span id="esFx"></span></div>
        ${e.restante ? '<button class="btn" id="esResto" type="button">Restante normal</button>' : ''}<button class="btn primary" id="esCopiar" type="button">Copiar</button>
        <p id="esCond"></p>
      </div>`;
    const $ = s => d.querySelector(s), form = $('#esForm'), ta = $('#esTexto');
    function atualizar(){
      v = {};
      for (const i of form.querySelectorAll('input:checked'))
        v[i.name] = i.type === 'checkbox' ? true : i.value === 'NT' ? 'NT' : +i.value;
      for (const i of e.itens || []) if (i.some){
        const c = form.elements[i.id]; c.disabled = !!v[i.some];
        c.closest('.es-op').classList.toggle('off', c.disabled);
      }
      const r = resultado(e, v), bar = $('#esBar');
      bar.className = 'es-bar ' + (r.faltam ? 'neutro' : r.nivel);
      $('#esPt').textContent = r.faltam ? '–' : r.rotulo;
      $('#esFx').textContent = r.faltam ? r.faltam.length > 3 ? `Faltam ${r.faltam.length} itens` : 'Falta: ' + r.faltam.join(', ').toLowerCase().replace('ecg', 'ECG') : (r.nome !== e.nome ? r.nome + ' · ' : '') + r.faixa;
      $('#esCond').textContent = r.faltam ? '' : r.linhas.join(' ');
      $('#esCopiar').disabled = !!r.faltam;
      if (e.restante){
        const pode = !!r.faltam && Object.keys(v).length > 0;
        $('#esResto').hidden = !pode; $('#esCopiar').hidden = pode;
      }
      ta.value = textoProntuario(e, v);
      ta.placeholder = 'Responda todos os itens para gerar o texto.';
      ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 4) + 'px';
    }
    form.addEventListener('change', atualizar);
    form.addEventListener('submit', ev => ev.preventDefault());
    if (e.restante) $('#esResto').onclick = () => {
      for (const g of e.grupos) if (v[g.id] === undefined) form.querySelector(`input[name="${g.id}"][value="0"]`).checked = true;
      atualizar();
    };
    $('#esLimpar').onclick = () => { form.reset(); atualizar(); d.scrollTop = 0; };
    $('#esCopiar').onclick = () => op.copiar(ta.value, 'Resultado copiado');
    $('#back').onclick = op.voltar;
    $('#fav').onclick = op.favoritar;
    atualizar();
  }

  const api = { ESCORES, resultado, textoProntuario, montar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Escores = api;
})(typeof window !== 'undefined' ? window : globalThis);
