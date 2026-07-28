import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, X, AlignLeft, Wand2, RefreshCcw, 
  ArrowRightCircle, Languages, CheckCheck, Type, 
  CheckSquare, Layers, HelpCircle, Copy, Plus, FileSymlink,
  StopCircle, RotateCw, ArrowDownToLine, Undo2, SlidersHorizontal
} from 'lucide-react';
import { AiAction } from '../services/ai/types';
import type { AiRequestContext, AiRequestOptions } from '../services/ai/types';
import { AiService } from '../services/ai/AiService';
import toast from 'react-hot-toast';

interface AiAssistantProps {
  baseContext: Omit<AiRequestContext, 'action' | 'options'>;
  onApply: (content: string, action: 'append' | 'replace' | 'insert_below') => void;
  onUndo: () => void;
  onClose: () => void;
}

const ACTION_ICONS: Record<AiAction, React.FC<any>> = {
  [AiAction.Summarize]: AlignLeft,
  [AiAction.ImproveWriting]: Wand2,
  [AiAction.Rewrite]: RefreshCcw,
  [AiAction.ContinueWriting]: ArrowRightCircle,
  [AiAction.Translate]: Languages,
  [AiAction.GrammarFix]: CheckCheck,
  [AiAction.GenerateTitle]: Type,
  [AiAction.ExtractTasks]: CheckSquare,
  [AiAction.GenerateFlashcards]: Layers,
  [AiAction.GenerateQuiz]: HelpCircle,
};

