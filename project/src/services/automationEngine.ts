import { WorkflowPattern, AutomationTask, AutomationLog, UserAction } from '../types/assistant';
import { v4 as uuidv4 } from 'uuid';

export class AutomationEngineService {
  private runningTasks: Map<string, AutomationTask> = new Map();
  private taskCallbacks: Map<string, (task: AutomationTask) => void> = new Map();

  async executeWorkflow(
    pattern: WorkflowPattern,
    onProgress?: (task: AutomationTask) => void
  ): Promise<AutomationTask> {
    const task: AutomationTask = {
      id: uuidv4(),
      workflowId: pattern.id,
      status: 'pending',
      progress: 0,
      currentStep: 0,
      startedAt: Date.now(),
      logs: []
    };

    this.runningTasks.set(task.id, task);
    
    if (onProgress) {
      this.taskCallbacks.set(task.id, onProgress);
    }

    this.addLog(task, 'info', `Starting automation: ${pattern.name}`);
    
    try {
      task.status = 'running';
      this.updateTask(task);

      // Execute each step in the workflow
      for (let i = 0; i < pattern.steps.length; i++) {
        const step = pattern.steps[i];
        task.currentStep = i;
        task.progress = (i / pattern.steps.length) * 100;
        
        this.addLog(task, 'info', `Executing step ${i + 1}: ${step.description}`);
        this.updateTask(task);

        // Add delay between steps for more natural execution
        await this.delay(500);

        try {
          await this.executeStep(step.action, task);
          this.addLog(task, 'success', `Step ${i + 1} completed successfully`);
        } catch (error) {
          this.addLog(task, 'error', `Step ${i + 1} failed: ${error}`);
          
          if (!step.isOptional) {
            throw error;
          }
        }
      }

      task.status = 'completed';
      task.progress = 100;
      task.completedAt = Date.now();
      this.addLog(task, 'success', 'Workflow completed successfully');

    } catch (error) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : String(error);
      this.addLog(task, 'error', `Workflow failed: ${task.error}`);
    }

