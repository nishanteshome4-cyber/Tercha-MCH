import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("Warning: GEMINI_API_KEY not found in environment. Chat AI will run in fallback simulation mode.");
}

// API chat endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, context } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages array" });
  }

  // Fallback if AI cannot be loaded or is missing API key
  if (!ai) {
    // Generate a simple rule-based helpful Amharic response
    const lastMsg = messages[messages.length - 1]?.content || "";
    const amharicResponses = [
      "የእናቶችና ህፃናት ጤና በእጅጉ አስፈላጊ ነው። ለወሊድ ዝግጅት ታርጫ ጤና ጣቢያን ወይም በአቅራቢያ የሚገኝ የጤና ተቋምን ማግኘት ይችላሉ።",
      "ያስታውሱ፡ እርግዝና በታወቀ በመጀመሪያው 3 ወራት (12 ሳምንት) ውስጥ የመጀመሪያ የቅድመ ወልድ ክትትል (ANC) መጀመር ወሳኝ ነው።",
      "የብረት እና ፎሊክ አሲድ (IFA) እንክብሎችን በየቀኑ መውሰድ የደም ማነስን ለመከላከል እና የልጅዎን እድገት ለመደገፍ እጅግ አስፈላጊ ነው።",
      "አስጊ ምልክቶች ካዩ (ለምሳሌ፡ ድንገተኛ ደም መፍሰስ፣ ከፍተኛ ራስ ምታት፣ የእግር እብጠት) በአስቸኳይ ወደ ጤና ተቋም ይሂዱ ወይም በአቅራቢያዎ ወደሚገኝ ጤና ጣቢያ ይደውሉ።",
      "ክትባት ልጆችን ከቀላልና ከባድ ተላላፊ በሽታዎች የሚከላከል አስተማማኝ ጋሻ ነው። ልጅዎ ክትባቱን በወቅቱ ማግኘቱን ያረጋግጡ።",
      "ከወሊድ በኋላ (PNC) ክትትል ማድረግ እናቶች ከወሊድ በኋላ ሊያጋጥሙ ከሚችሉ ኢንፌክሽኖችና ቁስለቶች እንዲድኑ ይረዳል፤ በ24 ሰዓት ውስጥ መታየት ይመከራል።"
    ];
    const matchResponse = (msg: string) => {
      const lower = msg.toLowerCase();
      if (lower.includes("ክትባት") || lower.includes("vaccin")) return amharicResponses[4];
      if (lower.includes("አስጊ") || lower.includes("ደም") || lower.includes("danger")) return amharicResponses[3];
      if (lower.includes("ብረት") || lower.includes("ምግብ") || lower.includes("nutrition")) return amharicResponses[2];
      if (lower.includes("anc") || lower.includes("ቅድመ") || lower.includes("እርግዝና")) return amharicResponses[1];
      if (lower.includes("pnc") || lower.includes("ወሊድ") || lower.includes("ድህረ")) return amharicResponses[5];
      return amharicResponses[0];
    };
    
    return res.json({ 
      text: matchResponse(lastMsg) + "\n\n(ማስታወሻ፡ የGemini API Key ስላልተዋቀረ ይህ በራስ-ሰር የተመለሰ መልስ ነው። ትክክለኛውን AI ረዳት ለማግኘት እባክዎን በSettings secrets ውስጥ የGEMINI_API_KEY ያቀናብሩ።)"
    });
  }

  try {
    const formattedContents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: msg.content }]
    }));

    // Inject Mother and Child stats context to ground the response
    const systemInstruction = `
      You are a highly professional, caring, and medically accurate Maternal and Child Health AI Assistant.
      You represent the South West Ethiopia Peoples' Region, Dawro Zone, Tercha City Administration Maternal and Child Health Department (የደቡብ ምዕራብ ኢትዮጵያ ህዝቦች ክልል የዳውሮ ዞን ታርጫ ከተማ አስተዳደር የእናቶችና ህጻናት ጤና መምሪያ).
      Primary Audience: Mothers, expectant mothers, family members, and local community health workers (HEWs) in Tercha City.
      
      Your goal is to:
      1. Protect Mother and Child Health.
      2. Provide Antenatal Care (ANC - የቅድመ ወልድ ክትትል) guidance, nutrition, and trimester tips.
      3. Explain Postnatal Care (PNC - የድህረ ወልድ ክትትል) timelines and breastfeeding standards.
      4. Detail Childhood Immunization schedules (Ethiopian National Vaccine Scheme) for infants.
      5. Direct users to local health services: Tercha Health Center (ታርጫ ጤና ጣቢያ) or the nearest health facility.
      6. Urgently highlight maternal danger signs (severe bleeding, blurred vision, fever, severe abdominal pain) as medical emergencies and suggest getting to the nearest health facility immediately.
      
      User Profile Context: ${context ? JSON.stringify(context) : "No profile entered yet."}
      
      CRITICAL RULES:
      - Always prioritize Amharic language unless the user asks in English. Speak in a respectful, warm, and highly professional Amharic typical of Ethiopian healthcare.
      - Use standard terms like "የቅድመ ወልድ ክትትል (ANC)", "የድህረ ወልድ ክትትል (PNC)", "ክትባት", "ፈሳሽ", "የብረት እንክብል".
      - Never diagnose diseases, always emphasize that your advice is educational and users should confirm with healthcare workers at Tercha Health Center or nearby health post.
      - Keep interactions precise, supportive, and clear.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    return res.status(500).json({ error: "Failed to communicate with AI.", details: err.message });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.get('*', async (req, res, next) => {
      // Exclude API requests if any slip through, though API is registered higher
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      try {
        let template = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tercha MCH Express+Vite Server running on port ${PORT}`);
  });
}

startServer();
