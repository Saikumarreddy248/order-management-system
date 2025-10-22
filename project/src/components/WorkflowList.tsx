import React, { useState } from 'react';
import { WorkflowPattern } from '../types/assistant';
import { Brain, Play, Pause, Settings, Trash2, Eye, TrendingUp, Clock, MousePointer, Keyboard, Mic } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface WorkflowListProps {
  workflows: WorkflowPattern[];
  onExecuteWorkflow: (workflow: WorkflowPattern) => void;
  onDeleteWorkflow: (workflowId: string) => void;
}

export const WorkflowList: React.FC<WorkflowListProps> = ({
  workflows,
  onExecuteWorkflow,
  onDeleteWorkflow
}) => {
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowPattern | null>(null);
  const [filter, setFilter] = useState<'all' | 'detected' | 'confirmed' | 'automated' | 'disabled'>('all');

  const filteredWorkflows = workflows.filter(workflow => {
    if (filter === 'all') return true;
    return workflow.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'detected': return 'text-yellow-400 bg-yellow-900/20';
      case 'confirmed': return 'text-blue-400 bg-blue-900/20';
      case 'automated': return 'text-green-400 bg-green-900/20';
      case 'disabled': return 'text-gray-400 bg-gray-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getActionTypeIcon = (type: string) => {
    switch (type) {
      case 'click': return <MousePointer className="h-3 w-3" />;
      case 'type': return <Keyboard className="h-3 w-3" />;
      case 'key': return <Keyboard className="h-3 w-3" />;
      case 'voice_command': return <Mic className="h-3 w-3" />;
      default: return <MousePointer className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Learned Workflows</h2>
            <p className="text-gray-400 text-sm">AI-detected patterns from your screen recordings</p>
          </div>
          
          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-700 rounded-lg p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'detected', label: 'Detected' },
              { key: 'confirmed', label: 'Confirmed' },
              { key: 'automated', label: 'Automated' },
              { key: 'disabled', label: 'Disabled' }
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <Brain className="h-5 w-5 text-blue-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">{workflows.length}</p>
                <p className="text-xs text-gray-400">Total Workflows</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <TrendingUp className="h-5 w-5 text-green-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">
                  {workflows.filter(w => w.confidence >= 0.8).length}
                </p>
                <p className="text-xs text-gray-400">High Confidence</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <Play className="h-5 w-5 text-purple-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">
                  {workflows.filter(w => w.status === 'automated').length}
                </p>
                <p className="text-xs text-gray-400">Automated</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-orange-400 mr-2" />
              <div>
                <p className="text-lg font-bold text-white">
                  {Math.round(workflows.reduce((acc, w) => acc + w.frequency, 0) / workflows.length) || 0}
                </p>
                <p className="text-xs text-gray-400">Avg Frequency</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workflows List */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        {filteredWorkflows.length === 0 ? (
          <div className="text-center py-12">
            <Brain className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">No workflows detected yet</h3>
            <p className="text-gray-500 mb-6">
              {filter === 'all' 
                ? 'Start recording your screen to detect workflow patterns'
                : `No workflows with status: ${filter}`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredWorkflows.map((workflow) => (
              <div
                key={workflow.id}
                className="bg-gray-900 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                        <Brain className="h-6 w-6 text-blue-400" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-white truncate">
                          {workflow.name}
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(workflow.status)}`}>
                          {workflow.status}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-400 mb-2">{workflow.description}</p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-400">
                        <div className="flex items-center">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          <span className={getConfidenceColor(workflow.confidence)}>
                            {Math.round(workflow.confidence * 100)}% confidence
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {workflow.frequency} times detected
                        </div>
                        <div className="flex items-center">
                          <MousePointer className="h-3 w-3 mr-1" />
                          {workflow.steps.length} steps
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-1">
                        Last detected {formatDistanceToNow(workflow.lastDetected, { addSuffix: true })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedWorkflow(workflow)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => onExecuteWorkflow(workflow)}
                      className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="Execute Workflow"
                      disabled={workflow.status === 'disabled'}
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    
                    <button
                      className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="Configure"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => onDeleteWorkflow(workflow.id)}
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="Delete Workflow"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Steps Preview */}
                <div className="mt-3 flex items-center space-x-2">
                  <span className="text-xs text-gray-500">Steps:</span>
                  <div className="flex space-x-1">
                    {workflow.steps.slice(0, 8).map((step, index) => (
                      <div
                        key={step.id}
                        className="p-1 bg-gray-700 rounded text-gray-400 flex items-center"
                        title={step.description}
                      >
                        <span className="text-xs mr-1">{index + 1}</span>
                        {getActionTypeIcon(step.action.type)}
                      </div>
                    ))}
                    {workflow.steps.length > 8 && (
                      <div className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-400">
                        +{workflow.steps.length - 8}
                      </div>
                    )}
                  </div>
                </div>

                {/* Triggers */}
                {workflow.triggers.length > 0 && (
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Triggers:</span>
                    <div className="flex space-x-1">
                      {workflow.triggers.map((trigger, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-400"
                        >
                          {trigger.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workflow Details Modal */}
      {selectedWorkflow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-white">{selectedWorkflow.name}</h3>
                <p className="text-sm text-gray-400">{selectedWorkflow.description}</p>
              </div>
              <button
                onClick={() => setSelectedWorkflow(null)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Workflow Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Workflow Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Status:</span>
                      <span className={`px-2 py-1 rounded-full ${getStatusColor(selectedWorkflow.status)}`}>
                        {selectedWorkflow.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Confidence:</span>
                      <span className={getConfidenceColor(selectedWorkflow.confidence)}>
                        {Math.round(selectedWorkflow.confidence * 100)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Frequency:</span>
                      <span className="text-white">{selectedWorkflow.frequency} times</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Steps:</span>
                      <span className="text-white">{selectedWorkflow.steps.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Created:</span>
                      <span className="text-white">
                        {formatDistanceToNow(selectedWorkflow.createdAt, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Triggers */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Triggers</h4>
                  <div className="space-y-2">
                    {selectedWorkflow.triggers.map((trigger, index) => (
                      <div key={index} className="bg-gray-900 rounded-lg p-3">
                        <span className="text-sm text-white">{trigger.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Workflow Steps */}
              <div>
                <h4 className="text-sm font-medium text-gray-400 mb-3">Workflow Steps</h4>
                <div className="space-y-3">
                  {selectedWorkflow.steps.map((step, index) => (
                    <div key={step.id} className="bg-gray-900 rounded-lg p-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {step.order + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            {getActionTypeIcon(step.action.type)}
                            <span className="text-sm font-medium text-white">
                              {step.action.type.charAt(0).toUpperCase() + step.action.type.slice(1)}
                            </span>
                            {step.isOptional && (
                              <span className="px-2 py-1 bg-yellow-900/20 text-yellow-400 text-xs rounded-full">
                                Optional
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-300">{step.description}</p>
                          {step.action.coordinates && (
                            <p className="text-xs text-gray-500 mt-1">
                              Position: ({step.action.coordinates.x}, {step.action.coordinates.y})
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-700">
                <button
                  onClick={() => setSelectedWorkflow(null)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onExecuteWorkflow(selectedWorkflow);
                    setSelectedWorkflow(null);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Execute Workflow
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};