export function AiAssistant({ baseContext, onApply, onUndo, onClose }: AiAssistantProps) {
  const [activeAction, setActiveAction] = useState<AiAction | null>(null);
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Options state
  const [options, setOptions] = useState<AiRequestOptions>({});
  const [showOptions, setShowOptions] = useState(false);
  
  const responseEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isStreaming && responseEndRef.current) {
      responseEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [response, isStreaming]);

  const handleActionClick = async (action: AiAction, currentOptions = options) => {
    setActiveAction(action);
    setResponse('');
    setIsStreaming(true);
    setHasError(false);
    setErrorMessage('');
    
    try {
      const request: AiRequestContext = {
        ...baseContext,
        action,
        options: currentOptions
      };
      
      await AiService.streamAction(request, (token) => {
        setResponse(token);
      });
    } catch (err: any) {
      if (err.message !== 'Generation cancelled.') {
        console.error('AI Error:', err);
        setHasError(true);
        setErrorMessage(err.message || 'An unexpected error occurred.');
        toast.error('Failed to complete AI request.');
      }
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCancel = () => {
    AiService.cancelAction();
    setIsStreaming(false);
    toast.success('Generation cancelled');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="flex flex-col h-full bg-glass/50 backdrop-blur-md border-l border-border/50 shadow-2xl relative w-full sm:w-80 lg:w-96">
      <div className="flex items-center justify-between p-4 border-b border-border/30 bg-primary/5">
        <h2 className="font-bold flex items-center gap-2 text-primary">
          <Sparkles size={18} /> AI Assistant
        </h2>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-foreground/10 transition-colors text-foreground/60 hover:text-foreground"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col">
        {!activeAction && !response ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-500 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-primary/20 rotate-3">
                <Sparkles size={32} className="text-white -rotate-3" />
              </div>
              <h3 className="font-semibold text-lg">How can I help?</h3>
              <p className="text-sm text-foreground/60">Select an action to enhance your note.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {Object.values(AiAction).map((action) => {
                const Icon = ACTION_ICONS[action];
                return (
                  <button
                    key={action}
                    onClick={() => handleActionClick(action)}
                    className="flex flex-col items-center gap-2 p-3 bg-foreground/5 hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 rounded-xl transition-all text-xs font-medium text-center"
                  >
                    <Icon size={18} className="opacity-80" />
                    <span>{action}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col flex-1">
            <div className="flex items-center justify-between mb-4 text-sm font-semibold text-primary">
              <div className="flex items-center gap-2">
                {activeAction && ACTION_ICONS[activeAction] && (
                  <>
                    {React.createElement(ACTION_ICONS[activeAction], { size: 16 })}
                    <span>{activeAction}</span>
                  </>
                )}
              </div>
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="p-1.5 rounded-md hover:bg-primary/10 transition-colors flex items-center gap-1 text-xs"
              >
                <SlidersHorizontal size={14} /> Options
              </button>
            </div>
            
            <AnimatePresence>
              {showOptions && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mb-4 overflow-hidden"
                >
                  <div className="p-3 bg-background/50 rounded-xl border border-border/30 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-foreground/60 mb-1">Tone</label>
                      <select 
                        className="w-full bg-background border border-border/50 rounded-md p-1.5 outline-none"
                        value={options.tone || ''}
                        onChange={(e) => setOptions(prev => ({ ...prev, tone: e.target.value }))}
                      >
                        <option value="">Default</option>
                        <option value="Professional">Professional</option>
                        <option value="Casual">Casual</option>
                        <option value="Academic">Academic</option>
                        <option value="Creative">Creative</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-foreground/60 mb-1">Length</label>
                      <select 
                        className="w-full bg-background border border-border/50 rounded-md p-1.5 outline-none"
                        value={options.length || ''}
                        onChange={(e) => setOptions(prev => ({ ...prev, length: e.target.value }))}
                      >
                        <option value="">Default</option>
                        <option value="Short">Short</option>
                        <option value="Medium">Medium</option>
                        <option value="Detailed">Detailed</option>
                      </select>
                    </div>
                    {(activeAction === AiAction.Summarize || activeAction === AiAction.ExtractTasks) && (
                      <div className="col-span-2 mt-1">
                        <label className="block text-foreground/60 mb-1">Format</label>
                        <select 
                          className="w-full bg-background border border-border/50 rounded-md p-1.5 outline-none"
                          value={options.format || ''}
                          onChange={(e) => setOptions(prev => ({ ...prev, format: e.target.value }))}
                        >
                          <option value="">Default</option>
                          <option value="Bullet Points">Bullet Points</option>
                          <option value="Checklist">Checklist</option>
                          <option value="Executive Summary">Executive Summary</option>
                        </select>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="flex-1 bg-background/50 rounded-xl p-4 border border-border/30 overflow-y-auto mb-4 prose prose-sm dark:prose-invert max-w-none">
              {response ? (
                <div className="whitespace-pre-wrap">{response}</div>
              ) : hasError ? (
                <div className="text-red-500 text-sm flex items-center justify-center h-full text-center px-4">
                  {errorMessage}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-foreground/50 h-full justify-center">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs font-medium animate-pulse text-primary/80">Thinking...</span>
                </div>
              )}
              <div ref={responseEndRef} />
            </div>

            <AnimatePresence>
              {isStreaming && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex mb-2"
                >
                  <button 
                    onClick={handleCancel}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-medium rounded-lg transition-colors text-sm"
                  >
                    <StopCircle size={16} /> Cancel Generation
                  </button>
                </motion.div>
              )}

              {!isStreaming && (response || hasError) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-2"
                >
                  {hasError ? (
                    <button 
                      onClick={() => activeAction && handleActionClick(activeAction)}
                      className="flex items-center justify-center gap-2 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity text-sm w-full"
                    >
                      <RotateCw size={16} /> Retry
                    </button>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onApply(response, 'insert_below')}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity text-sm"
                        >
                          <ArrowDownToLine size={16} /> Insert Below
                        </button>
                        <button 
                          onClick={() => onApply(response, 'replace')}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-foreground/10 hover:bg-foreground/20 font-medium rounded-lg transition-colors text-sm"
                        >
                          <FileSymlink size={16} /> Replace
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleCopy}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-foreground/5 hover:bg-foreground/10 font-medium rounded-lg transition-colors text-sm"
                        >
                          <Copy size={16} /> Copy
                        </button>
                        <button 
                          onClick={() => onApply(response, 'append')}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-foreground/5 hover:bg-foreground/10 font-medium rounded-lg transition-colors text-sm"
                        >
                          <Plus size={16} /> Append End
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => activeAction && handleActionClick(activeAction)}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-foreground/5 hover:bg-foreground/10 font-medium rounded-lg transition-colors text-sm"
                        >
                          <RefreshCcw size={16} /> Regenerate
                        </button>
                        <button 
                          onClick={onUndo}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-foreground/5 hover:bg-foreground/10 font-medium rounded-lg transition-colors text-sm"
                        >
                          <Undo2 size={16} /> Undo
                        </button>
                      </div>
                    </>
                  )}
                  <button 
                    onClick={() => { setActiveAction(null); setResponse(''); setHasError(false); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2 mt-1 bg-transparent hover:bg-foreground/5 font-medium rounded-lg transition-colors text-sm text-foreground/60"
                  >
                    Back to Actions
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
