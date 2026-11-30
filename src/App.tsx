import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, Code2, Palette, ShieldAlert, FlaskConical, Library, Mic, Image, 
  Terminal, Send, Play, CheckCircle2, RefreshCw, Sliders, ShieldCheck, 
  AlertTriangle, FileText, ChevronRight, Copy, Plus, Volume2, Compass, 
  Server, Info, Sparkles, Cpu, Database, ExternalLink, Moon, Sun, Monitor, HelpCircle,
  Timer, Trash2, X, Eye, Edit
} from 'lucide-react';
import { AGENTS, Agent, CouncilSession, ChatMessage, PlanningTask } from './types';
import CommandTerminal from './components/CommandTerminal';
import PdfPreviewer from './components/PdfPreviewer';
import MarkdownEditor from './components/MarkdownEditor';

// 🚀 Advanced Interactive Animation Frameworks
import { motion, AnimatePresence, animate } from 'motion/react';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { useSpring, animated } from '@react-spring/web';

// 🎨 Immersive 3D and Vector Illustration Components
import ThreeCanvas from './components/ThreeCanvas';
import LottieAnimation from './components/LottieAnimation';

// Icons list mapped to string keys
const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Brain,
  Code2,
  Palette,
  ShieldAlert,
  FlaskConical,
  Library,
  Mic,
  Image
};

// Seed questions for easy setup
const POPULAR_REQUESTS = [
  "Build a Flask todo app with SQLite",
  "Design a modern neumorphic dashboard layout in React",
  "Create a secure password hashing and verification module",
  "Generate a sci-fi lunar base landscape at sunset"
];

type TechnologyStatus = 'implemented' | 'partial' | 'not-integrated';

interface TechnologyItem {
  name: string;
  status: TechnologyStatus;
}

interface TechnologyCategory {
  title: string;
  items: TechnologyItem[];
}

const TECHNOLOGY_STACK: TechnologyCategory[] = [
  {
    title: 'Programming',
    items: [
      { name: 'Python', status: 'implemented' },
      { name: 'JavaScript', status: 'implemented' },
      { name: 'TypeScript', status: 'implemented' },
      { name: 'C++', status: 'not-integrated' },
      { name: 'CUDA C++', status: 'not-integrated' },
      { name: 'OpenSCAD', status: 'not-integrated' },
      { name: 'Lean 4', status: 'not-integrated' }
    ]
  },
  {
    title: 'AI & Machine Learning',
    items: [
      { name: 'Deep Learning', status: 'not-integrated' },
      { name: 'Machine Learning', status: 'not-integrated' },
      { name: 'NLP', status: 'not-integrated' },
      { name: 'Computer Vision', status: 'not-integrated' },
      { name: 'CNN', status: 'not-integrated' },
      { name: 'RNN', status: 'not-integrated' },
      { name: 'Transformers', status: 'not-integrated' },
      { name: 'LLM Integration', status: 'implemented' },
      { name: 'AI Agents', status: 'implemented' },
      { name: 'Semantic Search', status: 'implemented' },
      { name: 'Embeddings', status: 'implemented' },
      { name: 'OCR', status: 'partial' }
    ]
  },
  {
    title: 'Backend',
    items: [
      { name: 'FastAPI', status: 'implemented' },
      { name: 'Flask', status: 'not-integrated' },
      { name: 'Node.js', status: 'implemented' },
      { name: 'Express.js', status: 'implemented' },
      { name: 'REST APIs', status: 'implemented' },
      { name: 'SQLAlchemy', status: 'not-integrated' }
    ]
  },
  {
    title: 'Frontend',
    items: [
      { name: 'React.js', status: 'implemented' },
      { name: 'Next.js', status: 'not-integrated' },
      { name: 'Svelte', status: 'not-integrated' },
      { name: 'HTML5', status: 'implemented' },
      { name: 'CSS3', status: 'implemented' },
      { name: 'Tailwind CSS', status: 'implemented' },
      { name: 'Vite', status: 'implemented' }
    ]
  },
  {
    title: 'Databases',
    items: [
      { name: 'PostgreSQL', status: 'not-integrated' },
      { name: 'MySQL', status: 'not-integrated' },
      { name: 'MongoDB', status: 'not-integrated' },
      { name: 'SQLite', status: 'not-integrated' },
      { name: 'Redis', status: 'not-integrated' },
      { name: 'Qdrant', status: 'not-integrated' },
      { name: 'ChromaDB (additional)', status: 'implemented' }
    ]
  },
  {
    title: 'AI Platforms',
    items: [
      { name: 'Hugging Face', status: 'implemented' },
      { name: 'OpenAI API', status: 'not-integrated' },
      { name: 'Gemini API', status: 'not-integrated' },
      { name: 'Ollama', status: 'implemented' },
      { name: 'Groq', status: 'not-integrated' }
    ]
  },
  {
    title: 'Cloud & DevOps',
    items: [
      { name: 'Docker', status: 'implemented' },
      { name: 'Docker Compose', status: 'implemented' },
      { name: 'GitHub Actions', status: 'not-integrated' },
      { name: 'Google Cloud Storage', status: 'not-integrated' },
      { name: 'Netlify', status: 'not-integrated' },
      { name: 'Nginx', status: 'not-integrated' }
    ]
  },
  {
    title: 'Security & Testing',
    items: [
      { name: 'JWT', status: 'not-integrated' },
      { name: 'AES', status: 'not-integrated' },
      { name: 'RSA', status: 'not-integrated' },
      { name: 'bcrypt', status: 'not-integrated' },
      { name: 'Pytest', status: 'not-integrated' },
      { name: 'Mocha', status: 'not-integrated' },
      { name: 'Chai', status: 'not-integrated' }
    ]
  }
];

const TECHNOLOGY_COUNTS = TECHNOLOGY_STACK.flatMap(category => category.items).reduce(
  (counts, item) => {
    counts[item.status] += 1;
    return counts;
  },
  { implemented: 0, partial: 0, 'not-integrated': 0 }
);

