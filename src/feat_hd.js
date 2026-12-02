/* ================= Dose humana adulta de referência (bula) — pré-preenche a estimativa extra-label ================= */
// chave = princípio ativo agrupado (maiúsculas) → [mg por tomada, intervalo em horas, observação]
const HD={
"DICLOFENACO":[50,8],"IBUPROFENO":[400,8],"NIMESULIDA":[100,12],"NAPROXENO":[250,12],"CETOROLACO":[10,6,"Uso oral por no máximo 5 dias."],"TROMETAMOL CETOROLACO":[10,6,"Uso oral por no máximo 5 dias."],"CELECOXIBE":[100,12],"ETORICOXIBE":[60,24],"TENOXICAM":[20,24],"ACECLOFENACO":[100,12],"ÁCIDO MEFENÂMICO":[500,8],"LOXOPROFENO":[60,8],"FLURBIPROFENO":[50,8],"PARACETAMOL":[500,6],
"ROSUVASTATINA":[10,24],"SINVASTATINA":[20,24],"ATORVASTATINA":[20,24],"PITAVASTATINA":[2,24],"CIPROFIBRATO":[100,24],"EZETIMIBA":[10,24],
"ZOLPIDEM":[10,24,"À noite."],"ESZOPICLONA":[2,24],"QUETIAPINA":[25,12,"Dose inicial; aumenta gradualmente."],"OLANZAPINA":[5,24],"RISPERIDONA":[1,24],"ARIPIPRAZOL":[10,24],
"DESVENLAFAXINA":[50,24],"VENLAFAXINA":[37.5,12],"DULOXETINA":[30,24],"BUPROPIONA":[150,24],"VORTIOXETINA":[10,24],"AGOMELATINA":[25,24],"ESCITALOPRAM":[10,24],"CITALOPRAM":[20,24],"PAROXETINA":[20,24],"NORTRIPTILINA":[25,24],
"BROMAZEPAM":[3,8],"CLONAZEPAM":[0.5,12],"ALPRAZOLAM":[0.5,8],"LORAZEPAM":[1,8],"NITRAZEPAM":[5,24],
"FENITOÍNA":[100,8],"VALPROATO":[250,8],"DIVALPROATO":[250,8],"ÁCIDO VALPRÓICO":[250,8],"OXCARBAZEPINA":[300,12],"CARBAMAZEPINA":[200,12],"LAMOTRIGINA":[25,24,"Dose inicial; aumenta gradualmente."],"LACOSAMIDA":[50,12],"TOPIRAMATO":[25,12],"CARBONATO DE LÍTIO":[300,12],
"DONEPEZILA":[5,24],"GALANTAMINA":[4,12],"RIVASTIGMINA":[1.5,12],"PRAMIPEXOL":[0.125,8],"RASAGILINA":[1,24],"BIPERIDENO":[2,12],"METILFENIDATO":[5,12],
"LEVOFLOXACINO":[500,24],"MOXIFLOXACINO":[400,24],"OFLOXACINO":[200,12],"CIPROFLOXACINO":[500,12],"NORFLOXACINO":[400,12],"AZITROMICINA":[500,24],"CLARITROMICINA":[500,12],"CEFACLOR":[250,8],"FENOXIMETILPENICILINA":[500,6],"LIMECICLINA":[300,24],"NITROFURANTOÍNA":[100,12],
"ACICLOVIR":[400,8],"VALACICLOVIR":[500,12],"LAMIVUDINA":[150,12],
"DESLORATADINA":[5,24],"FEXOFENADINA":[120,24],"LEVOCETIRIZINA":[5,24],"BILASTINA":[20,24],"CETIRIZINA":[10,24],"LORATADINA":[10,24],"CETOTIFENO":[1,12],
"BROMOPRIDA":[10,8],"TRIMEBUTINA":[100,8],"PINAVÉRIO":[50,8],"MEBEVERINA":[135,8],"RACECADOTRILA":[100,8],"PANTOPRAZOL":[40,24],"ESOMEPRAZOL":[40,24],"LANSOPRAZOL":[30,24],"LOPERAMIDA":[2,8],
"ACEBROFILINA":[100,12],"DROPROPIZINA":[30,8],"LEVODROPROPIZINA":[60,8],"ACETILCISTEÍNA":[200,8],"CARBOCISTEÍNA":[500,8],
"BETAISTINA":[16,8],"FLUNARIZINA":[10,24],"CINARIZINA":[25,8],"MECLOZINA":[25,24],"CICLOBENZAPRINA":[5,8],"NARATRIPTANA":[2.5,24],"SUMATRIPTANA":[50,24],
"DOXAZOSINA":[1,24,"Dose inicial (hipotensão na primeira dose)."],"TANSULOSINA":[0.4,24],"DUTASTERIDA":[0.5,24],"SOLIFENACINA":[5,24],"DARIFENACINA":[7.5,24],
"OLMESARTANA MEDOXOMILA":[20,24],"VALSARTANA":[80,24],"CANDESARTANA CILEXETILA":[8,24],"NEBIVOLOL":[5,24],"BISOPROLOL":[2.5,24],"CARVEDILOL":[6.25,12],"METOPROLOL":[50,12],"INDAPAMIDA":[2.5,24],"CLORTALIDONA":[12.5,24],"METILDOPA":[250,8],"LEVANLODIPINO":[2.5,24],"LERCANIDIPINO":[10,24],"NIFEDIPINO":[20,12,"Forma retard."],"NITRENDIPINO":[20,24],"PERINDOPRIL":[4,24],"VERAPAMIL":[80,8],"PROPAFENONA":[150,8],"IVABRADINA":[5,12],"ISOSSORBIDA":[20,12],"TRIMETAZIDINA":[35,12],
"APIXABANA":[5,12],"TICAGRELOR":[90,12],"TICLOPIDINA":[250,12],"CILOSTAZOL":[100,12],
"GLIBENCLAMIDA":[5,24],"GLICLAZIDA":[30,24],"GLIMEPIRIDA":[1,24],"PIOGLITAZONA":[15,24],"SITAGLIPTINA":[100,24],"LINAGLIPTINA":[5,24],"VILDAGLIPTINA":[50,12],"DAPAGLIFLOZINA":[10,24],
"COLCHICINA":[0.5,12],"GLICOSAMINA":[1500,24],"DEFLAZACORTE":[6,24,"A dose humana varia de 6 a 90 mg/dia conforme a indicação."],"OXICODONA":[10,12,"Liberação controlada."]
};

