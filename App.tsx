
import React, { useState, useCallback, useRef } from 'react';
import { generateColoringBook } from './services/geminiService';
import Loader from './components/Loader';
import Chatbot from './components/Chatbot';
import type { Chat } from '@google/genai';
import { sendMessageToBot, startChat } from './services/geminiService';
import type { ChatMessage } from './types';
// @ts-ignore
const { jsPDF } = window.jspdf;


const App: React.FC = () => {
  const [theme, setTheme] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 1, text: "Hello! Ask me anything or tell me about the coloring book you want to create!", sender: 'bot' }
  ]);
  const [isBotLoading, setIsBotLoading] = useState<boolean>(false);
  const chatInstanceRef = useRef<Chat | null>(null);


  const handleProgress = (message: string) => {
    setProgressMessage(message);
  };

  const handleGenerate = useCallback(async () => {
    if (!theme || !name) {
      setError('Please provide both a theme and a name.');
      return;
    }
    setIsLoading(true);
    setImages([]);
    setError(null);
    setProgressMessage('Kicking off the magic...');
    
    try {
      const generatedImages = await generateColoringBook(theme, name, handleProgress);
      setImages(generatedImages);
    } catch (e) {
      console.error(e);
      setError('Sorry, something went wrong while creating the images. Please try again.');
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  }, [theme, name]);
  
  const handleDownloadPdf = useCallback(() => {
    if (images.length === 0) return;
    
    const doc = new jsPDF('p', 'pt', 'a4');
    const a4Width = 595.28;
    const a4Height = 841.89;
    const margin = 40;
    const imgPrintWidth = a4Width - margin * 2;
    
    images.forEach((base64Img, index) => {
        if (index > 0) {
            doc.addPage();
        }
        
        const img = new Image();
        img.src = `data:image/png;base64,${base64Img}`;
        
        const aspectRatio = img.height / img.width;
        let imgPrintHeight = imgPrintWidth * aspectRatio;

        let yPos = margin;
        if(imgPrintHeight < a4Height - margin * 2) {
           yPos = (a4Height - imgPrintHeight) / 2;
        } else {
           imgPrintHeight = a4Height - margin * 2;
        }

        doc.addImage(`data:image/png;base64,${base64Img}`, 'PNG', margin, yPos, imgPrintWidth, imgPrintHeight);
    });

    doc.save(`${name.trim() || 'My'}-Coloring-Book.pdf`);
  }, [images, name]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chatInstanceRef.current) {
        chatInstanceRef.current = startChat();
    }

    setChatMessages(prev => [...prev, { id: Date.now(), text: message, sender: 'user' }]);
    setIsBotLoading(true);

    try {
        const botResponse = await sendMessageToBot(chatInstanceRef.current, message);
        setChatMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
    } catch (e) {
        console.error(e);
        setChatMessages(prev => [...prev, { id: Date.now() + 1, text: "Oops! I had a little trouble thinking. Please try again.", sender: 'bot' }]);
    } finally {
        setIsBotLoading(false);
    }
  }, []);

  return (
    <div className="bg-slate-900 min-h-screen p-4 sm:p-6 lg:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-violet-600">AI Coloring Book Factory</h1>
          <p className="mt-2 text-lg text-slate-500">Create, Chat, and Color Your Imagination!</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h2 className="text-2xl font-bold mb-4 text-slate-700">1. Create Your Book</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="theme" className="block text-sm font-bold text-slate-600 mb-1">Theme</label>
                <input
                  id="theme"
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="e.g., Space Dinosaurs, Magical Forest"
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-slate-600 mb-1">Child's Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Lily, Tom"
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition"
                  disabled={isLoading}
                />
              </div>
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-violet-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-violet-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-transform transform hover:scale-105 flex items-center justify-center"
              >
                {isLoading ? <Loader /> : 'Generate My Coloring Book'}
              </button>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>

            {isLoading && (
              <div className="mt-6 text-center">
                <p className="text-violet-600 font-semibold animate-pulse">{progressMessage}</p>
              </div>
            )}
            
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4 text-slate-700">2. Preview & Download</h2>
               {images.length > 0 && !isLoading && (
                 <button
                   onClick={handleDownloadPdf}
                   className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition-transform transform hover:scale-105 mb-4"
                 >
                   Download as PDF
                 </button>
               )}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {images.map((imgSrc, index) => (
                  <div key={index} className="border-2 border-slate-200 rounded-lg p-2 bg-white shadow-sm">
                    <img src={`data:image/png;base64,${imgSrc}`} alt={`Coloring page ${index}`} className="w-full h-auto rounded-md" />
                    <p className="text-center text-xs mt-2 font-semibold text-slate-500">{index === 0 ? 'Cover Page' : `Page ${index}`}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
          <div className="lg:col-span-2">
            <Chatbot messages={chatMessages} onSendMessage={handleSendMessage} isLoading={isBotLoading} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
