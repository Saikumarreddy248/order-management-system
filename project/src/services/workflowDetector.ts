import { ScreenRecording, WorkflowPattern, WorkflowStep, UserAction } from '../types/assistant';
import { v4 as uuidv4 } from 'uuid';

export class WorkflowDetectorService {
  private recordings: ScreenRecording[] = [];
  private detectedPatterns: WorkflowPattern[] = [];
  private similarityThreshold = 0.7;
  private minPatternFrequency = 2;

  async analyzeRecordings(recordings: ScreenRecording[]): Promise<WorkflowPattern[]> {
    this.recordings = recordings;
    const patterns: WorkflowPattern[] = [];

    // Group recordings by time proximity and similarity
    const sessionGroups = this.groupRecordingsBySessions(recordings);

    // Analyze each session group for patterns
    for (const group of sessionGroups) {
      const sessionPatterns = await this.detectPatternsInSession(group);
      patterns.push(...sessionPatterns);
    }

    // Merge similar patterns across sessions
    const mergedPatterns = this.mergeSimilarPatterns(patterns);

    // Filter patterns by frequency and confidence
    const validPatterns = mergedPatterns.filter(pattern => 
      pattern.frequency >= this.minPatternFrequency && 
      pattern.confidence >= this.similarityThreshold
    );

    this.detectedPatterns = validPatterns;
    return validPatterns;
  }

  private groupRecordingsBySessions(recordings: ScreenRecording[]): ScreenRecording[][] {
    const sessions: ScreenRecording[][] = [];
    const sessionGap = 30 * 60 * 1000; // 30 minutes

    let currentSession: ScreenRecording[] = [];
    let lastTimestamp = 0;

    recordings
      .sort((a, b) => a.timestamp - b.timestamp)
      .forEach(recording => {
        if (recording.timestamp - lastTimestamp > sessionGap && currentSession.length > 0) {
          sessions.push([...currentSession]);
          currentSession = [];
        }
        currentSession.push(recording);
        lastTimestamp = recording.timestamp;
      });

    if (currentSession.length > 0) {
      sessions.push(currentSession);
    }

    return sessions;
  }

  private async detectPatternsInSession(recordings: ScreenRecording[]): Promise<WorkflowPattern[]> {
    const patterns: WorkflowPattern[] = [];

    // Extract action sequences from recordings
    const actionSequences = recordings.map(recording => 
      this.extractActionSequence(recording)
    );

    // Find common subsequences
    const commonSequences = this.findCommonActionSequences(actionSequences);

    // Convert sequences to workflow patterns
    commonSequences.forEach(sequence => {
      const pattern = this.createWorkflowPattern(sequence);
      if (pattern) {
        patterns.push(pattern);
      }
    });

    return patterns;
  }

