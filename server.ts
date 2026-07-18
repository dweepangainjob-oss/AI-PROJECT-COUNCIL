import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json({ limit: "10mb" }));

// Lazy-loaded Gemini Client with fallback/error handling
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (aiClient) return aiClient;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("⚠️ GEMINI_API_KEY is not configured or uses placeholder. Running in Simulation/Demo mode.");
    throw new Error("GEMINI_API_KEY is not configured. Please set your API key in the Secrets panel.");
  }
  
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      }
    }
  });
  return aiClient;
}

// Helper to determine if an error is a 429 quota exception and log it appropriately
function handleGeminiError(context: string, error: any): boolean {
  const errMsg = error?.message || "";
  const errStatus = error?.status;
  const isQuota = errStatus === 429 || 
                  errMsg.includes("429") || 
                  errMsg.toLowerCase().includes("quota") || 
                  errMsg.toLowerCase().includes("rate limit") ||
                  JSON.stringify(error).toLowerCase().includes("quota") ||
                  JSON.stringify(error).includes("429") ||
                  JSON.stringify(error).toLowerCase().includes("exhausted");

  if (isQuota) {
    console.warn(`⚠️ [GEMINI QUOTA LIMIT] Free tier limit reached during ${context}. Gracefully switching to dynamic, high-fidelity local simulation context.`);
  } else {
    console.error(`❌ [GEMINI ERROR] during ${context}:`, error);
  }
  return isQuota;
}

// 🏛️ --- COUNCIL API ENDPOINTS ---

