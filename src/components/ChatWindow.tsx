import React, { useState, useEffect, useRef } from 'react';
import { Search, Send } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const ChatWindow: React.FC = () => {
  const users = useAppStore((state) => state.users);
  const currentUser = useAppStore((state) => state.currentUser);
  const messages = useAppStore((state) => state.messages);
  const activeChatUserId = useAppStore((state) => state.activeChatUserId);
  const setActiveChatUserId = useAppStore((state) => state.setActiveChatUserId);
  const isPeerTyping = useAppStore((state) => state.isPeerTyping);
  const initSocket = useAppStore((state) => state.initSocket);
  const sendSocketMessage = useAppStore((state) => state.sendSocketMessage);
  const emitTyping = useAppStore((state) => state.emitTyping);
  const setScreen = useAppStore((state) => state.setScreen);

  const [inputText, setInputText] = useState('');
  const [searchChat, setSearchChat] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Socket.io on mount
  useEffect(() => {
    initSocket();
  }, [initSocket]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPeerTyping]);

  const activePartner = users.find((u) => u.id === activeChatUserId) || users[1];

  const currentUserId = currentUser?.id || '';

  // Filter messages for current 1-on-1 thread
  const threadMessages = messages.filter(
    (m) =>
      (m.senderId === currentUserId && m.receiverId === activeChatUserId) ||
      (m.senderId === activeChatUserId && m.receiverId === currentUserId)
  );

  // Handle typing debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    emitTyping(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      emitTyping(false);
    }, 1500);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendSocketMessage(inputText);
    setInputText('');
    emitTyping(false);
  };

  const partnerList = users.filter((u) => u.id !== currentUserId && u.role === 'ALUMNI');

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs h-[75vh] flex flex-col md:grid md:grid-cols-12 animate-fadeIn">
      {/* ──────────────── Left Sidebar: Chats List ──────────────── */}
      <div className="md:col-span-4 border-r border-slate-200 flex flex-col h-full bg-white">
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchChat}
              onChange={(e) => setSearchChat(e.target.value)}
              placeholder="Search chats..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-lg text-xs border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {partnerList
            .filter((p) => p.name.toLowerCase().includes(searchChat.toLowerCase()))
            .map((partner) => {
              const isActive = partner.id === activeChatUserId;
              const lastMsg = [...messages]
                .reverse()
                .find(
                  (m) =>
                    (m.senderId === partner.id && m.receiverId === currentUserId) ||
                    (m.senderId === currentUserId && m.receiverId === partner.id)
                );

              return (
                <div
                  key={partner.id}
                  onClick={() => setActiveChatUserId(partner.id)}
                  className={`p-4 flex items-center gap-3 cursor-pointer transition-colors ${
                    isActive ? 'bg-blue-50/80 border-l-4 border-blue-600' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={partner.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80'}
                      alt={partner.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white"></span>
                  </div>

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <strong className="text-xs text-slate-900 truncate">{partner.name}</strong>
                      <span className="text-[10px] text-slate-400">Oct 24</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {partner.id === activeChatUserId && isPeerTyping ? (
                        <span className="text-blue-600 font-semibold italic">Typing...</span>
                      ) : (
                        lastMsg?.content || 'Click to start conversation'
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* ──────────────── Right Panel: Active Chat Thread ──────────────── */}
      <div className="md:col-span-8 flex flex-col h-full bg-slate-50/50">
        {/* Top Header */}
        <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={activePartner.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80'}
              alt={activePartner.name}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200"
            />
            <div>
              <h3 className="font-bold text-sm text-slate-900">{activePartner.name}</h3>
              <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Online
              </p>
            </div>
          </div>

          <button
            onClick={() => setScreen('bookings')}
            className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
          >
            View Bookings
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {threadMessages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[70%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-[#1a365d] text-white rounded-br-xs'
                      : 'bg-indigo-100/70 text-slate-900 rounded-bl-xs'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 px-1">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            );
          })}

          {/* Typing Bubble */}
          {isPeerTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-500 italic">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce"></span>
              <span
                className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce"
                style={{ animationDelay: '0.2s' }}
              ></span>
              <span
                className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce"
                style={{ animationDelay: '0.4s' }}
              ></span>
              <span>{activePartner.name} is typing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Box */}
        <div className="p-4 bg-white border-top border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Write a message to ${activePartner.name}...`}
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
          />
          <button
            onClick={handleSend}
            className="px-4 py-2.5 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
