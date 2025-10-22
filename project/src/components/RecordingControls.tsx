import React, { useState } from 'react';
import { ScreenRecording } from '../types/assistant';
import { Eye, Play, Pause, Square, Trash2, Brain, Clock, MousePointer, Keyboard, Mic } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RecordingControlsProps {
  recordings: ScreenRecording[];
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onAnalyzeRecording: (recording: ScreenRecording) => void;
}

export const RecordingControls: React.FC<RecordingControlsProps> = ({
  recordings,
  isRecording,
  onStartRecording,
  onStopRecording,
  onAnalyzeRecording
}) => {
  const [selectedRecording, setSelectedRecording] = useState<ScreenRecording | null>(null);
  const [filter, setFilter] = useState<'all' | 'analyzed' | 'processing' | 'recorded'>('all');

  const filteredRecordings = recordings.filter(recording => {
    if (filter === 'all') return true;
    return recording.status === filter;
  });

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'recording': return 'text-red-400 bg-red-900/20';
      case 'processing': return 'text-yellow-400 bg-yellow-900/20';
      case 'analyzed': return 'text-green-400 bg-green-900/20';
      case 'archived': return 'text-gray-400 bg-gray-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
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
      {/* Recording Controls */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Screen Recording</h2>
          <div className="flex items-center space-x-3">
            {isRecording && (
              <div className="flex items-center text-red-400">
                <div className="w-2 h-2 bg-red-400 rounded-full mr-2 animate-pulse"></div>
                <span className="text-sm font-medium">Recording Active</span>
              </div>
            )}
            <button
              onClick={isRecording ? onStopRecording : onStartRecording}
              className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isRecording
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="h-4 w-4 mr-2" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  Start Recording
                </>
              )}
            </button>
          </div>
        </div>

        {isRecording && (
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-3 animate-pulse"></div>
                <span className="text-white font-medium">Recording in progress...</span>
              </div>
              <div className="text-sm text-gray-400">
                Click "Stop Recording" when finished
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recordings List */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Recorded Sessions</h3>
          
          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-700 rounded-lg p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'analyzed', label: 'Analyzed' },
              { key: 'processing', label: 'Processing' },
              { key: 'recorded', label: 'Recorded' }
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

        {filteredRecordings.length === 0 ? (
          <div className="text-center py-12">
            <Eye className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">No recordings yet</h3>
            <p className="text-gray-500 mb-6">
              Start recording your screen to capture workflows and patterns
            </p>
            <button
              onClick={onStartRecording}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Eye className="h-4 w-4 mr-2" />
              Start First Recording
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecordings.map((recording) => (
              <div
                key={recording.id}
                className="bg-gray-900 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                        <Eye className="h-6 w-6 text-gray-400" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-white truncate">
                          Recording Session
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(recording.status)}`}>
                          {recording.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-400">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatDuration(recording.duration)}
                        </div>
                        <div className="flex items-center">
                          <MousePointer className="h-3 w-3 mr-1" />
                          {recording.actions.length} actions
                        </div>
                        <div className="flex items-center">
                          <Eye className="h-3 w-3 mr-1" />
                          {recording.screenshots.length} screenshots
                        </div>
                        {recording.audioTranscript && (
                          <div className="flex items-center">
                            <Mic className="h-3 w-3 mr-1" />
                            Audio
                          </div>
                        )}
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDistanceToNow(recording.timestamp, { addSuffix: true })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedRecording(recording)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => onAnalyzeRecording(recording)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="Analyze for Patterns"
                    >
                      <Brain className="h-4 w-4" />
                    </button>
                    
                    <button
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      title="Delete Recording"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Action Summary */}
                <div className="mt-3 flex items-center space-x-2">
                  <span className="text-xs text-gray-500">Actions:</span>
                  <div className="flex space-x-1">
                    {recording.actions.slice(0, 10).map((action, index) => (
                      <div
                        key={index}
                        className="p-1 bg-gray-700 rounded text-gray-400"
                        title={action.description}
                      >
                        {getActionTypeIcon(action.type)}
                      </div>
                    ))}
                    {recording.actions.length > 10 && (
                      <div className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-400">
                        +{recording.actions.length - 10}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recording Details Modal */}
      {selectedRecording && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white">Recording Details</h3>
              <button
                onClick={() => setSelectedRecording(null)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recording Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Recording Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Duration:</span>
                      <span className="text-white">{formatDuration(selectedRecording.duration)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Actions:</span>
                      <span className="text-white">{selectedRecording.actions.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Screenshots:</span>
                      <span className="text-white">{selectedRecording.screenshots.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Status:</span>
                      <span className={`${getStatusColor(selectedRecording.status)} px-2 py-1 rounded-full`}>
                        {selectedRecording.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Audio Transcript */}
                {selectedRecording.audioTranscript && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-3">Audio Transcript</h4>
                    <div className="bg-gray-900 rounded-lg p-3 text-sm text-gray-300">
                      {selectedRecording.audioTranscript}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Timeline */}
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-400 mb-3">Actions Timeline</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedRecording.actions.map((action, index) => (
                    <div key={action.id} className="flex items-center space-x-3 p-2 bg-gray-900 rounded">
                      <div className="flex-shrink-0 w-6 h-6 bg-gray-700 rounded flex items-center justify-center">
                        {getActionTypeIcon(action.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{action.description}</p>
                        <p className="text-xs text-gray-400">
                          {formatDistanceToNow(action.timestamp, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};