import React, { useState, useEffect, useRef } from 'react';
import { QUESTIONS, getRandomQuestions } from './constants';
import { SessionState, Question, HumanityDimension } from './types';
import { analyzeSingleResponse, generateFinalAssessment } from './services/geminiService';
import RadarChart from './components/RadarChart';
import { Activity, BrainCircuit, Fingerprint, Terminal, ChevronRight, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<SessionState>({
    status: 'intro',
    currentQuestionIndex: 0,
    questions: [],
    responses: {},
    analyses: {},
    result: null,
  });
  
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.status === 'intro') {
      setState(prev => ({ ...prev, questions: getRandomQuestions() }));
    }
  }, []);

  const handleStart = () => {
    setState(prev => ({ ...prev, status: 'test' }));
  };

  const handleNext = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    const currentQ = state.questions[state.currentQuestionIndex];
    
    try {
      // 1. Analyze current response (Flash)
      const analysis = await analyzeSingleResponse(currentQ, inputText);
      
      setState(prev => ({
        ...prev,
        responses: { ...prev.responses, [currentQ.id]: inputText },
        analyses: { ...prev.analyses, [currentQ.id]: analysis }
      }));
      
      setInputText('');

      // 2. Move to next or finish
      if (state.currentQuestionIndex < state.questions.length - 1) {
        setState(prev => ({
          ...prev,
          currentQuestionIndex: prev.currentQuestionIndex + 1
        }));
      } else {
        finishTest();
      }
    } catch (e) {
      console.error(e);
      alert("Something went wrong with the AI connection. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const finishTest = async () => {
    setState(prev => ({ ...prev, status: 'computing' }));
    
    // We need the latest state, but setState is async. 
    // We can rely on the functional update or reconstruct from what we have.
    // The previous 'handleNext' updated the state for the LAST question already.
    // However, react state updates are batched. 
    // To be safe, we pass the data explicitly to the service call.
    
    // Wait for a microtask to ensure state is settled if we used state, 
    // but here we can just use the accumulated values we just pushed.
    // Actually, because handleNext is async, we can't easily access the *new* state immediately 
    // in the same closure without refs or passing data.
    // Let's rely on the fact that we updated the state object in the previous step.
    // A safer way is to use a useEffect listening to 'computing' status.
  };

  useEffect(() => {
    const runAssessment = async () => {
      if (state.status === 'computing' && !state.result) {
        try {
          const result = await generateFinalAssessment(state.questions, state.responses, state.analyses);
          setState(prev => ({ ...prev, status: 'results', result }));
        } catch (e) {
            console.error(e);
            setState(prev => ({ ...prev, status: 'error' }));
        }
      }
    };
    
    runAssessment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status]);


  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputText]);

  // Handle Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleNext();
    }
  };

  if (state.status === 'intro') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-950 text-zinc-200">
        <div className="max-w-2xl text-center space-y-8 animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="relative">
               <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-600 to-violet-600 opacity-75 blur"></div>
               <div className="relative bg-zinc-900 rounded-full p-4">
                  <Fingerprint className="w-16 h-16 text-zinc-100" />
               </div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif-display tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400">
            Inverted Turing Test
          </h1>
          
          <p className="text-xl md:text-2xl font-serif-text text-zinc-400 leading-relaxed">
            "The inversion reveals: whatever criteria AI uses to identify humanity outlines the actual signature of the human spirit."
          </p>

          <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-lg text-left space-y-4">
            <p className="flex items-start gap-3">
              <Terminal className="w-5 h-5 mt-1 text-emerald-500 shrink-0" />
              <span>An AI will question you across {Object.keys(HumanityDimension).length} dimensions of experience.</span>
            </p>
            <p className="flex items-start gap-3">
              <BrainCircuit className="w-5 h-5 mt-1 text-violet-500 shrink-0" />
              <span>It evaluates not your intelligence, but your vulnerability, contradiction, and mortality.</span>
            </p>
          </div>

          <button
            onClick={handleStart}
            className="group relative px-8 py-4 bg-zinc-100 text-zinc-950 font-semibold text-lg rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-2">
              Begin Assessment <ChevronRight className="w-5 h-5" />
            </span>
            <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-emerald-400 to-violet-500 opacity-0 group-hover:opacity-20 transition-opacity" />
          </button>
        </div>
      </div>
    );
  }

  if (state.status === 'test') {
    const currentQ = state.questions[state.currentQuestionIndex];
    const progress = ((state.currentQuestionIndex) / state.questions.length) * 100;

    return (
      <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-200">
        {/* Progress Line */}
        <div className="w-full h-1 bg-zinc-900">
            <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-violet-500 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
            />
        </div>

        <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 max-w-4xl mx-auto w-full">
            <div className="w-full space-y-12">
                
                {/* Dimension Label */}
                <div className="flex justify-center">
                    <span className="px-4 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-xs font-mono tracking-widest uppercase text-zinc-500">
                        {currentQ.dimension}
                    </span>
                </div>

                {/* The Question */}
                <div className="text-center space-y-6">
                    <h2 className="text-3xl md:text-5xl font-serif-text leading-tight md:leading-snug animate-fade-in-up">
                        {currentQ.text}
                    </h2>
                </div>

                {/* Input Area */}
                <div className="w-full relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-zinc-700 to-zinc-800 rounded-lg blur opacity-20 group-focus-within:opacity-50 transition duration-500"></div>
                    <textarea
                        ref={textareaRef}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your response..."
                        className="relative w-full bg-zinc-900 text-zinc-100 text-lg md:text-xl p-6 rounded-lg border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-600 resize-none min-h-[150px] font-serif-text placeholder:text-zinc-700 placeholder:italic"
                        disabled={isAnalyzing}
                        autoFocus
                    />
                    
                    <div className="absolute bottom-4 right-4">
                        <button
                            onClick={handleNext}
                            disabled={!inputText.trim() || isAnalyzing}
                            className={`p-3 rounded-full transition-all duration-300 ${
                                inputText.trim() && !isAnalyzing
                                    ? 'bg-zinc-100 text-zinc-900 hover:bg-white hover:scale-110' 
                                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                            }`}
                        >
                            {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : <ChevronRight className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                <div className="text-center text-zinc-600 text-sm font-mono">
                    Press Enter to submit
                </div>
            </div>
        </main>
      </div>
    );
  }

  if (state.status === 'computing') {
      return (
          <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-8 space-y-8">
              <div className="relative w-24 h-24">
                  <div className="absolute inset-0 border-t-4 border-violet-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-2 border-r-4 border-emerald-500 rounded-full animate-spin reverse-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
              </div>
              <div className="text-center space-y-2">
                  <h2 className="text-2xl font-serif-display text-zinc-200">Synthesizing Signature</h2>
                  <p className="text-zinc-500 font-mono animate-pulse">Deep thinking in progress...</p>
              </div>
          </div>
      );
  }

  if (state.status === 'results' && state.result) {
    const { determination, overallScore, signature, metaInsight, reasoning, dimensionScores } = state.result;
    
    const isHuman = determination === 'human';
    const accentColor = isHuman ? 'text-emerald-500' : (determination === 'likely_ai' ? 'text-violet-500' : 'text-yellow-500');
    const borderColor = isHuman ? 'border-emerald-500/20' : 'border-violet-500/20';

    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-200 p-6 md:p-12 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
            
            {/* Header */}
            <div className="text-center space-y-4 border-b border-zinc-900 pb-8">
                <div className="inline-block px-3 py-1 bg-zinc-900 rounded text-xs font-mono text-zinc-500 mb-4">ASSESSMENT COMPLETE</div>
                <h1 className="text-4xl md:text-5xl font-serif-display">
                    Subject Determination: <span className={accentColor}>{determination.toUpperCase()}</span>
                </h1>
                <div className="flex justify-center items-baseline gap-2">
                    <span className="text-zinc-500 font-serif-text italic">Humanity Coefficient:</span>
                    <span className="text-3xl font-mono">{overallScore.toFixed(2)}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                
                {/* Left Col: Reasoning & Signature */}
                <div className="space-y-8">
                    <section>
                        <h3 className="text-lg font-mono text-zinc-500 mb-4 uppercase tracking-widest">Reasoning</h3>
                        <p className="text-lg leading-relaxed font-serif-text text-zinc-300">
                            {reasoning}
                        </p>
                    </section>

                    <section className={`p-6 bg-zinc-900/30 border ${borderColor} rounded-xl`}>
                        <h3 className={`text-lg font-mono mb-6 uppercase tracking-widest ${accentColor}`}>Signature Detected</h3>
                        <div className="space-y-4">
                            {Object.entries(signature).map(([trait, desc], idx) => (
                                <div key={idx} className="flex gap-4">
                                    <Activity className="w-5 h-5 text-zinc-500 shrink-0 mt-1" />
                                    <div>
                                        <div className="font-bold text-zinc-200">{trait}</div>
                                        <div className="text-zinc-400 text-sm">{desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Right Col: Chart & Meta Insight */}
                <div className="space-y-8">
                    <section>
                         <h3 className="text-lg font-mono text-zinc-500 mb-4 uppercase tracking-widest">Dimensional Analysis</h3>
                         <div className="bg-zinc-900/30 rounded-xl p-4 border border-zinc-900">
                             <RadarChart data={dimensionScores} />
                         </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-mono text-zinc-500 mb-4 uppercase tracking-widest">Meta Insight</h3>
                        <blockquote className="border-l-2 border-zinc-700 pl-6 py-2">
                            <p className="text-xl font-serif-text italic text-zinc-400">
                                "{metaInsight}"
                            </p>
                        </blockquote>
                    </section>
                </div>
            </div>

            <div className="pt-12 flex justify-center">
                <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 border border-zinc-800 rounded-full text-zinc-500 hover:text-zinc-200 hover:border-zinc-600 transition-colors"
                >
                    Restart Assessment
                </button>
            </div>
        </div>
      </div>
    );
  }

  return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">Initializing...</div>;
};

export default App;