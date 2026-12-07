// ===== EXPANSÃO 5: grandes animais — doses adicionais em monografias existentes e novas monografias =====
global.DPATCH=[
 {n:"Oxitetraciclina",d:{horse:[6.6,6.6,"IV lenta (diluída)","q24h","Erliquiose/anaplasmose equina e febre do cavalo Potomac. Risco de colite e nefrotoxicidade — hidratação e monitoração."]}},
 {n:"Florfenicol",x:{horse:"Evitar — associado a diarreia/colite grave em equinos."}},
 {n:"Cetoprofeno",d:{sr:[3,3,"IV/IM","q24h","Ovinos e caprinos: analgesia e anti-inflamatório (máx. 3–5 dias). Respeitar período de carência."]}},
 {n:"Butorfanol",d:{sr:[0.05,0.1,"IV/IM","q4h","Analgesia/sedação leve em ovinos e caprinos; pode associar a xilazina em dose baixa."]}},
 {n:"Atropina",d:{pig:[0.02,0.04,"IM/SC","dose única","Medicação pré-anestésica (reduz secreções e bradicardia)."]}},
 {n:"Glicose 50%",d:{cattle:[null,null,"IV lenta","dose única","500 mL por vaca adulta na cetose/hipoglicemia; associar propilenoglicol VO 300 mL/dia por 3–5 dias."]}}
];
D.push(
{n:"Isoflupredona (acetato)",b:"Predef 2X",c:"cort",p:"Susp. inj. 2 mg/mL",m:"Glicocorticoide de ação prolongada com efeito gliconeogênico.",i:"Cetose primária em vacas leiteiras; processos inflamatórios em bovinos.",ci:"Terço final da gestação (pode induzir aborto ou parto), infecções sem cobertura antimicrobiana, úlceras.",ae:"Imunossupressão, hipocalemia (doses repetidas), queda transitória da produção de leite.",u:"",conc:0,tab:0,d:{cattle:[null,null,"IM","dose única (repetir em 12–24 h se necessário)","10–20 mg por vaca (5–10 mL) na cetose, junto com glicose IV e propilenoglicol VO. Respeitar carência de leite e carne."]}}
);
