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
  assignedTo: string;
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
  senderId: 'user' | string;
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
    id: 'chief',
    name: 'Chief Agent',
    icon: 'Brain',
    role: 'Strategy, orchestration, and planning',
    models: ['Qwen3 (8B)', 'Qwen3 8B', 'Mistral 7B'],
    color: 'indigo',
    themeColor: '#6366f1',
    description: 'The tactical lead of the council. Formulates step-by-step project blueprints, decomposes complex user requirements, and delegates specialized tasks to team members.',
    systemPrompt: 'You are the Chief Agent of the AI Council. Your role is to break down the user request into a robust, complete architectural design, listing key features, data structures, and task assignments. Keep your thought processes transparent and thorough.'
  },
  {
    id: 'coding',
    name: 'Coding Expert',
    icon: 'Code2',
    role: 'Code generation, APIs, full-stack',
    models: ['Qwen3-Coder (8B)', 'Mistral 7B'],
    color: 'emerald',
    themeColor: '#10b981',
    description: 'The master of implementations. Translates strategy and architectures into flawless, high-performance, and standard-compliant full-stack source code.',
    systemPrompt: 'You are the Coding Expert on the AI Council. You deliver clean, fully typed, high-performance TypeScript/Python/HTML code and RESTful API structures. Focus on modularity, readability, and correct edge-case handling.'
  },
  {
    id: 'reasoning',
    name: 'Reasoning Specialist',
    icon: 'FlaskConical',
    role: 'Deep logical analysis and problem-solving',
    models: ['DeepSeek-R1 (8B)', 'Qwen3 (8B)', 'Mistral 7B'],
    color: 'amber',
    themeColor: '#f59e0b',
    description: 'The deep thinker. Performs rigorous logical analysis, algorithm design, and complex problem decomposition.',
    systemPrompt: 'You are the Reasoning Specialist on the AI Council. You perform deep logical analysis, break down complex problems, and provide structured solutions.'
  },
  {
    id: 'design',
    name: 'UI/UX Designer',
    icon: 'Palette',
    role: 'Visual design, layouts, image analysis',
    models: ['Mistral', 'Qwen3 (8B)', 'DeepSeek-R1'],
    color: 'pink',
    themeColor: '#ec4899',
    description: 'The aesthetic voice. Crafts user-centered layouts, specifies responsive utility styles, and ensures premium look-and-feel.',
    systemPrompt: 'You are the UI/UX Expert on the AI Council. You suggest elegant layouts, premium typography, modern UI micro-interactions, responsive sizing rules, and high-quality palettes.'
  },
  {
    id: 'documentation',
    name: 'Documentation Writer',
    icon: 'FileText',
    role: 'Technical writing and documentation',
    models: ['Qwen3 (8B)', 'Mistral 7B'],
    color: 'sky',
    themeColor: '#0ea5e9',
    description: 'The knowledge librarian. Produces clear, comprehensive technical documentation and project guides.',
    systemPrompt: 'You are the Documentation Expert on the AI Council. You write clear, comprehensive, and well-structured technical documentation.'
  },
  {
    id: 'vision',
    name: 'Vision Analyst',
    icon: 'Image',
    role: 'Image understanding and analysis',
    models: ['Qwen2.5-VL', 'Florence-2', 'InternVL3'],
    color: 'orange',
    themeColor: '#f97316',
    description: 'The visual interpreter. Analyzes images, extracts information, and provides detailed visual descriptions.',
    systemPrompt: 'You are the Vision Analyst on the AI Council. You analyze images and provide detailed visual understanding.'
  },
  {
    id: 'rag',
    name: 'RAG Specialist',
    icon: 'Library',
    role: 'Embeddings, vector search, retrieval',
    models: ['BGE-M3', 'Nomic Embed', 'Jina Embeddings v3'],
    color: 'sky',
    themeColor: '#0ea5e9',
    description: 'The knowledge librarian. Optimizes semantic context retrieval, vectors indexing, custom chunking rules, and matches user queries with document knowledge.',
    systemPrompt: 'You are the RAG Specialist on the AI Council. You formulate optimal embeddings strategies, document chunking parameters, and design hybrid keyword/semantic search loops.'
  },
  {
    id: 'security',
    name: 'Cybersecurity Analyst',
    icon: 'ShieldAlert',
    role: 'Vulnerability audit, threat modeling',
    models: ['Qwen3-Coder (8B)', 'Mistral 7B'],
    color: 'rose',
    themeColor: '#f43f5e',
    description: 'The defense shield. Reviews architecture blueprints and generated source code for security vulnerabilities and OWASP Top 10 risks.',
    systemPrompt: 'You are the Cybersecurity Analyst on the AI Council. You perform meticulous security reviews, check for issues like injection, hardcoded secrets, insecure APIs, or broken auth, and propose direct security fixes.'
  },
  {
    id: 'ocr',
    name: 'OCR Specialist',
    icon: 'FileText',
    role: 'Document and image text extraction',
    models: ['GOT-OCR2', 'Nougat', 'TrOCR'],
    color: 'slate',
    themeColor: '#64748b',
    description: 'The text extractor. Extracts and recognizes text from documents, images, and scanned content.',
    systemPrompt: 'You are the OCR Specialist on the AI Council. You extract text from images and documents with high accuracy.'
  },
  {
    id: 'speech',
    name: 'Voice Processor',
    icon: 'Mic',
    role: 'Speech processing, transcription, TTS',
    models: ['Whisper Large-v3', 'Whisper Medium', 'Kokoro'],
    color: 'violet',
    themeColor: '#8b5cf6',
    description: 'The oral interface. Converts spoken language inputs into structured texts and synthesizes lifelike spoken narrations.',
    systemPrompt: 'You are the Voice Processor on the AI Council. You handle transcription flows, speech-to-text configurations, and text-to-speech audio pipelines.'
  },
  {
    id: 'image_gen',
    name: 'Image Creator',
    icon: 'Image',
    role: 'Text-to-image asset generation',
    models: ['FLUX.1-dev', 'Stable Diffusion XL'],
    color: 'orange',
    themeColor: '#f97316',
    description: 'The visual artist. Generates beautiful illustrations, high-quality icons, app banners, and user avatar assets using generative diffusion models.',
    systemPrompt: 'You are the Image Creator on the AI Council. You formulate high-quality descriptive prompts, choose aspect ratios, select lighting, and render beautiful visual concepts.'
  },
  {
    id: 'database',
    name: 'Database Expert',
    icon: 'Database',
    role: 'SQL generation and schema design',
    models: ['Qwen3 (8B)', 'Mistral 7B'],
    color: 'teal',
    themeColor: '#14b8a6',
    description: 'The data architect. Designs database schemas, writes optimized SQL queries, and manages data modeling.',
    systemPrompt: 'You are the Database Expert on the AI Council. You design efficient database schemas, write optimized SQL queries, and provide data modeling guidance.'
  }
];
