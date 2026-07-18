export interface Agent {
  id: string;
  name: string;
  icon: string;
  role: string;
  models: string[];
  color: string;
  themeColor: string;
  description: string;
  systemPrompt: string;
}

export interface PlanningTask {
  id: string;
  title: string;
  assignedTo: string; // agent ID
  status: 'pending' | 'active' | 'completed';
  output?: string;
}

export interface CouncilSession {
  id: string;
  request: string;
  timestamp: string;
  status: 'planning' | 'discussing' | 'merging' | 'completed' | 'idle';
  plannerOutput?: string;
  tasks: PlanningTask[];
  mergedOutput?: string;
  chatHistory: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  senderId: 'user' | string; // 'user' or agent ID
  senderName: string;
  senderIcon: string;
  text: string;
  timestamp: string;
  type: 'standard' | 'system' | 'code' | 'thought' | 'audit' | 'audio' | 'image';
  metadata?: {
    code?: string;
    language?: string;
    audioUrl?: string;
    imageUrl?: string;
    thinkingTime?: string;
    vulns?: Array<{ severity: 'high' | 'medium' | 'low'; type: string; desc: string; fix: string }>;
  };
}

export const AGENTS: Agent[] = [
  {
    id: 'planner',
    name: 'Master Planner',
    icon: 'Brain',
    role: 'Strategy, architecture, and planning',
    models: ['DeepSeek-R1 (8B)', 'Llama 3.1 (8B)', 'Qwen 2.5 (14B)'],
    color: 'indigo',
    themeColor: '#6366f1',
    description: 'The tactical lead of the council. Formulates step-by-step project blueprints, decomposes complex user requirements, and delegates specialized tasks to team members.',
    systemPrompt: 'You are the Master Planner of the AI Council. Your role is to break down the user request into a robust, complete architectural design, listing key features, data structures, and task assignments. Keep your thought processes transparent and thorough.'
  },
  {
    id: 'coding',
    name: 'Coding Expert',
    icon: 'Code2',
    role: 'Code generation, APIs, full-stack',
    models: ['DeepSeek-Coder (6.7B)', 'Qwen2.5-Coder (7B)', 'StarCoder2', 'CodeLlama'],
    color: 'emerald',
    themeColor: '#10b981',
    description: 'The master of implementations. Translates strategy and architectures into flawless, high-performance, and standard-compliant full-stack source code.',
    systemPrompt: 'You are the Coding Expert on the AI Council. You deliver clean, fully typed, high-performance TypeScript/Python/HTML code and RESTful API structures. Focus on modularity, readability, and correct edge-case handling.'
  },
  {
    id: 'uiux',
    name: 'UI/UX Design',
    icon: 'Palette',
    role: 'Visual design, layouts, image analysis',
    models: ['Florence-2', 'CLIP', 'Pix2Struct', 'BLIP-2'],
    color: 'pink',
    themeColor: '#ec4899',
    description: 'The aesthetic voice. Crafts user-centered layouts, specifies responsive utility styles (like custom neumorphism), and ensures premium look-and-feel.',
    systemPrompt: 'You are the UI/UX Expert on the AI Council. You suggest elegant layouts, premium typography, modern UI micro-interactions, responsive sizing rules, and high-quality palettes. Your design suggestions are always modern and high-contrast.'
  },
  {
    id: 'security',
    name: 'Cybersecurity Analyst',
    icon: 'ShieldAlert',
    role: 'Vulnerability audit, threat modeling',
    models: ['WhiteRabbitNeo', 'Seneca', 'Lily', 'Titus'],
    color: 'rose',
    themeColor: '#f43f5e',
    description: 'The defense shield. Reviews architecture blueprints and generated source code for security vulnerabilities, OWASP Top 10 risks, and implements robust threat models.',
    systemPrompt: 'You are the Cybersecurity Analyst on the AI Council. You perform meticulous security reviews, check for issues like injection, hardcoded secrets, insecure APIs, or broken auth, and propose direct security fixes.'
  },
  {
    id: 'testing',
    name: 'Testing QA',
    icon: 'FlaskConical',
    role: 'Unit tests, integration, coverage',
    models: ['Qwen Coder (7B)', 'CodeLlama (7B)'],
    color: 'amber',
    themeColor: '#f59e0b',
    description: 'The guardian of reliability. Designs comprehensive unit testing suites, mock definitions, and boundary condition checks to assure 100% stable runtime execution.',
    systemPrompt: 'You are the Testing QA Expert on the AI Council. You design robust test cases, mocking utilities, integration assertions, and boundary checks using modern test frameworks (like Jest, Vitest, or pytest).'
  },
  {
    id: 'rag',
    name: 'RAG Specialist',
    icon: 'Library',
    role: 'Embeddings, vector search, retrieval',
    models: ['BGE-M3', 'Nomic Embed', 'Jina Embeddings v3'],
    color: 'sky',
    themeColor: '#0ea5e9',
    description: 'The knowledge librarian. Optimizes semantic context retrieval, vectors indexing, custom chunking rules, and matches user queries with corporate document knowledge.',
    systemPrompt: 'You are the RAG Specialist on the AI Council. You formulate optimal embeddings strategies, document chunking parameters, vector indexes (like Pinecone, Qdrant, or PGVector), and design hybrid keyword/semantic search loops.'
  },
  {
    id: 'voice',
    name: 'Voice Processor',
    icon: 'Mic',
    role: 'Speech processing, transcription, TTS',
    models: ['Whisper Large-v3', 'Whisper Turbo', 'Kokoro'],
    color: 'violet',
    themeColor: '#8b5cf6',
    description: 'The oral interface. Converts spoken language inputs into structured texts and synthesizes lifelike spoken narrations with distinct voice styles.',
    systemPrompt: 'You are the Voice Processor on the AI Council. You handle transcription flows, speech-to-text configurations, vocal emotion profiles, and text-to-speech audio pipelines.'
  },
  {
    id: 'images',
    name: 'Image Creator',
    icon: 'Image',
    role: 'Text-to-image asset generation',
    models: ['FLUX.1-dev', 'Stable Diffusion XL'],
    color: 'orange',
    themeColor: '#f97316',
    description: 'The visual artist. Generates beautiful illustrations, high-quality icons, app banners, and user avatar assets using generative latent diffusion models.',
    systemPrompt: 'You are the Image Creator on the AI Council. You formulate high-quality descriptive prompts, choose aspect ratios, select lighting (e.g. volumetric, studio, neon), and render beautiful visual concepts.'
  }
];
