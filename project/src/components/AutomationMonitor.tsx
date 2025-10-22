import React, { useState } from 'react';
import { AutomationTask } from '../types/assistant';
import { Play, Pause, Square, AlertCircle, CheckCircle, Clock, Eye, RotateCcw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AutomationMonitorProps {
  tasks: AutomationTask[];
  onPauseTask: (taskId: string) => void;
  onResumeTask: (taskId: string) => void;
  onCancelTask: (taskId: string) => void;
}

export const AutomationMonitor: React.FC<AutomationMonitorProps> = ({
  tasks,
  onPauseTask,
  onResumeTask,
  onCancelTask
}) => {
  const [selectedTask, setSelectedTask] = useState<AutomationTask | null>(null);
  const [filter, setFilter] = useState<'all' | 'running' | 'completed' | 'failed' | 'paused'>('all');

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const runningTasks = tasks.filter(t => t.status === 'running');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const failedTasks = tasks.filter(t => t.status === 'failed');
  const pausedTasks = tasks.filter(t => t.status === 'paused');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-gray-400 bg-gray-900/20';
      case 'running': return 'text-blue-400 bg-blue-900/20';
      case 'completed': return 'text-green-400 bg-green-900/20';
      case 'failed': return 'text-red-400 bg-red-900/20';
      case 'paused': return 'text-yellow-400 bg-yellow-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'running': return <Play className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      case 'paused': return <Pause className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatDuration = (startTime: number, endTime?: number) => {
    const duration = (endTime || Date.now()) - startTime;
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'text-blue-400';
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Automation Monitor</h2>
            <p className="text-gray-400 text-sm">Track and control running automations</p>
          </div>
          
          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-700 rounded-lg p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'running', label: 'Running' },
              { key: 'completed', label: 'Completed' },
              { key: 'failed', label: 'Failed' },
              { key: 'paused', label: 'Paused' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors duration-200 ${
                  filter === key
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <Play className="h-5 w-5 text-blue-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">{runningTasks.length}</p>
                <p className="text-xs text-gray-400">Running</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">{completedTasks.length}</p>
                <p className="text-xs text-gray-400">Completed</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">{failedTasks.length}</p>
                <p className="text-xs text-gray-400">Failed</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <Pause className="h-5 w-5 text-yellow-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">{pausedTasks.length}</p>
                <p className="text-xs text-gray-400">Paused</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <Play className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">No automation tasks</h3>
            <p className="text-gray-500 mb-6">
              {filter === 'all' 
                ? 'Execute a workflow to see automation tasks here'
                : `No tasks with status: ${filter}`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="bg-gray-900 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        task.status === 'running' ? 'bg-blue-600' :
                        task.status === 'completed' ? 'bg-green-600' :
                        task.status === 'failed' ? 'bg-red-600' :
                        task.status === 'paused' ? 'bg-yellow-600' :
                        'bg-gray-600'
                      }`}>
                        {getStatusIcon(task.status)}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-white truncate">
                          Automation Task
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-400 mb-2">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {task.startedAt && formatDuration(task.startedAt, task.completedAt)}
                        </div>
                        <div className="flex items-center">
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Step {task.currentStep + 1}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            task.status === 'completed' ? 'bg-green-500' :
                            task.status === 'failed' ? 'bg-red-500' :
                            task.status === 'running' ? 'bg-blue-500' :
                            'bg-gray-500'
                          }`}
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>

                      <p className="text-xs text-gray-500">
                        {task.startedAt && formatDistanceToNow(task.startedAt, { addSuffix: true })}
                      </p>

                      {task.error && (
                        <div className="mt-2 p-2 bg-red-900/20 border border-red-800 rounded text-xs text-red-400">
                          {task.error}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedTask(task)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="View Logs"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    
                    {task.status === 'running' && (
                      <button
                        onClick={() => onPauseTask(task.id)}
                        className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                        title="Pause Task"
                      >
                        <Pause className="h-4 w-4" />
                      </button>
                    )}
                    
                    {task.status === 'paused' && (
                      <button
                        onClick={() => onResumeTask(task.id)}
                        className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                        title="Resume Task"
                      >
                        <Play className="h-4 w-4" />
                      </button>
                    )}
                    
                    {(task.status === 'running' || task.status === 'paused') && (
                      <button
                        onClick={() => onCancelTask(task.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                        title="Cancel Task"
                      >
                        <Square className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  selectedTask.status === 'running' ? 'bg-blue-600' :
                  selectedTask.status === 'completed' ? 'bg-green-600' :
                  selectedTask.status === 'failed' ? 'bg-red-600' :
                  selectedTask.status === 'paused' ? 'bg-yellow-600' :
                  'bg-gray-600'
                }`}>
                  {getStatusIcon(selectedTask.status)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Task Details</h3>
                  <p className="text-sm text-gray-400">ID: {selectedTask.id.slice(0, 8)}...</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Task Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Task Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Status:</span>
                      <span className={`px-2 py-1 rounded-full ${getStatusColor(selectedTask.status)}`}>
                        {selectedTask.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Progress:</span>
                      <span className="text-white">{Math.round(selectedTask.progress)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Current Step:</span>
                      <span className="text-white">{selectedTask.currentStep + 1}</span>
                    </div>
                    {selectedTask.startedAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Duration:</span>
                        <span className="text-white">
                          {formatDuration(selectedTask.startedAt, selectedTask.completedAt)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Error Info */}
                {selectedTask.error && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-3">Error Details</h4>
                    <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
                      <p className="text-sm text-red-400">{selectedTask.error}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Execution Logs */}
              <div>
                <h4 className="text-sm font-medium text-gray-400 mb-3">Execution Logs</h4>
                <div className="bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
                  {selectedTask.logs.length === 0 ? (
                    <p className="text-gray-500 text-sm">No logs available</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedTask.logs.map((log) => (
                        <div key={log.id} className="flex items-start space-x-3 text-sm">
                          <span className="text-gray-500 text-xs font-mono">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                          <span className={`font-medium ${getLogLevelColor(log.level)}`}>
                            [{log.level.toUpperCase()}]
                          </span>
                          <span className="text-gray-300 flex-1">{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-700">
                <button
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Close
                </button>
                
                {selectedTask.status === 'running' && (
                  <>
                    <button
                      onClick={() => {
                        onPauseTask(selectedTask.id);
                        setSelectedTask(null);
                      }}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200"
                    >
                      Pause
                    </button>
                    <button
                      onClick={() => {
                        onCancelTask(selectedTask.id);
                        setSelectedTask(null);
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                  </>
                )}
                
                {selectedTask.status === 'paused' && (
                  <button
                    onClick={() => {
                      onResumeTask(selectedTask.id);
                      setSelectedTask(null);
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                  >
                    Resume
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};