'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [model, setModel] = useState<'2.5' | '3.0'>('2.5');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          currentImage: currentImage,
          model: model,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Error: ${data.error}`,
        }]);
      } else {
        setCurrentImage(data.imageUrl);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.message,
          imageUrl: data.imageUrl,
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Failed to generate image. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentImage(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ height: '90vh' }}>
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">AI Image Generator</h1>
              <p className="text-purple-100 mt-1">Chat to create and modify images</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setModel('2.5')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    model === '2.5'
                      ? 'bg-white text-purple-600'
                      : 'bg-purple-500 text-white hover:bg-purple-400'
                  }`}
                >
                  Gemini 2.5
                </button>
                <button
                  onClick={() => setModel('3.0')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    model === '3.0'
                      ? 'bg-white text-purple-600'
                      : 'bg-purple-500 text-white hover:bg-purple-400'
                  }`}
                >
                  Gemini 3.0
                </button>
              </div>
              <button
                onClick={resetChat}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-400 rounded-lg font-semibold transition-all"
              >
                New Chat
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide bg-gray-50">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-20">
              <div className="text-6xl mb-4">🎨</div>
              <h2 className="text-2xl font-bold mb-2">Start Creating!</h2>
              <p className="text-lg">Describe an image you'd like to generate</p>
              <p className="mt-4 text-sm">Examples:</p>
              <div className="mt-2 space-y-1 text-sm">
                <p>"A futuristic cityscape at sunset"</p>
                <p>"A cute robot playing with a cat"</p>
                <p>"Make the sky more orange"</p>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl rounded-2xl p-4 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                    : 'bg-white shadow-md text-gray-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.imageUrl && (
                  <div className="mt-4">
                    <img
                      src={message.imageUrl}
                      alt="Generated"
                      className="rounded-lg max-w-full h-auto shadow-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl p-4 shadow-md">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-purple-600 rounded-full animate-bounce"></div>
                  <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce delay-100"></div>
                  <div className="w-3 h-3 bg-purple-600 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your image or ask for changes..."
              className="flex-1 px-6 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-purple-600 text-lg"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg"
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
