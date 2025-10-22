import React, { useState } from 'react';
import { AssistantSettings, AssistantStats } from '../types/assistant';
import { Settings, Shield, HardDrive, Clock, AlertTriangle, Trash2, Download, Upload, RefreshCw } from 'lucide-react';

interface SettingsPanelProps {
  settings: AssistantSettings;
  onUpdateSettings: (settings: AssistantSettings) => void;
  stats: AssistantStats;
  onClearData: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  stats,
  onClearData
}) => {
  const [activeSection, setActiveSection] = useState<'general' | 'privacy' | 'storage' | 'advanced'>('general');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const updateSetting = (key: keyof AssistantSettings, value: any) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'agi-assistant-settings.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          onUpdateSettings(importedSettings);
        } catch (error) {
          alert('Invalid settings file');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Settings</h2>
            <p className="text-gray-400 text-sm">Configure your AGI Assistant</p>
          </div>
          
          {/* Section Tabs */}
          <div className="flex space-x-1 bg-gray-700 rounded-lg p-1">
            {[
              { key: 'general', label: 'General', icon: Settings },
              { key: 'privacy', label: 'Privacy', icon: Shield },
              { key: 'storage', label: 'Storage', icon: HardDrive },
              { key: 'advanced', label: 'Advanced', icon: RefreshCw }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveSection(key as any)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 flex items-center ${
                  activeSection === key
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Settings Content */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        {activeSection === 'general' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Recording Settings</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-white">Enable Screen Recording</label>
                    <p className="text-xs text-gray-400">Allow the assistant to record your screen</p>
                  </div>
                  <button
                    onClick={() => updateSetting('recordingEnabled', !settings.recordingEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.recordingEnabled ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.recordingEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-white">Enable Audio Recording</label>
                    <p className="text-xs text-gray-400">Record microphone for voice commands</p>
                  </div>
                  <button
                    onClick={() => updateSetting('audioEnabled', !settings.audioEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.audioEnabled ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.audioEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Screenshot Interval (seconds)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={settings.screenshotInterval / 1000}
                    onChange={(e) => updateSetting('screenshotInterval', parseInt(e.target.value) * 1000)}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>1s</span>
                    <span>{settings.screenshotInterval / 1000}s</span>
                    <span>10s</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Automation Settings</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-white">Auto-Learn Patterns</label>
                    <p className="text-xs text-gray-400">Automatically detect workflow patterns</p>
                  </div>
                  <button
                    onClick={() => updateSetting('autoLearnPatterns', !settings.autoLearnPatterns)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.autoLearnPatterns ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.autoLearnPatterns ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-white">Confirm Before Automation</label>
                    <p className="text-xs text-gray-400">Ask for confirmation before running automations</p>
                  </div>
                  <button
                    onClick={() => updateSetting('confirmBeforeAutomation', !settings.confirmBeforeAutomation)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.confirmBeforeAutomation ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.confirmBeforeAutomation ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'privacy' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Privacy & Security</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-white">Privacy Mode</label>
                    <p className="text-xs text-gray-400">Enhanced privacy with local-only processing</p>
                  </div>
                  <button
                    onClick={() => updateSetting('privacyMode', !settings.privacyMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.privacyMode ? 'bg-green-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.privacyMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-green-900/20 border border-green-800 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Shield className="h-5 w-5 text-green-400 mr-2" />
                    <h4 className="text-sm font-medium text-green-400">Privacy Guarantees</h4>
                  </div>
                  <ul className="text-xs text-green-300 space-y-1">
                    <li>• All data stored locally on your device</li>
                    <li>• No cloud uploads or external API calls</li>
                    <li>• Encrypted local storage</li>
                    <li>• No telemetry or analytics</li>
                    <li>• Complete control over your data</li>
                  </ul>
                </div>

                <div className="bg-gray-900 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-white mb-3">Data Handling</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Screen recordings:</span>
                      <span className="text-green-400">Local only</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Audio transcripts:</span>
                      <span className="text-green-400">Local only</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Workflow patterns:</span>
                      <span className="text-green-400">Local only</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">User actions:</span>
                      <span className="text-green-400">Local only</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'storage' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Storage Management</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Maximum Storage Size (MB)
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="5000"
                    step="100"
                    value={settings.maxStorageSize}
                    onChange={(e) => updateSetting('maxStorageSize', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>100 MB</span>
                    <span>{settings.maxStorageSize} MB</span>
                    <span>5 GB</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Auto-delete after (days)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="90"
                    value={settings.autoDeleteAfter}
                    onChange={(e) => updateSetting('autoDeleteAfter', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>1 day</span>
                    <span>{settings.autoDeleteAfter} days</span>
                    <span>90 days</span>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-white mb-3">Current Usage</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Storage Used</span>
                        <span className="text-white">
                          {formatBytes(stats.storageUsed * 1024 * 1024)} / {formatBytes(settings.maxStorageSize * 1024 * 1024)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ 
                            width: `${Math.min((stats.storageUsed / settings.maxStorageSize) * 100, 100)}%` 
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Recordings:</span>
                        <span className="text-white ml-2">{stats.totalRecordings}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Workflows:</span>
                        <span className="text-white ml-2">{stats.totalWorkflows}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    className="flex-1 flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'advanced' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Advanced Settings</h3>
              
              <div className="space-y-4">
                <div className="bg-gray-900 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-white mb-3">Import/Export Settings</h4>
                  <div className="flex space-x-3">
                    <button
                      onClick={exportSettings}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Settings
                    </button>
                    
                    <label className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 cursor-pointer">
                      <Upload className="h-4 w-4 mr-2" />
                      Import Settings
                      <input
                        type="file"
                        accept=".json"
                        onChange={importSettings}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-white mb-3">System Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Version:</span>
                      <span className="text-white">1.0.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Build:</span>
                      <span className="text-white">2024.10.22</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Platform:</span>
                      <span className="text-white">Web</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Browser:</span>
                      <span className="text-white">{navigator.userAgent.split(' ')[0]}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-400 mr-2" />
                    <h4 className="text-sm font-medium text-yellow-400">Important Notes</h4>
                  </div>
                  <ul className="text-xs text-yellow-300 space-y-1">
                    <li>• This is a prototype/MVP version</li>
                    <li>• Some features may be experimental</li>
                    <li>• Always review automations before execution</li>
                    <li>• Keep backups of important workflows</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clear Data Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="h-6 w-6 text-red-400 mr-3" />
                <h3 className="text-lg font-semibold text-white">Clear All Data</h3>
              </div>
              
              <p className="text-gray-300 mb-6">
                This will permanently delete all recordings, workflows, and automation tasks. 
                This action cannot be undone.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onClearData();
                    setShowClearConfirm(false);
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                >
                  Clear All Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};