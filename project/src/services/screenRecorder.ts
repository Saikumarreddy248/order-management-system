import { ScreenRecording, Screenshot, UserAction } from '../types/assistant';
import { v4 as uuidv4 } from 'uuid';

export class ScreenRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording = false;
  private currentRecording: Partial<ScreenRecording> | null = null;
  private screenshotInterval: number | null = null;
  private actionListeners: (() => void)[] = [];

  async startRecording(): Promise<string> {
    try {
      // Request screen capture
      this.stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          mediaSource: 'screen',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: true
      });

      // Create recording
      const recordingId = uuidv4();
      this.currentRecording = {
        id: recordingId,
        timestamp: Date.now(),
        screenshots: [],
        actions: [],
        status: 'recording'
      };

      // Setup MediaRecorder
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.finalizeRecording();
      };

      // Start recording
      this.mediaRecorder.start(1000); // Collect data every second
      this.isRecording = true;

      // Start taking screenshots
      this.startScreenshots();

      // Start listening for user actions
      this.startActionTracking();

      return recordingId;
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error('Screen recording not supported or permission denied');
    }
  }

  async stopRecording(): Promise<ScreenRecording | null> {
    if (!this.isRecording || !this.mediaRecorder || !this.currentRecording) {
      return null;
    }

    this.isRecording = false;
    this.mediaRecorder.stop();
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }

    this.stopScreenshots();
    this.stopActionTracking();

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this.currentRecording as ScreenRecording);
      }, 1000);
    });
  }

  private async startScreenshots(): Promise<void> {
    if (!this.stream) return;

    const video = document.createElement('video');
    video.srcObject = this.stream;
    video.play();

    this.screenshotInterval = window.setInterval(async () => {
      if (!this.isRecording || !this.currentRecording) return;

      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg', 0.8);
          
          const screenshot: Screenshot = {
            id: uuidv4(),
            timestamp: Date.now(),
            imageData
          };

          this.currentRecording.screenshots!.push(screenshot);
          
          // Perform OCR on the screenshot (simplified)
          this.performOCR(screenshot);
        }
      } catch (error) {
        console.error('Failed to capture screenshot:', error);
      }
    }, 2000); // Take screenshot every 2 seconds
  }

  private stopScreenshots(): void {
    if (this.screenshotInterval) {
      clearInterval(this.screenshotInterval);
      this.screenshotInterval = null;
    }
  }

  private startActionTracking(): void {
    const trackClick = (event: MouseEvent) => {
      if (!this.currentRecording) return;

      const action: UserAction = {
        id: uuidv4(),
        timestamp: Date.now(),
        type: 'click',
        coordinates: { x: event.clientX, y: event.clientY },
        description: `Clicked at (${event.clientX}, ${event.clientY})`
      };

      this.currentRecording.actions!.push(action);
    };

    const trackKeyboard = (event: KeyboardEvent) => {
      if (!this.currentRecording) return;

      const action: UserAction = {
        id: uuidv4(),
        timestamp: Date.now(),
        type: 'key',
        data: { key: event.key, code: event.code },
        description: `Pressed key: ${event.key}`
      };

      this.currentRecording.actions!.push(action);
    };

    const trackScroll = (event: Event) => {
      if (!this.currentRecording) return;

      const action: UserAction = {
        id: uuidv4(),
        timestamp: Date.now(),
        type: 'scroll',
        data: { scrollY: window.scrollY, scrollX: window.scrollX },
        description: `Scrolled to (${window.scrollX}, ${window.scrollY})`
      };

      this.currentRecording.actions!.push(action);
    };

    document.addEventListener('click', trackClick);
    document.addEventListener('keydown', trackKeyboard);
    document.addEventListener('scroll', trackScroll);

    this.actionListeners = [
      () => document.removeEventListener('click', trackClick),
      () => document.removeEventListener('keydown', trackKeyboard),
      () => document.removeEventListener('scroll', trackScroll)
    ];
  }

  private stopActionTracking(): void {
    this.actionListeners.forEach(cleanup => cleanup());
    this.actionListeners = [];
  }

  private async performOCR(screenshot: Screenshot): Promise<void> {
    try {
      // This would integrate with Tesseract.js for OCR
      // For now, we'll simulate OCR text extraction
      screenshot.ocrText = "Sample OCR text from screenshot";
    } catch (error) {
      console.error('OCR failed:', error);
    }
  }

  private finalizeRecording(): void {
    if (!this.currentRecording) return;

    const videoBlob = new Blob(this.recordedChunks, { type: 'video/webm' });
    
    this.currentRecording.videoBlob = videoBlob;
    this.currentRecording.duration = Date.now() - this.currentRecording.timestamp!;
    this.currentRecording.status = 'processing';

    // Store the recording
    this.storeRecording(this.currentRecording as ScreenRecording);
  }

  private async storeRecording(recording: ScreenRecording): Promise<void> {
    try {
      // Store in IndexedDB
      const db = await this.openDatabase();
      const transaction = db.transaction(['recordings'], 'readwrite');
      const store = transaction.objectStore('recordings');
      await store.add(recording);
    } catch (error) {
      console.error('Failed to store recording:', error);
    }
  }

  private async openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('AGIAssistant', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains('recordings')) {
          db.createObjectStore('recordings', { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains('workflows')) {
          db.createObjectStore('workflows', { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains('automations')) {
          db.createObjectStore('automations', { keyPath: 'id' });
        }
      };
    });
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  getCurrentRecording(): Partial<ScreenRecording> | null {
    return this.currentRecording;
  }
}