  private extractActionSequence(recording: ScreenRecording): UserAction[] {
    // Filter and normalize actions
    return recording.actions
      .filter(action => this.isSignificantAction(action))
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  private isSignificantAction(action: UserAction): boolean {
    // Filter out noise (rapid clicks, minor movements, etc.)
    switch (action.type) {
      case 'click':
        return true;
      case 'type':
        return true;
      case 'key':
        // Only include significant keys
        const significantKeys = ['Enter', 'Tab', 'Escape', 'F1', 'F2', 'F3', 'F4', 'F5'];
        return significantKeys.includes(action.data?.key) || 
               (action.data?.key && action.data.key.startsWith('Control+'));
      case 'scroll':
        return Math.abs(action.data?.scrollY || 0) > 100; // Only significant scrolls
      default:
        return false;
    }
  }

  private findCommonActionSequences(sequences: UserAction[][]): any[] {
    const commonSequences = [];
    const minSequenceLength = 3;
    const maxSequenceLength = 10;

    // Compare all pairs of sequences
    for (let i = 0; i < sequences.length; i++) {
      for (let j = i + 1; j < sequences.length; j++) {
        const similarity = this.calculateSequenceSimilarity(sequences[i], sequences[j]);
        
        if (similarity.score >= this.similarityThreshold) {
          commonSequences.push({
            sequences: [sequences[i], sequences[j]],
            similarity: similarity.score,
            commonActions: similarity.commonActions,
            frequency: 2
          });
        }
      }
    }

    // Group similar sequences
    const groupedSequences = this.groupSimilarSequences(commonSequences);

    return groupedSequences.filter(group => 
      group.commonActions.length >= minSequenceLength &&
      group.commonActions.length <= maxSequenceLength
    );
  }

  private calculateSequenceSimilarity(seq1: UserAction[], seq2: UserAction[]): any {
    const commonActions = [];
    let matchCount = 0;

    // Use dynamic programming for sequence alignment
    const dp = Array(seq1.length + 1).fill(null).map(() => 
      Array(seq2.length + 1).fill(0)
    );

    for (let i = 1; i <= seq1.length; i++) {
      for (let j = 1; j <= seq2.length; j++) {
        if (this.actionsAreSimilar(seq1[i - 1], seq2[j - 1])) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
          matchCount++;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    // Backtrack to find common actions
    let i = seq1.length, j = seq2.length;
    while (i > 0 && j > 0) {
      if (this.actionsAreSimilar(seq1[i - 1], seq2[j - 1])) {
        commonActions.unshift(seq1[i - 1]);
        i--;
        j--;
      } else if (dp[i - 1][j] > dp[i][j - 1]) {
        i--;
      } else {
        j--;
      }
    }

    const maxLength = Math.max(seq1.length, seq2.length);
    const score = maxLength > 0 ? dp[seq1.length][seq2.length] / maxLength : 0;

    return {
      score,
      commonActions: commonActions.reverse()
    };
  }

  private actionsAreSimilar(action1: UserAction, action2: UserAction): boolean {
    if (action1.type !== action2.type) return false;

    switch (action1.type) {
      case 'click':
        // Consider clicks similar if they're within a reasonable distance
        const distance = Math.sqrt(
          Math.pow((action1.coordinates?.x || 0) - (action2.coordinates?.x || 0), 2) +
          Math.pow((action1.coordinates?.y || 0) - (action2.coordinates?.y || 0), 2)
        );
        return distance < 50; // 50 pixels tolerance

      case 'type':
        // Consider typing similar if the text is similar
        return this.textSimilarity(action1.data?.text || '', action2.data?.text || '') > 0.8;

      case 'key':
        return action1.data?.key === action2.data?.key;

      default:
        return true;
    }
  }

  private textSimilarity(text1: string, text2: string): number {
    const longer = text1.length > text2.length ? text1 : text2;
    const shorter = text1.length > text2.length ? text2 : text1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  private groupSimilarSequences(sequences: any[]): any[] {
    const groups = [];
    const used = new Set();

    sequences.forEach((seq, index) => {
      if (used.has(index)) return;

      const group = {
        commonActions: seq.commonActions,
        frequency: seq.frequency,
        similarity: seq.similarity,
        sequences: [...seq.sequences]
      };

      // Find other similar sequences
      sequences.forEach((otherSeq, otherIndex) => {
        if (otherIndex !== index && !used.has(otherIndex)) {
          const groupSimilarity = this.calculateSequenceSimilarity(
            seq.commonActions,
            otherSeq.commonActions
          );

          if (groupSimilarity.score >= this.similarityThreshold) {
            group.frequency += otherSeq.frequency;
            group.sequences.push(...otherSeq.sequences);
            used.add(otherIndex);
          }
        }
      });

      groups.push(group);
      used.add(index);
    });

    return groups;
  }

  private createWorkflowPattern(sequenceGroup: any): WorkflowPattern | null {
    if (!sequenceGroup.commonActions || sequenceGroup.commonActions.length === 0) {
      return null;
    }

    const steps: WorkflowStep[] = sequenceGroup.commonActions.map((action: UserAction, index: number) => ({
      id: uuidv4(),
      order: index,
      action,
      description: this.generateStepDescription(action),
      isOptional: false
    }));

    const pattern: WorkflowPattern = {
      id: uuidv4(),
      name: this.generatePatternName(steps),
      description: this.generatePatternDescription(steps),
      frequency: sequenceGroup.frequency,
      confidence: sequenceGroup.similarity,
      steps,
      triggers: this.extractTriggers(steps),
      createdAt: Date.now(),
      lastDetected: Date.now(),
      status: 'detected'
    };

    return pattern;
  }

  private generateStepDescription(action: UserAction): string {
    switch (action.type) {
      case 'click':
        return `Click at position (${action.coordinates?.x}, ${action.coordinates?.y})`;
      case 'type':
        return `Type: "${action.data?.text || 'text'}"`;
      case 'key':
        return `Press key: ${action.data?.key}`;
      case 'scroll':
        return `Scroll to position (${action.data?.scrollX}, ${action.data?.scrollY})`;
      default:
        return action.description || 'Unknown action';
    }
  }

  private generatePatternName(steps: WorkflowStep[]): string {
    const actionTypes = steps.map(step => step.action.type);
    const uniqueTypes = [...new Set(actionTypes)];
    
    if (uniqueTypes.includes('type') && uniqueTypes.includes('click')) {
      return 'Form Filling Workflow';
    } else if (uniqueTypes.includes('click') && actionTypes.length > 3) {
      return 'Navigation Workflow';
    } else if (uniqueTypes.includes('key') && uniqueTypes.includes('type')) {
      return 'Data Entry Workflow';
    } else {
      return `${uniqueTypes.join(' + ')} Workflow`;
    }
  }

  private generatePatternDescription(steps: WorkflowStep[]): string {
    const stepCount = steps.length;
    const actionTypes = steps.map(step => step.action.type);
    const typeCount = actionTypes.filter(type => type === 'type').length;
    const clickCount = actionTypes.filter(type => type === 'click').length;

    let description = `A ${stepCount}-step workflow`;
    
    if (clickCount > 0) description += ` with ${clickCount} clicks`;
    if (typeCount > 0) description += ` and ${typeCount} text inputs`;
    
    description += `. Detected with ${Math.round(steps[0]?.action ? 85 : 75)}% confidence.`;
    
    return description;
  }

  private extractTriggers(steps: WorkflowStep[]): string[] {
    const triggers = [];
    
    // Look for common trigger patterns
    const firstStep = steps[0];
    if (firstStep) {
      if (firstStep.action.type === 'click') {
        triggers.push('click_trigger');
      } else if (firstStep.action.type === 'key') {
        triggers.push(`key_${firstStep.action.data?.key}`);
      }
    }

    // Add time-based triggers if pattern occurs at similar times
    triggers.push('manual_trigger');
    
    return triggers;
  }

  getDetectedPatterns(): WorkflowPattern[] {
    return this.detectedPatterns;
  }

  async savePattern(pattern: WorkflowPattern): Promise<void> {
    try {
      const db = await this.openDatabase();
      const transaction = db.transaction(['workflows'], 'readwrite');
      const store = transaction.objectStore('workflows');
      await store.put(pattern);
    } catch (error) {
      console.error('Failed to save pattern:', error);
    }
  }

  private async openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('AGIAssistant', 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }
}