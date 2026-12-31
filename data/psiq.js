/* Psiquiatria ambulatorial: fichas de consulta rápida.
   Texto próprio. Rascunho: depende da revisão do médico.
   Ficha: n nome · ap apresentação e nomes comerciais · ind indicações · d dose · rx receita
          mon monitorar · ad efeitos adversos · ci contraindicações · tox superdose
   Campo ausente na ficha usa o "comum" do grupo. */
(function(){
  const C1 = 'C1 (2 vias)', B1 = 'B1 (azul)';
  const F_MANUAL = 'Manual prático de prescrições em psiquiatria (seu PDF), com correções';
  const F_BULA = 'Bulas e prática consolidada; doses não conferidas uma a uma';
  const g = o => Object.assign({ grupo: 'psiq', fontes: [F_MANUAL, F_BULA] }, o);

  const PSIQ = [
  g({ id: 'guia-psiq-isrs', ic: '🌤️', nome: 'Antidepressivos ISRS', sub: 'Fluoxetina, sertralina, paroxetina, citalopram, escitalopram, fluvoxamina',
    sin: 'psiquiatria depressao ansiedade toc panico tept',
    antes: ['Pergunte sobre ideação suicida e rastreie bipolaridade antes de iniciar; reavalie em 2 a 4 semanas.', 'Nunca com IMAO: 14 dias de intervalo. Fluoxetina exige 5 semanas antes de iniciar IMAO.', 'Confusão, clônus, sudorese e febre: suspeitar de síndrome serotoninérgica (atenção a tramadol e linezolida).'],
    comum: { mon: 'Humor e ideação suicida (sobretudo no início e a cada ajuste), sódio no idoso, sangramento com AINE ou anticoagulante.',
      ad: 'Náusea, insônia ou sonolência, cefaleia, sudorese, disfunção sexual, hiponatremia.',
      ci: 'IMAO nos últimos 14 dias; pimozida.',
      tox: 'ECG e monitorização; suporte; benzodiazepínico se convulsão ou agitação; carvão se ingestão recente e via aérea segura. Não induzir vômito.', rx: C1 },
    remedios: [
      { n: 'Fluoxetina', ap: '10 e 20 mg; solução 20 mg/mL (Prozac, Daforin)', ind: 'Depressão, TOC, bulimia, TDPM, pânico, TEPT', d: '20 mg de manhã → 20 a 60 · máx. 80. TDPM: 20 mg contínuo ou nos 14 dias antes da menstruação', ad: 'Comum do grupo; inibe CYP2D6 (tamoxifeno, tricíclicos); meia-vida longa.' },
      { n: 'Sertralina', ap: '25, 50 e 100 mg (Zoloft, Assert, Tolrest)', ind: 'Depressão, TOC, pânico, TAG, ansiedade social, TEPT, TDPM', d: '50 mg/dia (25 se muito ansioso ou idoso), subir por semana → máx. 200. TDPM: 50 a 150' },
      { n: 'Paroxetina', ap: '10, 15, 20, 25, 30 e 40 mg; CR 12,5 e 25 mg (Aropax, Pondera, Paxil CR)', ind: 'Depressão, pânico, ansiedade social, TAG, TEPT, TOC', d: '20 mg de manhã, +10 por semana → 20 a 40 · máx. 50 (TOC 60); idoso, 40', ad: 'Anticolinérgica, ganho de peso, sintomas de retirada.', ci: 'IMAO, tioridazina, pimozida; evitar na gestação.' },
      { n: 'Citalopram', ap: '20 e 40 mg (Cipramil, Procimax)', ind: 'Depressão, pânico, TOC, ansiedade', d: '20 mg → 20 a 40 · máx. 40; idoso, 20', mon: 'Comum do grupo; ECG, potássio e magnésio se risco de QT.', ci: 'IMAO, pimozida, QT longo.' },
      { n: 'Escitalopram', ap: '10, 15 e 20 mg; orodispersível; solução 20 mg/mL (Lexapro, Exodus, Reconter)', ind: 'Depressão, TAG, ansiedade social, pânico, TOC', d: '10 mg (5 se ansioso ou idoso) → máx. 20; acima de 65 anos, 10', mon: 'Comum do grupo; ECG, potássio e magnésio se risco de QT.', ci: 'IMAO, pimozida, QT longo ou outro remédio que alongue o QT.' },
      { n: 'Fluvoxamina', ap: '50 e 100 mg (Luvox, Revoc)', ind: 'TOC, depressão, ansiedade social', d: '50 mg à noite, +50 → 100 a 300 · máx. 150 de 12/12 h; dividir acima de 150/dia', ad: 'Comum do grupo; inibe CYP1A2 e 2C19 (clozapina, agomelatina, teofilina).' }
    ] }),

  g({ id: 'guia-psiq-duais', ic: '🔋', nome: 'Duais e outros antidepressivos', sub: 'Venlafaxina, desvenlafaxina, duloxetina, bupropiona, mirtazapina, trazodona, agomelatina, reboxetina',
    sin: 'psiquiatria depressao ansiedade dor neuropatica fibromialgia insonia tabagismo',
    antes: ['Nunca com IMAO: 14 dias de intervalo.', 'Ideação suicida e virada maníaca: checar no início e a cada ajuste.'],
    comum: { mon: 'Humor e ideação suicida, PA e FC, sódio no idoso.', ci: 'IMAO nos últimos 14 dias.', tox: 'ECG e monitorização; suporte; benzodiazepínico se convulsão. Não induzir vômito.', rx: C1 },
    remedios: [
      { n: 'Venlafaxina XR', ap: '37,5, 75 e 150 mg (Efexor XR, Venlift OD)', ind: 'Depressão, TAG, ansiedade social, pânico', d: '75 mg com alimento (pânico: 37,5 por 7 dias) → máx. 225', mon: 'PA regularmente; colesterol; pressão ocular se glaucoma.', ad: 'Náusea, insônia, sudorese, HAS, hiponatremia, retirada difícil.' },
      { n: 'Desvenlafaxina', ap: '50 e 100 mg (Pristiq, Desve, Imense)', ind: 'Depressão', d: '50 mg 1x/dia → máx. 200 (acima de 100 raramente ajuda)', mon: 'PA, função renal, sódio, glicemia.', ad: 'Náusea, insônia, constipação, HAS, hiponatremia.' },
      { n: 'Duloxetina', ap: '30 e 60 mg (Cymbalta, Velija)', ind: 'Depressão, TAG, dor neuropática diabética, fibromialgia, dor crônica, incontinência', d: '30 mg por 1 semana → 60 · máx. 120', ad: 'Náusea, boca seca, constipação, sudorese, HAS.', ci: 'IMAO, hepatopatia, ClCr < 30, glaucoma de ângulo fechado não controlado.' },
      { n: 'Bupropiona', ap: '150 e 300 mg XL; 150 mg SR (Wellbutrin, Zyban)', ind: 'Depressão, tabagismo, TDAH (fora de bula)', d: 'XL: 150 a 300 mg 1x/dia de manhã. SR: 150 mg 1 a 2x/dia, 8 h entre as doses. Máx. 300 SR ou 450 XL', mon: 'PA (sobretudo com adesivo de nicotina), função renal e hepática.', ad: 'Insônia, boca seca, sudorese, HAS, perda de peso, convulsão.', ci: 'Epilepsia, bulimia, anorexia, TCE ou tumor cerebral, abstinência de álcool ou benzodiazepínico, IMAO.', tox: 'Risco de convulsão e QRS largo: monitorizar pelo menos 24 h; carvão se ingestão recente e via aérea segura.' },
      { n: 'Mirtazapina', ap: '15, 30 e 45 mg (Remeron, Menelat)', ind: 'Depressão, insônia com depressão, ansiedade, TEPT', d: '15 mg à noite → 15 a 45 · máx. 45', mon: 'Peso, lipídios; hemograma se febre ou faringite.', ad: 'Sedação, ganho de peso, boca seca, constipação; agranulocitose rara.', tox: 'Em geral benigna: suporte.' },
      { n: 'Trazodona', ap: '50 e 100 mg; XR 150 e 300 mg (Donaren, Inseris)', ind: 'Depressão, insônia, ansiedade', d: 'Sono: 25 a 100 mg à noite. Depressão: 50 a 150/dia, +50 a cada 3 a 4 dias · máx. 400 ambulatorial e 600 internado', mon: 'Hipotensão postural, função hepática, QT.', ad: 'Sedação, tontura, hipotensão, boca seca; priapismo (procurar PS).', ci: 'Recuperação pós-infarto; IMAO, linezolida, azul de metileno.' },
      { n: 'Agomelatina', ap: '25 mg (Valdoxan)', ind: 'Depressão, TAG', d: '25 mg ao deitar → máx. 50', mon: 'TGO e TGP antes, nas semanas 3, 6, 12 e 24 e ao subir a dose; suspender se > 3 vezes o limite.', ad: 'Náusea, tontura, sonolência, elevação de transaminases.', ci: 'Hepatopatia ou transaminase > 3 vezes; fluvoxamina ou ciprofloxacino; evitar acima de 75 anos.' },
      { n: 'Reboxetina', ap: '2 e 4 mg (Prolift)', ind: 'Depressão, pânico', d: '2 mg 2x/dia por 1 semana → 4 mg 2x/dia · máx. 10 a 12', ad: 'Insônia, boca seca, constipação, taquicardia, retenção urinária, hipotensão.', ci: 'Epilepsia, retenção urinária, IMAO.' }
    ] }),

  g({ id: 'guia-psiq-triciclicos', ic: '⚠️', nome: 'Tricíclicos e IMAO', sub: 'Imipramina, clomipramina, amitriptilina, nortriptilina, maprotilina, tranilcipromina, moclobemida',
    sin: 'psiquiatria depressao dor neuropatica toc enurese intoxicacao bicarbonato', fontes: [F_MANUAL, F_BULA, 'UCSF Hospitalist Handbook, superdose de tricíclico (consultado)'],
    antes: ['SUPERDOSE DE TRICÍCLICO É EMERGÊNCIA: ECG e monitor já; QRS > 100 ms: bicarbonato de sódio 1 a 2 mEq/kg EV; convulsão: benzodiazepínico.', 'NÃO induzir vômito. Carvão ativado só com via aérea protegida e ingestão recente. Não usar flumazenil.', 'IMAO: 14 dias de intervalo de ISRS e duais (5 semanas depois da fluoxetina).'],
    comum: { mon: 'ECG antes e ao subir a dose, PA e FC, peso, glicemia, sódio, ideação suicida.',
      ad: 'Boca seca, constipação, retenção urinária, visão turva, sedação, ganho de peso, hipotensão, disfunção sexual.',
      ci: 'Infarto recente, bloqueio de ramo ou distúrbio de condução, retenção urinária ou prostatismo, íleo, glaucoma, IMAO.',
      tox: 'Ver aviso no topo. Observar no mínimo 6 h com ECG; internar em UTI se QRS largo, arritmia, hipotensão, rebaixamento ou convulsão.', rx: C1 },
    remedios: [
      { n: 'Imipramina', ap: '10 e 25 mg (Tofranil, Imipra)', ind: 'Depressão, pânico, dor crônica, enurese', d: '25 mg 1 a 3x/dia → 150 a 200 · máx. 200 ambulatorial (300 internado). Pânico: iniciar 10. Dor: 25 a 75' },
      { n: 'Clomipramina', ap: '10 e 25 mg; SR 75 mg (Anafranil, Clo)', ind: 'TOC, depressão, fobias, pânico, dor crônica, cataplexia, ejaculação precoce', d: '25 mg 2 a 3x/dia → 100 a 150 · máx. 250. Pânico: iniciar 10. Ejaculação precoce: 25 a 50', ad: 'Comum do grupo; reduz limiar convulsivo.' },
      { n: 'Amitriptilina', ap: '10, 25 e 75 mg (Amytril)', ind: 'Depressão, dor neuropática e crônica, insônia, profilaxia de enxaqueca', d: '25 mg à noite → 50 a 150 ambulatorial (100 a 300 internado); idoso, 10 a 50' },
      { n: 'Nortriptilina', ap: '10, 25, 50 e 75 mg (Pamelor)', ind: 'Depressão, dor neuropática, tabagismo', d: '25 mg à noite → 75 a 100 em 1 a 3 tomadas · máx. 150; idoso, 30 a 50', ad: 'Comum do grupo, com menos hipotensão.' },
      { n: 'Maprotilina', ap: '25, 50 e 75 mg (Ludiomil)', ind: 'Depressão, ansiedade, insônia, dor', d: '25 mg à noite, +25 a cada 3 a 7 dias → 75 a 150 · máx. 225', ci: 'Comum do grupo; epilepsia; IR ou hepática grave.' },
      { n: 'Tranilcipromina (IMAO)', ap: '10 mg (Parnate)', ind: 'Depressão resistente, pânico, ansiedade social', d: '10 mg 2x/dia (manhã e tarde) → 20 a 40 · máx. 60', mon: 'PA e FC, humor, glicemia, fígado e rim.', ad: 'Insônia, agitação, hipotensão postural, crise hipertensiva com tiramina.', ci: 'Doença cardiovascular ou cerebrovascular, feocromocitoma, tireotoxicose, abuso de substâncias; ISRS, duais, tricíclicos, tramadol, petidina, simpaticomiméticos; queijo curado, embutidos, fermentados.', tox: 'Pode demorar 12 h para piorar: observar 24 h com monitor; suporte; tratar hipertermia e crise hipertensiva.' },
      { n: 'Moclobemida (IMAO-A reversível)', ap: '150 e 300 mg (Aurorix)', ind: 'Depressão, ansiedade social', d: '300 mg/dia em 2 a 3 tomadas após refeições → 300 a 600 · máx. 600', mon: 'PA e FC, humor.', ad: 'Insônia, agitação, tontura, náusea, constipação.', ci: 'Estado confusional, hepatopatia grave, ISRS, duais, tramadol, petidina, simpaticomiméticos.', tox: 'Suporte; grave se associada a serotoninérgico.' }
    ] }),

  g({ id: 'guia-psiq-antip-tipicos', ic: '🧩', nome: 'Antipsicóticos típicos (1ª geração)', sub: 'Haloperidol, clorpromazina, levomepromazina, flufenazina, tioridazina, pimozida',
    sin: 'psiquiatria psicose esquizofrenia mania agitacao decanoato',
    antes: ['Febre, rigidez e confusão: síndrome neuroléptica maligna. Suspender e tratar como emergência.', 'Distonia aguda: biperideno 2 mg IM.', 'Idoso com demência: aumenta mortalidade.'],
    comum: { mon: 'Movimentos involuntários, PA, peso, glicemia, lipídios, ECG se risco de QT, hemograma, queda.',
      ad: 'Sintomas extrapiramidais, acatisia, discinesia tardia, sedação, hipotensão, hiperprolactinemia, disfunção sexual, efeitos anticolinérgicos.',
      ci: 'Coma ou depressão grave do SNC, discrasia sanguínea, doença cardiovascular grave.',
      tox: 'ECG e monitor; via aérea; hipotensão: volume e noradrenalina; convulsão: benzodiazepínico. Não induzir vômito.', rx: C1 },
    remedios: [
      { n: 'Haloperidol', ap: '1 e 5 mg; gotas 2 mg/mL; ampola 5 mg/mL (Haldol, Halo)', ind: 'Esquizofrenia, psicose, mania, agitação, delirium, Tourette', d: '0,5 a 2 mg 2 a 3x/dia → 5 a 15 · máx. usual 20. IM: 2,5 a 5 mg', mon: 'Comum do grupo; ECG (QT).', ci: 'Parkinson, demência de Lewy, depressão grave do SNC.' },
      { n: 'Haloperidol decanoato', ap: 'ampola 50 mg/mL', ind: 'Manutenção com baixa adesão', d: '50 a 200 mg IM a cada 4 semanas (10 a 20 vezes a dose oral diária)' },
      { n: 'Clorpromazina', ap: '25 e 100 mg; gotas 40 mg/mL; ampola 5 mg/mL (Amplictil, Longactil)', ind: 'Psicose, mania com psicose, agitação, náusea, soluço, tétano', d: '25 a 100 mg 3 a 4x/dia → ambulatorial 200 a 600 · bula até 2.000. IM: 25 a 100', ad: 'Comum do grupo; muita sedação e hipotensão, fotossensibilidade, priapismo.', ci: 'Comum do grupo; epilepsia.' },
      { n: 'Levomepromazina', ap: '25 e 100 mg; gotas 40 mg/mL (Neozine, Levozine)', ind: 'Psicose, agitação, dor em paliativo', d: '25 a 50 mg/dia em 2 a 4 tomadas → 150 a 250; deitar 1 h após', ci: 'Comum do grupo; gestação, amamentação, epilepsia, hepatopatia, idoso.' },
      { n: 'Flufenazina', ap: '5 mg (Flufenan); decanoato 25 mg/mL', ind: 'Esquizofrenia, psicose, mania', d: '2,5 a 10 mg/dia → manutenção 1 a 5 · máx. 20; idoso, 1 a 2,5. Depósito: 12,5 a 25 mg IM a cada 2 a 4 semanas', ci: 'Comum do grupo; gestação, amamentação, DPOC ou asma, cabergolina.' },
      { n: 'Tioridazina', ap: '10, 25, 50, 100 e 200 mg (Melleril): confirmar se ainda é comercializada', ind: 'Esquizofrenia refratária', d: '50 a 300 mg/dia ambulatorial · máx. 800', mon: 'ECG antes e no seguimento; não iniciar se QTc > 450 ms; potássio.', ci: 'QT longo, IC ou infarto recente, epilepsia, fluoxetina, paroxetina e outros que alongam QT.' },
      { n: 'Pimozida', ap: '1 e 4 mg (Orap)', ind: 'Tourette, transtorno delirante, psicose', d: '1 a 2 mg/dia, subir em dias alternados · máx. 10', mon: 'ECG, potássio, magnésio, peso, glicemia.', ci: 'QT longo, arritmia, hipocalemia, hipomagnesemia; ISRS, macrolídeos, azólicos.' }
    ] }),

  g({ id: 'guia-psiq-antip-atipicos', ic: '🧠', nome: 'Antipsicóticos atípicos (2ª geração)', sub: 'Risperidona, olanzapina, quetiapina, aripiprazol, ziprasidona, sulpirida, amissulprida, asenapina, clozapina',
    sin: 'psiquiatria psicose esquizofrenia mania bipolar autismo depot',
    antes: ['Antes e no seguimento: peso, cintura, PA, glicemia ou HbA1c e lipídios (3 meses e depois anual).', 'Febre, rigidez e confusão: síndrome neuroléptica maligna.', 'Idoso com demência: aumenta mortalidade.'],
    comum: { mon: 'Peso, cintura, PA, glicemia, lipídios, movimentos involuntários, ECG se risco de QT.',
      ad: 'Sedação, ganho de peso, diabetes, dislipidemia, hipotensão, acatisia, discinesia tardia.',
      ci: 'Hipersensibilidade; cautela em hepatopatia, IR e gestação.',
      tox: 'ECG e monitor; via aérea; hipotensão: volume e noradrenalina (evitar adrenalina); convulsão: benzodiazepínico; carvão se recente e via aérea segura.', rx: C1 },
    remedios: [
      { n: 'Risperidona', ap: '0,25 a 3 mg; solução 1 mg/mL (Risperdal)', ind: 'Esquizofrenia, mania, agitação na demência, irritabilidade no autismo', d: '2 mg/dia → 2 a 6 · máx. 8. Mania: 2 a 3 → 6. Idoso: 0,25 a 0,5 mg 2x/dia. Autismo (5 a 17 anos): < 20 kg 0,25 e ≥ 20 kg 0,5 mg/dia', ad: 'Extrapiramidais em dose alta, hiperprolactinemia, ganho de peso.' },
      { n: 'Risperidona de depósito', ap: '25, 37,5 e 50 mg (Risperdal Consta)', ind: 'Manutenção', d: '25 mg IM a cada 2 semanas → 37,5 a 50; manter oral por 3 semanas no início' },
      { n: 'Olanzapina', ap: '2,5, 5 e 10 mg; orodispersível (Zyprexa)', ind: 'Esquizofrenia, mania, manutenção bipolar, depressão resistente', d: '5 a 10 mg à noite → 5 a 20. Mania: 15 (10 se com lítio ou valproato)', ad: 'Muito ganho de peso e risco metabólico, sedação.' },
      { n: 'Quetiapina', ap: '25, 100, 200 e 300 mg; XR 50, 200 e 300 mg (Seroquel)', ind: 'Esquizofrenia, mania, depressão bipolar, manutenção', d: 'Esquizofrenia: 50, 100, 200, 300 nos dias 1 a 4 → 300 a 450 · máx. 800. Mania: 100 a 400 nos dias 1 a 4 → até 800. Depressão bipolar: 50 a 300 nos dias 1 a 4 → máx. 600. Idoso: iniciar 25', ad: 'Sedação, hipotensão, ganho de peso, QT, boca seca, constipação.' },
      { n: 'Ziprasidona', ap: '40 e 80 mg; injetável 20 mg/mL (Geodon)', ind: 'Esquizofrenia, mania, agitação', d: '40 mg 12/12 h com alimento → 40 a 80 mg 12/12 h. IM: 10 a 20 mg, máx. 40/dia', mon: 'Comum do grupo; ECG, potássio e magnésio.', ad: 'Sonolência, náusea, cefaleia, QT; pouco ganho de peso.', ci: 'QT longo, infarto recente, IC descompensada, arritmia.' },
      { n: 'Aripiprazol', ap: '10, 15, 20 e 30 mg; solução (Aristab)', ind: 'Esquizofrenia, mania, potencialização na depressão, Tourette, autismo', d: '10 a 15 mg de manhã → máx. 30. Potencialização: 2 a 10. Tourette: 5 a 20', ad: 'Acatisia, insônia, náusea; pouco metabólico.' },
      { n: 'Sulpirida', ap: '50 e 200 mg; injetável (Equilid)', ind: 'Esquizofrenia, depressão, vertigem', d: 'Neurose depressiva: 100 a 200. Vertigem: 150 a 300. Esquizofrenia: 400 a 1.200/dia em 2 tomadas', mon: 'PA, ECG, potássio, glicemia.', ad: 'Sedação, hiperprolactinemia, extrapiramidais, ganho de peso.', ci: 'Feocromocitoma, tumor dependente de prolactina; cautela em IR, epilepsia e QT longo.' },
      { n: 'Amissulprida', ap: '50 e 200 mg (Socian)', ind: 'Esquizofrenia, distimia', d: 'Sintomas negativos: 50 a 300/dia. Positivos: 400 a 1.200/dia. Distimia: 50 de manhã', mon: 'ECG, potássio, peso, glicemia, hemograma.', ad: 'Extrapiramidais, hiperprolactinemia, QT.', ci: 'IR grave, tumor dependente de prolactina, feocromocitoma, QT longo, bradicardia.' },
      { n: 'Asenapina', ap: '2,5, 5 e 10 mg sublingual (Saphris)', ind: 'Esquizofrenia, mania', d: 'Esquizofrenia: 5 mg 12/12 h → máx. 20/dia. Mania: 10 mg 12/12 h. Não comer nem beber por 10 minutos', ad: 'Sedação, tontura, dormência e úlcera na boca.', ci: 'Hipersensibilidade; hepatopatia grave.' },
      { n: 'Clozapina', ap: '25 e 100 mg (Leponex)', ind: 'Esquizofrenia resistente, risco suicida, bipolar refratário, psicose no Parkinson', d: '12,5 mg 1 a 2x no 1º dia; +25 a 50/dia → 300 a 450 em 2 a 3 semanas · máx. 900. Parkinson: 12,5 à noite → 25 a 37,5 (máx. 100)', mon: 'Hemograma semanal por 18 semanas e depois mensal; troponina e PCR no 1º mês; intestino; glicemia e lipídios. Parou 2 dias ou mais: retitular.', ad: 'Agranulocitose, miocardite, constipação com íleo, sialorreia, sedação, convulsão, ganho de peso.', ci: 'Leucócitos < 3.500 ou neutrófilos < 2.000; epilepsia não controlada; depressão do SNC; hepatopatia ou cardiopatia grave.' }
    ] }),

  g({ id: 'guia-psiq-bzd', ic: '🌙', nome: 'Benzodiazepínicos', sub: 'Diazepam, clonazepam, alprazolam, bromazepam, lorazepam, clobazam, cloxazolam, hipnóticos e midazolam',
    sin: 'psiquiatria ansiedade insonia panico abstinencia convulsao flumazenil',
    antes: ['Menor dose, por 2 a 4 semanas, com plano de retirada.', 'FLUMAZENIL pode causar convulsão: não usar em quem toma benzodiazepínico há tempo, tem epilepsia ou tomou tricíclico.', 'Intoxicação: via aérea, SpO2 e PA. Flumazenil só se isolada e sem esses riscos: 0,2 a 0,3 mg EV, repetir a cada 1 min, máx. 2 mg.'],
    comum: { mon: 'Sedação, respiração, uso abusivo, queda no idoso; hemograma e fígado se uso longo.',
      ad: 'Sedação, fadiga, tontura, ataxia, fala arrastada, confusão, amnésia, reação paradoxal.',
      ci: 'Miastenia, insuficiência respiratória ou DPOC grave, apneia do sono, hepatopatia grave.',
      tox: 'Ver aviso no topo.', rx: B1 },
    remedios: [
      { n: 'Diazepam', ap: '5 e 10 mg; ampola 5 mg/mL (Valium, Compaz)', ind: 'Ansiedade, abstinência de álcool, espasmo, convulsão', d: '5 a 20 mg/dia VO · máx. 40. Estado de mal: 0,15 a 0,25 mg/kg EV, repetir em 10 a 15 min', ad: 'Comum do grupo; meia-vida longa, acumula no idoso.' },
      { n: 'Clonazepam', ap: '0,25 SL, 0,5 e 2 mg; gotas 2,5 mg/mL (1 gota = 0,1 mg) (Rivotril)', ind: 'Pânico, ansiedade social, epilepsia, mania (adjuvante), acatisia, pernas inquietas', d: 'Ansiedade: 0,5 a 1,5 mg/dia. Pânico: 0,25 12/12 h → máx. 4. Epilepsia: 1,5 → máx. 20' },
      { n: 'Alprazolam', ap: '0,25, 0,5, 1 e 2 mg; XR; SL (Frontal, Apraz)', ind: 'TAG, pânico', d: 'TAG: 0,25 a 0,5 mg 3x/dia · máx. 4. Idoso: 0,25 2 a 3x', ad: 'Comum do grupo; dependência e rebote rápidos.', ci: 'Comum do grupo; cetoconazol, itraconazol.' },
      { n: 'Bromazepam', ap: '3 e 6 mg; solução 2,5 mg/mL (Lexotan, Somalium)', ind: 'Ansiedade, pânico, insônia', d: '1,5 a 3 mg 1 a 3x/dia; grave: 6 a 12 mg 2 a 3x · máx. 36' },
      { n: 'Lorazepam', ap: '1 e 2 mg (Lorax)', ind: 'Ansiedade, insônia, pré-anestésico, catatonia', d: '2 a 3 mg/dia divididos · máx. 10. Insônia: 1 a 2 ao deitar. Idoso: metade', ad: 'Comum do grupo; preferir no hepatopata e no idoso.' },
      { n: 'Clobazam', ap: '10 e 20 mg (Frisium, Urbanil)', ind: 'Ansiedade, epilepsia (adjuvante)', d: '10 mg 2 a 3x ou 20 mg 2x/dia; ansiedade 20 a 30 · máx. 80', mon: 'Comum do grupo; reação cutânea grave.' },
      { n: 'Cloxazolam', ap: '1, 2 e 4 mg (Olcadil, Eutonis)', ind: 'Ansiedade, insônia', d: '1 a 6 mg à noite → média 4 a 8 · máx. 16' },
      { n: 'Nitrazepam', ap: '5 mg (Sonebon, Nitrapan)', ind: 'Insônia', d: '5 a 10 mg ao deitar, por 2 a 4 semanas' },
      { n: 'Flunitrazepam', ap: '1 e 2 mg (Rohypnol)', ind: 'Insônia grave', d: '0,5 a 1 mg à noite · máx. 2, até 4 semanas', ad: 'Comum do grupo; amnésia, alto potencial de abuso.' },
      { n: 'Flurazepam', ap: '30 mg (Dalmadorm)', ind: 'Insônia', d: '15 a 30 mg ao deitar, máx. 4 semanas', ci: 'Comum do grupo; glaucoma, IR grave.' },
      { n: 'Midazolam', ap: '7,5 e 15 mg; ampolas 1 e 5 mg/mL; solução 2 mg/mL (Dormonid)', ind: 'Insônia curta, sedação, agitação', d: 'Insônia: 7,5 a 15 mg VO. Sedação: 2 a 2,5 mg EV e 1 mg por vez (3,5 a 7,5). UTI: 0,03 a 0,2 mg/kg/h', mon: 'SpO2, FR, PA e nível de sedação.', ad: 'Depressão respiratória, hipotensão, amnésia, soluço.' },
      { n: 'Clordiazepóxido + amitriptilina', ap: '5 + 12,5 mg (Limbitrol)', ind: 'Depressão com ansiedade', d: '2 cápsulas/dia → 2 a 6', tox: 'Contém tricíclico: tratar como superdose de tricíclico e NÃO usar flumazenil.' }
    ] }),

  g({ id: 'guia-psiq-hipnoticos', ic: '💤', nome: 'Outros hipnóticos e ansiolíticos', sub: 'Zolpidem, hidroxizina, buspirona',
    sin: 'psiquiatria insonia ansiedade', fontes: [F_BULA, 'Anvisa, voto 91/2024: zolpidem em receita azul (lido em resumo)'],
    antes: ['Primeira linha na insônia: higiene do sono e terapia cognitivo-comportamental.'],
    comum: {},
    remedios: [
      { n: 'Zolpidem', ap: '5 e 10 mg; SL e CR', ind: 'Insônia de curta duração', d: '5 mg (mulher e idoso) ao deitar · máx. 10, até 4 semanas', rx: B1, ad: 'Sonambulismo e comportamentos complexos: suspender. Amnésia, queda.', ci: 'Miastenia, apneia grave, hepatopatia grave, álcool.' },
      { n: 'Hidroxizina', ap: '25 mg; solução 2 mg/mL', ind: 'Ansiedade leve, insônia, prurido', d: '25 mg à noite → até 100/dia (idoso, 50)', rx: 'Simples', ad: 'Sedação, anticolinérgico, QT.', ci: 'QT longo, glaucoma, gestação.' },
      { n: 'Buspirona', ap: '5 e 10 mg', ind: 'TAG (não serve para crise)', d: '5 mg 2 a 3x/dia → 20 a 30 · máx. 60; demora 2 a 4 semanas', rx: 'Confirmar tipo', ad: 'Tontura, náusea, cefaleia.', ci: 'IMAO; IR ou hepática grave.' }
    ] })
  ];

  // Mantém os grupos que o manual não cobre (humor, álcool e tabaco, TDAH) e a porta.
  const manter = ['guia-psiq-humor', 'guia-psiq-substancias', 'guia-psiq-tdah'];
  window.GUIAS = PSIQ.concat(window.GUIAS.filter(x => x.grupo !== 'psiq' || manter.includes(x.id)));
})();
