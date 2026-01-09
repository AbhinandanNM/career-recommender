import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import './Messaging.css';

const Messaging = () => {
    const { user } = useAuth();
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const targetUserId = query.get('to');

    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const loadConversations = async () => {
            try {
                const res = await API.getMessages(user.id);
                if (res.success) {
                    // Extract unique participants
                    const users = [];
                    const seen = new Set();
                    res.messages.forEach(m => {
                        const other = m.sender._id === user.id ? m.receiver : m.sender;
                        if (!seen.has(other._id)) {
                            seen.add(other._id);
                            users.push(other);
                        }
                    });
                    setConversations(users);

                    // If targetUserId exists, select it
                    if (targetUserId) {
                        const existing = users.find(u => u._id === targetUserId);
                        if (existing) {
                            setSelectedUser(existing);
                        } else {
                            // Fetch user details if not in conversation history (simplified: mock user object if not found)
                            setSelectedUser({ _id: targetUserId, name: 'Faculty/Mentor/Student' });
                        }
                    } else if (users.length > 0) {
                        setSelectedUser(users[0]);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadConversations();
    }, [user.id, targetUserId]);

    useEffect(() => {
        if (!selectedUser) return;
        const fetchThread = async () => {
            try {
                const res = await API.getMessages(user.id);
                if (res.success) {
                    const thread = res.messages.filter(m =>
                        (m.sender._id === user.id && m.receiver._id === selectedUser._id) ||
                        (m.sender._id === selectedUser._id && m.receiver._id === user.id)
                    );
                    setMessages(thread);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchThread();
        const interval = setInterval(fetchThread, 5000);
        return () => clearInterval(interval);
    }, [selectedUser, user.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        try {
            const res = await API.sendMessage({
                receiverId: selectedUser._id,
                content: newMessage,
                messageType: 'text'
            });
            if (res.success) {
                setMessages([...messages, { ...res.message, sender: { _id: user.id } }]);
                setNewMessage('');
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="messaging-page">
            <Navbar />
            <div className="container" style={{ marginTop: '40px', height: 'calc(100vh - 160px)', display: 'flex', gap: '32px' }}>
                <div className="sidebar glass-panel" style={{ width: '320px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid var(--glass-border)' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Communication Hub</h2>
                    </div>
                    <div className="conversation-list" style={{ flex: 1, overflowY: 'auto' }}>
                        {conversations.map(u => (
                            <div key={u._id}
                                className={`conv-item ${selectedUser?._id === u._id ? 'active' : ''}`}
                                onClick={() => setSelectedUser(u)}
                                style={{
                                    padding: '20px 24px',
                                    cursor: 'pointer',
                                    borderBottom: '1px solid var(--glass-border)',
                                    background: selectedUser?._id === u._id ? 'rgba(255,255,255,0.05)' : 'transparent'
                                }}
                            >
                                <div style={{ fontWeight: '600' }}>{u.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.role || 'Professional'}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="chat-area glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {selectedUser ? (
                        <>
                            <div className="chat-header" style={{ padding: '24px', borderBottom: '1px solid var(--glass-border)' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{selectedUser.name}</h3>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Direct conversation</span>
                            </div>
                            <div className="message-thread" style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {messages.map((m, i) => (
                                    <div key={i} className={`msg ${m.sender._id === user.id ? 'sent' : 'received'}`}
                                        style={{
                                            alignSelf: m.sender._id === user.id ? 'flex-end' : 'flex-start',
                                            padding: '12px 20px',
                                            borderRadius: '16px',
                                            maxWidth: '70%',
                                            background: m.sender._id === user.id ? 'var(--primary)' : 'var(--surface-light)',
                                            color: m.sender._id === user.id ? '#000' : 'var(--text-main)',
                                            fontWeight: m.sender._id === user.id ? '500' : '400'
                                        }}
                                    >
                                        {m.content}
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                            <form onSubmit={handleSend} style={{ padding: '24px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '16px' }}>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Type a message..."
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    style={{ flex: 1 }}
                                />
                                <button type="submit" className="btn-primary" style={{ padding: '0 32px' }}>Send</button>
                            </form>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            Select a contact to start messaging.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Messaging;
