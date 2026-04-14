import { AnalysisData } from "./types";

export const MOCK_ANALYSIS_DATA: AnalysisData = {
  date: "24 de março de 2026 às 20:25",
  markers: [
    {
      name: "Colesterol Total",
      abbr: "CT",
      value: 215,
      unit: "mg/dL",
      status: "alert",
      refRange: { min: 120, max: 200 },
      optimalRange: { min: 150, max: 185 },
      displayRange: { min: 100, max: 250 },
      description: "O colesterol total está acima do limite laboratorial. Numa visão integrativa, procuramos valores mais baixos para reduzir o risco cardiovascular."
    },
    {
      name: "LDL Colesterol",
      abbr: "LDL",
      value: 138,
      unit: "mg/dL",
      status: "alert",
      refRange: { min: 0, max: 130 },
      optimalRange: { min: 0, max: 100 },
      displayRange: { min: 0, max: 180 },
      description: "O 'mau' colesterol está elevado. É importante avaliar a qualidade das partículas e o contexto inflamatório."
    },
    {
      name: "HDL Colesterol",
      abbr: "HDL",
      value: 52,
      unit: "mg/dL",
      status: "attention",
      refRange: { min: 40, max: 80 },
      optimalRange: { min: 55, max: 80 },
      displayRange: { min: 30, max: 90 },
      description: "O 'bom' colesterol está dentro da referência, mas poderia ser ligeiramente superior para melhor proteção."
    },
    {
      name: "Triglicerídeos",
      abbr: "TG",
      value: 145,
      unit: "mg/dL",
      status: "attention",
      refRange: { min: 40, max: 150 },
      optimalRange: { min: 40, max: 100 },
      displayRange: { min: 30, max: 180 },
      description: "Valor no limite superior. Sugere consumo excessivo de hidratos de carbono refinados ou frutose."
    },
    {
      name: "Glicose em Jejum",
      abbr: "GLI",
      value: 92,
      unit: "mg/dL",
      status: "attention",
      refRange: { min: 70, max: 99 },
      optimalRange: { min: 72, max: 86 },
      displayRange: { min: 60, max: 110 },
      description: "Dentro da referência, mas acima do ideal integrativo. Pode indicar início de resistência à insulina."
    },
    {
      name: "Hemoglobina Glicada",
      abbr: "HbA1c",
      value: 5.4,
      unit: "%",
      status: "optimal",
      refRange: { min: 4, max: 5.7 },
      optimalRange: { min: 4, max: 5.2 },
      displayRange: { min: 3.5, max: 6.5 },
      description: "Excelente controlo glicémico médio nos últimos 3 meses."
    },
    {
      name: "TSH",
      abbr: "TSH",
      value: 2.8,
      unit: "µUI/mL",
      status: "attention",
      refRange: { min: 0.4, max: 4 },
      optimalRange: { min: 1, max: 2.5 },
      displayRange: { min: 0, max: 5 },
      description: "Pode indicar uma tiroide ligeiramente lenta (hipotiroidismo subclínico funcional)."
    },
    {
      name: "Vitamina D (25-OH)",
      abbr: "VIT-D",
      value: 22,
      unit: "ng/mL",
      status: "attention",
      refRange: { min: 20, max: 100 },
      optimalRange: { min: 50, max: 80 },
      displayRange: { min: 0, max: 120 },
      description: "Níveis insuficientes para suporte imunitário e ósseo ideal."
    },
    {
      name: "Ferritina",
      abbr: "FERR",
      value: 18,
      unit: "ng/mL",
      status: "attention",
      refRange: { min: 13, max: 150 },
      optimalRange: { min: 50, max: 100 },
      displayRange: { min: 0, max: 180 },
      description: "Reservas de ferro baixas, o que pode causar fadiga e queda de cabelo."
    },
    {
      name: "PCR Ultrassensível",
      abbr: "PCR-us",
      value: 0.4,
      unit: "mg/L",
      status: "optimal",
      refRange: { min: 0, max: 3 },
      optimalRange: { min: 0, max: 1 },
      displayRange: { min: 0, max: 5 },
      description: "Baixo nível de inflamação sistémica."
    },
    {
      name: "Vitamina B12",
      abbr: "B12",
      value: 310,
      unit: "pg/mL",
      status: "attention",
      refRange: { min: 200, max: 900 },
      optimalRange: { min: 500, max: 900 },
      displayRange: { min: 100, max: 1000 },
      description: "Dentro da referência, mas longe do ideal para suporte neurológico e energético."
    },
    {
      name: "Potássio",
      abbr: "K+",
      value: 4.1,
      unit: "mEq/L",
      status: "optimal",
      refRange: { min: 3.5, max: 5 },
      optimalRange: { min: 3.8, max: 4.5 },
      displayRange: { min: 3, max: 6 },
      description: "Nível de potássio equilibrado."
    }
  ],
  systemAnalysis: [
    {
      system: "Sistema Metabólico",
      score: 72,
      summary: "Score 72/100 – Há espaço para otimização metabólica. Este sistema regula como o teu corpo transforma alimentos em energia. Valores de glicose e hemoglobina glicada ligeiramente acima do ideal integrativo podem sugerir uma dificuldade inicial no processamento de hidratos de carbono. Se sentes cansaço após as refeições ou dificuldade em perder peso, vale a pena discutir com o teu médico estratégias de otimização metabólica."
    },
    {
      system: "Eixo Hormonal e Tiróide",
      score: 68,
      summary: "Score 68/100 – A tua tiróide pode estar a trabalhar com esforço extra. A tiróide é o 'maestro' do teu metabolismo, influenciando a energia, o humor e a temperatura corporal. Um TSH no limite superior do intervalo ótimo pode indicar que a glândula está a trabalhar com esforço extra, o que se pode manifestar como fadiga ou sensibilidade ao frio. É recomendável avaliar os níveis de T4 livre e anticorpos em conjunto com o teu médico assistente."
    },
    {
      system: "Cardiovascular",
      score: 62,
      summary: "Score 62/100 – Perfil lipídico requer atenção preventiva. O sistema cardiovascular transporta oxigénio e nutrientes para todo o corpo. O perfil lipídico com LDL e Colesterol Total elevados pode aumentar o risco de deposição de placas nas artérias a longo prazo. Uma abordagem preventiva focada na qualidade das gorduras e no controlo da inflamação é fundamental para proteger a tua saúde cardíaca."
    },
    {
      system: "Imunidade e Inflamação",
      score: 85,
      summary: "Score 85/100 – Boa resiliência inflamatória, mas com carência vitamínica. Este sistema protege o corpo contra invasores e repara tecidos danificados. O valor de PCR ultrassensível indica um baixo nível de inflamação sistémica no momento, o que é um excelente sinal de resiliência. Contudo, a Vitamina D abaixo do ideal pode comprometer a resposta imunitária eficiente, pelo que a sua otimização deve ser discutida clinicamente."
    },
    {
      system: "Nutrição e Micronutrientes",
      score: 55,
      summary: "Score 55/100 – Carências nutricionais significativas identificadas. Os micronutrientes são essenciais para milhares de reações bioquímicas diárias. Níveis baixos de Ferritina, Vitamina D e B12 sugerem reservas insuficientes que podem impactar diretamente os teus níveis de energia e clareza mental. A correção destas carências através da alimentação e, se necessário, suplementação orientada, é um passo prioritário para o teu bem-estar."
    }
  ],
  recommendations: [
    {
      category: "Suplementação",
      text: "Com base nos teus níveis de Vitamina D, Ferritina e B12, pode fazer sentido considerar uma suplementação direcionada para repor estas reservas essenciais. Estudos clínicos sugerem que a otimização destes marcadores está associada a melhorias significativas na função imunitária, níveis de energia e saúde cognitiva. A suplementação deve ser sempre personalizada, pois o excesso de certas vitaminas ou minerais pode ter riscos. Nunca inicies suplementação sem discutir com o teu médico ou nutricionista, especialmente se tens doenças crónicas ou tomas medicação."
    },
    {
      category: "Estilo de Vida",
      text: "• Implementa caminhadas rápidas de 10–20 minutos logo após as refeições principais para melhorar a sensibilidade à insulina.\n• Prioriza o ritmo circadiano, procurando exposição solar direta logo pela manhã e reduzindo a luz azul 2 horas antes de dormir.\n• Pratica técnicas de respiração consciente (como o método 4-7-8) durante 5 minutos ao final do dia para reduzir o impacto do stress no cortisol.\n• Garante 7-8 horas de sono de qualidade para permitir a reparação celular e o equilíbrio hormonal adequado."
    },
    {
      category: "Nutrição",
      text: "• Adota um padrão alimentar mediterrânico, rico em azeite, vegetais de folha verde e leguminosas para suporte cardiovascular.\n• Aumenta o consumo de fontes de ferro (como lentilhas ou carnes magras) acompanhadas de vitamina C para melhorar a absorção, dada a ferritina baixa.\n• Reduz drasticamente o consumo de açúcares simples e farinhas refinadas para estabilizar a glicose e os triglicerídeos.\n• Inclui sementes de linhaça ou nozes diariamente para aumentar o aporte de ómega-3 vegetal. Nota: Se utilizas medicação anticoagulante ou tens histórico de cálculos renais, consulta o teu nutricionista antes de grandes alterações."
    }
  ],
  doctorQuestions: [
    "Como é que estes níveis de LDL e Colesterol Total afetam o meu risco cardiovascular a longo prazo?",
    "Considerando o meu TSH e os sintomas de fadiga, faria sentido investigar mais a fundo a função da tiróide?",
    "Dada a minha ferritina e B12 baixas, que tipo de investigação adicional sugere para perceber a causa?",
    "Que mudanças de estilo de vida considera mais prioritárias para melhorar a minha sensibilidade à insulina?",
    "Tendo em conta o meu histórico e medicação atual, que suplementos (se algum) seriam seguros e adequados para mim?",
    "Com que frequência recomenda repetirmos estas análises para monitorizar a evolução destes marcadores?"
  ]
};