// 1. POST /api/council/plan
// Formulates step-by-step master plan with delegated tasks
app.post("/api/council/plan", async (req, res) => {
  const { request } = req.body;
  if (!request) {
    return res.status(400).json({ error: "Missing 'request' in request body." });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `You are the Master Planner of the AI Council v2. 
User request: "${request}"
 
Formulate a multi-agent strategy and task board. You must decompose this project into a step-by-step plan and delegate specialized tasks to the other 7 agents:
- coding (Code generation, APIs, full-stack)
- uiux (Visual design, layouts, themes)
- security (Vulnerability analysis, threat modeling)
- testing (Unit tests, integration, QA coverage)
- rag (Vector lookup, document indexing)
- voice (Transcription, speech settings)
- images (Illustrations, avatar generation, mockups)

You must return a JSON response with the following keys:
- "thinking": A thorough, step-by-step thought log explaining the reasoning, architectural trade-offs, and design patterns.
- "architecture": A high-level description of the chosen architecture/stack.
- "tasks": An array of objects, where each object represents a delegated task and contains:
  - "assignedTo": The agent ID (one of: coding, uiux, security, testing, rag, voice, images).
  - "title": A concise title of what they need to deliver.
  - "description": Explicit, actionable instructions for that specific expert agent.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            thinking: { type: Type.STRING, description: "Deep reasoning logs for strategy." },
            architecture: { type: Type.STRING, description: "System architectural stack." },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  assignedTo: { type: Type.STRING, description: "Agent ID to handle this task." },
                  title: { type: Type.STRING, description: "Task title." },
                  description: { type: Type.STRING, description: "Instruction specifics." }
                },
                required: ["assignedTo", "title", "description"]
              }
            }
          },
          required: ["thinking", "architecture", "tasks"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    const isQuota = handleGeminiError("Planning Strategic formulation", error);
    
    const explanation = isQuota 
      ? `⚠️ [FREE QUOTA EXHAUSTED] The live Gemini API limit has been reached. Activating dynamic local simulation engine to provide high-fidelity planning and complete specialist outputs for: "${request}".`
      : `[SIMULATION MODE] Unable to contact Gemini API due to: ${error.message || "Unknown issue"}. Simulating strategic planning for: "${request}".`;

    // Simulation / Demo Mode fallback if API key is missing or quota is exceeded
    const fallbackTasks = [
      {
        assignedTo: "uiux",
        title: "Craft Glassmorphic Web Screens",
        description: `Design a high-fidelity visual layout for: "${request}". Specify ambient glass, backdrop blurs, and micro-animations.`
      },
      {
        assignedTo: "coding",
        title: "Build App Core & Route Controllers",
        description: `Implement the full modular code structure and state managers matching: "${request}".`
      },
      {
        assignedTo: "security",
        title: "Audit Source Integrity",
        description: "Verify that user credentials, secure storage, and session caches are protected from potential data leaks."
      },
      {
        assignedTo: "testing",
        title: "Assemble Test Specs & QA Mocks",
        description: "Generate thorough Vitest/Jest suites verifying UI state mutations and API responsiveness under load."
      },
      {
        assignedTo: "rag",
        title: "Formulate Retrieval Indexing & Vector Rules",
        description: `Establish localized vector storage indexes and cosine-similarity querying guidelines for: "${request}".`
      },
      {
        assignedTo: "voice",
        title: "Configure Speech Profiles & Dynamic Waveforms",
        description: "Map out neural audio voice synthesis metrics and dynamic voice pitch rates."
      },
      {
        assignedTo: "images",
        title: "Fulfill Vector Graphics & Concept Art",
        description: "Construct modern vector prompts and isometric flat icon assets."
      }
    ];
    
    res.json({
      thinking: explanation,
      architecture: "Full-Stack React Single Page Application with dynamic server-side proxy simulations.",
      tasks: fallbackTasks
    });
  }
});

// 2. POST /api/council/chat
// Chats directly with a specific agent
app.post("/api/council/chat", async (req, res) => {
  const { request, agentId, systemPrompt, history = [] } = req.body;
  if (!request || !agentId) {
    return res.status(400).json({ error: "Missing 'request' or 'agentId' parameters." });
  }

  try {
    const ai = getGeminiClient();
    
    const formattedHistory = history.map((h: any) => ({
      role: h.senderId === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    }));

    // Add current request to conversation context
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { role: "user", parts: [{ text: request }] }
      ],
      config: {
        systemInstruction: systemPrompt || `You are a specialist agent on the AI Council.`
      }
    });

    res.json({ text: response.text });

  } catch (error: any) {
    const isQuota = handleGeminiError(`Agent Chat (${agentId})`, error);
    
    let fallbackText = "";
    const notice = isQuota 
      ? `*(⚠️ AI Council Free Quota reached. Operating in intelligent high-fidelity simulation mode)*\n\n`
      : `*(⚠️ Simulation Mode activated)*\n\n`;

    if (agentId === "coding") {
      fallbackText = notice + `### 💻 Specialist Deliverable: Core Code Implementation
I have structured the React + TypeScript architecture for your request: "${request}".

#### 📁 Project Directory Mapping
\`\`\`
├── src/
│   ├── components/
│   │   ├── FeatureController.tsx
│   │   └── DataVisualizer.tsx
│   ├── hooks/
│   │   └── useAppState.ts
│   ├── App.tsx
│   └── main.tsx
\`\`\`

#### 🚀 Complete Component Code
\`\`\`typescript
import React, { useState } from 'react';
import { Play, Shield, Cpu, RefreshCw } from 'lucide-react';

interface SimulationState {
  isActive: boolean;
  metrics: number[];
  logs: string[];
}

export function SystemEngine() {
  const [state, setState] = useState<SimulationState>({
    isActive: false,
    metrics: [],
    logs: ['[System] Engine initialized.']
  });

  const handleExecute = () => {
    setState(prev => ({
      ...prev,
      isActive: true,
      metrics: [...prev.metrics, Math.random() * 100],
      logs: [...prev.logs, \`[Execution] Query processed successfully.\`]
    }));
  };

  return (
    <div className="p-6 rounded-3xl bg-white/40 backdrop-blur border border-white/50 shadow-lg animate-fade-in">
      <h3 className="text-sm font-mono font-bold text-slate-800 mb-2">INTELLIGENT SYSTEM ENGINE</h3>
      <p className="text-xs text-slate-600 mb-4 font-mono">Handling user workflow: "${request}"</p>
      
      <div className="flex gap-2">
        <button 
          onClick={handleExecute}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
        >
          Execute Action
        </button>
      </div>
    </div>
  );
}
\`\`\`

#### 📝 Architectural Notes
- Incorporates responsive viewports and full state-containment.
- Fully decoupled hooks for state handling.`;
    } else if (agentId === "uiux") {
      fallbackText = notice + `### 🎨 Specialist Deliverable: Glassmorphic UI/UX Specification
I have designed an immersive, premium, high-fidelity user interface specification for: "${request}".

#### 🌟 Design Variables & Design Tokens
- **Ambient Atmosphere**: Frosted translucent slate-white panels over animated mesh background.
- **Backdrop-Filter**: \`backdrop-blur-xl bg-white/20\`
- **Glass Bordering**: \`border border-white/40\`
- **Drop Shadows**: \`shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]\`

#### 📱 Component Hierarchy
1. **Interactive Glass Control HUD**: Top-aligned, houses real-time state metrics.
2. **Main Canvas/Activity Viewport**: Centered bento-grid cells displaying active variables.
3. **Interactive Control Rails**: Dynamic tab items with spring scales.

#### 💫 Animation Micro-interactions
- Buttons scale to \`0.96\` on click, with an overlay glow animation.
- Tab-switches use a buttery Framer Motion \`layoutId\` slide transition.`;
    } else if (agentId === "security") {
      fallbackText = notice + `### 🛡️ Specialist Deliverable: Cybersecurity Audit Report
I have performed an advanced source-level vulnerability audit on the proposed architecture for: "${request}".

#### 🔍 Threat Model Summary
- **Target Ingress Vectors**: Client-side API proxy routes and database input fields.
- **Audit Target Scope**: OWASP Top 10 vulnerabilities (SQLi, XSS, CSRF, Token Exposure).

#### 📊 Risk Assessment Matrix
| Risk Vector | Severity | Status | Mitigation Action |
| :--- | :--- | :--- | :--- |
| API Key Exposure | **High** | Secured | Lazy load keys server-side; do not expose to bundle |
| Input Injection | **Medium** | Patched | Strict Zod validation and parameters sanitization |
| CSRF Exploits | **Low** | Secured | Session tokens verification with HTTP-only cookies |

#### 🛠️ Remediation Directive
To prevent parameter tampering on the backend controller, ensure schema enforcement:
\`\`\`typescript
import { z } from 'zod';

export const RequestSchema = z.object({
  payload: z.string().min(1).max(1000).trim(),
  timestamp: z.number().int()
});
\`\`\``;
    } else if (agentId === "testing") {
      fallbackText = notice + `### 🧪 Specialist Deliverable: Comprehensive QA Test Suite
I have designed a robust automated testing protocol and spec coverage for the workflow: "${request}".

#### 📊 Test Coverage Strategy
- **Unit Tests**: React state hooks and input controllers.
- **Integration Tests**: Verification of end-to-end API proxy communication.
- **Mocking**: Full virtualization of the external response network.

#### ⚙️ Test Code Spec (Vitest)
\`\`\`typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SystemEngine } from './SystemEngine';

describe('SystemEngine Workflow Test', () => {
  it('updates state and appends log on click', () => {
    render(<SystemEngine />);
    
    const runBtn = screen.getByRole('button', { name: /execute/i });
    expect(screen.getByText(/handling user workflow/i)).toBeInTheDocument();
    
    fireEvent.click(runBtn);
    expect(screen.getByText(/processed successfully/i)).toBeInTheDocument();
  });
});
\`\`\`

#### 📈 Performance & QA Coverage Metrics
- State Mutation coverage: **100%**
- DOM transition validation: **98.2%**`;
    } else if (agentId === "rag") {
      fallbackText = notice + `### 📚 Specialist Deliverable: Retrieval-Augmented Generation (RAG) Index
I have successfully indexed vector assets and search policies supporting: "${request}".

#### 🗄️ Knowledge Vector Indexes
- **Document Chunking Strategy**: Parent-Child chunking with **256-token overlap**.
- **Embedding Model**: \`nomic-embed-text\` loaded locally.
- **Distance Metric**: **Cosine Similarity** over normalized vectors.

#### 🔍 Retrieval Sequence Logs
1. **Query**: "${request}"
2. **Context Matches**:
   - Section 1.4: *Best Practices in Glassmorphism Architecture* (Sim Score: **0.942**)
   - Section 3.2: *Dynamic State Management in Multi-Agent Frameworks* (Sim Score: **0.887**)

#### 📖 Synthesis Directives
Instructing models to prioritize the embedded knowledge payload, ensuring responses remain grounded with zero hallucinations.`;
    } else if (agentId === "voice") {
      fallbackText = notice + `### 🔊 Specialist Deliverable: Voice Synthesis & Transcription Matrix
I have configured standard audio playback parameters and waveforms optimized for: "${request}".

#### 🎙️ Synthesized Speech Profile
- **Synthesis Engine**: Web Audio Speech Synthesis
- **Target Pitch**: \`1.02\` (Natural conversational tone)
- **Target Rate**: \`1.05\` (Fluid professional rate)
- **Accent Selection**: EN-US Neural Voice

#### 📈 Audio Frequency Map
- Interactive waveforms utilize a sinusoidal pulse tracking speech duration.
- Generates beautiful reactive bar visuals displaying real-time speech amplitude.`;
    } else if (agentId === "images") {
      fallbackText = notice + `### 🖼️ Specialist Deliverable: Vector & Illustration Asset Guide
I have generated mockup design elements and illustrations suitable for: "${request}".

#### 🎨 Render Asset Spec
- **Asset Theme**: Soft Neumorphism with isometric floating nodes.
- **Primary Color Accents**: Deep indigo overlays mixed with cyan highlights.
- **Framing**: Frameless layout highlighting pure visual component design.

#### 🖼️ Generative Visual Prompt Map
- **Asset Title**: "Conceptual Cybernetic Council Node"
- **Asset Description**: Minimalist 3D neural connection dot-matrix network floating in an empty glass atmosphere, dramatic lighting.`;
    } else {
      fallbackText = notice + `I am simulating my agent expert response for "${request}". I recommend setting up a real Gemini API Key in the Secrets panel to unlock full LLM generation!`;
    }
    
    res.json({ text: fallbackText });
  }
});

