import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisData, QuestionnaireData } from "../types";

const getApiKey = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY is not defined in the environment.");
  }
  return key;
};

export async function analyzeAnalysis(text: string, questionnaire?: QuestionnaireData): Promise<AnalysisData> {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  
  try {
    const questionnaireContext = questionnaire ? `
    ### CONTEXTO DO PACIENTE (QUESTIONÁRIO):
    - Motivo: ${questionnaire.reason}
    - Sexo: ${questionnaire.sex}
    - Idade: ${questionnaire.age} anos
    - IMC: ${questionnaire.bmi} (${questionnaire.bmiStatus})
    - Condições: ${questionnaire.conditions.join(", ") || "Nenhuma"}
    - Medicamentos: ${questionnaire.medications || "Nenhum"}
    - Suplementos: ${questionnaire.supplements || "Nenhum"}
    - Sono: ${questionnaire.sleepHours}h
    - Stress: ${questionnaire.stressLevel}/5
    - Atividade Física: ${questionnaire.physicalActivity}
    - Dieta: ${questionnaire.dietType}
    - Sintomas: ${questionnaire.symptoms.join(", ") || "Nenhum"}
    - Observações: ${questionnaire.observations || "Nenhuma"}
    ` : "";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analisa os seguintes resultados de análises de sangue e extrai os marcadores, considerando o contexto do paciente fornecido.
    Usa um tom informal mas profissional em Português de Portugal. 
    Foca-te numa abordagem de medicina integrativa, identificando valores ótimos (não apenas os de referência laboratoriais).
    
    ${questionnaireContext}
    
    ### REGRAS CRÍTICAS DE CONTEÚDO:
    1. **Análise por Sistemas**: Gera análises para os seguintes sistemas (se aplicável aos marcadores): “Sistema Metabólico”, “Eixo Hormonal e Tiróide”, “Cardiovascular”, “Imunidade/Inflamação”, “Fígado e Detox”, “Rins e Equilíbrio de Fluidos”, “Nutrição e Micronutrientes”.
       - Para cada sistema, escreve um parágrafo de 3–5 frases explicando o papel do sistema, o significado de resultados fora do ideal e relacionando com sinais/sintomas comuns (ex: fadiga, queda de cabelo, etc.), sem fazer diagnósticos fechados.
       - O parágrafo DEVE começar com uma frase de interpretação do score (ex: "Score 65/100 – há espaço claro para otimização metabólica").
       - Usa linguagem condicional: "pode sugerir", "pode aumentar o risco", "vale a pena discutir com o teu médico".
       - Atribui um score de 0-100.

    2. **Recomendações Personalizadas**: Gera exatamente três categorias: "Suplementação", "Estilo de Vida" e "Nutrição".
       - **Suplementação**: 3–5 frases sobre quando considerar suplementos (vitamina D, B12, ferro, etc.) com base nos resultados, citando o racional fisiológico e níveis de evidência. Inclui alertas de segurança. Termina com: “Nunca inicies suplementação sem discutir com o teu médico ou nutricionista, especialmente se tens doenças crónicas ou tomas medicação.”
       - **Estilo de Vida**: 4–6 recomendações práticas e específicas (ex: caminhadas de 10-20 min após refeições) sobre movimento, sono, stress e hábitos diários.
       - **Nutrição**: 4–6 recomendações favorecendo padrões mediterrânicos, fibras, redução de ultraprocessados. Dá exemplos concretos (leguminosas, vegetais de folha verde). Inclui avisos de segurança (doença renal, anticoagulantes).

    3. **Perguntas para o Médico**: Cria 5–10 perguntas abertas e respeitosas para facilitar o diálogo colaborativo (ex: "Como estes resultados podem afetar o meu risco cardiovascular?").

    4. **Segurança**: NÃO faças diagnósticos. NÃO indiques doses. NÃO sugiras alterar medicação. Reforça sempre a necessidade de avaliação médica.

    Texto da análise:
    ${text}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          markers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                abbr: { type: Type.STRING },
                value: { type: Type.NUMBER },
                unit: { type: Type.STRING },
                status: { 
                  type: Type.STRING,
                  enum: ["optimal", "attention", "alert"]
                },
                refRange: { 
                  type: Type.OBJECT,
                  properties: {
                    min: { type: Type.NUMBER },
                    max: { type: Type.NUMBER }
                  },
                  required: ["min", "max"]
                },
                optimalRange: { 
                  type: Type.OBJECT,
                  properties: {
                    min: { type: Type.NUMBER },
                    max: { type: Type.NUMBER }
                  },
                  required: ["min", "max"]
                },
                displayRange: { 
                  type: Type.OBJECT,
                  properties: {
                    min: { type: Type.NUMBER },
                    max: { type: Type.NUMBER }
                  },
                  required: ["min", "max"]
                },
                description: { type: Type.STRING }
              },
              required: ["name", "abbr", "value", "unit", "status", "refRange", "optimalRange", "displayRange", "description"]
            }
          },
          systemAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                system: { type: Type.STRING },
                score: { type: Type.NUMBER },
                summary: { type: Type.STRING }
              },
              required: ["system", "score", "summary"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                text: { type: Type.STRING }
              },
              required: ["category", "text"]
            }
          },
          doctorQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          date: { type: Type.STRING }
        },
        required: ["markers", "systemAnalysis", "recommendations", "doctorQuestions", "date"]
      }
    }
  });

    const textResponse = response.text || "{}";
    // Clean up potential markdown code blocks if the model ignored responseMimeType
    const jsonString = textResponse.replace(/```json\n?|```/g, "").trim();
    const result = JSON.parse(jsonString);
    return result as AnalysisData;
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    // If it's a 400 error with "API key not valid", give a better message
    if (error.message?.includes("API key not valid")) {
      throw new Error("A chave da API do Gemini não é válida. Por favor, verifica as configurações no AI Studio.");
    }
    throw new Error(error.message || "Erro ao processar a análise da análise.");
  }
}
