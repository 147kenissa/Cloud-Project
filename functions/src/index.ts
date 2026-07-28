import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import Groq from "groq-sdk";
import { getPromptForAction, AiRequestContext } from "./prompts";

// Read API key securely from process.env (loaded from .env by Firebase Functions)
// In production, this can also be set via Firebase Secrets Manager
const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY environment variable is missing.");
  }
  return new Groq({ apiKey });
};

export const ai = onRequest(
  {
    cors: true,
    maxInstances: 10,
    timeoutSeconds: 60,
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    try {
      const requestData = req.body as AiRequestContext;
      const { action, content } = requestData;

      if (!action || (!content && !requestData.selectedText)) {
        res.status(400).send("Missing required fields: 'action' and 'content' or 'selectedText'.");
        return;
      }

      // Initialize client here to throw early if key is missing
      const groq = getGroqClient();
      const prompt = getPromptForAction(requestData);

        logger.info(`Starting Groq stream for action: ${action}`);

        // Call Groq API with streaming enabled
        const stream = await groq.chat.completions.create({
          messages: [{ role: "user", content: prompt }],
          model: "llama-3.3-70b-versatile",
          temperature: 0.7,
          max_tokens: 2048,
          stream: true,
        });

        // Set headers for Server-Sent Events (SSE) / streaming plain text
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Transfer-Encoding", "chunked");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        // Iterate over the stream and pipe to response
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content || "";
          if (content) {
            res.write(content);
          }
        }

        res.end();
      } catch (error: any) {
        logger.error("AI Endpoint Error:", error);
        
        // If headers haven't been sent, we can return a standard 500 JSON response
        if (!res.headersSent) {
          res.status(500).json({
            error: "Failed to generate AI response.",
            details: error.message || "Unknown error",
          });
        } else {
          // If we already started streaming, we just end the stream and append an error notice
          res.write("\n\n[Error: Stream interrupted due to a server error.]");
          res.end();
        }
      }
  }
);
