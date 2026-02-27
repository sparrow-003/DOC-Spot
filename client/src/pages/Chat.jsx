import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, Phone, Video, Paperclip } from 'lucide-react';
import { mockDb } from '../services/mockDb';

export const ChatPage = ({ user }) => {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [appointment, setAppointment] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        loadChatData();
    }, [appointmentId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadChatData = async () => {
        try {
            const appt = await mockDb.getAppointmentById(appointmentId);
            setAppointment(appt);

            const chatMessages = await mockDb.getMessages(appointmentId);
            setMessages(chatMessages);
        } catch (error) {
            console.error('Error loading chat:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const newMessage = {
            id: Date.now().toString(),
            appointmentId,
            senderId: user.id,
            senderName: user.name,
            text: input,
            timestamp: Date.now(),
            isAi: false
        };

        try {
            await mockDb.sendMessage(newMessage);
            setMessages(prev => [...prev, newMessage]);
            setInput('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const otherParticipant = appointment
        ? user.id === appointment.patientId
            ? { name: appointment.doctorName, avatar: appointment.doctorAvatar }
            : { name: appointment.patientName, avatar: '/default-avatar.png' }
        : null;

    return (
        <div className="h-full flex flex-col bg-white dark:bg-slate-900">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        {otherParticipant && (
                            <>
                                <img
                                    src={otherParticipant.avatar || '/default-avatar.png'}
                                    alt={otherParticipant.name}
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                                <div>
                                    <h2 className="font-bold text-slate-900 dark:text-white">
                                        {otherParticipant.name}
                                    </h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {appointment?.type} Consultation
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <Phone className="w-5 h-5" />
                        </button>
                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <Video className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[70%] p-3 rounded-2xl ${msg.senderId === user.id
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                                }`}
                        >
                            {msg.senderId !== user.id && (
                                <p className="text-xs font-semibold mb-1 opacity-70">{msg.senderName}</p>
                            )}
                            <p className="text-sm">{msg.text}</p>
                            <p className={`text-xs mt-1 ${msg.senderId === user.id ? 'text-white/70' : 'text-slate-500'}`}>
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4">
                <div className="flex gap-2 items-center">
                    <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <Paperclip className="w-5 h-5 text-slate-500" />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="bg-emerald-500 text-white p-3 rounded-full hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
