import { useState, useRef, useEffect } from "react";
import { useListGeminiConversations, useCreateGeminiConversation, useListGeminiMessages } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Assistant() {
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useListGeminiConversations();
  const createConv = useCreateGeminiConversation();
  const { data: messages, refetch: refetchMessages } = useListGeminiMessages(activeConvId!, {
    query: { enabled: !!activeConvId }
  });

  useEffect(() => {
    if (conversations?.length && !activeConvId) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    
    let convId = activeConvId;
    if (!convId) {
      const newConv = await createConv.mutateAsync({ data: { title: "New Conversation" } });
      convId = newConv.id;
      setActiveConvId(newConv.id);
    }

    const userMsg = input;
    setInput("");
    setIsStreaming(true);
    setStreamingText("");
    
    // Optimistic UI update could go here
    
    try {
      const response = await fetch(`/api/gemini/conversations/${convId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMsg })
      });
      
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamingText(prev => prev + data.content);
              }
              if (data.done) {
                refetchMessages();
              }
            } catch {}
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
    }
  };

  return (
    <div className="flex h-[calc(100dvh-64px)] w-full relative">
      <div className="flex-1 flex flex-col pt-4 px-4 pb-20 md:pb-4 max-w-4xl mx-auto w-full">
        
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center shadow-[0_0_20px_rgba(0,229,255,0.4)]">
            <Bot className="w-7 h-7 text-black" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Shopping Copilot</h1>
            <p className="text-cyan-400 text-sm">Powered by Gemini AI</p>
          </div>
        </div>

        <ScrollArea className="flex-1 glass-panel rounded-3xl p-4 md:p-6 mb-4 relative" ref={scrollRef}>
          {!messages?.length && !isStreaming ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 p-8">
              <Sparkles className="w-12 h-12 text-cyan-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">How can I help you shop today?</h3>
              <p className="text-gray-400 max-w-sm">Ask me for recipe ideas, dietary substitutions, finding items in the store, or planning a mission.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {messages?.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id || i} 
                  className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role !== 'user' && (
                    <div className="w-8 h-8 shrink-0 rounded-full bg-cyan-950 flex items-center justify-center border border-cyan-500/30">
                      <Bot className="w-4 h-4 text-cyan-400" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    msg.role === 'user' 
                      ? 'bg-violet-600/30 border border-violet-500/30 text-white rounded-tr-sm' 
                      : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-sm prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50'
                  }`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              
              {isStreaming && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 justify-start">
                  <div className="w-8 h-8 shrink-0 rounded-full bg-cyan-950 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_10px_rgba(0,229,255,0.3)]">
                    <Bot className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="max-w-[80%] rounded-2xl p-4 bg-white/5 border border-cyan-500/20 text-gray-200 rounded-tl-sm shadow-[0_0_15px_rgba(0,229,255,0.05)]">
                    {streamingText || <span className="animate-pulse">Thinking...</span>}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="relative z-10 glass-panel rounded-full p-2 flex items-center border-cyan-500/30 shadow-[0_0_30px_rgba(0,229,255,0.1)]">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..." 
            className="flex-1 bg-transparent border-none focus-visible:ring-0 text-white placeholder:text-gray-500 h-12 px-4"
            disabled={isStreaming}
          />
          <Button 
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            size="icon"
            className="rounded-full w-12 h-12 bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all shrink-0"
          >
            <Send className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
