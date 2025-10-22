import React from 'react';
import { AssistantStats, ScreenRecording, WorkflowPattern, AutomationTask } from '../types/assistant';
import { Activity, Eye, Brain, Play, Clock, HardDrive, TrendingUp, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AssistantDashboardProps {
  stats: AssistantStats;
  recordings: ScreenRecording[];
  workflows: WorkflowPattern[];
  runningTasks: AutomationTask[];
  isRecording: boolean;
}

export const AssistantDashboard: React.FC<AssistantDashboardProps> = ({
  stats,
  recordings,
  workflows,
  runningTasks,
  isRecording
}) => {
  const recentRecordings = recordings
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  const activeWorkflows = workflows.filter(w => w.status === 'automated');
  const completedTasks = runningTasks.filter(t => t.status === 'completed');
  const failedTasks = runningTasks.filter(t => t.status === 'failed');

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${isRecording ? 'bg-red-500' : 'bg-blue-500'}`}>
              <Eye className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Recording Status</p>
              <p className="text-2xl font-bold text-white">
                {isRecording ? 'Active' : 'Idle'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-500 rounded-lg">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Learned Workflows</p>
              <p className="text-2xl font-bold text-white">{stats.totalWorkflows}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-purple-500 rounded-lg">
              <Play className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Active Automations</p>
              <p className="text-2xl font-bold text-white">
                {runningTasks.filter(t => t.status === 'running').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-orange-500 rounded-lg">
              <HardDrive className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Storage Used</p>
              <p className="text-2xl font-bold text-white">
                {formatBytes(stats.storageUsed * 1024 * 1024)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
            <Activity className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {recentRecordings.length > 0 ? (
              recentRecordings.map((recording) => (
                <div key={recording.id} className="flex items-center justify-between py-2 border-b border-gray-700 last:border-b-0">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-3 ${
                      recording.status === 'analyzed' ? 'bg-green-400' : 
                      recording.status === 'processing' ? 'bg-yellow-400' : 'bg-gray-400'
                    }`}></div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        Recording Session
                      </p>
                      <p className="text-xs text-gray-400">
                        {Math.round(recording.duration / 1000)}s duration • {recording.actions.length} actions
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(recording.timestamp, { addSuffix: true })}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Eye className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No recordings yet</p>
                <p className="text-sm text-gray-500">Start recording to see activity</p>
              </div>
            )}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Performance</h3>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-400">Workflow Success Rate</span>
                <span className="text-sm font-medium text-white">
                  {runningTasks.length > 0 
                    ? Math.round((completedTasks.length / runningTasks.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ 
                    width: `${runningTasks.length > 0 
                      ? (completedTasks.length / runningTasks.length) * 100 
                      : 0}%` 
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-400">Pattern Detection</span>
                <span className="text-sm font-medium text-white">
                  {workflows.filter(w => w.confidence > 0.8).length}/{workflows.length}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ 
                    width: `${workflows.length > 0 
                      ? (workflows.filter(w => w.confidence > 0.8).length / workflows.length) * 100 
                      : 0}%` 
                  }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  <span className="text-lg font-bold text-white">{completedTasks.length}</span>
                </div>
                <p className="text-xs text-gray-400">Completed Tasks</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="h-5 w-5 text-orange-400 mr-2" />
                  <span className="text-lg font-bold text-white">{failedTasks.length}</span>
                </div>
                <p className="text-xs text-gray-400">Failed Tasks</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center p-4 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200">
            <Eye className="h-5 w-5 mr-2" />
            <span className="font-medium">Start Recording</span>
          </button>
          
          <button className="flex items-center justify-center p-4 bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200">
            <Brain className="h-5 w-5 mr-2" />
            <span className="font-medium">Analyze Patterns</span>
          </button>
          
          <button className="flex items-center justify-center p-4 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors duration-200">
            <Play className="h-5 w-5 mr-2" />
            <span className="font-medium">Run Automation</span>
          </button>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">System Status</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Capabilities</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Screen Recording</span>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-xs text-green-400">Active</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Audio Processing</span>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-xs text-green-400">Active</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Pattern Recognition</span>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-xs text-green-400">Active</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Automation Engine</span>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-xs text-green-400">Active</span>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Privacy & Security</h4>
            <div className="space-y-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-300">All data stored locally</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-300">No cloud uploads</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-300">Encrypted storage</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-300">Privacy mode enabled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};