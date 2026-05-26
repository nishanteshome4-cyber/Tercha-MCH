import React, { useState, useRef, useEffect } from 'react';
import { MotherProfile, Language } from '../types';
import { Send, Sparkles, MessageSquare, HeartPulse, UserCheck, PhoneCall, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AdvisorPanelProps {
  language: Language;
  profile: MotherProfile;
}

const quickQuestions = [
  {
    am: 'በእርግዝና ወቅት ምን አይነት ምግቦችን መመገብ አለብኝ?',
    en: 'What nutrition plan should I follow during pregnancy?',
    topic: 'nutrition'
  },
  {
    am: 'በእርግዝና ወቅት አስጊ ወሳኝ ምልክቶች ምንድን ናቸው?',
    en: 'What are the main danger signs during pregnancy?',
    topic: 'danger'
  },
  {
    am: 'የመጀመሪያው የቅድመ ወልድ ክትትል (ANC) መቼ መጀመር አለበት?',
    en: 'When should I start my first Antenatal Care (ANC) visit?',
    topic: 'anc'
  },
  {
    am: 'ልጄ ከተወለደ በኋላ ምን ክትባቶችን በየቀኑ ማግኘት አለበት?',
    en: 'What basic immunizations does my baby need after birth?',
    topic: 'vaccine'
  }
];

export default function AdvisorPanel({ language, profile }: AdvisorPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome message
  useEffect(() => {
    const welcomeAm = `እንኳን በደህና መጡ! እኔ **ጤና ረዳት ወይዘሮ አስቴር** እባላለሁ። በደቡብ ምዕራብ ኢትዮጵያ ህዝቦች ክልል የዳውሮ ዞን የታርጫ ከተማ አስተዳደር የእናቶችና ህጻናት ጤና ረዳት AI ነኝ። 

ስለ እርግዝና፣ የቅድመ/ድህረ ወልድ (ANC/PNC) ክትትል፣ የተመጣጠነ ምግብ ወይም ስለ ልጅዎ የክትባት መርሐግብር ማንኛውንም ጥያቄ ይጠይቁኝ። በታርጫ ከተማ ለሚገኙ የጤና ተቋማትም አቅጣጫዎችን እጠቁማችኋለሁ።`;
    
    const welcomeEn = `Welcome to your Maternal assistant! I am **Advisor Sister Aster**, your personal AI companion representating Tercha City Administration MCH Program.

Ask me any questions regarding pregnancy, clinical checks (ANC/PNC), nutrition guides, pediatric immunizations, or finding clinics in Tercha.`;

    setMessages([
      {
        role: 'assistant',
        content: language === 'am' ? welcomeAm : welcomeEn
      }
    ]);
  }, [language]);

  // Handle scrolling to bottom of conversations
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const newMsgs: ChatMessage[] = [...messages, { role: 'user', content: textToSend }];
    setMessages(newMsgs);
    setInputValue('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: newMsgs,
          context: {
            motherName: profile.name || 'Anonymous',
            lmp: profile.lmp || 'Not entered',
            hasDelivered: profile.hasDelivered,
            deliveryDate: profile.deliveryDate || 'N/A'
          }
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an error');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (e) {
      console.error(e);
      // Helpful medical fallback simulation if API is offline
      const fallbackAm = `ይቅርታ አድርጉልኝ የኔ እናት፣ የታርጫ ጤና ኔትወርክ አሁን ላይ መጠነኛ ስራ የበዛበት ይመስላል። ነገር ግን የሚያስቡት ነገር ካለ ለማገዝ ጥረት አደርጋለሁ፡
      
- **የቅድመ ወልድ (ANC):** እርግዝና እንደተሰማዎት በመጀመሪያዎቹ ሦስት ወራት ውስጥ ክትትል ይጀምሩ።
- **አስጊ ምልክቶች:** ከፍተኛ ራስ ምታት፣ የእጅ/ፊት እብጠት፣ ወይም የደም መፍሰስ ካዩ ወዲያውኑ ወደ ሆስፒታል ይሂዱ።
- **የሕፃናት ክትባት:** ልጆችን ከገዳይ በሽታዎች ለመከላከል ሙሉ ክትባቶችን በወቅቱ ያጠናቅቁ።`;
      
      const fallbackEn = `Sorry, our health network is temporarily busy. Here is a basic security reminder:
      
- **ANC:** Start Antenatal Care checks as soon as you miss a period, within the first trimester.
- **Danger signs:** Severe headache, vaginal bleeding/excessive discharge, or swollen face/hands should be reported immediately.
- **Immunization:** Complete your child's basic vaccine course within the first 12 months after birth.`;

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: language === 'am' ? fallbackAm : fallbackEn 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col h-[650px]" id="advisor-panel">
      {/* Header Info */}
      <div className="p-5 border-b-4 border-slate-100 bg-[#E0F2F1] rounded-t-[2.25rem] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#14B8A6] flex items-center justify-center text-white border-2 border-slate-950 shadow-sm">
            <HeartPulse size={22} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-slate-900 text-sm">
                {language === 'am' ? 'ባለሙያ አስቴር AI | Sister Aster' : 'HEW Companion Aster'}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 block animate-ping"></span>
            </div>
            <p className="text-[10px] text-teal-850 tracking-wider uppercase font-black">
              {language === 'am'
                ? 'የታርጫ ከተማ የእናቶችና ህጻናት ጤና ረዳት'
                : 'MCH Health extension Worker (HEW)'}
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-black text-amber-950 bg-amber-50 px-3 py-1.5 rounded-xl border border-[#FBBF24]">
          <Sparkles size={14} className="text-[#FBBF24]" />
          <span>{language === 'am' ? 'በGemini የተጎላበተ' : 'Gemini AI Advisor'}</span>
        </div>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FCFBF4]">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div 
              key={idx}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm font-semibold leading-relaxed ${
                  isUser 
                    ? 'bg-slate-900 border-2 border-black text-white rounded-br-none shadow-[2px_2px_0px_0px_rgba(45,212,191,1)]' 
                    : 'bg-white border-2 border-slate-200 text-slate-800 rounded-bl-none shadow-[2px_2px_0px_0px_rgba(167,139,250,1)]'
                }`}
              >
                {/* Parse simple markdown lines */}
                <div className="space-y-1.5 whitespace-pre-wrap">
                  {msg.content.split('\n').map((line, lIdx) => {
                    // Check bold **
                    const isBold = line.startsWith('**') || line.includes('**');
                    if (isBold) {
                      const cleanLine = line.replaceAll('**', '');
                      return (
                        <p key={lIdx} className="font-black text-slate-900 leading-normal">
                          {cleanLine}
                        </p>
                      );
                    }
                    if (line.trim().startsWith('-')) {
                      return (
                        <div key={lIdx} className="flex gap-2 pl-2 items-start text-xs font-semibold">
                          <span className="text-teal-600 font-black">•</span>
                          <span>{line.replace(/^- /, '')}</span>
                        </div>
                      );
                    }
                    return <p key={lIdx}>{line}</p>;
                  })}
                </div>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border-2 border-slate-200 rounded-2xl rounded-bl-none p-3.5 shadow-sm flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold">{language === 'am' ? 'አስቴር AI እየጻፈች ነው...' : 'Sister Aster is typing...'}</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-650 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-teal-650 animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-teal-650 animate-bounce delay-200"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggested Quick Queries */}
      {messages.length < 3 && (
        <div className="p-4 bg-white border-t-2 border-slate-100 space-y-2">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider px-1">
            {language === 'am' ? 'ቀድመው የተመረጡ ጥያቄዎች (በቀላሉ ጠይቁኝ)' : 'Suggested Questions'}
          </span>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, qIdx) => (
              <button
                key={qIdx}
                onClick={() => handleSendMessage(language === 'am' ? q.am : q.en)}
                className="text-left text-xs bg-slate-50 hover:bg-teal-50 hover:text-teal-800 transition-all font-black py-2 px-3.5 rounded-full border-2 border-slate-200 hover:border-black"
              >
                {language === 'am' ? q.am : q.en}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input */}
      <div className="p-4 border-t-4 border-slate-100 bg-white rounded-b-[2.25rem]">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
          className="flex gap-3"
        >
          <input 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={language === 'am' ? 'ጥንቅቅ ያለ ጥያቄዎን እዚህ ይመስርቱ...' : 'Ask pregnancy or child vaccine safety concerns...'}
            className="flex-1 px-4 py-3 rounded-xl border-2 border-black bg-white text-slate-850 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:border-transparent placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="bg-[#7C3AED] hover:bg-indigo-800 border-b-4 border-black text-white font-black py-3 px-5 rounded-xl transition-all disabled:opacity-40 flex items-center justify-center shadow-sm"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