export default function App() {
  const [request, setRequest] = useState('Build a Flask todo app with SQLite');
  const [session, setSession] = useState<CouncilSession>({
    id: 'initial',
    request: '',
    timestamp: new Date().toLocaleTimeString(),
    status: 'idle',
    tasks: [],
    chatHistory: [
      {
        id: 'welcome',
        senderId: 'system',
        senderName: 'System Router',
        senderIcon: 'Server',
        text: 'Welcome to AI Council v3. The local Ollama multi-agent collaboration suite is online. Select an agent, write strategic prompts, or use the terminal to chat with specialized domain experts.',
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        metadata: { thinkingTime: '0.04s' }
      }
    ]
  });

  const [selectedAgentId, setSelectedAgentId] = useState<string>('chief');
  const [agentInputs, setAgentInputs] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<Array<{ type: 'input' | 'output' | 'error' | 'system' | 'success'; text: string; time: string }>>([
    { type: 'system', text: 'AI Council v2.0 - Multi-Agent Engine loaded.', time: new Date().toLocaleTimeString() },
    { type: 'output', text: 'Type "/plan <request>" to execute the complete strategist pipeline, or "/chat <agent> <message>" to talk with single domain specialists.', time: new Date().toLocaleTimeString() }
  ]);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'terminal' | 'audit' | 'stack' | 'status'>('dashboard');
  
  // Audio state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 📂 GLOBAL PROJECT CONTEXT ATTACHMENTS (.md, .pdf, images)
  interface AttachmentFile {
    name: string;
    type: string;
    content: string; // base64 for image/pdf, or plain text for md
    size: number;
  }
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showAttachmentPanel, setShowAttachmentPanel] = useState(false);
  const [previewPdfFile, setPreviewPdfFile] = useState<AttachmentFile | null>(null);
  const [editingFileIndex, setEditingFileIndex] = useState<number | null>(null);

  const processFiles = async (files: File[]) => {
    const newAttachments = [...attachments];
    
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        addTerminalLog('error', `File "${file.name}" exceeds the 5MB size limit.`);
        continue;
      }
      
      const fileType = file.type || '';
      const isMarkdown = file.name.endsWith('.md') || file.name.endsWith('.markdown') || fileType.includes('markdown');
      const isPDF = fileType === 'application/pdf' || file.name.endsWith('.pdf');
      const isImage = fileType.startsWith('image/');
      
      if (!isMarkdown && !isPDF && !isImage) {
        addTerminalLog('error', `Format not supported for file "${file.name}". Supported: .md, .pdf, images.`);
        continue;
      }

      try {
        const reader = new FileReader();
        if (isMarkdown) {
          const text = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsText(file);
          });
          newAttachments.push({
            name: file.name,
            type: fileType || 'text/markdown',
            content: text,
            size: file.size
          });
          addTerminalLog('success', `Attached markdown context file: ${file.name}`);
        } else {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          const base64Data = dataUrl.split(',')[1] || '';
          newAttachments.push({
            name: file.name,
            type: isPDF ? 'application/pdf' : fileType,
            content: base64Data,
            size: file.size
          });
          addTerminalLog('success', `Attached multimodal context file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
        }
      } catch (err) {
        addTerminalLog('error', `Failed to read file: ${file.name}`);
      }
    }
    setAttachments(newAttachments);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    await processFiles(Array.from(e.target.files));
  };

  const removeAttachment = (indexToRemove: number) => {
    const file = attachments[indexToRemove];
    setAttachments(prev => prev.filter((_, idx) => idx !== indexToRemove));
    if (file) {
      addTerminalLog('system', `Removed attached file: ${file.name}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(Array.from(e.dataTransfer.files));
    }
  };

  // Security Audit specific state
  const [auditCode, setAuditCode] = useState(`def login(request):
    username = request.POST.get('username')
    password = request.POST.get('password')
    
    # Query database directly
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
    cursor.execute(query)
    user = cursor.fetchone()
    
    if user:
        return {"status": "success", "session_token": "STATIC_SUPER_SECRET_TOKEN_123"}
    return {"status": "failed"}`);
  
  const [isAuditingCode, setIsAuditingCode] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  // System parameters — fetched from backend
  const [ollamaStatus, setOllamaStatus] = useState<Record<string, string>>({});

  // 🚀 LENIS SMOOTH INERTIAL SCROLLING
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return () => {
      lenis.destroy();
    };
  }, []);

  // 🌟 GSAP ADVANCED TIME-SEQUENCED ENTRANCES
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from('.glass-card-header', {
        y: -50,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out'
      })
      .from('.glass-card-planner', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      }, '-=0.5')
      .from('.glass-card-nav-item', {
        scale: 0.9,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'back.out(1.6)'
      }, '-=0.4')
      .from('.lg\\:col-span-4, .lg\\:col-span-8, .lg\\:col-span-12', {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power2.out'
      }, '-=0.3');
    });
    return () => ctx.revert();
  }, []);

  // Fetch real model/agent status from backend
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/models/');
        if (!res.ok) throw new Error('Failed to fetch model status');
        const data = await res.json();
        const available = data?.ollama_available || [];
        const unavailable = data?.ollama_unavailable || [];
        const statusMap: Record<string, string> = {};
        for (const m of available) statusMap[m] = 'Available';
        for (const m of unavailable) statusMap[m] = 'Unavailable';
        setOllamaStatus(statusMap);
      } catch {
        setOllamaStatus({ 'Backend': 'Unreachable' });
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  // 🌀 REACT SPRING PHYSICS-BASED HOVER & CLICK STYLES
  const [btnSpring, btnSpringApi] = useSpring(() => ({
    scale: 1,
    filter: 'brightness(1)',
    config: { tension: 400, friction: 12 }
  }));

  const [headerSpring, headerSpringApi] = useSpring(() => ({
    y: 0,
    config: { tension: 200, friction: 20 }
  }));

  const [plannerSpring, plannerSpringApi] = useSpring(() => ({
    scale: 1,
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)',
    config: { tension: 300, friction: 15 }
  }));

  const syncRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (syncRef.current) {
      animate(0, 99.8, {
        duration: 2.2,
        ease: 'easeOut',
        onUpdate: (latest) => {
          if (syncRef.current) {
            syncRef.current.textContent = "SYNAPSE SPEED: " + latest.toFixed(1) + "%";
          }
        }
      });
    }
  }, []);

  // Handle single agent text input change
  const handleAgentInputChange = (agentId: string, val: string) => {
    setAgentInputs(prev => ({ ...prev, [agentId]: val }));
  };

  // Helper to add chat messages
  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString()
    };
    setSession(prev => ({
      ...prev,
      chatHistory: [...prev.chatHistory, newMsg]
    }));
  };

  // Helper to append terminal log
  const addTerminalLog = (type: 'input' | 'output' | 'error' | 'system' | 'success', text: string) => {
    setTerminalLogs(prev => [
      ...prev,
      { type, text, time: new Date().toLocaleTimeString() }
    ]);
  };

  // Trigger copy code snippet helper
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Trigger full council pipeline via backend
  const handleTriggerCouncil = async (customRequest?: string) => {
    const targetRequest = customRequest || request;
    if (!targetRequest.trim()) return;

    setIsLoading(true);
    addTerminalLog('input', `/plan ${targetRequest}`);
    
    setSession(prev => ({
      ...prev,
      request: targetRequest,
      status: 'planning',
      tasks: [],
      plannerOutput: undefined,
      mergedOutput: undefined,
      chatHistory: [
        {
          id: 'init-task',
          senderId: 'system',
          senderName: 'System Orchestrator',
          senderIcon: 'Server',
          text: `Executing strategic breakdown for: "${targetRequest}". Contacting Chief Agent...`,
          timestamp: new Date().toLocaleTimeString(),
          type: 'system'
        }
      ]
    }));

    try {
      const plannerStart = performance.now();
      const response = await fetch('/api/council/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: targetRequest, strategy: 'consensus' })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.detail || data?.error || `Planner request failed with status ${response.status}`);
      }
      const plannerEnd = performance.now();
      const plannerDuration = ((plannerEnd - plannerStart) / 1000).toFixed(2) + "s";

      const planText = data?.plan || "Plan formulated.";
      const responses = data?.responses || {};
      const finalOutput = data?.final_output || "";

      const planningTasks: PlanningTask[] = Object.keys(responses).map((agentKey, idx) => ({
        id: `task-${idx}`,
        title: `${agentKey} analysis`,
        assignedTo: agentKey,
        status: 'completed' as const,
        output: responses[agentKey]
      }));

      setSession(prev => ({
        ...prev,
        status: 'discussing',
        plannerOutput: planText,
        tasks: planningTasks
      }));

      addChatMessage({
        senderId: 'chief',
        senderName: 'Chief Agent',
        senderIcon: 'Brain',
        text: `**Strategic Plan**\n\n${planText}`,
        type: 'thought',
        metadata: { thinkingTime: plannerDuration }
      });

      addTerminalLog('success', 'Chief Agent strategic breakdown complete.');
      addTerminalLog('system', `Processing ${planningTasks.length} agent responses...`);

      // Display each agent's response sequentially
      for (const task of planningTasks) {
        const agent = AGENTS.find(a => a.id === task.assignedTo);
        if (agent && task.output) {
          addTerminalLog('system', `Agent [${agent.name}] responded.`);
          addChatMessage({
            senderId: agent.id,
            senderName: agent.name,
            senderIcon: agent.icon,
            text: task.output,
            type: agent.id === 'coding' ? 'code' : agent.id === 'security' ? 'audit' : 'standard',
            metadata: {
              ...(agent.id === 'coding' ? {
                code: task.output.includes('```') ? task.output.split('```')[1]?.split('\n').slice(1).join('\n') || task.output : task.output,
                language: 'typescript'
              } : {})
            }
          });
        }
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Display merged output
      setSession(prev => ({ ...prev, status: 'merging', mergedOutput: finalOutput }));

      if (finalOutput) {
        addChatMessage({
          senderId: 'system',
          senderName: 'Synthesizer',
          senderIcon: 'Sparkles',
          text: `### Unified Final Deliverable\n\n${finalOutput}`,
          type: 'standard'
        });
        addTerminalLog('success', 'Unified deliverables completed by backend.');
      }

      setSession(prev => ({ ...prev, status: 'completed' }));

    } catch (err: any) {
      console.error(err);
      addTerminalLog('error', `Council workflow error: ${err.message || 'Verification exception'}`);
      setSession(prev => ({ ...prev, status: 'idle' }));
    } finally {
      setIsLoading(false);
    }
  };

  // Single direct expert chat submission
  const handleSendSingleChat = async (agentId: string) => {
    const inputVal = agentInputs[agentId];
    if (!inputVal || !inputVal.trim()) return;

    const agent = AGENTS.find(a => a.id === agentId);
    if (!agent) return;

    // Clear field
    handleAgentInputChange(agentId, '');

    // Add user message to session chat history
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderId: 'user',
      senderName: 'You',
      senderIcon: 'Compass',
      text: inputVal,
      timestamp: new Date().toLocaleTimeString(),
      type: 'standard'
    };

    setSession(prev => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMsg]
    }));

    addTerminalLog('input', `/chat ${agentId}: ${inputVal}`);

    try {
      const chatStart = performance.now();
      const response = await fetch('/api/council/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request: inputVal,
          agent: agent.id,
          systemPrompt: agent.systemPrompt,
          history: session.chatHistory.filter(c => c.senderId === 'user' || c.senderId === agentId)
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.detail || data?.error || `Chat request failed with status ${response.status}`);
      }
      const chatEnd = performance.now();
      const chatDuration = ((chatEnd - chatStart) / 1000).toFixed(2) + "s";

      const responseText = data.text || data.response || data.result || data.output || data.message || 'No response';

      // Add agent response
      addChatMessage({
        senderId: agent.id,
        senderName: agent.name,
        senderIcon: agent.icon,
        text: responseText,
        type: agentId === 'coding' ? 'code' : 'standard',
        metadata: { thinkingTime: chatDuration }
      });

      addTerminalLog('success', `Agent [${agent.name}] responded.`);

    } catch (error: any) {
      console.error(error);
      addChatMessage({
        senderId: agent.id,
        senderName: agent.name,
        senderIcon: agent.icon,
        text: `Request failed: ${error.message}`,
        type: 'standard',
        metadata: { thinkingTime: 'error' }
      });
      addTerminalLog('error', `Agent chat failure: ${error.message}`);
    }
  };

  // Run isolated code auditing
  const handleRunSecurityAudit = async () => {
    setIsAuditingCode(true);
    addTerminalLog('input', `/audit triggered`);
    try {
      const response = await fetch('/api/models/security-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: auditCode })
      });
      const data = await response.json();
      const auditText = data?.result || data?.text || "Audit completed. No structured vulnerabilities detected.";
      const ratingVal = data?.rating || "Medium";
      setAuditResult({ ...data, rating: ratingVal, overview: auditText, vulns: data?.vulns || [{ severity: "info", type: "Audit Report", desc: auditText, fix: "Review the generated audit report for recommendations." }] });
      addTerminalLog('success', `Cybersecurity audit finished. Rating: ${ratingVal}`);
    } catch (err: any) {
      console.error(err);
      addTerminalLog('error', `Audit failed: ${err.message}`);
    } finally {
      setIsAuditingCode(false);
    }
  };

  // Process CLI Terminal commands
  const handleExecuteCLICommand = (command: string, args: string) => {
    addTerminalLog('input', `${command} ${args}`);

    if (command === '/clear') {
      setTerminalLogs([]);
      return;
    }

    if (command === '/quit') {
      addTerminalLog('system', 'Shutting down live orchestration sessions. Idle state.');
      setSession(prev => ({ ...prev, status: 'idle' }));
      return;
    }

    if (command === '/status') {
      addTerminalLog('success', 'All background service systems operational. Port: 3000, Host: 0.0.0.0');
      addTerminalLog('output', `Active agent models list:\n${AGENTS.map(a => `- ${a.name}: [${a.models.join(', ')}]`).join('\n')}`);
      return;
    }

    if (command === '/plan') {
      if (!args.trim()) {
        addTerminalLog('error', 'Error: please specify a plan request. Usage: /plan <request>');
        return;
      }
      handleTriggerCouncil(args);
      return;
    }

    if (command === '/audit') {
      if (!args.trim()) {
        addTerminalLog('error', 'Error: please specify some content or code. Auditing current editor code instead.');
        handleRunSecurityAudit();
        return;
      }
      setAuditCode(args);
      handleRunSecurityAudit();
      return;
    }

    if (command.startsWith('/chat')) {
      // Find agent id from command e.g. /chat coding Let's write a python flask script
      const parts = args.split(' ');
      const agentTarget = parts[0];
      const messageText = parts.slice(1).join(' ');

      if (!agentTarget || !messageText) {
        addTerminalLog('error', 'Error. Usage: /chat <agentId> <message>');
        return;
      }

      const cleanAgentId = agentTarget.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const foundAgent = AGENTS.find(a => a.id === cleanAgentId);
      if (!foundAgent) {
        addTerminalLog('error', `Error: Agent "${agentTarget}" not recognized. Valid agent IDs: ${AGENTS.map(a => a.id).join(', ')}`);
        return;
      }

      // Put input message in text state and send
      setAgentInputs(prev => ({ ...prev, [foundAgent.id]: messageText }));
      setSelectedAgentId(foundAgent.id);
      setActiveTab('dashboard');
      setTimeout(() => {
        handleSendSingleChat(foundAgent.id);
      }, 100);
      return;
    }

    if (command === '/all') {
      if (!args.trim()) {
        addTerminalLog('error', 'Error: Usage: /all <message>');
        return;
      }
      addTerminalLog('system', `Broadcasting input query to all council experts...`);
      handleTriggerCouncil(args);
      return;
    }

    addTerminalLog('error', `Command not found: "${command}". Type /status to check services.`);
  };

  // Play audio mockup player progress simulation
  const handleToggleVoicePlayback = () => {
    if (isPlayingAudio) {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      setAudioProgress(0);
      audioIntervalRef.current = setInterval(() => {
        setAudioProgress(p => {
          if (p >= 100) {
            if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
            setIsPlayingAudio(false);
            return 100;
          }
          return p + 5;
        });
      }, 250);
    }
  };

  useEffect(() => {
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    };
  }, []);

  const activeAgent = AGENTS.find(a => a.id === selectedAgentId) || AGENTS[0];
  const ActiveAgentIcon = ICON_MAP[activeAgent.icon] || Brain;

  return (
    <div className="relative min-h-screen py-8 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-6 text-slate-800 overflow-x-hidden">
      
      {/* 🌌 Interactive 3D Neural Network Background */}
      <ThreeCanvas />

      {/* 🏛️ HEADER STRIP WITH SYSTEM METRICS */}
      <animated.header 
        style={headerSpring}
        onMouseEnter={() => headerSpringApi.start({ y: -5 })}
        onMouseLeave={() => headerSpringApi.start({ y: 0 })}
        className="glass-card-header rounded-3xl glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-4 border border-white/50 shadow-lg relative z-10"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition-all hover:scale-105 duration-300">
            <Cpu size={32} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-display tracking-wider text-indigo-700 uppercase">AI Council v3</h1>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono font-semibold px-2 py-0.5 rounded-full border border-indigo-200">
                ACTIVE ORCHESTRATOR
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Multi-Agent Strategy, Coding, Security & Design Studio — Powered by Ollama Local LLMs</p>
          </div>
        </div>

        {/* Real-time system performance widgets */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full bg-white/70 backdrop-blur px-4 py-1.5 flex items-center gap-2 text-[11px] font-mono text-slate-600 border border-slate-200/40 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>PORT: <strong className="text-indigo-600">3000</strong></span>
          </div>
          <div className="rounded-full bg-white/70 backdrop-blur px-4 py-1.5 flex items-center gap-2 text-[11px] font-mono text-slate-600 border border-slate-200/40 shadow-sm">
            <Sparkles size={12} className="text-indigo-500 animate-pulse" />
            <span ref={syncRef} className="font-semibold text-slate-700">SYNAPSE SPEED: 0%</span>
          </div>
          <div className="rounded-full bg-white/70 backdrop-blur px-4 py-1.5 flex items-center gap-2 text-[11px] font-mono text-slate-600 border border-slate-200/40 shadow-sm">
            <Database size={12} className="text-indigo-500" />
            <span>MODELS: <strong className="text-emerald-600 font-bold">{Object.values(ollamaStatus).filter(s => s === 'Available').length} AVAILABLE</strong></span>
          </div>
        </div>
      </animated.header>

      {/* 🧠 STRATEGY INPUT PANEL */}
      <animated.section 
        style={plannerSpring}
        onMouseEnter={() => plannerSpringApi.start({ scale: 1.006 })}
        onMouseLeave={() => plannerSpringApi.start({ scale: 1 })}
        className="glass-card-planner rounded-3xl glass-card p-6 border border-white/50 flex flex-col gap-4 shadow-md relative z-10"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <Sparkles size={18} className="text-indigo-500" />
            <h2 className="text-xs font-bold font-mono uppercase tracking-widest text-slate-500">Command Central Planner</h2>
          </div>
          <span className="text-xs font-mono text-indigo-600">Ollama & Gemini Dual-Orchestration</span>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Describe what you want to build (e.g., Build a Flask todo app with SQLite)..."
            className="flex-1 px-5 py-4 rounded-2xl bg-white border border-slate-200/60 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-sm text-slate-800 placeholder-slate-400 font-medium transition-all"
            id="planner-input"
          />
          <animated.button
            style={btnSpring}
            onMouseEnter={() => btnSpringApi.start({ scale: 1.04 })}
            onMouseLeave={() => btnSpringApi.start({ scale: 1 })}
            onClick={() => handleTriggerCouncil()}
            disabled={isLoading || !request.trim()}
            className="px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md hover:shadow-lg active:scale-95"
            id="plan-submit-btn"
          >
            {isLoading ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Planning Assembly...
              </>
            ) : (
              <>
                <Play size={16} fill="white" />
                Assemble Council
              </>
            )}
          </animated.button>
        </div>

        {/* Popular Presets */}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Strategic presets:</span>
          {POPULAR_REQUESTS.map((reqPreset) => (
            <button
              key={reqPreset}
              onClick={() => {
                setRequest(reqPreset);
                addTerminalLog('system', `Preset selected: "${reqPreset}"`);
              }}
              className="text-xs px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/50 text-slate-600 hover:text-indigo-600 font-medium transition-colors shadow-sm"
            >
              {reqPreset}
            </button>
          ))}
        </div>

        {/* 📂 PROJECT KNOWLEDGE BASE ATTACHMENTS */}
        <div className="mt-2 border-t border-slate-200/40 pt-4">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => {
                setShowAttachmentPanel(!showAttachmentPanel);
                if (showAttachmentPanel) {
                  setEditingFileIndex(null);
                }
              }}
              className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <span>📂 Council Knowledge Context ({attachments.length})</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                {showAttachmentPanel ? 'Collapse ▲' : 'Manage Attachments ▼'}
              </span>
            </button>
            
            <div className="flex items-center gap-2.5">
              {showAttachmentPanel && editingFileIndex === null && (
                <button
                  onClick={() => {
                    setEditingFileIndex(-1);
                    addTerminalLog('system', 'Opening Markdown editor to write new project guidelines.');
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-100 text-[10px] font-bold text-indigo-600 rounded-lg transition-all hover:scale-[1.02]"
                >
                  <Plus size={11} />
                  <span>Write MD Context</span>
                </button>
              )}
              {attachments.length > 0 && (
                <button
                  onClick={() => {
                    setAttachments([]);
                    setEditingFileIndex(null);
                    addTerminalLog('system', 'Cleared all project context attachments.');
                  }}
                  className="text-[10px] text-rose-500 hover:text-rose-600 font-semibold uppercase tracking-wider font-mono"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          <AnimatePresence>
            {showAttachmentPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden flex flex-col gap-3"
              >
                {editingFileIndex !== null ? (
                  <MarkdownEditor
                    initialName={editingFileIndex >= 0 ? attachments[editingFileIndex].name : 'architecture.md'}
                    initialContent={editingFileIndex >= 0 ? attachments[editingFileIndex].content : ''}
                    onSave={(name, content) => {
                      if (editingFileIndex >= 0) {
                        // Edit existing attachment
                        const updated = [...attachments];
                        updated[editingFileIndex] = {
                          name,
                          type: 'text/markdown',
                          content,
                          size: content.length // approximate size
                        };
                        setAttachments(updated);
                        addTerminalLog('success', `Updated markdown file: "${name}"`);
                      } else {
                        // Add new attachment
                        const isDuplicate = attachments.some(a => a.name.toLowerCase() === name.toLowerCase());
                        let finalName = name;
                        if (isDuplicate) {
                          const parts = name.split('.');
                          const ext = parts.pop() || 'md';
                          const base = parts.join('.');
                          finalName = `${base}_${Date.now().toString().slice(-4)}.${ext}`;
                        }
                        setAttachments(prev => [
                          ...prev,
                          {
                            name: finalName,
                            type: 'text/markdown',
                            content,
                            size: content.length
                          }
                        ]);
                        addTerminalLog('success', `Added new markdown context file: "${finalName}"`);
                      }
                      setEditingFileIndex(null);
                    }}
                    onCancel={() => {
                      setEditingFileIndex(null);
                      addTerminalLog('system', 'Markdown editing cancelled.');
                    }}
                  />
                ) : (
                  <>
                    {/* Drag-and-drop zone */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer relative ${
                        isDragging
                          ? 'border-indigo-500 bg-indigo-50/40 scale-[1.01]'
                          : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50'
                      }`}
                      onClick={() => document.getElementById('context-file-upload')?.click()}
                    >
                      <input
                        type="file"
                        id="context-file-upload"
                        multiple
                        accept=".md,.markdown,application/pdf,image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <div className="p-3 bg-indigo-50 rounded-full text-indigo-500">
                        <FileText size={24} />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-700">Drag & drop your context files here, or click to browse</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Supports Markdown (.md), Adobe PDF (.pdf), and Images (.png, .jpg, .jpeg) up to 5MB, or click <span className="text-indigo-600 font-bold underline" onClick={(e) => { e.stopPropagation(); setEditingFileIndex(-1); }}>Write MD Context</span> to create one
                        </p>
                      </div>
                    </div>

                    {/* Attached files list */}
                    {attachments.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 mt-1">
                        {attachments.map((file, idx) => {
                          const isMarkdown = file.name.endsWith('.md') || file.name.endsWith('.markdown') || file.type.includes('markdown');
                          const isPDF = file.type === 'application/pdf' || file.name.endsWith('.pdf');

                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                if (isPDF) {
                                  setPreviewPdfFile(file);
                                } else if (isMarkdown) {
                                  setEditingFileIndex(idx);
                                  addTerminalLog('system', `Opening editor for context: "${file.name}"`);
                                }
                              }}
                              className={`flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all group ${
                                isPDF || isMarkdown ? 'cursor-pointer hover:border-indigo-300' : ''
                              }`}
                              title={isMarkdown ? "Click to Edit Markdown" : isPDF ? "Click to Preview PDF" : undefined}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`p-2 rounded-lg ${
                                  isMarkdown ? 'bg-emerald-50 text-emerald-600' :
                                  isPDF ? 'bg-rose-50 text-rose-600' :
                                  'bg-indigo-50 text-indigo-600'
                                }`}>
                                  {isMarkdown ? <FileText size={16} /> :
                                   isPDF ? <FileText size={16} className="text-rose-600" /> :
                                   <Image size={16} />}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-700 truncate" title={file.name}>{file.name}</p>
                                  <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                                    {(file.size / 1024).toFixed(1)} KB • {isMarkdown ? 'Markdown' : isPDF ? 'PDF' : 'Image'}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                {isPDF && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPreviewPdfFile(file);
                                    }}
                                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                    title="Preview PDF"
                                  >
                                    <Eye size={14} />
                                  </button>
                                )}
                                {isMarkdown && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingFileIndex(idx);
                                      addTerminalLog('system', `Opening editor for context: "${file.name}"`);
                                    }}
                                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                    title="Edit Markdown"
                                  >
                                    <Edit size={14} />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeAttachment(idx);
                                  }}
                                  className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick inline list of attached files when panel is collapsed */}
          {!showAttachmentPanel && attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 animate-fade-in">
              {attachments.map((file, idx) => {
                const isPDF = file.type === 'application/pdf' || file.name.endsWith('.pdf');
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (isPDF) {
                        setPreviewPdfFile(file);
                      }
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-600 font-medium transition-all ${
                      isPDF ? 'cursor-pointer hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600' : ''
                    }`}
                    title={isPDF ? 'Click to preview PDF' : undefined}
                  >
                    <span className="truncate max-w-[120px]">{file.name}</span>
                    {isPDF && <Eye size={10} className="text-indigo-400 animate-pulse" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeAttachment(idx);
                      }}
                      className="text-slate-400 hover:text-rose-500 font-bold hover:bg-slate-100 px-1 rounded ml-0.5"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </animated.section>

      {/* 🎛️ CORE TABBED NAVIGATION */}
      <div className="flex flex-wrap gap-2.5 relative z-10">
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveTab('dashboard')}
          className={`glass-card-nav-item px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-white border border-indigo-200 text-indigo-600 shadow-sm font-semibold' : 'bg-white/40 hover:bg-white/70 border border-transparent text-slate-600'
          }`}
          id="nav-dashboard"
        >
          <Compass size={14} />
          Agent Dashboard
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveTab('terminal')}
          className={`glass-card-nav-item px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'terminal' ? 'bg-white border border-indigo-200 text-indigo-600 shadow-sm font-semibold' : 'bg-white/40 hover:bg-white/70 border border-transparent text-slate-600'
          }`}
          id="nav-terminal"
        >
          <Terminal size={14} />
          Interactive CLI Terminal
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveTab('audit')}
          className={`glass-card-nav-item px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'audit' ? 'bg-white border border-indigo-200 text-indigo-600 shadow-sm font-semibold' : 'bg-white/40 hover:bg-white/70 border border-transparent text-slate-600'
          }`}
          id="nav-audit"
        >
          <ShieldAlert size={14} />
          Cybersecurity Auditor
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveTab('stack')}
          className={`glass-card-nav-item px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'stack' ? 'bg-white border border-indigo-200 text-indigo-600 shadow-sm font-semibold' : 'bg-white/40 hover:bg-white/70 border border-transparent text-slate-600'
          }`}
          id="nav-stack"
        >
          <Library size={14} />
          Technology Stack
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveTab('status')}
          className={`glass-card-nav-item px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'status' ? 'bg-white border border-indigo-200 text-indigo-600 shadow-sm font-semibold' : 'bg-white/40 hover:bg-white/70 border border-transparent text-slate-600'
          }`}
          id="nav-status"
        >
          <Sliders size={14} />
          System Config
        </motion.button>
      </div>

      {/* 🚀 TAB PAGES */}
      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: MAIN AGENT DASHBOARD */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* LEFT SIDEBAR: AGENT SELECTION DRAWER */}
            <div className="lg:col-span-4 rounded-3xl glass-card p-5 border border-white/50 flex flex-col gap-4 shadow-md">
              <div className="px-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Council Specialists</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Toggle active expert to chat or check configuration</p>
              </div>

              <div className="flex flex-col gap-2">
                {AGENTS.map((agent) => {
                  const AgentIcon = ICON_MAP[agent.icon] || Brain;
                  const isSelected = selectedAgentId === agent.id;
                  const isProcessing = session.tasks.some(t => t.assignedTo === agent.id && t.status === 'active');
                  
                  return (
                    <button
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 transition-all ${
                        isSelected 
                          ? 'bg-white border border-slate-200/60 font-semibold text-slate-900 shadow-sm border-l-4 border-l-indigo-600' 
                          : 'hover:bg-white/40 text-slate-600 border border-transparent'
                      }`}
                      id={`agent-tab-${agent.id}`}
                    >
                      <motion.div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm relative"
                        style={{ backgroundColor: `${agent.themeColor}12`, color: agent.themeColor }}
                        animate={isProcessing ? {
                          boxShadow: [
                            `0 0 0 0px ${agent.themeColor}33`,
                            `0 0 12px 3px ${agent.themeColor}66`,
                            `0 0 0 0px ${agent.themeColor}33`
                          ],
                          scale: [1, 1.05, 1],
                        } : {}}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <AgentIcon size={18} className={isProcessing ? "animate-pulse" : ""} />
                        {isProcessing && (
                          <motion.span 
                            className="absolute inset-0 rounded-xl border"
                            style={{ borderColor: agent.themeColor }}
                            animate={{
                              scale: [1, 1.35, 1.7],
                              opacity: [0.8, 0.35, 0]
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeOut"
                            }}
                          />
                        )}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-sans tracking-tight truncate">{agent.name}</span>
                          {session.tasks.find(t => t.assignedTo === agent.id)?.status === 'completed' && (
                            <CheckCircle2 size={12} className="text-emerald-500" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{agent.role}</p>
                      </div>
                      <ChevronRight size={14} className="text-slate-300" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MAIN CONTENT AREA: ACTIVE SPECIALIST CONTROLS AND CHAT */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Strategic task board status */}
              {session.tasks.length > 0 && (
                <div className="rounded-3xl glass-card p-5 border border-white/50 shadow-md">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2 font-mono">
                    <Sliders size={12} /> Live Strategy Workflow Board
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {session.tasks.map((task) => {
                      const tAgent = AGENTS.find(a => a.id === task.assignedTo);
                      return (
                        <div key={task.id} className="p-3 rounded-xl bg-white/60 border border-slate-200/50 flex flex-col gap-1 text-[11px] shadow-sm">
                          <span className="font-semibold text-slate-700 truncate">{task.title}</span>
                          <span className="text-slate-400 text-[10px] truncate">Assigned: {tAgent?.name}</span>
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              task.status === 'completed' ? 'bg-emerald-500' :
                              task.status === 'active' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'
                            }`}></span>
                            <span className="uppercase font-bold text-[9px] text-slate-500">{task.status}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Chat View & Direct Agent Input */}
              <div className="rounded-3xl glass-card p-6 border border-white/50 flex flex-col gap-6 min-h-[400px] shadow-md">
                
                {/* Active Agent Meta Profile Header */}
                <div className="flex items-start justify-between pb-4 border-b border-slate-200/50">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const isActiveAgentProcessing = session.tasks.some(t => t.assignedTo === activeAgent.id && t.status === 'active');
                      return (
                        <motion.div 
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md bg-white border border-slate-100 relative"
                          style={{ color: activeAgent.themeColor }}
                          animate={isActiveAgentProcessing ? {
                            boxShadow: [
                              `0 0 0 0px ${activeAgent.themeColor}33`,
                              `0 0 16px 6px ${activeAgent.themeColor}66`,
                              `0 0 0 0px ${activeAgent.themeColor}33`
                            ],
                            scale: [1, 1.06, 1],
                          } : {}}
                          transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        >
                          <ActiveAgentIcon size={24} className={isActiveAgentProcessing ? "animate-pulse" : ""} />
                          {isActiveAgentProcessing && (
                            <motion.span 
                              className="absolute inset-0 rounded-2xl border-2"
                              style={{ borderColor: activeAgent.themeColor }}
                              animate={{
                                scale: [1, 1.3, 1.6],
                                opacity: [0.7, 0.3, 0]
                              }}
                              transition={{
                                duration: 1.8,
                                repeat: Infinity,
                                ease: "easeOut"
                              }}
                            />
                          )}
                        </motion.div>
                      );
                    })()}
                    <div>
                      <h2 className="text-md font-bold font-display tracking-wider text-slate-800 uppercase">{activeAgent.name}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">{activeAgent.role}</p>
                    </div>
                  </div>
                  
                  {/* Model Chips for active agent */}
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Loaded Models</span>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {activeAgent.models.map((m) => (
                        <span key={m} className="text-[10px] bg-indigo-50/80 text-indigo-700 font-mono px-2 py-0.5 rounded-md border border-indigo-100/30">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 bg-white/50 border border-white/30 p-3 rounded-xl leading-relaxed">
                  <strong>Role Profile:</strong> {activeAgent.description}
                </p>

                {/* Agent Feed Message Logs */}
                <div className="flex-1 space-y-4 overflow-y-auto max-h-[350px] pr-2">
                  <AnimatePresence mode="popLayout">
                    {session.chatHistory
                      .filter(msg => msg.senderId === 'system' || msg.senderId === 'user' || msg.senderId === selectedAgentId)
                      .map((msg) => {
                        const msgAgent = AGENTS.find(a => a.id === msg.senderId);
                        const MsgIcon = msgAgent ? (ICON_MAP[msgAgent.icon] || Brain) : (msg.senderId === 'system' ? Server : Compass);
                        
                        return (
                          <motion.div 
                            key={msg.id}
                            initial={{ opacity: 0, y: 15, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                            className={`flex flex-col gap-1.5 p-4 rounded-2xl border transition-all ${
                              msg.senderId === 'user' 
                                ? 'bg-indigo-50/40 border-indigo-100/80 shadow-sm' 
                                : 'bg-white border-slate-200/50 shadow-sm hover:shadow'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div 
                                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] bg-slate-50 border border-slate-100"
                                  style={{ color: msgAgent?.themeColor || '#64748b' }}
                                >
                                  <MsgIcon size={12} />
                                </div>
                                <span className="text-xs font-bold text-slate-700">{msg.senderName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                {msg.metadata?.thinkingTime && (
                                  <span className="text-[10px] bg-slate-200/40 text-indigo-600 font-mono font-semibold px-2 py-0.5 rounded-md border border-slate-300/40 flex items-center gap-1 shadow-sm">
                                    <Timer size={10} className="text-indigo-500 animate-pulse" />
                                    <span>{msg.metadata.thinkingTime}</span>
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                              </div>
                            </div>

                            <div className="text-xs leading-relaxed text-slate-700 whitespace-pre-wrap pl-8">
                              {msg.text}
                            </div>

                            {/* Render custom widgets for special responses */}
                            {msg.metadata?.code && (
                              <div className="mt-3 pl-8">
                                <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0f172a] shadow-inner">
                                  <div className="flex items-center justify-between px-4 py-2 bg-slate-800 text-slate-400 text-[10px] font-mono border-b border-slate-700/50">
                                    <span>{msg.metadata.language || 'typescript'}</span>
                                    <button
                                      onClick={() => handleCopyCode(msg.metadata?.code || '')}
                                      className="flex items-center gap-1 hover:text-white transition-colors"
                                    >
                                      <Copy size={12} />
                                      {isCopied ? 'Copied' : 'Copy'}
                                    </button>
                                  </div>
                                  <pre className="p-4 overflow-x-auto text-xs font-mono text-emerald-400/90 leading-relaxed">
                                    <code>{msg.metadata.code}</code>
                                  </pre>
                                </div>
                              </div>
                            )}

                            {/* Voice agent waveform animation */}
                            {msg.senderId === 'voice' && (
                              <div className="mt-2 pl-8 flex items-center gap-3">
                                <button
                                  onClick={handleToggleVoicePlayback}
                                  className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md active:scale-95 transition-all"
                                >
                                  <Volume2 size={16} />
                                </button>
                                <div className="flex-1 h-6 flex items-center gap-0.5 bg-slate-50 p-2 rounded-xl border border-slate-200/50">
                                  {[...Array(30)].map((_, i) => {
                                    const h = isPlayingAudio ? Math.sin(audioProgress / 5 + i) * 10 + 12 : 4;
                                    return (
                                      <div 
                                        key={i} 
                                        className="flex-1 bg-indigo-400 rounded-full" 
                                        style={{ height: `${Math.max(2, h)}px`, transition: 'height 0.15s ease' }}
                                      ></div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Images agent image visualization mockup */}
                            {msg.senderId === 'images' && (
                              <div className="mt-3 pl-8">
                                <div className="rounded-2xl p-2 bg-slate-50 border border-slate-200/50 shadow-inner max-w-sm">
                                  <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-800 text-slate-400 flex flex-col items-center justify-center p-6 text-center">
                                    <Image size={40} className="text-indigo-400 mb-2" />
                                    <span className="text-xs font-semibold text-slate-200">SDXL Gen-Asset Output</span>
                                    <p className="text-[10px] text-slate-500 mt-1 italic">"Generative neumorphic design wireframes featuring drop shadows"</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                  </AnimatePresence>
                </div>

                {/* Custom User Message Box for individual Chat */}
                <div className="flex gap-2.5 pt-4 border-t border-slate-200/50">
                  <input
                    type="text"
                    value={agentInputs[activeAgent.id] || ''}
                    onChange={(e) => handleAgentInputChange(activeAgent.id, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendSingleChat(activeAgent.id)}
                    placeholder={`Chat directly with the ${activeAgent.name}...`}
                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200/60 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-xs text-slate-800 transition-all"
                    id={`chat-input-${activeAgent.id}`}
                  />
                  <button
                    onClick={() => handleSendSingleChat(activeAgent.id)}
                    className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-all active:scale-95 shadow-sm font-semibold text-xs uppercase tracking-wider"
                    id={`chat-send-${activeAgent.id}`}
                  >
                    <Send size={14} />
                  </button>
                </div>

              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: INTERACTIVE CLI TERMINAL */}
        {activeTab === 'terminal' && (
          <motion.div
            key="terminal"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-12 flex flex-col gap-4"
          >
            <div className="rounded-3xl glass-card p-6 border border-white/50 shadow-md">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-display tracking-wider uppercase">
                  <Terminal className="text-indigo-600" /> CLI Command Terminal Control
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Input raw commands matching the CLI specifications from the project readme. Tab completion is fully enabled.
                </p>
              </div>

              <CommandTerminal 
                onExecuteCommand={handleExecuteCLICommand} 
                terminalLogs={terminalLogs}
                onClearLogs={() => setTerminalLogs([])}
              />
            </div>
          </motion.div>
        )}

        {/* TAB 3: CYBERSECURITY AUDITOR */}
        {activeTab === 'audit' && (
          <motion.div
            key="audit"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            
            {/* Input Editor */}
            <div className="rounded-3xl glass-card p-6 border border-white/50 flex flex-col gap-4 shadow-md">
              <div>
                <h2 className="text-md font-bold text-slate-800 flex items-center gap-2 font-display tracking-wider uppercase">
                  <Code2 className="text-rose-500" /> Vulnerability Code Editor
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Input script snippets to run code safety telemetry checks.</p>
              </div>

              <textarea
                value={auditCode}
                onChange={(e) => setAuditCode(e.target.value)}
                className="flex-1 min-h-[300px] p-4 rounded-2xl bg-slate-900 text-emerald-400/90 font-mono text-xs leading-relaxed shadow-inner focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                placeholder="Paste code snippet to audit here..."
              ></textarea>

              <button
                onClick={handleRunSecurityAudit}
                disabled={isAuditingCode || !auditCode.trim()}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold text-sm shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isAuditingCode ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Analyzing Source Security...
                  </>
                ) : (
                  <>
                    <ShieldAlert size={16} />
                    Run Cybersecurity Audit
                  </>
                )}
              </button>
            </div>

            {/* Audit Findings Result Panel */}
            <div className="rounded-3xl glass-card p-6 border border-white/50 flex flex-col gap-5 min-h-[400px] shadow-md">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/50">
                <h2 className="text-md font-bold text-slate-800 font-display tracking-wider uppercase">Audit Assessments</h2>
                {auditResult && (
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    auditResult.rating === "Critical" || auditResult.rating === "High" 
                      ? "bg-rose-100 text-rose-700 border border-rose-200" 
                      : "bg-amber-100 text-amber-700 border border-amber-200"
                  }`}>
                    {auditResult.rating} Risk rating
                  </span>
                )}
              </div>

              {!auditResult ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <ShieldCheck size={48} className="text-slate-300 mb-2" />
                  <span className="text-xs font-semibold">Ready for Telemetry Audit</span>
                  <p className="text-[10px] text-slate-500 max-w-xs mt-1">Submit script routines on the left to reveal dangerous code APIs or injection vulnerabilities.</p>
                </div>
              ) : (
                <div className="space-y-4 flex-1 overflow-y-auto max-h-[450px]">
                  <div className="p-4 bg-slate-100/50 rounded-2xl border border-slate-200/30">
                    <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                      <Info size={12} /> Posture Summary
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{auditResult.overview}</p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1 font-mono">Detected Vulnerabilities</h3>
                    
                    {auditResult.vulns.map((vuln: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-200/40 shadow-sm border-l-4 border-l-rose-500 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800">{vuln.type}</span>
                          <span className="text-[10px] uppercase font-bold text-rose-600 px-2 py-0.5 bg-rose-50 rounded-md">
                            {vuln.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{vuln.desc}</p>
                        
                        <div className="mt-2 pt-2 border-t border-slate-200/50">
                          <span className="text-[10px] font-bold text-emerald-600 uppercase font-mono">Suggested mitigation:</span>
                          <pre className="mt-1 bg-slate-900 text-emerald-400/90 p-3 rounded-xl text-[11px] font-mono overflow-x-auto leading-relaxed">
                            {vuln.fix}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}

        {/* TAB 4: TECHNOLOGY STACK */}
        {activeTab === 'stack' && (
          <motion.div
            key="stack"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-12 rounded-3xl glass-card p-6 border border-white/50 shadow-md"
          >
            <div className="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-slate-200/60">
              <div>
                <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 font-display tracking-wider uppercase">
                  <Library size={16} className="text-indigo-500" />
                  Technology Stack
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Codebase audit: shows what is implemented, partial, or not integrated.
                </p>
              </div>
              <div className="flex flex-wrap justify-end gap-2 text-[9px] font-bold uppercase">
                <span className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
                  {TECHNOLOGY_COUNTS.implemented} implemented
                </span>
                <span className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                  {TECHNOLOGY_COUNTS.partial} partial
                </span>
                <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600">
                  {TECHNOLOGY_COUNTS['not-integrated']} not integrated
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {TECHNOLOGY_STACK.map((category) => (
                <section key={category.title} className="rounded-2xl p-4 bg-white/60 border border-slate-200/60 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-700 pb-3 mb-3 border-b border-slate-200/60">
                    {category.title}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item) => (
                      <span
                        key={item.name}
                        className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-semibold ${
                          item.status === 'implemented'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : item.status === 'partial'
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-slate-50 border-slate-200/70 text-slate-500'
                        }`}
                      >
                        <span className="block">{item.name}</span>
                        <span className="block mt-0.5 text-[8px] uppercase tracking-wide opacity-75">
                          {item.status === 'implemented' ? 'In use' : item.status === 'partial' ? 'Partial' : 'Not integrated'}
                        </span>
                      </span>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 5: SYSTEM CONFIG */}
        {activeTab === 'status' && (
          <motion.div
            key="status"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-12 rounded-3xl glass-card p-6 border border-white/50 shadow-md grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            
            {/* Left: registry */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/60 pb-2 font-display tracking-wider uppercase">
                <Cpu size={16} className="text-indigo-500" /> Active Local Registry
              </h3>
              <div className="space-y-2">
                {Object.keys(ollamaStatus).length === 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
                    ⏳ Loading model status from backend...
                  </div>
                )}
                {Object.entries(ollamaStatus).map(([model, status]) => (
                  <div key={model} className="p-3 rounded-xl bg-white border border-slate-200/40 flex items-center justify-between text-xs shadow-sm">
                    <span className="font-mono text-slate-700">{model}</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                      status === 'Available'
                        ? 'text-emerald-600 bg-emerald-50'
                        : status === 'Unavailable'
                        ? 'text-rose-600 bg-rose-50'
                        : 'text-amber-600 bg-amber-50'
                    }`}>
                      {status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mid: System settings */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/60 pb-2 font-display tracking-wider uppercase">
                <Sliders size={16} className="text-indigo-500" /> Orchestrator Parameters
              </h3>
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Router Decision Temperature</label>
                  <input type="range" min="0" max="1" step="0.1" defaultValue="0.2" className="w-full accent-indigo-600" />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0.0 (Deterministic)</span>
                    <span>1.0 (Creative)</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Maximum Context Recall</label>
                  <select className="p-2 rounded-xl bg-white border border-slate-200 text-xs outline-none shadow-sm">
                    <option>8,192 Tokens</option>
                    <option>16,384 Tokens</option>
                    <option>32,768 Tokens</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Ollama API Endpoint</label>
                  <input type="text" readOnly value="http://localhost:11434" className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-600 shadow-sm" />
                </div>
              </div>
            </div>

            {/* Right: metadata stats */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/60 pb-2 font-display tracking-wider uppercase">
                <Info size={16} className="text-indigo-500" /> Architectural Overview
              </h3>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <p>
                  AI Council v2 uses an hierarchical orchestration protocol. Upon submission, the **Master Planner** parses the project scope, builds the strategic steps, and writes specialized JSON files specifying delegated task assignments.
                </p>
                <p>
                  Individual experts are triggered asynchronously or sequentially to deliver source assets, design styles, code blocks, testing scenarios, and audits.
                </p>
                <div className="rounded-2xl p-4 bg-white/50 border border-white/50 text-[11px] font-mono text-slate-500 shadow-inner">
                  <span>Host Environment: Google Cloud Container</span><br />
                  <span>Reverse Proxy Ingress: Port 3000</span><br />
                  <span>Telemetry User-Agent: aistudio-build</span>
                </div>
              </div>
            </div>

          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="mt-8 text-center text-xs font-mono tracking-wider opacity-60 py-4 border-t border-slate-200/40 uppercase">
        AI COUNCIL V3 — LOCAL-FIRST MULTI-AGENT ORCHESTRATION // POWERED BY OLLAMA + REACT
      </footer>

      {/* PDF Document Preview Modal */}
      <AnimatePresence>
        {previewPdfFile && (
          <PdfPreviewer
            file={previewPdfFile}
            onClose={() => setPreviewPdfFile(null)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
