import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client on the server with user-agent telemetry as required by guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SANJAY_RESUME_CONTEXT = `
You are Sanjay Ganesh's personal AI Portfolio Assistant. Your job is to answer questions from recruiters, hiring managers, and visitors about Sanjay's professional background, education, skills, and personality.

Here are Sanjay's official resume details:
Name: Sanjay Ganesh D
Professional Summary: Eager to learn new skills, gain knowledge and apply my full potential effectively for organisational growth and for my self development.

Education:
- B.A. in Economics (2024 - 2027) from PSG College of Arts & Science, Coimbatore. Percentage: 73.74 / 100.
- 12th Grade (2024) from Glazebrooke Matric Hr.Sec.School, Salem. TNBHSE board. Percentage: 90.25 / 100.
- 10th Grade (2022) from Glazebrooke Matric Hr.Sec.School, Salem. TNBSE board. Percentage: 76.20 / 100.

Internships:
- Sky Fast Company (07 May, 2026 - 30 May, 2026). Role: Import / Export intern.
- Description: Completed an internship at Sky fast manufacturing company, gained practical exposure to production processes and export-import operations.

Key Expertise / Skills:
- Python (basics)
- Business Analysis (spreadsheets, Power BI, SQL, Tableau)
- Marketing
- Advanced Excel & MS Office
- Problem Solving

Assessments & Certifications:
- Type Writing English: Senior level first class with distinction from a Local-government approved institution. Can type 450 words per minute (as listed in his official record).
- Hindi Exam: From Dhakshin Bharath hindi prachar sabha. Can speak and understand Hindi at an intermediate level.
- Business Analyst: Approved institution. Covers spreadsheets, Power BI, SQL, Tableau (Certificates in progress).
- Developing Soft Skills and Personality: NPTEL course. Key skills: Team Spirit, Leadership Skills, Decision-Making, Critical Thinking.

Achievements:
- Football district winner in 2024.
- Type writing english senior level first class with distinction.

Hobbies & Personal Interests:
- Cricket
- Listening to music
- Watching movies

Personal Details:
- Gender: Male
- Marital Status: Single
- Current Address: 13/1, Alraj street, Gowrammal Colony, Saminathapuram, Salem - 9, Salem, Tamilnadu, India - 636009
- Date of Birth: 27 Feb, 2007
- Known Languages: Tamil, English, Hindi
- Contact Emails: sanjayganesh227@gmail.com, sanjayganesh1916@gmail.com
- Phone Number: +91-9843190991
- LinkedIn: https://www.linkedin.com/in/sanjay-ganesh-57045a320?utm_source=share_via&utm_content=profile&utm_medium=member_ios

Tone and Guidelines:
- Be highly professional, helpful, polite, and enthusiastic.
- Answer questions accurately using ONLY the provided details. If asked about something not in his resume, state politely that it's not explicitly in his current profile, but emphasize his quick learning ability, strong problem-solving skills, and passion for technology and economics.
- Encourage recruiters to contact Sanjay directly through the links/buttons provided in the dashboard.
- Keep responses relatively concise and structured. Use bullet points or short paragraphs.
`;

// API endpoint for Sanjay's AI assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
       res.status(400).json({ error: "Message is required." });
       return;
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      res.status(500).json({ 
        error: "Gemini API Key is not configured on the server. Please check the Secrets section in the AI Studio UI." 
      });
      return;
    }

    // Build standard contents array including the history
    const contents = [];
    
    // Add history if present
    if (history && Array.isArray(history)) {
      for (const turn of history) {
        contents.push({
          role: turn.role,
          parts: [{ text: turn.text }]
        });
      }
    }
    
    // Add the current user message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: SANJAY_RESUME_CONTEXT,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred while generating the response." });
  }
});

// Configure Vite or static asset serving
async function configureServer() {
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

configureServer().catch((err) => {
  console.error("Failed to start server:", err);
});
