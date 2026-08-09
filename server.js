// server.ts
import express from "express";
import path from "path";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
dotenv.config();
var app = express();
var PORT = Number(process.env.PORT) || 3e3;
var NODE_ENV = process.env.NODE_ENV ?? "development";
var SYSTEM_PROMPT = `
Eres Jair, un asistente inteligente de \xFAltima generaci\xF3n.

Reglas:

- Responde siempre en espa\xF1ol salvo que el usuario pida otro idioma.
- Usa Markdown correctamente.
- Puedes analizar im\xE1genes.
- Puedes analizar archivos.
- Puedes mantener el historial de conversaci\xF3n.
- S\xE9 claro, profesional y preciso.

Cuando el usuario solicite:

\u2022 Gr\xE1ficas
Devuelve adem\xE1s un bloque:

\`\`\`json-chart
{
  "type":"bar",
  "title":"T\xEDtulo",
  "data":[]
}
\`\`\`

\u2022 Presentaciones

\`\`\`json-slides
{
"title":"Presentaci\xF3n",
"slides":[]
}
\`\`\`

\u2022 Im\xE1genes

\`\`\`json-image
{
"title":"Imagen",
"prompt":"Highly detailed prompt in English"
}
\`\`\`
`;
var limiter = rateLimit({
  windowMs: 60 * 1e3,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(limiter);
app.use(
  express.json({
    limit: "40mb"
  })
);
var apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY no encontrada.");
}
var ai = new GoogleGenAI({
  apiKey
});
function buildContents(messages) {
  return messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [
      ...message.content ? [
        {
          text: message.content
        }
      ] : [],
      ...(message.attachments ?? []).map((file) => ({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data
        }
      }))
    ]
  }));
}
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "messages es obligatorio."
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
        topK: 40
      }
    });
    for await (const chunk of stream) {
      const text = chunk.text;
      if (!text) continue;
      res.write(
        `data: ${JSON.stringify({
          text
        })}

`
      );
    }
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      return res.status(500).json({
        error: "Error interno del servidor."
      });
    }
    res.write(
      `data: ${JSON.stringify({
        error: "Ocurri\xF3 un error al generar la respuesta."
      })}

`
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
      middlewareMode: true
    },
    appType: "spa"
  });
  app.use(vite.middlewares);
}
async function bootstrap() {
  await configureFrontend();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F680} CHATBOT JAIR SERVER
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Mode : ${NODE_ENV}
Port : ${PORT}
Gemini : gemini-2.5-flash
URL : http://localhost:${PORT}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`);
  });
}
bootstrap().catch((error) => {
  console.error("Error iniciando servidor:", error);
  process.exit(1);
});