// ---- ampliação: [mg, intervalo h (0 = dose única), observação, "inj" se injetável, "kg" se a dose da bula é por kg]
Object.assign(HD,{
"IBANDRONATO":[150,720,"Uma vez por mês."],"RISEDRONATO":[35,168],"SUGAMADEX":[2,0,"Reversão de bloqueio moderado (rocurônio/vecurônio).","inj","kg"],"TOBRAMICINA":[5,24,"","inj","kg"],"CISATRACÚRIO":[0.15,0,"Dose de intubação.","inj","kg"],
"DAPTOMICINA":[6,24,"","inj","kg"],"TEICOPLANINA":[6,24,"Após dose de ataque.","inj","kg"],"TIGECICLINA":[50,12,"Após ataque de 100 mg.","inj"],"GANCICLOVIR":[5,12,"","inj","kg"],"FOSAPREPITANTO DIMEGLUMINA":[150,0,"Antes da quimioterapia.","inj"],
"OXACILINA":[1000,6,"","inj"],"CASPOFUNGINA":[50,24,"Após ataque de 70 mg.","inj"],"ANIDULAFUNGINA":[100,24,"Após ataque de 200 mg.","inj"],"MICAFUNGINA":[100,24,"","inj"],"AZTREONAM":[1000,8,"","inj"],"CEFOTAXIMA":[1000,12,"","inj"],"TERLIPRESSINA":[1,6,"","inj"],
"PANCURÔNIO":[0.1,0,"Dose de intubação.","inj","kg"],"VECURÔNIO":[0.1,0,"Dose de intubação.","inj","kg"],"CLORETO DE SUXAMETÔNIO":[1,0,"Dose de intubação.","inj","kg"],"ESCETAMINA":[0.5,0,"Indução anestésica (0,5–1 mg/kg).","inj","kg"],"METILSULFATO DE NEOSTIGMINA":[0.04,0,"Reversão de bloqueio, com anticolinérgico.","inj","kg"],
"ADENOSINA":[6,0,"Bolus IV rápido.","inj"],"PARECOXIBE":[40,12,"","inj"],"PALONOSETRONA":[0.25,0,"Antes da quimioterapia.","inj"],"METILERGOMETRINA":[0.2,0,"IM.","inj"],"TIOCOLCHICOSÍDEO":[4,12,"","inj"],
"AXETILCEFUROXIMA":[250,12],"AXETIL CEFUROXIMA":[250,12],"ERITROMICINA":[500,6],"ETAMBUTOL":[15,24,"","","kg"],"ISONIAZIDA":[300,24],"PIRAZINAMIDA":[25,24,"","","kg"],"RIFAXIMINA":[550,12],"VALGANCICLOVIR":[900,24],"ENTECAVIR":[0.5,24],"DOLUTEGRAVIR":[50,24],"EFAVIRENZ":[600,24],"NEVIRAPINA":[200,24],
"CLOZAPINA":[12.5,12,"Dose inicial."],"LURASIDONA":[40,24],"TIORIDAZINA":[25,12],"FLUFENAZINA":[2.5,12],"LEVOMEPROMAZINA":[25,12],"PALIPERIDONA":[6,24],"AMISSULPRIDA":[50,24],"ZIPRASIDONA":[20,12],
"LISDEXANFETAMINA":[30,24],"ATOMOXETINA":[40,24],"MODAFINILA":[200,24],"ARMODAFINILA":[150,24],"FLUNITRAZEPAM":[1,24],"FLURAZEPAM":[15,24],"ESTAZOLAM":[1,24],"ZOPICLONA":[7.5,24],"RAMELTEONA":[8,24],
"ETOSSUXIMIDA":[250,12],"PRIMIDONA":[250,12,"Iniciar com 125 mg/dia e aumentar."],"VIGABATRINA":[500,12],"RUFINAMIDA":[200,12],"PERAMPANEL":[2,24],"PIRACETAM":[800,8],"RILUZOL":[50,12],"FAMPRIDINA":[10,12],
"TRIEXIFENIDIL":[2,8],"TIZANIDINA":[2,8],"ORFENADRINA":[100,12],"TAPENTADOL":[50,6],"INDOMETACINA":[25,8],"LORNOXICAM":[8,12],"CLONIXINA":[125,8],"DIACEREÍNA":[50,12],"BENZBROMARONA":[50,24],
"EDOXABANA":[60,24],"ETEXILATO DE DABIGATRANA":[150,12],"PRASUGREL":[10,24],"ANAGRELIDA":[0.5,12],
"IRBESARTANA":[150,24],"LACIDIPINO":[4,24],"MANIDIPINO":[10,24],"NIFEDIPINA":[20,12,"Forma retard."],"RILMENIDINA":[1,24],"RANOLAZINA":[500,12],"PROPATILNITRATO":[10,8],"BOSENTANA":[62.5,12],"AMBRISENTANA":[5,24],"RIOCIGUATE":[1,8],"PRAVASTATINA":[20,24],"GENFIBROZILA":[600,12],
"EMPAGLIFLOZINA":[10,24],"CANAGLIFLOZINA":[100,24],"ALOGLIPTINA":[25,24],"SAXAGLIPTINA":[5,24],"GLICAZIDA":[30,24],"LEVANLODIPINO HEMIPENTAIDRATADO":[2.5,24],"HIDROGENOTARTARATO DE RIVASTIGMINA":[1.5,12],
"RANITIDINA":[150,12],"RABEPRAZOL":[20,24],"DEXLANSOPRAZOL":[30,24],"VONOPRAZANA":[20,24],"PRUCALOPRIDA":[2,24],"PICOSSULFATO":[5,24],"OTILÔNIO":[40,8],"BUTIL BROMETO DE ESCOPOLAMINA":[10,8],"GLICOPIRRÔNIO":[1,12],"ORLISTATE":[120,8],
"CLORETO DE TRÓSPIO":[20,12],"MIRABEGRONA":[25,24],"FENAZOPIRIDINA":[200,8],"DANAZOL":[100,12],"DIDROGESTERONA":[10,12],"PROPILTIOURACILA":[100,8],"CINACALCETE":[30,24],"SEVELÂMER":[800,8,"Com as refeições (quelante de fósforo)."],
"FERRIPOLIMALTOSE":[100,24,"Ferro elementar."],"HIDRÓXIDO FÉRRICO":[100,24,"Ferro elementar."],"MECOBALAMINA":[0.5,8],"DIOSMINA":[500,12],"DOBESILATO":[500,12],"EBASTINA":[10,24],"BAMIFILINA":[600,12],"ROFLUMILASTE":[0.5,24],
"ZOLMITRIPTANA":[2.5,0],"RIZATRIPTANA":[10,0],"ÁCIDO TIÓCTICO":[600,24],"SULBUTIAMINA":[200,12],"VIMPOCETINA":[5,8],"TOFACITINIBE":[5,12],"SIROLIMO":[2,24],"BICALUTAMIDA":[50,24],"ANASTROZOL":[1,24],"LETROZOL":[2.5,24],"TAMOXIFENO":[20,24]
});
Object.assign(HD,{"SEMAGLUTIDA":[0.25,168,"Dose inicial da caneta SC semanal (humano: escalonamento até 1–2,4 mg/semana). Forma oral (Rybelsus): 3 mg/dia.","inj"],"TIRZEPATIDA":[2.5,168,"Dose inicial SC semanal (humano: escalonamento até 15 mg/semana).","inj"],"LIRAGLUTIDA":[0.6,24,"Dose inicial SC diária (humano: até 1,8–3 mg/dia).","inj"],"DULAGLUTIDA":[0.75,168,"Dose inicial SC semanal.","inj"]});
ALO_R.push([/glutida|tirzepatida|exenatida|lixisenatida/i,"*","grave","Agonista de GLP-1 (peptídeo injetável): a evidência em animais é muito limitada — há estudos com exenatida de liberação prolongada em gatos diabéticos e estudos experimentais com liraglutida/semaglutida em cães e gatos. Efeitos esperados: hiporexia, vômito, diarreia e perda de peso; risco de pancreatite e hipoglicemia quando associado à insulina. Não use para emagrecimento sem plano nutricional; comece muito abaixo da estimativa, monitore glicemia, apetite e peso."]);
function hdFor(fi){const g=typeof farmGOf==="function"?farmGOf(fi):null;return g&&HD[g.k]?HD[g.k]:null}
ALO_R.push([/valaciclovir|famciclovir/i,["cat"],"bloq","Valaciclovir é fatal para gatos (necrose hepática e mielossupressão); famciclovir só com dose felina publicada."]);
