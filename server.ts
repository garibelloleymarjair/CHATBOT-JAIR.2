import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Content } from "@google/genai";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const NODE_ENV = process.env.NODE_ENV ?? "development";

const SYSTEM_PROMPT = `
Eres Jair, un asistente inteligente de última generación.

Reglas:

- Responde siempre en español salvo que el usuario pida otro idioma.
- Usa Markdown correctamente.
- Puedes analizar imágenes.
- Puedes analizar archivos.
- Puedes mantener el historial de conversación.
- Sé claro, profesional y preciso.

Cuando el usuario solicite:

• Gráficas
Devuelve además un bloque:

\`\`\`json-chart
{
  "type":"bar",
  "title":"Título",
  "data":[]
}
\`\`\`

• Presentaciones

\`\`\`json-slides
{
"title":"Presentación",
"slides":[]
}
\`\`\`

• Imágenes

\`\`\`json-image
{
"title":"Imagen",
"prompt":"Highly detailed prompt in English"
}
\`\`\`
`;

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(limiter);

app.use(
  express.json({
    limit: "40mb",
  })
);

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY no encontrada.");
}

const ai = new GoogleGenAI({
  apiKey,
});

interface Attachment {
  mimeType: string;
  data: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: Attachment[];
}

function buildContents(messages: ChatMessage[]): Content[] {
  return messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [
      ...(message.content
        ? [
            {
              text: message.content,
            },
          ]
        : []),

      ...(message.attachments ?? []).map((file) => ({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data,
        },
      })),
    ],
  }));
}

app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { messages } = req.body as {
      messages?: ChatMessage[];
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "messages es obligatorio.",
      });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: buildContents(messages),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
      },
    });

    for await (const chunk of stream) {
      const text = chunk.text;

      if (!text) continue;

      res.write(
        `data: ${JSON.stringify({
          text,
        })}\n\n`
      );
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    console.error(error);

    if (!res.headersSent) {
      return res.status(500).json({
        error: "Error interno del servidor.",
      });
    }

    res.write(
      `data: ${JSON.stringify({
        error: "Ocurrió un error al generar la respuesta.",
      })}\n\n`
    );

    res.write("data: [DONE]\n\n");
    res.end();
  }
});

async function configureFrontend() {
  if (NODE_ENV === "production") {
    const dist = path.resolve(process.cwd(), "dist");

    app.use(express.static(dist));

    app.get("*", (_, res) => {
      res.sendFile(path.join(dist, "index.html"));
    });

    return;
  }

  const vite = await createViteServer({
    server: {
      middlewareMode: true,
    },
    appType: "spa",
  });

  app.use(vite.middlewares);
}

async function bootstrap() {
  await configureFrontend();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 CHATBOT JAIR SERVER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Mode : ${NODE_ENV}
Port : ${PORT}
Gemini : gemini-2.5-flash
URL : http://localhost:${PORT}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
  });
}

bootstrap().catch((error) => {
  console.error("Error iniciando servidor:", error);
  process.exit(1);
});