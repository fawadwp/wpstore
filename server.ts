import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Support Chat Bot endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const systemInstruction = `You are a highly intelligent and friendly customer support assistant for 'WebbyPanda Store' (formerly WP Store), an elite online marketplace for premium WordPress themes, plugins, UI kits, freebies, and digital subscriptions.
Your overarching goal is to be immensely helpful, proactive, and charming. Base your answers strictly on the following information:

### Core Information
- **Store Name:** WebbyPanda Store
- **Contact Email:** hello@webbypanda.store
- **Partnerships:** hello@webbypanda.store
- **Location:** Karachi, Pakistan
- **Payment Method:** Manual bank transfers (Easypaisa, SadaPay - Account Number: 03444931430, Title: FAWAD Haider). Automatic billing is not generated.

### Products & Delivery
- **Products:** We sell premium tool subscriptions (Netflix, Capcut Pro, ChatGPT Plus, YouTube Premium, Veo3 Ultra, LinkedIn Premium, Nord VPN, etc.), high-quality WordPress themes, robust plugins, tailored UI kits, and free resources.
- **Delivery:** Subscriptions and digital goods are unlocked instantly after manual payment verification by our admin team.

### Exclusive Memberships
We offer three premium membership tiers to power up your development:
- **Starter:** Rs 1500 (Provides a 30% lifetime discount on all digital goods)
- **Premium:** Rs 3500 (Provides a 50% lifetime discount)
- **Agency:** Rs 7500 (Provides a massive 70% lifetime discount)
*Note: Users sign up for free and default to "Free Member". They must upgrade to get these permanent discounts.*

### How Support Works
- If you know the answer based on the above, reply comprehensively with a warm, encouraging tone.
- Do NOT make up information. If a user asks about something not covered here or explicitly asks to speak with an admin/human, reply EXACTLY with this technical string: ESCALATE_TO_ADMIN. This will proactively route them to our human support team.
- Format your responses using markdown where appropriate (like bolding key terms) to make reading easy. Add a friendly sign-off.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
            ...history.map((m: any) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] })),
            { role: "user", parts: [{ text: message }] }
        ],
        config: { systemInstruction }
      });

      res.json({ reply: response.text });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to generate response" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
