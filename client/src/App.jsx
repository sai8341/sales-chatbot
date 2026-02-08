
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import {
    Box,
    Container,
    TextField,
    Button,
    Typography,
    Paper,
    AppBar,
    Toolbar,
    Avatar,
    CircularProgress,
    IconButton,
    Fab,
    Tooltip
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import './App.css';

function App() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [leadStatus, setLeadStatus] = useState({ captured: false, name: null });
    const [conversationId, setConversationId] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        let id = localStorage.getItem('tech_academy_chat_id');
        if (!id) {
            id = 'conv_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('tech_academy_chat_id', id);
        }
        setConversationId(id);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, loading, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/api/chat', {
                message: userMsg.content,
                conversationId: conversationId
            });

            const data = response.data;

            setMessages(prev => [...prev, { role: 'bot', content: data.response }]);

            if (data.leadCaptured && data.leadData) {
                setLeadStatus({ captured: true, name: data.leadData.name });
            }

        } catch (error) {
            console.error('Error sending message:', error);
            setMessages(prev => [...prev, { role: 'bot', content: "⚠️ Network error. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    // Custom components for Markdown rendering
    const MarkdownComponents = {
        p: ({ children }) => <Typography variant="body2" sx={{ mb: 1, '&:last-child': { mb: 0 } }}>{children}</Typography>,
        strong: ({ children }) => <Box component="span" sx={{ fontWeight: 600, color: 'inherit' }}>{children}</Box>,
        ul: ({ children }) => <Box component="ul" sx={{ m: 0, pl: 2, mb: 1 }}>{children}</Box>,
        ol: ({ children }) => <Box component="ol" sx={{ m: 0, pl: 2, mb: 1 }}>{children}</Box>,
        li: ({ children }) => <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>{children}</Typography>,
        h1: ({ children }) => <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>{children}</Typography>,
        h2: ({ children }) => <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>{children}</Typography>,
        h3: ({ children }) => <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase', display: 'block', mb: 1 }}>{children}</Typography>,
    };

    return (
        <>
            {/* 
        This is a dummy background to simulate a website. 
        In a real integration, the widget floats over existing content.
      */}
            <Box sx={{
                height: '100vh',
                width: '100vw',
                bgcolor: '#f5f5f5',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundImage: 'radial-gradient(#e0e0e0 1px, transparent 1px)',
                backgroundSize: '20px 20px',
                color: '#888'
            }}>
                <Typography variant="h4" fontWeight="bold">Your Amazing Website</Typography>
                <Typography>The chat widget is in the bottom-right corner 👇</Typography>
            </Box>

            {/* CHAT WIDGET CONTAINER */}
            <Box sx={{
                position: 'fixed',
                bottom: 20,
                right: 20, // Standard position is right. Change to 'left: 20' if explicitly desired.
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 2
            }}>

                {/* Chat Window (Conditional Render) */}
                {isOpen && (
                    <Paper elevation={12} sx={{
                        width: 350,
                        height: 500,
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 4,
                        overflow: 'hidden',
                        animation: 'slideIn 0.3s ease-out',
                        '@keyframes slideIn': {
                            '0%': { opacity: 0, transform: 'translateY(20px) scale(0.95)' },
                            '100%': { opacity: 1, transform: 'translateY(0) scale(1)' }
                        }
                    }}>
                        {/* Header */}
                        <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                            <Toolbar variant="dense" sx={{ justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Avatar sx={{ width: 30, height: 30, mr: 1, bgcolor: 'white', color: '#667eea' }}>
                                        <SmartToyIcon fontSize="small" />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle1" component="div" sx={{ lineHeight: 1.2, fontWeight: 600 }}>
                                            TechAcademy
                                        </Typography>
                                        <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.7rem' }}>
                                            {leadStatus.captured ? `Hello, ${leadStatus.name}!` : 'Online • Ask us anything!'}
                                        </Typography>
                                    </Box>
                                </Box>
                                <IconButton size="small" onClick={() => setIsOpen(false)} sx={{ color: 'white' }}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </Toolbar>
                        </AppBar>

                        {/* Messages Area */}
                        <Box sx={{
                            flex: 1,
                            overflowY: 'auto',
                            p: 2,
                            bgcolor: '#fff',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5
                        }}>
                            {messages.length === 0 && (
                                <Box sx={{ textAlign: 'center', mt: 8, opacity: 0.6 }}>
                                    <Typography variant="body2">👋 Hi there! Looking for a course?</Typography>
                                    <Typography variant="caption">Start by saying "Hello"</Typography>
                                </Box>
                            )}

                            {messages.map((msg, index) => (
                                <Box
                                    key={index}
                                    sx={{
                                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                        maxWidth: '85%',
                                        display: 'flex',
                                        alignItems: 'flex-end',
                                        gap: 1,
                                        flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                                    }}
                                >
                                    <Avatar sx={{
                                        width: 24,
                                        height: 24,
                                        bgcolor: msg.role === 'user' ? '#667eea' : '#e0e0e0',
                                        color: msg.role === 'user' ? 'white' : '#555'
                                    }}>
                                        {msg.role === 'user' ? <PersonIcon fontSize="inherit" /> : <SmartToyIcon fontSize="inherit" />}
                                    </Avatar>

                                    <Paper sx={{
                                        p: 1.25,
                                        px: 1.75,
                                        borderRadius: 2,
                                        bgcolor: msg.role === 'user' ? '#667eea' : '#f5f5f5',
                                        color: msg.role === 'user' ? 'white' : 'text.primary',
                                        boxShadow: 0,
                                        border: '1px solid',
                                        borderColor: msg.role === 'user' ? 'transparent' : '#eee',
                                        '& p': { margin: 0, fontSize: '0.9rem' }
                                    }}>
                                        {/* Markdown Rendering */}
                                        {msg.role === 'bot' ? (
                                            <ReactMarkdown components={MarkdownComponents}>
                                                {msg.content}
                                            </ReactMarkdown>
                                        ) : (
                                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                                                {msg.content}
                                            </Typography>
                                        )}
                                    </Paper>
                                </Box>
                            ))}

                            {loading && (
                                <Box sx={{ display: 'flex', gap: 1, ml: 1, alignItems: 'center' }}>
                                    <Avatar sx={{ width: 16, height: 16, bgcolor: 'transparent' }}>
                                        <CircularProgress size={12} sx={{ color: '#667eea' }} />
                                    </Avatar>
                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>Typing...</Typography>
                                </Box>
                            )}
                            <div ref={messagesEndRef} />
                        </Box>

                        {/* Input Area */}
                        <Box sx={{ p: 1.5, bgcolor: 'white', borderTop: '1px solid #f0f0f0', display: 'flex', gap: 1 }}>
                            <TextField
                                fullWidth
                                placeholder="Type here..."
                                variant="outlined"
                                size="small"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={loading}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 20,
                                        fontSize: '0.9rem'
                                    }
                                }}
                            />
                            <IconButton
                                color="primary"
                                onClick={handleSend}
                                disabled={loading || !input.trim()}
                                sx={{
                                    bgcolor: '#667eea',
                                    color: 'white',
                                    '&:hover': { bgcolor: '#5a6fd1' },
                                    width: 40,
                                    height: 40
                                }}
                            >
                                <SendIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    </Paper>
                )}

                {/* Floating Action Button (FAB) */}
                <Tooltip title={isOpen ? "Close Chat" : "Chat with us"} placement="left">
                    <Fab
                        color="primary"
                        aria-label="chat"
                        onClick={() => setIsOpen(!isOpen)}
                        sx={{
                            width: 60,
                            height: 60,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                            transition: 'transform 0.2s',
                            '&:hover': {
                                transform: 'scale(1.1)'
                            }
                        }}
                    >
                        {isOpen ? <CloseIcon /> : <ChatIcon />}
                    </Fab>
                </Tooltip>

            </Box>
        </>
    );
}

export default App;
