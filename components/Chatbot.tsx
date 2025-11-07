
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';

interface ChatbotProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const Chatbot: React.FC<ChatbotProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 h-full flex flex-col max-h-[70vh] lg:max-h-full">
      <h2 className="text-2xl font-bold mb-4 text-slate-700 text-center">Ask a Question!</h2>
      <div className="flex-grow bg-white rounded-lg p-4 overflow-y-auto mb-4 border border-slate-200">
        {messages.map((msg, index) => (
          <div key={msg.id} className={`flex my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-2xl py-2 px-4 max-w-xs md:max-w-md ${msg.sender === 'user' ? 'bg-violet-500 text-white rounded-br-none' : 'bg-slate-200 text-slate-800 rounded-bl-none'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start my-2">
             <div className="rounded-2xl py-2 px-4 max-w-xs md:max-w-md bg-slate-200 text-slate-800 rounded-bl-none">
              <div className="flex items-center space-x-2">
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition"
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading} className="bg-violet-600 text-white font-bold p-3 rounded-lg hover:bg-violet-700 disabled:bg-slate-400 transition">
          Send
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
