# AGI Assistant - AI-Powered Desktop Automation

A revolutionary desktop AI assistant that learns how users work by watching their screen, listening to commands, and automating repetitive tasks - all running **locally** on your system with complete privacy.

> **Think of it as your personal AI dashcam** - one that watches, learns, and acts on your behalf.

## 🎯 Overview

The AGI Assistant reimagines human-computer interaction by creating an AI that:
1. **Observes** your screen and audio in real-time
2. **Understands** your workflows using local AI processing
3. **Learns** patterns from your repetitive actions
4. **Automates** those same tasks when requested

**Everything runs locally** - no cloud uploads, no external APIs, complete privacy control.

## ✨ Core Features

### 🎥 Screen & Audio Capture
- **Real-time screen recording** with configurable intervals
- **Audio capture and transcription** using local speech-to-text
- **Smart screenshot analysis** with OCR text extraction
- **Action tracking** (clicks, typing, scrolling, keyboard shortcuts)
- **Voice command detection** for natural interaction

### 🧠 AI-Powered Pattern Recognition
- **Workflow detection** using advanced sequence analysis
- **Pattern confidence scoring** with machine learning
- **Repetitive task identification** across recording sessions
- **Smart action clustering** and workflow generation
- **Context-aware learning** from user behavior

### 🤖 Intelligent Automation
- **Browser automation** using modern web APIs
- **Form filling and data entry** automation
- **Click and navigation** sequence execution
- **Keyboard shortcut** and hotkey automation
- **Error handling and retry logic** for robust execution

### 🔒 Privacy-First Design
- **100% local processing** - no cloud dependencies
- **Encrypted local storage** using IndexedDB
- **No telemetry or analytics** collection
- **Complete user control** over data retention
- **Privacy mode** with enhanced security features

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS for modern UI design
- **Icons**: Lucide React for consistent iconography
- **Build Tool**: Vite for fast development and building
- **Screen Capture**: Browser MediaDevices API
- **Audio Processing**: Web Speech API & MediaRecorder
- **Computer Vision**: Tesseract.js for OCR
- **Local Storage**: IndexedDB for data persistence
- **AI/ML**: TensorFlow.js for pattern recognition
- **Code Quality**: ESLint with TypeScript support

## 🚀 Quick Start

### Prerequisites
- **Modern browser** with screen sharing support (Chrome, Firefox, Edge)
- **Microphone access** for voice commands (optional)
- **HTTPS connection** required for screen capture APIs

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/agi-assistant.git
   cd agi-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to launch the AGI Assistant

### First Run Setup

1. **Grant Permissions**: Allow screen sharing and microphone access when prompted
2. **Configure Settings**: Adjust recording intervals and privacy preferences
3. **Start Recording**: Click "Start Recording" to begin capturing your workflow
4. **Let AI Learn**: Perform your regular tasks while the AI observes and learns
5. **Review Patterns**: Check the "Workflows" tab to see detected automation patterns
6. **Execute Automation**: Run learned workflows with a single click

## 🏗️ Project Structure

```
src/
├── components/              # React components
│   ├── AssistantDashboard.tsx   # Main dashboard with AI stats
│   ├── RecordingControls.tsx    # Screen recording interface
│   ├── WorkflowList.tsx         # Detected workflow patterns
│   ├── AutomationMonitor.tsx    # Running automation tasks
│   └── SettingsPanel.tsx       # Configuration and privacy settings
├── services/               # Core AI services
│   ├── screenRecorder.ts       # Screen capture and recording
│   ├── audioProcessor.ts       # Audio recording and speech-to-text
│   ├── workflowDetector.ts     # AI pattern recognition engine
│   └── automationEngine.ts     # Task automation execution
├── types/                  # TypeScript type definitions
│   └── assistant.ts           # AI assistant data structures
├── App.tsx                # Main application component
├── main.tsx              # Application entry point
└── index.css            # Global styles and dark theme
```

## 🎯 Key Components

### 📊 Assistant Dashboard
- **Real-time system status** and performance metrics
- **Activity timeline** showing recent recordings and automations
- **Storage usage** and privacy indicators
- **Quick action buttons** for common tasks

### 🎥 Recording Controls
- **Screen capture management** with live recording status
- **Screenshot gallery** with OCR text extraction
- **Action timeline** showing detected user interactions
- **Recording analysis** and pattern detection triggers

### 🧠 Workflow Management
- **AI-detected patterns** with confidence scoring
- **Workflow visualization** showing step-by-step actions
- **Automation triggers** and execution controls
- **Pattern refinement** and customization options

### 🤖 Automation Monitor
- **Real-time task execution** with progress tracking
- **Automation logs** and error handling
- **Task control** (pause, resume, cancel operations)
- **Performance analytics** and success rates

