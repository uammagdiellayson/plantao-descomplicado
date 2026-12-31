/* Guias de consulta rápida: psiquiatria ambulatorial e medicação na porta.
   Texto próprio. Rascunho: depende da revisão do médico.
   Linha de remédio: [nome e apresentação, início → faixa usual · máximo, receita, atenção] */
window.GUIAS = [
  { id: 'guia-psiq-antidepressivos', grupo: 'psiq', ic: '🌤️', nome: 'Antidepressivos', sub: 'ISRS, duais, atípicos e tricíclicos',
    sin: 'psiquiatria depressao ansiedade toc panico sertralina fluoxetina escitalopram citalopram paroxetina venlafaxina duloxetina bupropiona mirtazapina trazodona amitriptilina nortriptilina clomipramina',
    antes: ['Pergunte sobre ideação suicida e rastreie bipolaridade antes de iniciar.', 'Reavalie em 2 a 4 semanas; efeito pleno em 4 a 8 semanas.', 'Com risco de suicídio, evite tricíclico e dispense pouca quantidade.'],
    remedios: [
      ['Sertralina 50 e 100 mg', '50 mg/dia (25 mg se muito ansioso ou idoso) → 50 a 200 · máx. 200', 'C1 (2 vias)', 'Primeira escolha na gestação e amamentação e no cardiopata.'],
      ['Fluoxetina 20 mg', '20 mg de manhã → 20 a 60 · máx. 80', 'C1 (2 vias)', 'Meia-vida longa. Inibe CYP2D6 (tamoxifeno, tricíclicos).'],
      ['Escitalopram 10 e 20 mg', '10 mg (5 mg se ansioso ou idoso) → 10 a 20 · máx. 20; acima de 65 anos, 10', 'C1 (2 vias)', 'Prolonga QT: cuidado com haloperidol e outros.'],
      ['Citalopram 20 mg', '20 mg → 20 a 40 · máx. 40; idoso, 20', 'C1 (2 vias)', 'Prolonga QT.'],
      ['Paroxetina 20 mg', '20 mg → 20 a 40 · máx. 50 a 60', 'C1 (2 vias)', 'Anticolinérgica; sintomas de retirada. Evitar no idoso e na gestação.'],
      ['Venlafaxina XR 37,5, 75 e 150 mg', '37,5 a 75 mg → 75 a 225 · máx. 225', 'C1 (2 vias)', 'Eleva a PA em dose alta; retirada difícil.'],
      ['Duloxetina 30 e 60 mg', '30 mg → 60 · máx. 120', 'C1 (2 vias)', 'Útil se dor crônica. Evitar em hepatopatia e ClCr < 30.'],
      ['Bupropiona 150 mg', '150 mg de manhã → 150 a 300 · máx. 300 (SR) ou 450 (XL)', 'C1 (2 vias)', 'Contraindicada em epilepsia, bulimia, anorexia e abstinência de álcool ou benzodiazepínico.'],
      ['Mirtazapina 15, 30 e 45 mg', '15 mg à noite → 15 a 45 · máx. 45', 'C1 (2 vias)', 'Sedação e ganho de peso.'],
      ['Trazodona 50 e 100 mg', 'Sono: 25 a 100 mg à noite. Depressão: 150 a 400 mg/dia', 'C1 (2 vias)', 'Hipotensão postural; priapismo (procurar PS).'],
      ['Amitriptilina 25 e 75 mg', '25 mg à noite → 75 a 150 · máx. 300', 'C1 (2 vias)', 'Letal em superdose. Evitar no idoso, cardiopata, glaucoma e retenção urinária.'],
      ['Nortriptilina 25 e 50 mg', '25 mg à noite → 75 a 150 · máx. 150', 'C1 (2 vias)', 'Mesmos riscos dos tricíclicos, com menos hipotensão.'],
      ['Clomipramina 25 e 75 mg', '25 mg → 100 a 250 (TOC) · máx. 250', 'C1 (2 vias)', 'Reduz limiar convulsivo.']
    ], fontes: ['Bulas e prática consolidada; doses não conferidas uma a uma', 'Anvisa, carta sobre escitalopram, 2012 (consultada)'] },

  { id: 'guia-psiq-ansioliticos', grupo: 'psiq', ic: '🌙', nome: 'Ansiolíticos e hipnóticos', sub: 'Benzodiazepínicos, Z e alternativas',
    sin: 'psiquiatria ansiedade insonia clonazepam rivotril diazepam alprazolam lorazepam zolpidem hidroxizina buspirona',
    antes: ['Benzodiazepínico e zolpidem: menor dose, por 2 a 4 semanas, com plano de retirada.', 'Evitar no idoso, na apneia do sono, na DPOC grave e junto de opioide ou álcool.'],
    remedios: [
      ['Clonazepam 0,5 e 2 mg; gotas 2,5 mg/mL (1 gota = 0,1 mg)', '0,25 a 0,5 mg de 12/12 h → 0,5 a 2 mg/dia · máx. 4', 'B1 (azul)', 'Meia-vida longa.'],
      ['Diazepam 5 e 10 mg', '2,5 a 5 mg → 5 a 20 mg/dia · máx. 40', 'B1 (azul)', 'Acumula no idoso e no hepatopata.'],
      ['Alprazolam 0,25, 0,5 e 1 mg', '0,25 a 0,5 mg até 8/8 h · máx. 4 mg/dia', 'B1 (azul)', 'Dependência e rebote rápidos.'],
      ['Lorazepam 1 e 2 mg', '0,5 a 1 mg → 2 a 4 mg/dia', 'B1 (azul)', 'Preferir no hepatopata e no idoso.'],
      ['Zolpidem 5 e 10 mg', '5 mg (mulher e idoso) ao deitar · máx. 10', 'B1 (azul)', 'Comportamentos complexos dormindo; suspender se ocorrer.'],
      ['Hidroxizina 25 mg', '25 mg à noite → até 100 mg/dia (idoso, 50)', 'Simples', 'Prolonga QT; anticolinérgica.'],
      ['Buspirona 5 e 10 mg', '5 mg 2 a 3 vezes ao dia → 20 a 30 · máx. 60', 'Confirmar tipo', 'Só no TAG; demora 2 a 4 semanas; não serve para crise.']
    ], fontes: ['Bulas e prática consolidada; doses não conferidas uma a uma', 'Anvisa, voto 91/2024: zolpidem em receita azul (lido em resumo)'] },

  { id: 'guia-psiq-antipsicoticos', grupo: 'psiq', ic: '🧩', nome: 'Antipsicóticos', sub: 'Atípicos, típicos, depósito e clozapina',
    sin: 'psiquiatria psicose esquizofrenia mania risperidona olanzapina quetiapina aripiprazol haloperidol clorpromazina levomepromazina clozapina decanoato',
    antes: ['Antes e no seguimento: peso, PA, glicemia, lipídios e ECG se houver risco de QT.', 'Idoso com demência: aumenta mortalidade; usar menor dose pelo menor tempo.', 'Febre com rigidez e confusão: suspeitar de síndrome neuroléptica maligna.'],
    remedios: [
      ['Risperidona 1, 2 e 3 mg; solução 1 mg/mL', '1 a 2 mg/dia → 2 a 6 · máx. 8 (idoso: 0,25 a 0,5)', 'C1 (2 vias)', 'Sintomas extrapiramidais em dose alta; hiperprolactinemia.'],
      ['Olanzapina 5 e 10 mg', '5 a 10 mg à noite → 10 a 20 · máx. 20', 'C1 (2 vias)', 'Ganho de peso e diabetes. Não associar IM com benzodiazepínico parenteral.'],
      ['Quetiapina 25, 100, 200 mg e XR', '25 a 50 mg à noite → esquizofrenia e mania 400 a 800; depressão bipolar 300 · máx. 800', 'C1 (2 vias)', 'Sedação, hipotensão, QT.'],
      ['Aripiprazol 10, 15 e 20 mg', '5 a 10 mg de manhã → 10 a 30 · máx. 30', 'C1 (2 vias)', 'Acatisia e insônia.'],
      ['Haloperidol 1 e 5 mg; gotas 2 mg/mL', '0,5 a 5 mg/dia → 5 a 15 · máx. usual 20', 'C1 (2 vias)', 'Distonia: biperideno 2 mg. QT.'],
      ['Haloperidol decanoato 50 mg/mL', '50 a 200 mg IM a cada 4 semanas (10 a 20 vezes a dose oral diária)', 'C1 (2 vias)', 'Só após tolerância ao haloperidol oral.'],
      ['Clorpromazina 25 e 100 mg; gotas 40 mg/mL', '25 a 50 mg → 200 a 600 · máx. 1.000', 'C1 (2 vias)', 'Hipotensão, sedação, fotossensibilidade.'],
      ['Levomepromazina 25 e 100 mg', '25 mg à noite → 100 a 300', 'C1 (2 vias)', 'Sedação e hipotensão.'],
      ['Clozapina 25 e 100 mg', '12,5 a 25 mg → 300 a 450 · máx. 800 a 900', 'C1 (2 vias)', 'Psiquiatra. Hemograma semanal por 18 semanas e depois mensal. Miocardite, íleo, convulsão. Se parou 2 dias ou mais, retitular.']
    ], fontes: ['PCDT de transtorno bipolar, relatório preliminar 2025: risperidona, olanzapina, quetiapina e clozapina (lido em resumo)', 'Demais: bulas e prática consolidada'] },

  { id: 'guia-psiq-humor', grupo: 'psiq', ic: '⚖️', nome: 'Estabilizadores do humor', sub: 'Lítio, valproato, carbamazepina, lamotrigina',
    sin: 'psiquiatria bipolar mania litio litemia valproato divalproato acido valproico carbamazepina lamotrigina',
    antes: ['No PS, confira se usa lítio antes de prescrever anti-inflamatório: AINE, diurético tiazídico e IECA elevam a litemia.', 'Mulher em idade fértil: teste de gravidez e contracepção antes de valproato ou carbamazepina.'],
    remedios: [
      ['Carbonato de lítio 300 mg e CR 450 mg', '300 mg/dia → 600 a 1.200 · máx. 1.800, guiado pela litemia', 'C1 (2 vias)', 'Litemia 12 h após a dose: manutenção 0,6 a 0,8; mania 0,8 a 1,2; idoso 0,4 a 0,6 mEq/L. Acima de 1,5, toxicidade. Creatinina, TSH, cálcio.'],
      ['Ácido valproico ou divalproato 250 e 500 mg', '10 a 15 mg/kg/dia → nível 50 a 125 mcg/mL · máx. 60 mg/kg/dia', 'C1 (2 vias)', 'Teratogênico: não usar na gestação. Hepatotoxicidade, pancreatite, plaquetopenia.'],
      ['Carbamazepina 200 e 400 mg', '200 mg/dia → 400 a 1.200 · máx. 1.600', 'C1 (2 vias)', 'Reduz efeito de anticoncepcional e de vários remédios. Hiponatremia, Stevens-Johnson, agranulocitose.'],
      ['Lamotrigina 25, 50 e 100 mg', '25 mg/dia por 2 sem, 50 por 2 sem, 100 por 1 sem, alvo 200. Com valproato: 25 em dias alternados por 2 sem, 25/dia por 2 sem, alvo 100', 'C1 (2 vias)', 'Rash: suspender e avaliar. Parou mais de 5 meias-vidas, retitular do início.']
    ], fontes: ['PCDT de transtorno bipolar, relatório preliminar 2025 (lido em resumo)', 'Titulação com valproato: bula'] },

  { id: 'guia-psiq-substancias', grupo: 'psiq', ic: '🚭', nome: 'Álcool e tabaco', sub: 'Manutenção ambulatorial',
    sin: 'psiquiatria alcool alcoolismo dependencia tabagismo cigarro naltrexona dissulfiram tiamina bupropiona vareniclina nicotina',
    antes: ['Associe seguimento no CAPS AD ou UBS.'],
    remedios: [
      ['Naltrexona 50 mg', '25 mg por alguns dias → 50 mg/dia', 'C1 (2 vias)', 'Não usar com opioide nem na hepatite aguda. Dosar transaminases.'],
      ['Dissulfiram 250 mg', '250 mg/dia, após 12 h sem álcool', 'Confirmar tipo', 'Só com consentimento. Contraindicado em coronariopatia e psicose.'],
      ['Tiamina 300 mg', '1 comprimido ao dia', 'Simples', 'No PS, antes da glicose no etilista.'],
      ['Bupropiona 150 mg (tabaco)', '150 mg por 3 dias → 150 mg de 12/12 h por 12 semanas', 'C1 (2 vias)', 'Marcar a parada para a 2ª semana. Mesmas contraindicações da depressão.'],
      ['Vareniclina 0,5 e 1 mg', '0,5 mg/dia (dias 1 a 3), 0,5 de 12/12 h (4 a 7), depois 1 mg de 12/12 h', 'Simples', 'Náusea, sonhos vívidos. Ajustar se ClCr < 30.']
    ], fontes: ['Bulas e prática consolidada; doses não conferidas uma a uma'] },

  { id: 'guia-psiq-tdah', grupo: 'psiq', ic: '🎯', nome: 'TDAH no adulto', sub: 'Estimulantes',
    sin: 'psiquiatria tdah atencao metilfenidato ritalina lisdexanfetamina venvanse',
    antes: ['Iniciar após diagnóstico formal; checar PA, FC, história cardíaca, psicose, mania e uso de substâncias.'],
    remedios: [
      ['Metilfenidato 10 mg e LA 20, 30, 40 mg', '5 a 10 mg 2 vezes ao dia → 20 a 60 mg/dia', 'A3 (amarela)', 'Insônia, perda de apetite, aumento de PA.'],
      ['Lisdexanfetamina 30, 50 e 70 mg', '30 mg de manhã → 30 a 70 · máx. 70', 'A3 (amarela)', 'Mesmos cuidados.']
    ], fontes: ['Bulas; doses não conferidas uma a uma'] },

  { id: 'guia-porta-dor', grupo: 'porta', ic: '💉', nome: 'Dor e cólica', sub: 'Medicação na unidade, adulto',
    sin: 'porta dor colica renal biliar abdominal lombalgia dipirona cetoprofeno tramadol morfina buscopan escopolamina',
    antes: ['Pergunte alergia, gestação, doença renal, úlcera, anticoagulante, lítio e suspeita de dengue antes de AINE.'],
    rx: [
      ['Dor leve a moderada', 'Dipirona 500 mg/mL – 2 mL (1 g) + 18 mL de água destilada, EV lento, agora'],
      ['Dor moderada, sem contraindicação a AINE', 'Cetoprofeno 100 mg + SF 0,9% 100 mL, EV em 20 minutos'],
      ['Dor forte sem resposta', 'Tramadol 100 mg + SF 0,9% 100 mL, EV em 30 minutos'],
      ['Dor intensa', 'Morfina 10 mg/mL – 1 mL + 9 mL de água destilada (1 mg/mL): 2 a 4 mL EV lento; reavaliar em 15 minutos'],
      ['Cólica', 'Escopolamina 4 mg/mL + dipirona 500 mg/mL – 5 mL + 15 mL de água destilada, EV lento\n(já contém 2,5 g de dipirona: não somar outra dose)']
    ], fontes: ['Apresentações: guia de medicamentos de UPA (seu PDF)', 'Doses: bulas e prática consolidada'] },

  { id: 'guia-porta-nausea', grupo: 'porta', ic: '🤢', nome: 'Náusea, vômito, vertigem e desidratação', sub: 'Medicação na unidade, adulto',
    sin: 'porta nausea vomito vertigem tontura diarreia desidratacao ondansetrona metoclopramida plasil bromoprida dramin epigastralgia omeprazol',
    antes: ['Epigastralgia em adulto com risco cardíaco: ECG antes.', 'Metoclopramida: infundir devagar (acatisia e distonia).'],
    rx: [
      ['Náusea ou vômito', 'Ondansetrona 2 mg/mL – 4 mL (8 mg), EV lento'],
      ['Alternativa', 'Metoclopramida 5 mg/mL – 2 mL (10 mg) + SF 0,9% 100 mL, EV em 15 minutos'],
      ['Vertigem com náusea', 'Dimenidrinato + piridoxina (DL) – 1 ampola de 10 mL + SF 0,9% 100 mL, EV em 20 minutos'],
      ['Desidratação', 'SF 0,9% 500 mL EV aberto; reavaliar e repetir conforme resposta (cautela em idoso, IC e DRC)'],
      ['Epigastralgia', 'Omeprazol 40 mg EV, reconstituído no diluente próprio, lento']
    ], fontes: ['Apresentações: guia de medicamentos de UPA (seu PDF)', 'Doses: bulas e prática consolidada'] },

  { id: 'guia-porta-alergia', grupo: 'porta', ic: '🌿', nome: 'Alergia e broncoespasmo', sub: 'Sem sinais de anafilaxia',
    sin: 'porta alergia urticaria prurido broncoespasmo chiado nebulizacao prometazina hidrocortisona dexametasona fenoterol ipratropio',
    antes: ['Estridor, dispneia, hipotensão ou dois sistemas acometidos é anafilaxia: adrenalina IM e sala vermelha.'],
    rx: [
      ['Urticária com prurido', 'Prometazina 25 mg/mL – 1 a 2 mL (25 a 50 mg), IM profundo'],
      ['Corticoide', 'Hidrocortisona 200 mg EV, ou dexametasona 4 mg/mL – 2,5 mL (10 mg) EV ou IM'],
      ['Broncoespasmo', 'Nebulização: fenoterol 10 gotas (2,5 mg) + ipratrópio 40 gotas (0,5 mg) + SF 0,9% 3 a 5 mL; repetir de 20/20 min, até 3 vezes'],
      ['Anafilaxia (antes de tudo)', 'Adrenalina 1 mg/mL – 0,5 mL (0,5 mg) IM no vasto lateral; repetir em 5 a 15 minutos se necessário']
    ], fontes: ['Apresentações: guia de medicamentos de UPA (seu PDF)', 'Doses: bulas e prática consolidada'] },

  { id: 'guia-porta-pa-glicemia', grupo: 'porta', ic: '🩸', nome: 'PA elevada e hipoglicemia', sub: 'Medicação na unidade, adulto',
    sin: 'porta pressao alta hipertensao pseudocrise captopril hipoglicemia glicose tiamina glucagon',
    antes: ['PA alta sem lesão de órgão-alvo não pede queda rápida: trate dor e ansiedade, repouse e remeça.', 'Não usar nifedipino sublingual.'],
    rx: [
      ['PA muito elevada, sem lesão de órgão-alvo', 'Captopril 25 mg VO; reavaliar a PA em 30 a 60 minutos e encaminhar para ajuste ambulatorial'],
      ['Hipoglicemia com rebaixamento', 'Glicose 50% – 50 mL (25 g) EV; repetir glicemia capilar em 15 minutos'],
      ['Etilista ou desnutrido', 'Tiamina 300 mg IM ou EV, antes ou junto da glicose (não atrasar a glicose)'],
      ['Sem acesso venoso', 'Glucagon 1 mg IM']
    ], fontes: ['Bulas e prática consolidada'] },

  { id: 'guia-porta-agitacao', grupo: 'porta', ic: '🧯', nome: 'Agitação e crise de ansiedade', sub: 'Abordagem verbal primeiro',
    sin: 'porta agitacao psicomotora agressivo surto psicotico ansiedade panico haloperidol prometazina midazolam diazepam abstinencia',
    antes: ['Ambiente seguro e abordagem verbal primeiro. Cheque glicemia, SpO2, temperatura, intoxicação, abstinência, TCE e delirium.', 'Contenção física só como último recurso, com prescrição, vigilância e registro.', 'Não usar diazepam IM (absorção errática). Não fazer prometazina EV.'],
    rx: [
      ['Aceita via oral', 'Risperidona 1 a 2 mg VO, ou diazepam 10 mg VO (ansiedade ou abstinência)'],
      ['Recusa via oral: agitação psicótica ou indefinida', 'Haloperidol 5 mg/mL – 1 mL (5 mg) + prometazina 25 mg/mL – 2 mL (50 mg), IM; reavaliar em 30 minutos antes de repetir'],
      ['Abstinência de álcool ou estimulante', 'Midazolam 5 mg/mL – 1 a 2 mL (5 a 10 mg) IM, com oximetria contínua e material de via aérea'],
      ['Idoso ou delirium', 'Haloperidol 0,5 a 1 mg IM ou VO (evitar em Parkinson e demência de Lewy; checar QT)'],
      ['Crise de ansiedade, causa orgânica afastada', 'Diazepam 10 mg VO (5 mg no idoso)'],
      ['Abstinência de álcool: vitamina', 'Tiamina 300 mg IM ou EV, antes de qualquer glicose']
    ], fontes: ['Protocolos de agitação psicomotora (SES-DF, Einstein): não abri o texto', 'Doses: prática consolidada'] }
];
