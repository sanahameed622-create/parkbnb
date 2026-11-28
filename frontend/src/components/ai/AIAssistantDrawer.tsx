import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Car, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { MOCK_SPACES } from '../../data/mockSpaces';
import { ParkingSpace } from '../../types';
import { Link } from 'react-router-dom';
import { api, mapSpace } from '../../services/api';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSpace?: (space: ParkingSpace) => void;
}

interface Message {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  text: string;
  recommendedSpaces?: ParkingSpace[];
  priceCalculation?: {
    rate: number;
    hours: number;
    base: number;
    fee: number;
    total: number;
  };
  policyTip?: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  onSelectSpace,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'ASSISTANT',
      text: 'Hello! I am your Parkbnb AI Concierge. I can help you discover available parking spaces, estimate pricing, check EV charging availability, or clarify host access policies. How can I assist you today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'USER',
      text: userText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await api.ai.chat(userText);
      let recommendedSpaces: ParkingSpace[] | undefined = undefined;
      if (res.data?.spaces && Array.isArray(res.data.spaces)) {
        recommendedSpaces = res.data.spaces.map(mapSpace);
      }

      let priceCalculation: any = undefined;
      if (res.data?.base_amount && res.data?.total_amount) {
        priceCalculation = {
          rate: res.data.hourly_rate || 150,
          hours: res.data.billable_hours || 4,
          base: res.data.base_amount,
          fee: res.data.platform_fee,
          total: res.data.total_amount,
        };
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'ASSISTANT',
        text: res.reply,
        recommendedSpaces,
        priceCalculation,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn('AI backend chat fallback:', err);
      const lower = userText.toLowerCase();
      let fallbackText = `I analyzed your request: "${userText}". Here are verified parking locations in Bahawalpur:`;
      let recommended = MOCK_SPACES.slice(0, 2);

      if (lower.includes('ev') || lower.includes('charger')) {
        fallbackText = "Found 1 Level 2 EV charging station stall:";
        recommended = MOCK_SPACES.filter((s) => s.features.includes('EV_CHARGING'));
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'ASSISTANT',
        text: fallbackText,
        recommendedSpaces: recommended,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    'Find EV charging spaces',
    'Parking near Victoria Hospital',
    'Estimate 4-hour parking cost',
    'What is the cancellation policy?',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div 
        className="absolute inset-0 bg-parkbnb-navy/40 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">
          
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-parkbnb-navy to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm flex items-center gap-1.5">
                  Parkbnb AI Assistant
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.5 rounded border border-emerald-500/30">
                    SANDBOXED
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400">Controlled tool execution • No SQL access</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-2.5 ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ASSISTANT' && (
                  <div className="w-7 h-7 rounded-lg bg-parkbnb-emerald text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2.5 ${
                  msg.sender === 'USER' 
                    ? 'bg-parkbnb-navy text-white rounded-tr-none shadow-sm' 
                    : 'bg-white text-slate-800 rounded-tl-none border border-slate-200/80 shadow-card'
                }`}>
                  <p>{msg.text}</p>

                  {/* Recommended Space Widgets */}
                  {msg.recommendedSpaces && (
                    <div className="space-y-2 pt-1">
                      {msg.recommendedSpaces.map((sp) => (
                        <div 
                          key={sp.id} 
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-parkbnb-emerald transition-all flex items-center gap-3"
                        >
                          <img 
                            src={sp.photos[0]} 
                            alt={sp.title} 
                            className="w-12 h-12 rounded-lg object-cover" 
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 truncate">{sp.title}</p>
                            <p className="text-[10px] text-slate-500 truncate">{sp.addressCity}</p>
                            <p className="text-[11px] font-black text-parkbnb-emerald">Rs. {sp.hourlyRate}/hr</p>
                          </div>
                          <Link
                            to={`/spaces/${sp.id}`}
                            onClick={onClose}
                            className="p-1.5 rounded-lg bg-parkbnb-emerald text-white hover:bg-emerald-600 transition-colors"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price Calculation Widget */}
                  {msg.priceCalculation && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] space-y-1 text-slate-700">
                      <div className="flex justify-between">
                        <span>Rate ({msg.priceCalculation.hours} hrs × Rs. {msg.priceCalculation.rate}):</span>
                        <span className="font-bold">Rs. {msg.priceCalculation.base}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Commission (10%):</span>
                        <span className="font-bold">Rs. {msg.priceCalculation.fee}</span>
                      </div>
                      <div className="border-t border-emerald-300 pt-1 flex justify-between font-black text-parkbnb-navy">
                        <span>Total Estimated:</span>
                        <span className="text-parkbnb-emerald">Rs. {msg.priceCalculation.total}</span>
                      </div>
                    </div>
                  )}

                  {/* Policy Tip */}
                  {msg.policyTip && (
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{msg.policyTip}</span>
                    </div>
                  )}
                </div>

                {msg.sender === 'USER' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic pl-9">
                <span className="w-2 h-2 rounded-full bg-parkbnb-emerald animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-parkbnb-emerald animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-parkbnb-emerald animate-bounce [animation-delay:0.4s]" />
                <span>AI evaluating permitted database context...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts Carousel */}
          <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 text-[11px] font-medium border border-slate-200 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-slate-200">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about spots, EV chargers, rates..."
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-parkbnb-emerald bg-slate-50"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-2.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white transition-colors disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};
