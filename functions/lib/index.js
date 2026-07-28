"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ai = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const prompts_1 = require("./prompts");
// Read API key securely from process.env (loaded from .env by Firebase Functions)
// In production, this can also be set via Firebase Secrets Manager
const getGroqClient = () => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        throw new Error("GROQ_API_KEY environment variable is missing.");
    }
    return new groq_sdk_1.default({ apiKey });
};
exports.ai = (0, https_1.onRequest)({
    cors: true,
    maxInstances: 10,
    timeoutSeconds: 60,
}, async (req, res) => {
    if (req.method === "OPTIONS") {
        res.status(204).send("");
        return;
    }
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    try {
        const requestData = req.body;
        const { action, content } = requestData;
        if (!action || (!content && !requestData.selectedText)) {
            res.status(400).send("Missing required fields: 'action' and 'content' or 'selectedText'.");
            return;
        }
        // Initialize client here to throw early if key is missing
        const groq = getGroqClient();
        const prompt = (0, prompts_1.getPromptForAction)(requestData);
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
    }
    catch (error) {
        logger.error("AI Endpoint Error:", error);
        // If headers haven't been sent, we can return a standard 500 JSON response
        if (!res.headersSent) {
            res.status(500).json({
                error: "Failed to generate AI response.",
                details: error.message || "Unknown error",
            });
        }
        else {
            // If we already started streaming, we just end the stream and append an error notice
            res.write("\n\n[Error: Stream interrupted due to a server error.]");
            res.end();
        }
    }
});
//# sourceMappingURL=index.js.map