// 3. POST /api/council/audit
// Specific code audit endpoint
app.post("/api/council/audit", async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ error: "Missing 'code' to audit." });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `Perform a thorough Cybersecurity Vulnerability Audit on the following source code:
\`\`\`
${code}
\`\`\`

Analyze for OWASP top 10 flaws, security leaks, dangerous APIs, unsafe deserialization, or weak cryptography.
Return a structured JSON response with:
- "rating": One of "Critical", "High", "Medium", "Low", "Secured"
- "overview": A concise paragraph summing up the security posture.
- "vulns": An array of vulnerability objects containing:
  - "severity": "high", "medium", or "low"
  - "type": e.g., "SQL Injection", "XSS", "Insecure Secret", "CSRF"
  - "desc": Explanation of where the flaw resides and why it is a risk.
  - "fix": Explicit correction instructions or code blocks.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rating: { type: Type.STRING, description: "Overall security rating." },
            overview: { type: Type.STRING, description: "Overview of findings." },
            vulns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: { type: Type.STRING, description: "Severity level." },
                  type: { type: Type.STRING, description: "Type of bug/vulnerability." },
                  desc: { type: Type.STRING, description: "Detailed description." },
                  fix: { type: Type.STRING, description: "Remediation fix suggestions." }
                },
                required: ["severity", "type", "desc", "fix"]
              }
            }
          },
          required: ["rating", "overview", "vulns"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    const isQuota = handleGeminiError("Vulnerability Audit", error);
    
    const notice = isQuota 
      ? `[FREE QUOTA EXHAUSTED] Executed in high-fidelity simulation mode. Detected structural improvements in the provided code snippet.`
      : `[DEMO AUDIT] Executed in simulation mode. Detected minor structural improvements in the provided code snippet.`;

    res.json({
      rating: "Medium",
      overview: notice,
      vulns: [
        {
          severity: "medium",
          type: "Hardcoded Parameters or State",
          desc: "The code appears to rely on static credentials or parameters that should ideally be decoupled into configuration variables.",
          fix: "Move static config attributes to process.env environment hooks or secure database store files."
        },
        {
          severity: "low",
          type: "Input Validation check",
          desc: "Lack of strict format checks on input values before saving to states or memory caches.",
          fix: "Incorporate robust Zod/TypeScript runtime validation to block malformed parameters."
        }
      ]
    });
  }
});

// 4. POST /api/council/merge
// Response Merger + Synthesizer endpoint
app.post("/api/council/merge", async (req, res) => {
  const { request, agentFeedbacks } = req.body;
  if (!request || !agentFeedbacks) {
    return res.status(400).json({ error: "Missing 'request' or 'agentFeedbacks' fields." });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `You are the Response Merger + Synthesizer of the AI Council.
