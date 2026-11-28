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
  HelpCircle,
  Star,
  CheckCircle2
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
      text: 'Assalam-o-Alaikum! 👋 Main Parkbnb ka Friendly Parking Assistant hoon. Aap kisi bhi shehar ya specific jagah (Lahore, Karachi, Islamabad, MM Alam Road, Clifton, etc.) ke baray mein poochein, main foran available spaces aur unka rate bata doonga!',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const getSmartResponse = (query: string): { reply: string; spaces: ParkingSpace[] } => {
    const q = query.toLowerCase().trim();

    if (q.includes('lahore') || q.includes('gulberg') || q.includes('mm alam') || q.includes('dha phase 5') || q.includes('lhr')) {
      const matched = MOCK_SPACES.filter(s => s.addressCity.toLowerCase().includes('lahore'));
      return {
        reply: "Ji bilkul! Lahore MM Alam Road (Gulberg III) aur DHA Phase 5 mein verified parking spaces available hain. In mein Level 2 EV charging aur 24/7 CCTV surveillance bhi shamil hai. Rates Rs. 180 se Rs. 250/hr hain:",
        spaces: matched.length > 0 ? matched : MOCK_SPACES.slice(0, 2),
      };
    }

    if (q.includes('karachi') || q.includes('clifton') || q.includes('shahrah') || q.includes('pechs') || q.includes('khi')) {
      const matched = MOCK_SPACES.filter(s => s.addressCity.toLowerCase().includes('karachi'));
      return {
        reply: "Ji haan! Karachi Clifton Block 4 aur Shahrah-e-Faisal Main Commercial Boulevard par private gated parking spaces available hain. Direct easy road access aur guard security moujood hai:",
        spaces: matched.length > 0 ? matched : MOCK_SPACES.slice(2, 4),
      };
    }

    if (q.includes('islamabad') || q.includes('blue area') || q.includes('f-7') || q.includes('centaurus') || q.includes('isb')) {
      const matched = MOCK_SPACES.filter(s => s.addressCity.toLowerCase().includes('islamabad'));
      return {
        reply: "Ji! Islamabad Blue Area aur F-7 Markaz ke qareeb premium covered stalls available hain. Yahan 100% reserved zero-overlap guarantee hai:",
        spaces: matched.length > 0 ? matched : MOCK_SPACES.slice(4, 6),
      };
    }

    if (q.includes('rawalpindi') || q.includes('saddar') || q.includes('cantt') || q.includes('pindi')) {
      const matched = MOCK_SPACES.filter(s => s.addressCity.toLowerCase().includes('rawalpindi'));
      return {
        reply: "Rawalpindi Saddar Cantt Station ke qareeb secure commercial shaded bay available hai sirf Rs. 160/hr mein:",
        spaces: matched.length > 0 ? matched : MOCK_SPACES.slice(0, 2),
      };
    }

    if (q.includes('sasti') || q.includes('cheap') || q.includes('free') || q.includes('lowest') || q.includes('kam rate')) {
      const sorted = [...MOCK_SPACES].sort((a, b) => a.hourlyRate - b.hourlyRate);
      return {
        reply: "Parkbnb par budget-friendly verified parking rates sirf Rs. 140 se Rs. 180 fi ghanta (per hour) se shuru hote hain. Sab se saste available spots ye hain:",
        spaces: sorted.slice(0, 3),
      };
    }

    if (q.includes('ev') || q.includes('charger') || q.includes('electric')) {
      const evSpaces = MOCK_SPACES.filter(s => s.features.includes('EV_CHARGING'));
      return {
        reply: "Humare paas dedicated Level 2 EV charging stations ke sath parking stalls moujood hain:",
        spaces: evSpaces,
      };
    }

    if (q.includes('kaise') || q.includes('how to book') || q.includes('procedure') || q.includes('tareeqa')) {
      return {
        reply: "Booking ka tareeqa nihayat asan hai:\n1️⃣ Apni pasandida parking space select karein.\n2️⃣ Apna arrival date aur time slot chunein.\n3️⃣ Instant booking confirm karein aur 4-digit check-in PIN hasil karein.\nArrival par PIN show karein ya gate open karein aur aasaani se park karein!",
        spaces: MOCK_SPACES.slice(0, 2),
      };
    }

    // Default intelligent search across all listings
    const words = q.split(' ');
    const generalMatch = MOCK_SPACES.filter(s => 
      words.some(w => 
        w.length > 2 && (
          s.title.toLowerCase().includes(w) ||
          s.addressCity.toLowerCase().includes(w) ||
          s.addressStreet.toLowerCase().includes(w) ||
          s.description.toLowerCase().includes(w)
        )
      )
    );

    return {
      reply: generalMatch.length > 0
        ? `Aapki request "${query}" ke mutabiq ye verified parking spaces available hain:`
        : `Main ne check kiya hai, aap kisi bhi shehar (Lahore, Karachi, Islamabad, Dubai, waghaira) mein parking dhoond sakte hain. Ye popular spaces check karein:`,
      spaces: generalMatch.length > 0 ? generalMatch : MOCK_SPACES.slice(0, 3),
    };
  };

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
      // First attempt backend AI endpoint
      const res = await api.ai.chat(userText);
      let recommendedSpaces: ParkingSpace[] | undefined = undefined;
      if (res.data?.spaces && Array.isArray(res.data.spaces) && res.data.spaces.length > 0) {
        recommendedSpaces = res.data.spaces.map(mapSpace);
      } else {
        const smart = getSmartResponse(userText);
        recommendedSpaces = smart.spaces;
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'ASSISTANT',
        text: res.reply || getSmartResponse(userText).reply,
        recommendedSpaces,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      // Friendly local instant smart matching
      const smart = getSmartResponse(userText);
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'ASSISTANT',
        text: smart.reply,
        recommendedSpaces: smart.spaces,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    'Lahore MM Alam Road',
    'Karachi Clifton',
    'Islamabad Blue Area',
    'Sasti parking kahan hai?',
    'EV charging spots',
    'Booking kaise hoti hai?',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div 
        className="absolute inset-0 bg-parkbnb-navy/50 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">
          
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-parkbnb-navy via-slate-900 to-parkbnb-navy text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm flex items-center gap-1.5 text-white">
                  Parkbnb Friendly AI Concierge
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h3>
                <p className="text-[11px] text-emerald-300 font-medium">24/7 Live Parking Finder • Urdu & English</p>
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
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/80">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-2.5 ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ASSISTANT' && (
                  <div className="w-8 h-8 rounded-xl bg-parkbnb-emerald text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2.5 ${
                  msg.sender === 'USER' 
                    ? 'bg-parkbnb-navy text-white rounded-tr-none shadow-sm' 
                    : 'bg-white text-slate-800 rounded-tl-none border border-slate-200/80 shadow-sm'
                }`}>
                  <p className="whitespace-pre-line font-medium">{msg.text}</p>

                  {/* Interactive Space Recommendations Cards */}
                  {msg.recommendedSpaces && msg.recommendedSpaces.length > 0 && (
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Available Spaces Matching Query:
                      </span>
                      {msg.recommendedSpaces.map((sp) => (
                        <div 
                          key={sp.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-parkbnb-emerald transition-colors space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-slate-900 text-xs truncate max-w-[180px]">
                              {sp.title}
                            </span>
                            <span className="text-emerald-700 font-extrabold text-xs">
                              Rs. {sp.hourlyRate}/hr
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {sp.addressCity} • {sp.spaceType}
                            </span>
                            <span className="flex items-center gap-0.5 font-bold text-amber-600">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {sp.averageRating.toFixed(1)}
                            </span>
                          </div>

                          <div className="pt-1 flex items-center gap-2">
                            <Link
                              to={`/spaces/${sp.id}`}
                              onClick={onClose}
                              className="flex-1 py-1 px-2 rounded-lg bg-parkbnb-navy hover:bg-parkbnb-emerald text-white text-[11px] font-bold text-center transition-colors flex items-center justify-center gap-1"
                            >
                              <span>View & Reserve</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {msg.sender === 'USER' && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2.5 items-center text-xs text-slate-400">
                <div className="w-8 h-8 rounded-xl bg-parkbnb-emerald text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200/80 rounded-tl-none shadow-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 text-[11px] text-slate-500 font-medium">Checking live parking availability...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="p-2.5 bg-slate-100/80 border-t border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 px-1">
              Popular Quick Questions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-medium hover:border-parkbnb-emerald hover:text-parkbnb-emerald hover:bg-emerald-50/50 transition-all shadow-xs"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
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
                placeholder="Ask in Urdu or English (e.g. Lahore MM Alam road par parking hai?)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-parkbnb-emerald focus:ring-2 focus:ring-emerald-100 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 rounded-xl bg-parkbnb-navy hover:bg-parkbnb-emerald text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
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
