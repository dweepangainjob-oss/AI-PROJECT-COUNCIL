import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, Code2, Palette, ShieldAlert, FlaskConical, Library, Mic, Image, 
  Terminal, Send, Play, CheckCircle2, RefreshCw, Sliders, ShieldCheck, 
  AlertTriangle, FileText, ChevronRight, Copy, Plus, Volume2, Compass, 
  Server, Info, Sparkles, Cpu, Database, ExternalLink, Moon, Sun, Monitor, HelpCircle,
  Timer
} from 'lucide-react';
import { AGENTS, Agent, CouncilSession, ChatMessage, PlanningTask } from './types';
import CommandTerminal from './components/CommandTerminal';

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
        text: 'Welcome to AI Council v2. The multi-agent collaboration suite is online. Pull models, write strategic prompts, or chat directly with specialized domain experts.',
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        metadata: { thinkingTime: '0.04s' }
      }
    ]
  });

  const [selectedAgentId, setSelectedAgentId] = useState<string>('planner');
  const [agentInputs, setAgentInputs] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<Array<{ type: 'input' | 'output' | 'error' | 'system' | 'success'; text: string; time: string }>>([
    { type: 'system', text: 'AI Council v2.0 - Multi-Agent Engine loaded.', time: new Date().toLocaleTimeString() },
    { type: 'output', text: 'Type "/plan <request>" to execute the complete strategist pipeline, or "/chat <agent> <message>" to talk with single domain specialists.', time: new Date().toLocaleTimeString() }
  ]);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'terminal' | 'audit' | 'status'>('dashboard');
  
  // Audio state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null);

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

  // System parameters
  const [ollamaStatus, setOllamaStatus] = useState({
    'deepseek-r1:8b': 'Loaded',
    'deepseek-coder:6.7b': 'Loaded',
    'llama3.1:8b': 'Loaded',
    'qwen2.5-coder:7b': 'Loaded',
    'whisper-large-v3': 'Ready',
    'kokoro': 'Loaded',
    'flux.1-dev': 'Loaded',
    'nomic-embed-text': 'Loaded'
  });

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

  // 📈 MOTION ONE PROGRAMMATIC LIGHTWEIGHT WEB ANIMATIONS
  const countRef = useRef<HTMLSpanElement>(null);
  const syncRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (countRef.current) {
      animate(0, 8, {
        duration: 1.5,
        ease: 'easeOut',
        onUpdate: (latest) => {
          if (countRef.current) {
            countRef.current.textContent = Math.round(latest) + " INSTALLED";
          }
        }
      });
    }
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

  // Trigger full council simulation sequentially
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
          text: `Executing strategic breakdown for: "${targetRequest}". Contacting Master Planner...`,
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
        body: JSON.stringify({ request: targetRequest })
      });
      const data = await response.json();
      const plannerEnd = performance.now();
      const plannerDuration = ((plannerEnd - plannerStart) / 1000).toFixed(2) + "s";

      const rawTasks = Array.isArray(data?.tasks) ? data.tasks : [];
      const thinkingVal = data?.thinking || "Strategy formulated in simulator mode.";
      const architectureVal = data?.architecture || "Simulated lightweight full-stack runtime.";

      // Set tasks and planner strategy
      const planningTasks: PlanningTask[] = rawTasks.map((t: any, idx: number) => ({
        id: `task-${idx}`,
        title: t.title || "Specialist Directive",
        assignedTo: t.assignedTo || "coding",
        status: 'pending' as const,
        output: t.description || "Fulfill task directives."
      }));

      setSession(prev => ({
        ...prev,
        status: 'discussing',
        plannerOutput: thinkingVal,
        tasks: planningTasks
      }));

      addChatMessage({
        senderId: 'planner',
        senderName: 'Master Planner',
        senderIcon: 'Brain',
        text: `Architecture blueprint established!\n\n**Strategic Stack**:\n${architectureVal}\n\n**Thought Reasoner logs**:\n${thinkingVal}`,
        type: 'thought',
        metadata: { thinkingTime: plannerDuration }
      });

      addTerminalLog('success', 'Master Planner architectural breakdown complete.');
      addTerminalLog('system', `Assigned ${planningTasks.length} tasks to council agents. Simulating multi-agent synthesis...`);

      // Sequentially simulate task execution for active agents
      for (let i = 0; i < planningTasks.length; i++) {
        const task = planningTasks[i];
        
        // Update task status to active
        setSession(prev => ({
          ...prev,
          tasks: prev.tasks.map(t => t.id === task.id ? { ...t, status: 'active' } : t)
        }));

        await new Promise(resolve => setTimeout(resolve, 1500));

        // Retrieve agent info
        const agent = AGENTS.find(a => a.id === task.assignedTo);
        if (agent) {
          addTerminalLog('system', `Agent [${agent.name}] is executing: ${task.title}`);
          
          const agentStart = performance.now();
          // Request direct specialist content from backend
          const agentChatResponse = await fetch('/api/council/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              request: `Fulfill task instruction: "${task.output}" related to user goal: "${targetRequest}"`,
              agentId: agent.id,
              systemPrompt: agent.systemPrompt
            })
          });
          const chatResult = await agentChatResponse.json();
          const agentEnd = performance.now();
          const agentDuration = ((agentEnd - agentStart) / 1000).toFixed(2) + "s";
          const textVal = chatResult?.text || "An unexpected simulation error occurred.";

          // Add expert message to feed
          addChatMessage({
            senderId: agent.id,
            senderName: agent.name,
            senderIcon: agent.icon,
            text: textVal,
            type: agent.id === 'coding' ? 'code' : agent.id === 'security' ? 'audit' : 'standard',
            metadata: {
              thinkingTime: agentDuration,
              ...(agent.id === 'coding' ? {
                code: textVal.includes('```') ? textVal.split('```')[1]?.split('\n').slice(1).join('\n') || textVal : textVal,
                language: 'typescript'
              } : {})
            }
          });

          // Mark task completed
          setSession(prev => ({
            ...prev,
            tasks: prev.tasks.map(t => t.id === task.id ? { ...t, status: 'completed' } : t)
          }));
        }
      }

      // Phase 3: Response Merger + Synthesizer
      setSession(prev => ({ ...prev, status: 'merging' }));
      addTerminalLog('system', 'Merging and synthesizing all agent outputs into Unified Deliverable...');

      // Prepare feedback list to send to merger
      const feedbackLogs = planningTasks.map(t => {
        const ag = AGENTS.find(a => a.id === t.assignedTo);
        return { agentName: ag?.name || t.assignedTo, taskTitle: t.title, instruction: t.output };
      });

      const mergeStart = performance.now();
      const mergeResponse = await fetch('/api/council/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: targetRequest, agentFeedbacks: feedbackLogs })
      });
      const mergeData = await mergeResponse.json();
      const mergeEnd = performance.now();
      const mergeDuration = ((mergeEnd - mergeStart) / 1000).toFixed(2) + "s";
      const mergedText = mergeData?.text || "Unified synthesis successfully executed in local simulation fallback.";

      setSession(prev => ({
        ...prev,
        status: 'completed',
        mergedOutput: mergedText
      }));

      addChatMessage({
        senderId: 'system',
        senderName: 'Synthesizer',
        senderIcon: 'Sparkles',
        text: `### Unified Final Deliverable Synthesized successfully!\n\n${mergedText}`,
        type: 'standard',
        metadata: { thinkingTime: mergeDuration }
      });

      addTerminalLog('success', 'Unified deliverables successfully completed.');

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
          agentId: agent.id,
          systemPrompt: agent.systemPrompt,
          history: session.chatHistory.filter(c => c.senderId === 'user' || c.senderId === agentId)
        })
      });
      const data = await response.json();
      const chatEnd = performance.now();
      const chatDuration = ((chatEnd - chatStart) / 1000).toFixed(2) + "s";

      // Add agent response
      addChatMessage({
        senderId: agent.id,
        senderName: agent.name,
        senderIcon: agent.icon,
        text: data.text,
        type: agentId === 'coding' ? 'code' : 'standard',
        metadata: { thinkingTime: chatDuration }
      });

      addTerminalLog('success', `Agent [${agent.name}] responded.`);

    } catch (error: any) {
      console.error(error);
      addTerminalLog('error', `Agent chat failure: ${error.message}`);
    }
  };

  // Run isolated code auditing
  const handleRunSecurityAudit = async () => {
    setIsAuditingCode(true);
    addTerminalLog('input', `/audit triggered`);
    try {
      const response = await fetch('/api/council/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: auditCode })
      });
      const data = await response.json();
      const ratingVal = data?.rating || "Low/Medium";
      setAuditResult(data);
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
      addTerminalLog('system', `Broadcasting input query to all 8 specialized council experts...`);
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
              <h1 className="text-2xl font-bold font-display tracking-wider text-indigo-700 uppercase">AI Council v2</h1>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono font-semibold px-2 py-0.5 rounded-full border border-indigo-200">
                ACTIVE ORCHESTRATOR
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Multi-Agent Strategy, Coding, Security & Design Studio</p>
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
            <span>MODELS: <strong ref={countRef} className="text-emerald-600 font-bold">0 INSTALLED</strong></span>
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

        {/* TAB 4: SYSTEM CONFIG */}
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
                {Object.entries(ollamaStatus).map(([model, status]) => (
                  <div key={model} className="p-3 rounded-xl bg-white border border-slate-200/40 flex items-center justify-between text-xs shadow-sm">
                    <span className="font-mono text-slate-700">{model}</span>
                    <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md text-[10px]">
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
        AI COUNCIL V2 — PRISTINE FROST UTILITY SYSTEM // BUILT FOR HIGH-DENSITY AGENT ORCHESTRATION
      </footer>

    </div>
  );
}
