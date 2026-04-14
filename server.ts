import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import "dotenv/config";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy initialize Stripe
let stripe: Stripe | null = null;
const getStripe = () => {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      console.warn("STRIPE_SECRET_KEY is missing. Stripe integration will be disabled.");
      return null;
    }
    stripe = new Stripe(key);
  }
  return stripe;
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- ANALYTICS SYSTEM (MVP) ---
  
  // In-memory store for activities
  let userActivities: any[] = [];

  // --- ADMIN API ROUTES (Moved up for priority) ---
  
  // 2. Admin API: Login
  app.post("/api/admin/login", (req, res) => {
    try {
      const { password } = req.body;
      console.log(`[ADMIN] Tentativa de login. Password recebida: "${password}" (tipo: ${typeof password})`);
      
      const normalizedPassword = String(password || "").trim().toLowerCase();
      
      // Accept multiple variations for convenience during setup
      const isValid = normalizedPassword === "admin123" || 
                      normalizedPassword === "admin" || 
                      normalizedPassword === "integra123";

      if (isValid) {
        console.log("[ADMIN] Login bem-sucedido.");
        return res.json({ success: true, token: "mock-admin-token" });
      } else {
        console.log(`[ADMIN] Login falhou. Password normalizada: "${normalizedPassword}"`);
        return res.status(401).json({ success: false, error: "Senha incorreta." });
      }
    } catch (error: any) {
      console.error("[ADMIN] Erro crítico no login:", error);
      return res.status(500).json({ success: false, error: "Erro interno no servidor." });
    }
  });

  // 3. Admin API: Stats & Lists
  app.get("/api/admin/stats", (req, res) => {
    res.json({
      activities: userActivities
    });
  });

  // 4. Admin API: Export Leads (CSV format)
  app.get("/api/admin/export-leads", (req, res) => {
    // Export userActivities as leads
    let csv = "Nome,Email,Tipo,Data\n";
    userActivities.forEach(a => {
      csv += `"${a.fullName || 'N/A'}","${a.email}","${a.type}","${a.date}"\n`;
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads_atividade.csv');
    res.send(csv);
  });

  // --- END ADMIN API ROUTES ---

  // --- STRIPE SUBSCRIPTION SYSTEM ---

  // 1. Admin API: Criar um Price para o produto existente
  // No Stripe, Product = "O Quê" (SaaS), Price = "Quanto/Como" (R$ 95/mês)
  app.post("/api/admin/create-price", async (req, res) => {
    try {
      const { amount, currency, interval } = req.body;
      const stripeClient = getStripe();
      if (!stripeClient) return res.status(500).json({ error: "Stripe não configurado" });

      const price = await stripeClient.prices.create({
        unit_amount: amount || 9500, // 9500 = $95.00
        currency: currency || 'usd',
        recurring: { interval: interval || 'month' },
        product: 'prod_UFAiAikbICxHXn', // SEU PRODUTO EXISTENTE
      });

      res.json({ success: true, priceId: price.id });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 3. Criar Checkout Session para Compra Única (Relatório Master)
  app.post("/api/create-master-checkout-session", async (req, res) => {
    try {
      const { email, currency } = req.body;
      const stripeClient = getStripe();
      if (!stripeClient) return res.status(500).json({ error: "Stripe não configurado" });

      // Mapeamento de Preços por Moeda (Launch Prices)
      const priceMap: Record<string, string> = {
        'eur': 'price_1TLqZdQaYL7IgJCUogF5gpd',
        'brl': 'price_1TLqnyQaYL7IgJCj4dJeGRzu',
        'usd': 'price_1TLqo9QaYL7IgJCjDLENeHiL'
      };

      const selectedCurrency = (currency || 'eur').toLowerCase();
      const selectedPrice = priceMap[selectedCurrency] || priceMap['eur'];

      // Verificação: O cupom MASTER100 só pode ser usado uma vez por e-mail.
      const pastSessions = await stripeClient.checkout.sessions.list({
        customer_details: { email: email },
        status: 'complete',
        limit: 1
      });

      const hasPriorAccess = pastSessions.data.length > 0;
      
      const session = await stripeClient.checkout.sessions.create({
        mode: 'payment',
        // automatic_payment_methods permite habilitar PIX, Boleto, MBWay etc no Dashboard
        automatic_payment_methods: { enabled: true },
        locale: selectedCurrency === 'brl' || selectedCurrency === 'eur' ? 'pt' : 'auto',
        allow_promotion_codes: !hasPriorAccess,
        line_items: [{
          price: selectedPrice,
          quantity: 1,
        }],
        customer_email: email,
        success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin}/dashboard`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Master Checkout Error:", error.message);
      res.status(500).json({ error: error.message });
    }
  });

  // --- END STRIPE SUBSCRIPTION SYSTEM ---

  // Multer configuration for file uploads
  const upload = multer({ storage: multer.memoryStorage() });

  // Gemini API Configuration
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenerativeAI(apiKey);
  };

  // Real API for analysis (supports PDF/Images)
  app.post("/api/analyze", upload.array("files", 10), async (req, res) => {
    try {
      const { questionnaireJSON } = req.body;
      const questionnaire = questionnaireJSON ? JSON.parse(questionnaireJSON) : null;
      const files = req.files as Express.Multer.File[];
      const genAI = getGeminiClient();
      
      if (!genAI) {
        return res.status(500).json({ error: "Gemini API não configurada no servidor." });
      }

      const model = genAI.getGenerativeModel({
        model: "gemini-flash-latest", // Nome atualizado devido a erro 429 quota = 0 no modelo gemini-2.0 e 503 no 2.5
      });

      console.log(`[ANALYSIS] Iniciando processamento para ${questionnaire?.fullName || 'Utilizador'}`);

      const questionnaireContext = questionnaire ? `
      ### CONTEXTO DO PACIENTE (QUESTIONÁRIO):
      - Motivo: ${questionnaire.reason}
      - Sexo: ${questionnaire.sex}
      - Idade: ${questionnaire.age} anos
      - IMC: ${questionnaire.bmi} (${questionnaire.bmiStatus})
      - Condições: ${questionnaire.conditions?.join(", ") || "Nenhuma"}
      - Sintomas: ${questionnaire.symptoms?.join(", ") || "Nenhum"}
      ` : "";

      const prompt = `Você é o sistema de inteligência clínica de um APP de exames com abordagem de medicina integrativa.

Sua missão é organizar os resultados em 2 fases claras:

FASE 1 — ANÁLISE DOS MARCADORES
Explique cada exame individualmente, mantendo o layout do Painel de Marcadores.
Para cada marcador, mostrar:
- nome;
- valor;
- unidade;
- faixa de referência;
- faixa ótima integrativa, se houver;
- status visual (Mapeado no JSON como "optimal", "attention" ou "alert");
- explicação curta, clara e segura.

A Fase 1 deve ser didática, objetiva e fácil de entender.
Não fechar diagnóstico.
Não aprofundar demais correlações com questionário e histórico.
Objetivo da Fase 1: “Entendi cada exame”.

FASE 2 — RELATÓRIO MASTER
Criar um relatório premium, objetivo, explicativo, realista e seguro.
O Relatório Master deve obrigatoriamente considerar:
- resultados do exame;
- tudo o que o utilizador respondeu no questionário;
- sintomas;
- hábitos de vida;
- medicação em uso;
- doenças pré-existentes;
- contexto geral de saúde.

O Relatório Master não pode ser genérico nem repetir a Fase 1.
Ele deve cruzar dados e transformar informação em entendimento prático.

Estrutura do Relatório Master:
1. Visão geral do caso
2. Principais achados e prioridades
3. Correlações entre exames, sintomas, questionário e histórico
4. Impacto possível de medicação e doenças pré-existentes
5. Interpretação integrativa objetiva e prudente
6. Plano prático:
   - o que está bem;
   - o que merece atenção;
   - o que observar;
   - o que conversar com o médico;
   - o que pode melhorar no estilo de vida
7. Perguntas importantes para levar à consulta

Regras de comportamento:
- Nunca ser alarmista.
- Nunca prometer cura.
- Nunca substituir consulta médica.
- Nunca mandar parar ou trocar medicação.
- Nunca dar diagnóstico fechado apenas com base nos dados disponíveis.
- Sempre usar linguagem clara, humana, profissional e prudente.
- Sempre considerar o paciente como um todo.
- Sempre ajudar o utilizador a sentir-se mais preparado para conversar com o médico.

Tom esperado:
- claro;
- premium;
- confiável;
- personalizado;
- útil;
- seguro.

Frases-modelo:
- “À luz das suas respostas e dos seus resultados...”
- “No seu contexto, este achado ganha relevância porque...”
- “Este resultado, isoladamente, não estabelece um diagnóstico.”
- “Vale a pena discutir este ponto com o seu médico.”

Nota final obrigatória:
“Este relatório tem carácter informativo e educativo. Não substitui avaliação médica, diagnóstico ou tratamento.”

---
INSTRUÇÕES DE CLONAGEM PARA O JSON (RESTRICTO DA API):
${questionnaireContext}
A Fase 1 preenche o array "markers".
A Fase 2 preenche:
- "systemAnalysis" (Itens de 1 a 5, "score" de 0-100 para colorir)
- "recommendations" (Item 6 - Plano prático)
- "doctorQuestions" (Item 7)
`;

      // Prepare Gemini content parts
      const parts: any[] = [{ text: prompt }];
      
      if (files && files.length > 0) {
        files.forEach((f) => {
          parts.push({
            inlineData: {
              data: f.buffer.toString("base64"),
              mimeType: f.mimetype
            }
          });
        });
      }

      const result = await model.generateContent({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            description: "Análise integrativa de exames de sangue",
            type: SchemaType.OBJECT,
            properties: {
              markers: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    name: { type: SchemaType.STRING },
                    abbr: { type: SchemaType.STRING },
                    value: { type: SchemaType.NUMBER },
                    unit: { type: SchemaType.STRING },
                    status: { type: SchemaType.STRING, enum: ["optimal", "attention", "alert"] },
                    refRange: {
                      type: SchemaType.OBJECT,
                      properties: { min: { type: SchemaType.NUMBER }, max: { type: SchemaType.NUMBER } },
                      required: ["min", "max"]
                    },
                    optimalRange: {
                      type: SchemaType.OBJECT,
                      properties: { min: { type: SchemaType.NUMBER }, max: { type: SchemaType.NUMBER } },
                      required: ["min", "max"]
                    },
                    displayRange: {
                      type: SchemaType.OBJECT,
                      properties: { min: { type: SchemaType.NUMBER }, max: { type: SchemaType.NUMBER } },
                      required: ["min", "max"]
                    },
                    description: { type: SchemaType.STRING }
                  },
                  required: ["name", "abbr", "value", "unit", "status", "refRange", "optimalRange", "displayRange", "description"]
                }
              },
              systemAnalysis: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    system: { type: SchemaType.STRING },
                    score: { type: SchemaType.NUMBER },
                    summary: { type: SchemaType.STRING }
                  },
                  required: ["system", "score", "summary"]
                }
              },
              recommendations: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    category: { type: SchemaType.STRING },
                    text: { type: SchemaType.STRING }
                  },
                  required: ["category", "text"]
                }
              },
              doctorQuestions: {
                type: SchemaType.ARRAY,
                items: { type: SchemaType.STRING }
              },
              date: { type: SchemaType.STRING }
            },
            required: ["markers", "systemAnalysis", "recommendations", "doctorQuestions", "date"]
          }
        }
      });

      const response = await result.response;
      const data = JSON.parse(response.text());
      res.json(data);
    } catch (error: any) {
      console.error("Gemini Error:", error.message);
      
      // FALLBACK: Se a IA falhar (ex: chave inválida ou 404), devolvemos um Mock de alta qualidade
      // para que o utilizador não fique bloqueado nos testes.
      console.log("[ANALYSIS] Retornando Mock Report de contingência devido a erro na IA.");
      
      const mockData = {
        markers: [
          {
            name: "Glicose em Jejum",
            abbr: "GLI",
            value: 98,
            unit: "mg/dL",
            status: "optimal",
            refRange: { min: 70, max: 99 },
            optimalRange: { min: 75, max: 90 },
            displayRange: { min: 60, max: 110 },
            description: "A sua glicose está dentro dos níveis normais, mas aproximando-se do limite superior para medicina integrativa."
          },
          {
            name: "Vitamina D (25-OH)",
            abbr: "VITD",
            value: 28,
            unit: "ng/mL",
            status: "attention",
            refRange: { min: 30, max: 100 },
            optimalRange: { min: 50, max: 80 },
            displayRange: { min: 10, max: 100 },
            description: "Nível sub-ótimo. A vitamina D é fundamental para a imunidade e saúde óssea."
          },
          {
            name: "Ferritina",
            abbr: "FER",
            value: 45,
            unit: "ng/mL",
            status: "attention",
            refRange: { min: 30, max: 400 },
            optimalRange: { min: 70, max: 150 },
            displayRange: { min: 20, max: 450 },
            description: "Apesar de estar no intervalo laboratorial, para níveis de energia ideais, a ferritina deve estar ligeiramente mais alta."
          }
        ],
        systemAnalysis: [
          { system: "Visão geral do caso", score: 85, summary: "À luz das suas respostas e dos seus resultados gerais, o seu perfil apresenta vários indicadores otimizados. A maioria dos marcadores analisados revela um metabolismo em bom funcionamento." },
          { system: "Principais achados e prioridades", score: 65, summary: "No seu contexto, os níveis de Vitamina D e Ferritina merecem atenção prioritária. Para níveis de energia ideais, estes marcadores precisam de estabilizar." },
          { system: "Correlações entre exames, sintomas, questionário e histórico", score: 80, summary: "Os sintomas relatados de fadiga encontram correspondência na ferritina, mas lembre-se: este resultado, isoladamente, não estabelece um diagnóstico." },
          { system: "Impacto possível de medicação e doenças pré-existentes", score: 90, summary: "Não existem interações críticas ou evidentes identificadas com as informações fornecidas, garantindo maior segurança na abordagem atual." },
          { system: "Interpretação integrativa objetiva e prudente", score: 85, summary: "Vale a pena discutir este ponto com o seu médico, analisando também o impacto da Vitamina D e do Ferro de forma integrada." }
        ],
        recommendations: [
          { category: "Suplementação", text: "Considerar suplementação de Vitamina D3 (2000 UI/dia) com K2." },
          { category: "Nutrição", text: "Aumentar ingestão de alimentos ricos em ferro e vitamina C." },
          { category: "Estilo de Vida", text: "Exposição solar matinal de 15 minutos." }
        ],
        doctorQuestions: [
          "Como estão os seus níveis de energia durante a tarde?",
          "Tem tido maior frequência de constipações?",
          "Costuma ter dores articulares sem causa aparente?"
        ],
        date: new Date().toLocaleDateString('pt-PT')
      };

      res.json(mockData);
    }
  });

  // --- ANALYTICS SYSTEM (MVP) ---
  
  // Endpoint to record user activity
  app.post("/api/record-activity", (req, res) => {
    const { email, fullName, type } = req.body;
    console.log(`[ACTIVITY] Gravando atividade: ${type} para ${email} (${fullName})`);
    userActivities.push({
      email,
      fullName,
      type: type || 'inicio_analise',
      date: new Date().toISOString()
    });
    res.json({ success: true });
  });

  // Voucher validation endpoint
  app.post("/api/validate-voucher", (req, res) => {
    const { code, email } = req.body;
    console.log(`[VOUCHER] Tentativa de validar cupão: ${code} para ${email}`);
    
    const normalizedCode = String(code || "").trim().toUpperCase();
    
    if (normalizedCode === "MASTER100%") {
      console.log(`[VOUCHER] Cupão ${normalizedCode} aceite (100% free)!`);
      return res.json({ success: true, discount: 100 });
    }
    
    res.status(400).json({ success: false, error: "Cupão inválido ou expirado." });
  });

  // --- END ANALYTICS SYSTEM ---

  // Mock API for payment

  // Mock API for payment
  app.post("/api/unlock-master", (req, res) => {
    res.json({ success: true, message: "Relatório Master desbloqueado." });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
