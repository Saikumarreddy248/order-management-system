export interface ScreenRecording {
  id: string;
  timestamp: number;
  duration: number;
  videoBlob: Blob;
  screenshots: Screenshot[];
  audioTranscript?: string;
  actions: UserAction[];
  status: 'recording' | 'processing' | 'analyzed' | 'archived';
}

export interface Screenshot {
  id: string;
  timestamp: number;
  imageData: string; // base64 encoded
  ocrText?: string;
  detectedElements?: UIElement[];
}

export interface UIElement {
  id: string;
  type: 'button' | 'input' | 'link' | 'text' | 'image' | 'dropdown' | 'checkbox';
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  text?: string;
  attributes?: Record<string, string>;
}

export interface UserAction {
  id: string;
  timestamp: number;
  type: 'click' | 'type' | 'scroll' | 'key' | 'drag' | 'voice_command';
  target?: UIElement;
  data?: any;
  coordinates?: { x: number; y: number };
  description: string;
}

export interface WorkflowPattern {
  id: string;
  name: string;
  description: string;
  frequency: number;
  confidence: number;
  steps: WorkflowStep[];
  triggers: string[];
  createdAt: number;
  lastDetected: number;
  status: 'detected' | 'confirmed' | 'automated' | 'disabled';
}

export interface WorkflowStep {
  id: string;
  order: number;
  action: UserAction;
  description: string;
  isOptional: boolean;
  variations?: UserAction[];
}

export interface AutomationTask {
  id: string;
  workflowId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  currentStep: number;
  startedAt?: number;
  completedAt?: number;
  error?: string;
  logs: AutomationLog[];
}

export interface AutomationLog {
  id: string;
  timestamp: number;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  stepId?: string;
  data?: any;
}

export interface AssistantSettings {
  recordingEnabled: boolean;
  audioEnabled: boolean;
  screenshotInterval: number; // milliseconds
  maxStorageSize: number; // MB
  autoDeleteAfter: number; // days
  privacyMode: boolean;
  autoLearnPatterns: boolean;
  confirmBeforeAutomation: boolean;
}

export interface AssistantStats {
  totalRecordings: number;
  totalWorkflows: number;
  totalAutomations: number;
  storageUsed: number; // MB
  lastActivity: number;
  uptime: number;
}