import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "How to get login?",
  "How accurate is the model?",
  "What triggers a fake alert?",
  "How do you process live video?"
];

export default function Chatbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Hi! I'm your CogniVault AI Copilot. I can help analyze results or answer questions about our deepfake detection engine. How can I help?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const generateResponse = (text) => {
    const lowerText = text.toLowerCase();
    
    // Simple simulated rule-based QA engine
    if (lowerText.includes('how accurate') || lowerText.includes('accuracy') || lowerText.includes('accurate')) {
      return "CogniVault utilizes a specialized Convolutional Neural Network (CNN) trained on the FaceForensics++ dataset. Our current operational accuracy is **>95%** for detecting synthetic media and face-swaps across diverse lighting conditions.";
    }
    if (lowerText.includes('trigger') || lowerText.includes('fake') || lowerText.includes('synthetic')) {
      return "Our CNN model analyzes spatial dissonance. It specifically looks for unnatural blending boundaries around the jawline, inconsistent eye blinking logic, and artifacts in skin texture that are common in GAN-generated faces.";
    }
    if (lowerText.includes('live video') || lowerText.includes('camera') || lowerText.includes('record')) {
      return "For live video routing, we capture chunks of frames directly from your browser's MediaRecorder API and send them to our Flask backend for real-time OpenCV extraction and CNN inference.";
    }
    if (lowerText.includes('data') || lowerText.includes('secure') || lowerText.includes('privacy')) {
      return "We prioritize privacy in KYC. Videos and images are processed completely in-memory utilizing OpenCV and deleted immediately after the analysis payload is generated. No biometric data is stored long-term.";
    }
    if (lowerText.includes('login') || lowerText.includes('sign in') || lowerText.includes('auth') || lowerText.includes('register') || lowerText.includes('sign up')) {
      return "To use the analyzer, you need to sign in! Click the **'Sign In'** button at the top right of the navigation bar or on the main page. For this demo, Google authentication is supported.";
    }
    if (lowerText.includes('history') || lowerText.includes('past') || lowerText.includes('dashboard') || lowerText.includes('results') || lowerText.includes('previous')) {
      return "You can view all your past verification results on the **Dashboard** page. Once logged in, click **'History'** in the top navigation bar to securely view or manage your past analysis records.";
    }
    if (lowerText.includes('upload') || lowerText.includes('how to use') || lowerText.includes('test a video') || lowerText.includes('how it works')) {
      return "It's easy! Once signed in, go to the **Analyzer** page. You can drag & drop a video, browse your files, or use the **'Live Camera'** feature. The system will process it and instantly generate a detailed fraud report.";
    }
    if (lowerText.includes('what is cognivault') || lowerText.includes('what do you do') || lowerText.includes('about')) {
      return "**CogniVault** is an AI-powered Identity Validation and KYC engine. We use advanced Deep Learning (CNNs) to instantly separate real identities from deepfakes, face-swaps, and synthetic media.";
    }
    if (lowerText.includes('tech stack') || lowerText.includes('built with') || lowerText.includes('framework') || lowerText.includes('technology')) {
      return "CogniVault runs on a modern stack: The frontend uses **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**. The backend is powered by **Python/Flask**, **OpenCV** for frame extraction, and state-of-art **CNNs** for detection.";
    }
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hey')) {
      return "Hello there! Ready to run some KYC verifications today? Let me know if you have any questions about how the system works.";
    }
    if (lowerText.includes('theme') || lowerText.includes('dark')) {
      return "I love our neon cyber theme too! It's designed to give analysts a comfortable viewing experience during long auditing sessions.";
    }

    // Default fallback
    return "That's a great question. While I'm a simulated copilot for this hackathon demo, CogniVault's core engine is fully equipped to handle advanced deepfake triage. Try asking me about our **accuracy**, **how to get login**, or **how we detect fakes**!";
  };

  const handleSend = (e, presetText = null) => {
    if (e) e.preventDefault();
    
    const textToSend = presetText || inputText;
    if (!textToSend.trim()) return;

    const newUserMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate network delay for effect
    setTimeout(() => {
      const responseText = generateResponse(textToSend);
      const newBotMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newBotMsg]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000); // 1-2 second delay
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 dark:from-green-500 dark:to-emerald-600 text-white shadow-lg hover:shadow-sky-500/25 dark:hover:shadow-green-500/25 transition-all flex items-center justify-center group"
          >
            <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
            
            {/* Notification Badge ping */}
            <span className="absolute top-0 right-0 flex items-center justify-center w-3 h-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full w-3 h-3 bg-white border-2 border-blue-600 dark:border-green-600"></span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 flex flex-col h-[500px] max-h-[80vh] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-100 dark:border-green-500/20 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-sky-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 border-b border-sky-100 dark:border-green-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 dark:from-green-500 dark:to-emerald-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-white text-sm">AI Copilot</h3>
                  <p className="text-xs text-green-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Online
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-black/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {messages.map((msg) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === 'bot' 
                      ? 'bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-green-400' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}>
                    {msg.sender === 'bot' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  
                  <div className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} max-w-[75%]`}>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                      msg.sender === 'bot'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                        : 'bg-gradient-to-r from-sky-500 to-blue-600 dark:from-green-600 dark:to-emerald-600 text-white rounded-tr-sm'
                    }`}>
                      {/* Very basic markdown parsing for bolding */}
                      {msg.text.split('**').map((part, i) => 
                        i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-green-400 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                    <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" />
                    <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" />
                    <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions */}
            {messages.length === 1 && !isTyping && (
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(null, q)}
                    className="text-[11px] px-2.5 py-1.5 rounded-full border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800/50 text-sky-700 dark:text-slate-300 hover:bg-sky-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t border-sky-100 dark:border-green-500/20 bg-white dark:bg-slate-900">
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about CogniVault..."
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 dark:focus:ring-green-500/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isTyping}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 dark:from-green-600 dark:to-emerald-600 text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
