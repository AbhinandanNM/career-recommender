import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import './Messaging.css';

const Messaging = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [conversations, setConversations] = useState([]);
    const [currentConversation, setCurrentConversation] = useState(null); // receiverId
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [loading, setLoading] = useState(true);
    const chatEndRef = useRef(null);

    useEffect(() => {
        if (!user) return;
        loadMessages();
    }, [user]);

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const loadMessages = async () => {
        try {
            const response = await API.getMessages(user.id);
            if (response.success && response.messages) {
                processConversations(response.messages);
            } else {
                setConversations([]);
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        } finally {
            setLoading(false);
        }
    };

    const processConversations = (allMessages) => {
        const convMap = {};
        allMessages.forEach(msg => {
            const otherId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
            if (!convMap[otherId]) {
                convMap[otherId] = {
                    id: otherId,
                    name: msg.sender_id === user.id ? msg.receiver_name : msg.sender_name,
                    lastMessage: msg.content,
                    timestamp: msg.timestamp,
                    messages: []
                };
            }
            convMap[otherId].messages.push(msg);
        });
        setConversations(Object.values(convMap));
    };

    const handleSelectConversation = (conv) => {
        setCurrentConversation(conv);
        // Load messages for this conversation (locally or fetch again if needed)
        // We already have them grouped in convMap logic if we stored it, 
        // but here we just grouped for sidebar.
        // Let's filter from the state or fetch again. Fetching again ensures latest.
        fetchConversationMessages(conv.id);
    };

    const fetchConversationMessages = async (otherId) => {
        try {
            const response = await API.getMessages(user.id);
            if (response.success && response.messages) {
                const msgs = response.messages.filter(m =>
                    (m.sender_id === user.id && m.receiver_id === otherId) ||
                    (m.sender_id === otherId && m.receiver_id === user.id)
                );
                setMessages(msgs);
            }
        } catch (error) {
            console.error('Error loading chat:', error);
        }
    };

    const handleSendMessage = async () => {
        if (!messageInput.trim() || !currentConversation) return;

        try {
            await API.sendMessage({
                receiverId: currentConversation.id,
                content: messageInput,
                messageType: 'text'
            });
            setMessageInput('');
            fetchConversationMessages(currentConversation.id);
            loadMessages(); // Refresh sidebar order/preview
        } catch (error) {
            alert('Error sending message: ' + error.message);
        }
    };

    if (!user) return null;

    return (
        <div className="messaging-container">
            <div className="conversations-sidebar">
                <div className="sidebar-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2>Messages</h2>
                        <button className="logout-btn-msg" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
                    </div>
                </div>
                <div className="conversations-list">
                    {loading ? (
                        <p style={{ padding: '20px', textAlign: 'center', color: '#aaa' }}>Loading conversations...</p>
                    ) : conversations.length === 0 ? (
                        <p style={{ padding: '20px', textAlign: 'center', color: '#aaa' }}>No messages yet</p>
                    ) : (
                        conversations.map(conv => (
                            <div
                                key={conv.id}
                                className={`conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}`}
                                onClick={() => handleSelectConversation(conv)}
                            >
                                <div className="conversation-avatar">{(conv.name || '?').charAt(0)}</div>
                                <div className="conversation-info">
                                    <div className="conversation-name">{conv.name}</div>
                                    <div className="conversation-preview">{conv.lastMessage?.substring(0, 50)}</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <div className="chat-area">
                <div className="chat-header">
                    <div>
                        {currentConversation ? (
                            <>
                                <div className="conversation-avatar" style={{ display: 'inline-flex', marginRight: '15px' }}>
                                    {(currentConversation.name || '?').charAt(0)}
                                </div>
                                <div style={{ display: 'inline-block' }}>
                                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#fff' }}>{currentConversation.name}</div>
                                    <div style={{ fontSize: '13px', color: '#aaa' }}>Active</div>
                                </div>
                            </>
                        ) : (
                            <div style={{ fontSize: '18px', fontWeight: '600', color: '#fff' }}>Select a conversation</div>
                        )}
                    </div>
                </div>
                <div className="chat-messages">
                    {!currentConversation ? (
                        <p style={{ textAlign: 'center', color: '#aaa', marginTop: '50px' }}>
                            Select a conversation to start messaging
                        </p>
                    ) : (
                        <>
                            {messages.map((msg, index) => (
                                <div key={index} className={`message ${msg.sender_id === user.id ? 'sent' : ''}`}>
                                    <div className="message-avatar">
                                        {msg.sender_id === user.id ? (user.name || '?').charAt(0) : (msg.sender_name || '?').charAt(0)}
                                    </div>
                                    <div>
                                        <div className="message-bubble">{msg.content}</div>
                                        <div className="message-time">{new Date(msg.timestamp).toLocaleString()}</div>
                                    </div>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </>
                    )}
                </div>
                {currentConversation && (
                    <div className="chat-input">
                        <input
                            type="text"
                            placeholder="Type your message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button className="send-btn" onClick={handleSendMessage}>📤</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messaging;
