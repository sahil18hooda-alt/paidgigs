"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useSearchParams } from 'next/navigation';
import { Send, User } from 'lucide-react';

function MessagesContent() {
    const { user } = useAuth();
    const { socket } = useSocket();
    const searchParams = useSearchParams();
    const initialUserId = searchParams.get('userId');

    const [conversations, setConversations] = useState([]);
    const [currentChat, setCurrentChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [arrivalMessage, setArrivalMessage] = useState(null);
    const scrollRef = useRef();

    useEffect(() => {
        if (socket) {
            socket.on("getMessage", (data) => {
                setArrivalMessage({
                    sender: data.senderId,
                    content: data.text,
                    timestamp: Date.now(),
                });
            });
        }
    }, [socket]);

    useEffect(() => {
        if (arrivalMessage && currentChat?.user._id === arrivalMessage.sender) {
            setMessages((prev) => [...prev, arrivalMessage]);
        }
    }, [arrivalMessage, currentChat]);

    useEffect(() => {
        if (user) {
            fetchConversations();
        }
    }, [user]);

    useEffect(() => {
        if (initialUserId && conversations.length > 0) {
            const existingConv = conversations.find(c => c.user._id === initialUserId);
            if (existingConv) {
                setCurrentChat(existingConv);
            } else {
                // Fetch user details if not in existing conversations (simplified for MVP)
                // For now, we might need to rely on the user initiating a message to create a conversation
                // Or fetch the user details separately.
                // Let's just fetch the user details if we have the ID
                fetchUserDetails(initialUserId);
            }
        }
    }, [initialUserId, conversations]);

    const fetchUserDetails = async (userId) => {
        try {
            // We don't have a direct endpoint for user details by ID in the plan, but we can use the gig detail or add one.
            // For MVP, let's assume we can get it or just start a chat with limited info until first message.
            // Actually, let's just create a temporary chat object
            setCurrentChat({ user: { _id: userId, name: 'New Chat' } });
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        if (currentChat) {
            fetchMessages();
        }
    }, [currentChat]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchConversations = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/messages/conversations', {
                headers: { 'x-auth-token': token }
            });
            const data = await res.json();
            setConversations(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/messages/${currentChat.user._id}`, {
                headers: { 'x-auth-token': token }
            });
            const data = await res.json();
            setMessages(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const message = {
            sender: user._id,
            content: newMessage,
            receiverId: currentChat.user._id,
            gigId: currentChat.gigId // Optional if we track it
        };

        // Send to socket
        socket.emit("sendMessage", {
            senderId: user._id,
            receiverId: currentChat.user._id,
            text: newMessage,
        });

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(message)
            });
            const data = await res.json();
            setMessages([...messages, data]);
            setNewMessage("");
        } catch (err) {
            console.error(err);
        }
    };

    if (!user) return <div className="p-8 text-center">Please login to view messages.</div>;

    return (
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 h-[calc(100vh-64px)]">
            <div className="flex h-full bg-white rounded-lg shadow overflow-hidden">
                {/* Sidebar */}
                <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                        <h2 className="text-lg font-medium text-gray-900">Messages</h2>
                    </div>
                    <ul className="divide-y divide-gray-200">
                        {conversations.map((conv, index) => (
                            <li
                                key={index}
                                className={`p-4 hover:bg-gray-50 cursor-pointer ${currentChat?.user._id === conv.user._id ? 'bg-blue-50' : ''}`}
                                onClick={() => setCurrentChat(conv)}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        <User className="h-10 w-10 rounded-full bg-gray-200 p-2 text-gray-500" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {conv.user.name}
                                        </p>
                                        <p className="text-sm text-gray-500 truncate">
                                            {conv.lastMessage}
                                        </p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Chat Window */}
                <div className="flex-1 flex flex-col">
                    {currentChat ? (
                        <>
                            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <User className="h-8 w-8 rounded-full bg-gray-200 p-1 text-gray-500" />
                                    <span className="text-lg font-medium text-gray-900">{currentChat.user.name}</span>
                                </div>
                            </div>

                            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50">
                                {messages.map((msg, index) => (
                                    <div
                                        key={index}
                                        ref={scrollRef}
                                        className={`flex ${msg.sender._id === user._id || msg.sender === user._id ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.sender._id === user._id || msg.sender === user._id
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-900 shadow'
                                            }`}>
                                            <p className="text-sm">{msg.content}</p>
                                            <span className={`text-xs block mt-1 ${msg.sender._id === user._id || msg.sender === user._id ? 'text-blue-200' : 'text-gray-500'
                                                }`}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 border-t border-gray-200 bg-white">
                                <form onSubmit={handleSubmit} className="flex space-x-3">
                                    <input
                                        type="text"
                                        className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-500">
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Messages() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <MessagesContent />
        </Suspense>
    );
}