### ⚙️ Settings & Privacy
- **Recording preferences** and quality settings
- **Privacy controls** with local-only guarantees
- **Storage management** and auto-cleanup options
- **Data export/import** for backup and migration

## 🔄 How It Works

### 1. **Observe Phase**
- **Screen Recording**: Captures your desktop activity in real-time
- **Audio Monitoring**: Listens for voice commands and instructions
- **Action Tracking**: Records clicks, typing, scrolling, and keyboard shortcuts
- **Context Analysis**: Uses OCR to understand what's on your screen

### 2. **Learn Phase**
- **Pattern Detection**: AI analyzes recorded sessions for repetitive workflows
- **Sequence Alignment**: Identifies common action patterns across sessions
- **Confidence Scoring**: Rates the reliability of detected patterns
- **Workflow Generation**: Creates executable automation scripts

### 3. **Automate Phase**
- **Task Execution**: Runs learned workflows with browser automation
- **Error Handling**: Includes retry logic and failure recovery
- **Progress Monitoring**: Real-time feedback on automation status
- **User Control**: Pause, resume, or cancel automations at any time

### 4. **Privacy Protection**
- **Local Processing**: All AI computation happens on your device
- **Encrypted Storage**: Data stored securely using browser encryption
- **No Cloud Sync**: Zero external data transmission
- **User Control**: Complete ownership and control of your data

## 💡 Use Cases

### 📝 **Form Automation**
- Automatically fill out repetitive web forms
- Data entry across multiple applications
- Customer information input workflows

### 🔄 **File Management**
- Batch file renaming and organization
- Automated downloads and folder sorting
- Document processing workflows

### 📊 **Data Processing**
- Excel/spreadsheet automation
- Report generation workflows
- Data extraction and transformation

### 🌐 **Web Browsing**
- Automated research and data collection
- Social media posting workflows
- E-commerce price monitoring

### 💼 **Business Processes**
- Email management and responses
- CRM data entry automation
- Invoice processing workflows

## 🚀 Deployment

### Local Development
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

### Production Deployment

#### Static Hosting (Netlify, Vercel, GitHub Pages)
```bash
npm run build
# Deploy the 'dist' folder to your hosting provider
```

#### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

#### Electron Desktop App
The AGI Assistant can be packaged as a desktop application:
```bash
npm install electron electron-builder
npm run build
npm run electron:build
```

### Security Requirements
- **HTTPS required** for screen capture APIs
- **Secure context** needed for microphone access
- **Modern browser** with WebRTC support

## 🔧 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build optimized production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint for code quality checks
- `npm run type-check` - Run TypeScript type checking

## 🔒 Privacy & Security

### Data Protection
- **Zero cloud storage** - all data remains on your device
- **No external APIs** - complete offline functionality
- **Encrypted local storage** using browser security features
- **No telemetry** - zero data collection or tracking

### Browser Permissions
- **Screen sharing**: Required for recording desktop activity
- **Microphone access**: Optional for voice command features
- **Local storage**: Used for saving recordings and workflows

### Security Best Practices
- Regular data cleanup and storage management
- Secure handling of sensitive screen content
- User control over all recording and automation features
- Transparent data usage and storage policies

## ⚠️ Important Notes

- **Prototype Status**: This is an MVP/prototype version
- **Browser Compatibility**: Requires modern browsers with screen sharing support
- **Performance**: Large recordings may impact browser performance
- **Automation Limits**: Browser security may restrict some automation capabilities
- **Review Required**: Always review automations before execution

## 🤝 Contributing

We welcome contributions to the AGI Assistant project!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Maintain privacy-first principles
- Test all automation features thoroughly
- Document new AI/ML algorithms
- Ensure browser compatibility

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Browser APIs**: Screen Capture, MediaRecorder, Web Speech API
- **AI/ML Libraries**: TensorFlow.js for pattern recognition
- **UI Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS for modern design
- **Icons**: Lucide React for consistent iconography
- **Build Tool**: Vite for fast development experience
- **OCR**: Tesseract.js for text extraction
- **Storage**: IndexedDB for local data persistence

## 🏆 Hackathon Context

This project was developed for "The AGI Assistant" hackathon challenge, demonstrating:
- **Round 1**: Observe & Understand (AI Dashcam MVP)
- **Round 2**: Act & Automate (Computer Use Platform)

The goal was to build a desktop AI assistant that learns user workflows and automates repetitive tasks while maintaining complete privacy and local processing.

## 📞 Support

If you have questions about the AGI Assistant:
- Open an issue on GitHub for bug reports
- Check the documentation for setup help
- Review privacy settings for data concerns

---

**Built with 🧠 for the future of human-computer interaction**