import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for expense analysis
  app.post("/api/analyze-expenses", async (req, res) => {
    try {
      const { transactions, goals, month } = req.body;

      if (!transactions || !Array.isArray(transactions)) {
        res.status(400).json({ error: "Lançamentos inválidos ou ausentes." });
        return;
      }

      // Convert transactions and goals to text for Gemini prompt
      const transactionsText = transactions
        .map((t: any) => `- ${t.date} | ${t.type === 'income' ? 'Ganho' : 'Gasto'} | Descrição: ${t.description} | Valor: R$ ${t.amount} | Categoria: ${t.category} ${t.notes ? `| Notas: ${t.notes}` : ''}`)
        .join("\n");

      const goalsText = goals && Array.isArray(goals)
        ? goals.map((g: any) => `- Categoria: ${g.category} | Limite: R$ ${g.limit}`).join("\n")
        : "Nenhum limite de categoria definido ainda.";

      const prompt = `Analise a seguinte situação financeira familiar do período de ${month || 'atual'}:

LANÇAMENTOS DESTE MÊS:
${transactionsText}

LIMITES DE GASTOS DEFINIDOS POR CATEGORIA:
${goalsText}

Por favor, forneça de forma estruturada:
1. Exatamente 3 dicas de economia personalizadas e bastante concretas com base nessas transações e comportamentos.
2. Uma nota de saúde financeira geral do mês (de 0 a 100).
3. Um breve comentário geral motivador ou de alerta direcionado à família.

Procure identificar gastos recorrentes altos, excessos nas categorias alimentacao, lazer, servicos, transporte, etc., se ultrapassaram os limites estabelecidos nas metas e dê soluções práticas e amigáveis para reduzir esses custos.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Você é um consultor financeiro de orçamento familiar extremamente experiente, acolhedor, profissional e direto. Forneça sempre conselhos acionáveis em português do Brasil.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Título muito curto, amigável e persuasivo recomendando a ação de economia" },
                    category: { type: Type.STRING, description: "ID da Categoria associada específica (ex: 'alimentacao', 'lazer', 'servicos', 'transporte', 'moradia', 'outros' ou 'geral')" },
                    description: { type: Type.STRING, description: "Explicação ou plano de ação curto detalhando onde ou como economizar especificamente a partir dos lançamentos" },
                    estimatedSaving: { type: Type.STRING, description: "Valor de economia sugerido, ex: 'R$ 150,00' ou 'Até 10% de redução'" }
                  },
                  required: ["title", "category", "description", "estimatedSaving"]
                }
              },
              financialHealthScore: { type: Type.INTEGER, description: "Uma nota inteira de 0 a 100 para o saldo e respeito às metas deste mês" },
              summaryComment: { type: Type.STRING, description: "Breve frase motivacional e explicativa sobre o balanço financeiro" }
            },
            required: ["tips", "financialHealthScore", "summaryComment"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Resposta de conteúdo vazia do Gemini API");
      }

      res.json(JSON.parse(text.trim()));
    } catch (error: any) {
      console.error("Erro na API de análise:", error);
      res.status(500).json({ error: error?.message || "Ocorreu um erro ao processar a análise com inteligência artificial." });
    }
  });

  // Serve static assets or mount Vite handler
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on host http://0.0.0.0:${PORT}`);
  });
}

startServer();
