import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

export default function ChatPage() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const activePeerId = searchParams.get('peerId');

    const [conversations, setConversations] = useState([]);
    const [peer, setPeer] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);

    const loadConversations = async () => {
        try {
            const res = await api.get('/messages');
            setConversations(res.data.conversations || []);
        } catch {
            // ignore
        }
    };

    const loadThread = async (peerId) => {
        if (!peerId) return;
        try {
            const res = await api.get(`/messages/${peerId}`);
            setPeer(res.data.peer);
            setMessages(res.data.messages || []);
        } catch {
            toast.error('Unable to open conversation.');
        }
    };

    useEffect(() => {
        loadConversations();
    }, []);

    useEffect(() => {
        if (activePeerId) loadThread(activePeerId);
        else {
            setPeer(null);
            setMessages([]);
        }
    }, [activePeerId]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!text.trim() || !activePeerId) return;
        setSending(true);
        try {
            const res = await api.post('/messages', { receiverId: activePeerId, text: text.trim() });
            setMessages((prev) => [...prev, res.data.message]);
            setText('');
            loadConversations();
        } catch {
            toast.error('Failed to send message.');
        } finally {
            setSending(false);
        }
    };

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-6 pb-8 rounded-b-[2rem] shadow-purple">
                <h1 className="text-xl font-extrabold">Messages</h1>
                <p className="text-xs text-white/80 mt-0.5">Direct chat with workers and customers</p>
            </div>

            <div className="px-4 py-4">
                <div className="bg-white rounded-3xl shadow-card border border-[#EDEBFF] overflow-hidden min-h-[65vh] grid md:grid-cols-3">
                    <div className={`border-r border-[#EDEBFF] ${activePeerId ? 'hidden md:block' : 'block'}`}>
                        <div className="p-4 border-b border-[#EDEBFF]">
                            <h2 className="text-sm font-extrabold text-[#171638]">Conversations</h2>
                        </div>
                        {conversations.length === 0 ? (
                            <div className="p-6 text-center text-xs text-[#77758F]">
                                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-[#7048F5]/50" />
                                No conversations yet. Open any worker profile and tap Chat to start!
                            </div>
                        ) : (
                            <div className="divide-y divide-[#F7F7FF]">
                                {conversations.map((c) => (
                                    <button
                                        key={c.peer._id}
                                        type="button"
                                        onClick={() => setSearchParams({ peerId: c.peer._id })}
                                        className={`w-full p-3.5 flex items-center gap-3 text-left hover:bg-[#F7F7FF] transition-colors ${activePeerId === c.peer._id ? 'bg-[#EDEBFF]/60' : ''
                                            }`}
                                    >
                                        <img src={c.peer.profileImage} alt={c.peer.name} className="w-11 h-11 rounded-2xl object-cover border border-[#EDEBFF]" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-[#171638] truncate">{c.peer.name}</p>
                                            <p className="text-xs text-[#77758F] truncate">{c.lastMessage}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className={`md:col-span-2 flex flex-col ${!activePeerId ? 'hidden md:flex' : 'flex'}`}>
                        {!activePeerId ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#77758F]">
                                <MessageSquare className="w-10 h-10 text-[#5125E8]/40 mb-2" />
                                <p className="text-sm font-bold text-[#171638]">Select a conversation</p>
                                <p className="text-xs mt-1">Choose a chat on the left or tap Chat on a worker profile.</p>
                            </div>
                        ) : (
                            <>
                                <div className="p-3.5 border-b border-[#EDEBFF] flex items-center gap-3">
                                    <button type="button" onClick={() => setSearchParams({})} className="md:hidden p-1.5 rounded-xl bg-[#EDEBFF] text-[#5125E8]">
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>
                                    {peer && (
                                        <>
                                            <img src={peer.profileImage} alt={peer.name} className="w-10 h-10 rounded-xl object-cover" />
                                            <div>
                                                <p className="text-sm font-extrabold text-[#171638]">{peer.name}</p>
                                                <p className="text-[11px] uppercase font-bold text-[#7048F5]">{peer.role}</p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-[48vh] bg-[#F7F7FF]/50">
                                    {messages.length === 0 ? (
                                        <p className="text-center text-xs text-[#77758F] py-8">Say hello to start coordinating your service!</p>
                                    ) : (
                                        messages.map((m) => {
                                            const isMine = String(m.senderId) === String(user?._id);
                                            return (
                                                <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                                    <div
                                                        className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm ${isMine ? 'purple-gradient text-white rounded-br-sm' : 'bg-white text-[#171638] border border-[#EDEBFF] rounded-bl-sm'
                                                            }`}
                                                    >
                                                        <p>{m.text}</p>
                                                        <span className={`text-[10px] mt-1 block ${isMine ? 'text-white/75' : 'text-[#77758F]'}`}>
                                                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <form onSubmit={handleSend} className="p-3 border-t border-[#EDEBFF] flex gap-2 bg-white">
                                    <input
                                        type="text"
                                        value={text}
                                        onChange={(e) => setText(e.target.value)}
                                        placeholder="Type a message..."
                                        className="flex-1 px-4 py-2.5 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF] text-sm focus:outline-none focus:border-[#5125E8]"
                                    />
                                    <button type="submit" disabled={sending || !text.trim()} className="px-4 py-2.5 rounded-2xl purple-gradient text-white font-bold flex items-center gap-1.5 disabled:opacity-50">
                                        <Send className="w-4 h-4" />
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