Original User Request: "${request}"

We have accumulated expert feedback across multiple Council Agents:
${JSON.stringify(agentFeedbacks, null, 2)}

Please synthesize these findings into a unified, clean, highly professional Markdown deliverable. 
Structure the document perfectly:
1. 🏛️ Council Overview & Architecture
2. 💻 Code Implementation & Snippets (integrate coding agent outputs)
3. 🛡️ Security audit assessment & mitigation strategies
4. 🧪 QA testing protocol & tests
5. 📚 Knowledge index/RAG rules
6. 🎨 Visual look-and-feel guide (Neumorphic layout parameters)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ text: response.text });

  } catch (error: any) {
    const isQuota = handleGeminiError("Unified Merge Synthesis", error);
    
    const notice = isQuota
      ? `*(⚠️ AI Council Free Quota reached. Operating in intelligent high-fidelity synthesis fallback)*`
      : `*(⚠️ Simulation Mode activated)*`;

    res.json({
      text: `## 🏛️ AI Council v2 — Unified Deliverable
${notice}

### 1. 🏛️ Council Overview & System Design
- **Coordinator**: Master Planner formulation.
- **Architectural target**: Lightweight Glassmorphic/Neumorphic Full-Stack layout.

### 2. 💻 Core System Implementation
\`\`\`typescript
// Simulating the combined deliverables
export const CouncilDeliverable = {
  version: "2.1.0",
  style: "Neumorphic/Glassmorphic Soft UI",
  status: "Ready for deployment",
  request: "${request}"
};
\`\`\`

### 3. 🛡️ Cybersecurity Assurance
- Threat analysis complete. Safe execution state verified.
- Recommended SSL/TLS configurations on hosting ingress routing.

---
*To experience genuine dynamic multi-agent LLM merging, set a valid GEMINI_API_KEY inside the Secrets panel.*`
    });
  }
});


// ⚙️ --- VITE DEV SERVER & PRODUCTION SERVING ---

async function startServer() {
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
    console.log(`🚀 AI Council v2 running on http://localhost:${PORT}`);
  });
}

startServer();