    this.updateTask(task);
    return task;
  }

  private async executeStep(action: UserAction, task: AutomationTask): Promise<void> {
    switch (action.type) {
      case 'click':
        await this.simulateClick(action, task);
        break;
      case 'type':
        await this.simulateTyping(action, task);
        break;
      case 'key':
        await this.simulateKeyPress(action, task);
        break;
      case 'scroll':
        await this.simulateScroll(action, task);
        break;
      case 'drag':
        await this.simulateDrag(action, task);
        break;
      default:
        throw new Error(`Unsupported action type: ${action.type}`);
    }
  }

  private async simulateClick(action: UserAction, task: AutomationTask): Promise<void> {
    if (!action.coordinates) {
      throw new Error('Click action missing coordinates');
    }

    // Find element at coordinates
    const element = document.elementFromPoint(action.coordinates.x, action.coordinates.y);
    
    if (!element) {
      throw new Error(`No element found at coordinates (${action.coordinates.x}, ${action.coordinates.y})`);
    }

    // Simulate click event
    const clickEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      clientX: action.coordinates.x,
      clientY: action.coordinates.y
    });

    element.dispatchEvent(clickEvent);
    this.addLog(task, 'info', `Clicked element: ${element.tagName} at (${action.coordinates.x}, ${action.coordinates.y})`);
  }

  private async simulateTyping(action: UserAction, task: AutomationTask): Promise<void> {
    const text = action.data?.text;
    if (!text) {
      throw new Error('Type action missing text data');
    }

    // Find the currently focused element or the last clicked element
    let targetElement = document.activeElement as HTMLInputElement | HTMLTextAreaElement;
    
    if (!targetElement || (targetElement.tagName !== 'INPUT' && targetElement.tagName !== 'TEXTAREA')) {
      // Try to find a suitable input element
      targetElement = document.querySelector('input:focus, textarea:focus') as HTMLInputElement | HTMLTextAreaElement;
      
      if (!targetElement) {
        throw new Error('No suitable input element found for typing');
      }
    }

    // Clear existing content and type new text
    targetElement.value = '';
    
    // Simulate typing character by character for more realistic behavior
    for (let i = 0; i < text.length; i++) {
      targetElement.value += text[i];
      
      // Dispatch input event
      const inputEvent = new Event('input', { bubbles: true });
      targetElement.dispatchEvent(inputEvent);
      
      // Small delay between characters
      await this.delay(50);
    }

    // Dispatch change event
    const changeEvent = new Event('change', { bubbles: true });
    targetElement.dispatchEvent(changeEvent);

    this.addLog(task, 'info', `Typed text: "${text}"`);
  }

  private async simulateKeyPress(action: UserAction, task: AutomationTask): Promise<void> {
    const key = action.data?.key;
    if (!key) {
      throw new Error('Key action missing key data');
    }

    const keyEvent = new KeyboardEvent('keydown', {
      key: key,
      code: action.data?.code || key,
      bubbles: true,
      cancelable: true
    });

    document.dispatchEvent(keyEvent);
    
    // Also dispatch keyup event
    const keyUpEvent = new KeyboardEvent('keyup', {
      key: key,
      code: action.data?.code || key,
      bubbles: true,
      cancelable: true
    });

    document.dispatchEvent(keyUpEvent);

    this.addLog(task, 'info', `Pressed key: ${key}`);
  }

  private async simulateScroll(action: UserAction, task: AutomationTask): Promise<void> {
    const scrollX = action.data?.scrollX || 0;
    const scrollY = action.data?.scrollY || 0;

    window.scrollTo({
      left: scrollX,
      top: scrollY,
      behavior: 'smooth'
    });

    // Wait for scroll to complete
    await this.delay(1000);

    this.addLog(task, 'info', `Scrolled to position (${scrollX}, ${scrollY})`);
  }

  private async simulateDrag(action: UserAction, task: AutomationTask): Promise<void> {
    // Drag simulation would be more complex and require start/end coordinates
    // For now, we'll log that drag is not fully implemented
    this.addLog(task, 'warning', 'Drag action simulation not fully implemented');
  }

  async pauseTask(taskId: string): Promise<void> {
    const task = this.runningTasks.get(taskId);
    if (task && task.status === 'running') {
      task.status = 'paused';
      this.addLog(task, 'info', 'Task paused by user');
      this.updateTask(task);
    }
  }

  async resumeTask(taskId: string): Promise<void> {
    const task = this.runningTasks.get(taskId);
    if (task && task.status === 'paused') {
      task.status = 'running';
      this.addLog(task, 'info', 'Task resumed by user');
      this.updateTask(task);
    }
  }

  async cancelTask(taskId: string): Promise<void> {
    const task = this.runningTasks.get(taskId);
    if (task && (task.status === 'running' || task.status === 'paused')) {
      task.status = 'failed';
      task.error = 'Cancelled by user';
      this.addLog(task, 'warning', 'Task cancelled by user');
      this.updateTask(task);
      this.runningTasks.delete(taskId);
    }
  }

  getRunningTasks(): AutomationTask[] {
    return Array.from(this.runningTasks.values());
  }

  getTask(taskId: string): AutomationTask | undefined {
    return this.runningTasks.get(taskId);
  }

  private addLog(task: AutomationTask, level: 'info' | 'warning' | 'error' | 'success', message: string): void {
    const log: AutomationLog = {
      id: uuidv4(),
      timestamp: Date.now(),
      level,
      message
    };

    task.logs.push(log);
  }

  private updateTask(task: AutomationTask): void {
    this.runningTasks.set(task.id, task);
    
    const callback = this.taskCallbacks.get(task.id);
    if (callback) {
      callback(task);
    }

    // Store task in database
    this.storeTask(task);
  }

  private async storeTask(task: AutomationTask): Promise<void> {
    try {
      const db = await this.openDatabase();
      const transaction = db.transaction(['automations'], 'readwrite');
      const store = transaction.objectStore('automations');
      await store.put(task);
    } catch (error) {
      console.error('Failed to store task:', error);
    }
  }

  private async openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('AGIAssistant', 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Advanced automation features
  async executeWithRetry(
    pattern: WorkflowPattern,
    maxRetries: number = 3,
    onProgress?: (task: AutomationTask) => void
  ): Promise<AutomationTask> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const task = await this.executeWorkflow(pattern, onProgress);
        
        if (task.status === 'completed') {
          return task;
        }
        
        lastError = new Error(task.error || 'Unknown error');
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (attempt < maxRetries) {
          // Wait before retrying
          await this.delay(2000 * attempt);
        }
      }
    }

    throw lastError || new Error('Max retries exceeded');
  }

  // Smart element detection for more robust automation
  private async findElementByDescription(description: string): Promise<Element | null> {
    // This would use more sophisticated element detection
    // including OCR, image recognition, and semantic analysis
    
    // For now, we'll use simple text-based matching
    const elements = document.querySelectorAll('*');
    
    for (const element of elements) {
      const text = element.textContent?.toLowerCase() || '';
      const placeholder = (element as HTMLInputElement).placeholder?.toLowerCase() || '';
      const title = element.getAttribute('title')?.toLowerCase() || '';
      
      if (text.includes(description.toLowerCase()) ||
          placeholder.includes(description.toLowerCase()) ||
          title.includes(description.toLowerCase())) {
        return element;
      }
    }

    return null;
  }
}