import React, { useState, useEffect, useMemo } from 'react';
import { ScreenRecording, WorkflowPattern, AutomationTask, AssistantSettings, AssistantStats } from './types/assistant';
import { ScreenRecorderService } from './services/screenRecorder';
import { AudioProcessorService } from './services/audioProcessor';
import { WorkflowDetectorService } from './services/workflowDetector';
import { AutomationEngineService } from './services/automationEngine';
import { AssistantDashboard } from './components/AssistantDashboard';
import { RecordingControls } from './components/RecordingControls';
import { WorkflowList } from './components/WorkflowList';
import { AutomationMonitor } from './components/AutomationMonitor';
import { SettingsPanel } from './components/SettingsPanel';
import { Eye, Mic, Brain, Play, Settings, Activity, Shield } from 'lucide-react';

function App() {
  // Core services
  const [screenRecorder] = useState(() => new ScreenRecorderService());
  const [audioProcessor] = useState(() => new AudioProcessorService());
  const [workflowDetector] = useState(() => new WorkflowDetectorService());
  const [automationEngine] = useState(() => new AutomationEngineService());

  // State management
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<ScreenRecording[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowPattern[]>([]);
  const [runningTasks, setRunningTasks] = useState<AutomationTask[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'recordings' | 'workflows' | 'automations' | 'settings'>('dashboard');
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [loading, setLoading] = useState(true);

  // Settings
  const [settings, setSettings] = useState<AssistantSettings>({
    recordingEnabled: true,
    audioEnabled: true,
    screenshotInterval: 2000,
    maxStorageSize: 1000, // 1GB
    autoDeleteAfter: 30, // 30 days
    privacyMode: true,
    autoLearnPatterns: true,
    confirmBeforeAutomation: true
  });

  // Initialize the application
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Load existing data from IndexedDB
        await loadStoredData();
        
        // Start periodic workflow analysis
        if (settings.autoLearnPatterns) {
          startWorkflowAnalysis();
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Statistics
  const stats: AssistantStats = useMemo(() => ({
    totalRecordings: recordings.length,
    totalWorkflows: workflows.length,
    totalAutomations: runningTasks.length,
    storageUsed: calculateStorageUsage(),
    lastActivity: Math.max(...recordings.map(r => r.timestamp), 0),
    uptime: Date.now() - (recordings[0]?.timestamp || Date.now())
  }), [recordings, workflows, runningTasks]);

  const loadStoredData = async () => {
    try {
      // Load recordings, workflows, and tasks from IndexedDB
      // This would be implemented with proper IndexedDB queries
      console.log('Loading stored data...');
    } catch (error) {
      console.error('Failed to load stored data:', error);
    }
  };

  const startWorkflowAnalysis = () => {
    // Periodically analyze recordings for patterns
    setInterval(async () => {
      if (recordings.length > 0) {
        try {
          const patterns = await workflowDetector.analyzeRecordings(recordings);
          setWorkflows(prev => [...prev, ...patterns.filter(p => !prev.find(existing => existing.id === p.id))]);
        } catch (error) {
          console.error('Workflow analysis failed:', error);
        }
      }
    }, 60000); // Analyze every minute
  };

  const calculateStorageUsage = (): number => {
    // Calculate approximate storage usage in MB
    return recordings.reduce((total, recording) => {
      return total + (recording.videoBlob?.size || 0) / (1024 * 1024);
    }, 0);
  };

  // Recording controls
  const handleStartRecording = async () => {
    try {
      setIsRecording(true);
      const recordingId = await screenRecorder.startRecording();
      
      if (settings.audioEnabled) {
        await audioProcessor.startRecording((transcript) => {
          setCurrentTranscript(transcript);
        });
      }
      
      console.log('Recording started:', recordingId);
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
      alert('Failed to start recording. Please check permissions.');
    }
  };

  const handleStopRecording = async () => {
    try {
      const recording = await screenRecorder.stopRecording();
      
      if (settings.audioEnabled) {
        const audioBlob = await audioProcessor.stopRecording();
        if (recording && audioBlob) {
          // Add audio transcript to recording
          recording.audioTranscript = await audioProcessor.transcribeAudio(audioBlob);
        }
      }
      
      if (recording) {
        setRecordings(prev => [...prev, recording]);
        
        // Trigger workflow analysis if enabled
        if (settings.autoLearnPatterns) {
          setTimeout(async () => {
            const patterns = await workflowDetector.analyzeRecordings([recording]);
            setWorkflows(prev => [...prev, ...patterns]);
          }, 2000);
        }
      }
      
      setIsRecording(false);
      setCurrentTranscript('');
    } catch (error) {
      console.error('Failed to stop recording:', error);
      setIsRecording(false);
    }
  };

  // Automation controls
  const handleExecuteWorkflow = async (workflow: WorkflowPattern) => {
    if (settings.confirmBeforeAutomation) {
      const confirmed = window.confirm(`Execute workflow: ${workflow.name}?`);
      if (!confirmed) return;
    }

    try {
      const task = await automationEngine.executeWorkflow(workflow, (updatedTask) => {
        setRunningTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      });
      
      setRunningTasks(prev => [...prev, task]);
    } catch (error) {
      console.error('Failed to execute workflow:', error);
      alert('Failed to execute workflow: ' + error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Initializing AGI Assistant...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 shadow-lg border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-blue-400 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-white">AGI Assistant</h1>
                <p className="text-xs text-gray-400">AI-Powered Desktop Automation</p>
              </div>
              <div className="ml-6 flex items-center gap-2">
                <div className={`px-2 py-1 text-xs font-medium rounded-full flex items-center ${
                  isRecording 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  <Activity size={12} className="mr-1" />
                  {isRecording ? 'Recording' : 'Ready'}
                </div>
                <div className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                  {workflows.length} Workflows
                </div>
                <div className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                  {runningTasks.filter(t => t.status === 'running').length} Active
                </div>
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex items-center space-x-1">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: Activity },
                { id: 'recordings', label: 'Recordings', icon: Eye },
                { id: 'workflows', label: 'Workflows', icon: Brain },
                { id: 'automations', label: 'Automations', icon: Play },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center ${
                    activeTab === id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700'
                  }`}
                >
                  <Icon size={16} className="mr-2" />
                  {label}
                </button>
              ))}
            </div>

            {/* Recording Controls */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-green-400" />
                <span className="text-xs text-gray-400">Local Only</span>
              </div>
              <button
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 shadow-sm ${
                  isRecording
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isRecording ? (
                  <>
                    <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Eye size={16} className="mr-2" />
                    Start Recording
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Live Transcript */}
        {isRecording && currentTranscript && (
          <div className="mb-6 bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center mb-2">
              <Mic className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-sm font-medium text-gray-300">Live Transcript</span>
            </div>
            <p className="text-gray-100">{currentTranscript}</p>
          </div>
        )}

        {/* Main Content */}
        {activeTab === 'dashboard' && (
          <AssistantDashboard 
            stats={stats}
            recordings={recordings}
            workflows={workflows}
            runningTasks={runningTasks}
            isRecording={isRecording}
          />
        )}

        {activeTab === 'recordings' && (
          <RecordingControls
            recordings={recordings}
            isRecording={isRecording}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
            onAnalyzeRecording={async (recording) => {
              const patterns = await workflowDetector.analyzeRecordings([recording]);
              setWorkflows(prev => [...prev, ...patterns]);
            }}
          />
        )}

        {activeTab === 'workflows' && (
          <WorkflowList
            workflows={workflows}
            onExecuteWorkflow={handleExecuteWorkflow}
            onDeleteWorkflow={(workflowId) => {
              setWorkflows(prev => prev.filter(w => w.id !== workflowId));
            }}
          />
        )}

        {activeTab === 'automations' && (
          <AutomationMonitor
            tasks={runningTasks}
            onPauseTask={(taskId) => automationEngine.pauseTask(taskId)}
            onResumeTask={(taskId) => automationEngine.resumeTask(taskId)}
            onCancelTask={(taskId) => {
              automationEngine.cancelTask(taskId);
              setRunningTasks(prev => prev.filter(t => t.id !== taskId));
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            settings={settings}
            onUpdateSettings={setSettings}
            stats={stats}
            onClearData={() => {
              setRecordings([]);
              setWorkflows([]);
              setRunningTasks([]);
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;