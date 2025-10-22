export class AudioProcessorService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private recognition: SpeechRecognition | null = null;
  private isRecording = false;
  private audioChunks: Blob[] = [];
  private transcriptCallback: ((text: string) => void) | null = null;

  constructor() {
    // Initialize Speech Recognition API
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
      this.recognition = new (window as any).SpeechRecognition();
    }

    if (this.recognition) {
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript && this.transcriptCallback) {
          this.transcriptCallback(finalTranscript);
        }
      };

      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
      };
    }
  }

  async startRecording(onTranscript?: (text: string) => void): Promise<void> {
    try {
      // Get microphone access
      this.audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      // Setup audio recording
      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(this.audioStream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(1000);
      this.isRecording = true;

      // Start speech recognition
      if (this.recognition && onTranscript) {
        this.transcriptCallback = onTranscript;
        this.recognition.start();
      }

    } catch (error) {
      console.error('Failed to start audio recording:', error);
      throw new Error('Microphone access denied or not supported');
    }
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(new Blob());
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
      this.isRecording = false;

      // Stop speech recognition
      if (this.recognition) {
        this.recognition.stop();
      }

      // Stop audio stream
      if (this.audioStream) {
        this.audioStream.getTracks().forEach(track => track.stop());
      }
    });
  }

  async transcribeAudio(audioBlob: Blob): Promise<string> {
    // This would integrate with a local speech-to-text service
    // For now, we'll return a placeholder
    return "Transcribed audio content would appear here";
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  // Voice command detection
  detectVoiceCommands(transcript: string): string[] {
    const commands = [];
    const lowerTranscript = transcript.toLowerCase();

    // Common automation commands
    const commandPatterns = [
      { pattern: /open\s+(\w+)/g, type: 'open_application' },
      { pattern: /click\s+(.+)/g, type: 'click_element' },
      { pattern: /type\s+(.+)/g, type: 'type_text' },
      { pattern: /save\s+(.+)/g, type: 'save_file' },
      { pattern: /search\s+for\s+(.+)/g, type: 'search' },
      { pattern: /navigate\s+to\s+(.+)/g, type: 'navigate' },
      { pattern: /automate\s+this/g, type: 'start_automation' },
      { pattern: /stop\s+automation/g, type: 'stop_automation' }
    ];

    commandPatterns.forEach(({ pattern, type }) => {
      const matches = lowerTranscript.match(pattern);
      if (matches) {
        matches.forEach(match => {
          commands.push(`${type}: ${match}`);
        });
      }
    });

    return commands;
  }

  // Analyze speech patterns for workflow detection
  analyzeWorkflowCommands(transcripts: string[]): any[] {
    const workflows = [];
    
    // Look for repeated command sequences
    const commandSequences = transcripts.map(transcript => 
      this.detectVoiceCommands(transcript)
    );

    // Simple pattern detection (would be more sophisticated in production)
    const patterns = this.findRepeatingPatterns(commandSequences);
    
    patterns.forEach(pattern => {
      workflows.push({
        type: 'voice_workflow',
        commands: pattern,
        frequency: pattern.frequency,
        confidence: pattern.confidence
      });
    });

    return workflows;
  }

  private findRepeatingPatterns(sequences: string[][]): any[] {
    // Simplified pattern detection
    const patterns = [];
    const sequenceMap = new Map();

    sequences.forEach(sequence => {
      const key = sequence.join('|');
      if (sequenceMap.has(key)) {
        sequenceMap.set(key, sequenceMap.get(key) + 1);
      } else {
        sequenceMap.set(key, 1);
      }
    });

    sequenceMap.forEach((frequency, pattern) => {
      if (frequency > 1) {
        patterns.push({
          commands: pattern.split('|'),
          frequency,
          confidence: Math.min(frequency / sequences.length, 1.0)
        });
      }
    });

    return patterns;
  }
}