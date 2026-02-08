const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const OpenAI = require('openai');
const mongoose = require('mongoose');
const config = require('./config');
const validator = require('validator');

// Import Models
const Conversation = require('./models/Conversation');
const Lead = require('./models/Lead');
const Sale = require('./models/Sale');

// Initialize Express
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Helper: Check if date is today
const isToday = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    return date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();
};

// Initialize OpenAI
const openai = new OpenAI({
    apiKey: config.openai.apiKey
});

// Connect to MongoDB
mongoose.connect(config.mongoUri)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- HELPER FUNCTIONS ---

// Flexible Name Validation: At least 2 words
function isValidName(name) {
    if (!name) return false;
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2 && parts.every(p => p.length >= 2);
}

// Email Validation
function isValidEmail(email) {
    if (!email) return false;
    const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
    const match = email.match(emailRegex);
    return match && validator.isEmail(match[0]);
}

// Mobile Validation: 10 digits, starts with 6-9
function isValidMobile(mobile) {
    if (!mobile) return false;
    const digits = mobile.replace(/\D/g, '');
    return /^[6-9]\d{9}$/.test(digits);
}

// Extract email from text
function extractEmail(text) {
    const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
    const match = text.match(emailRegex);
    return match ? match[0] : null;
}

// Extract mobile from text
function extractMobile(text) {
    return text.replace(/\D/g, '');
}

// Detect needs
function analyzeNeedsDiscovery(messages, latestMessage) {
    const conversationText = messages.map(m => m.content).join(' ').toLowerCase();

    // Simple keyword detection
    const courses = {
        'web development': /web|website|frontend|backend|fullstack|html|css|javascript/,
        'data science': /data|ai|machine learning|ml|analytics|python data/,
        'digital marketing': /marketing|seo|social media|ads|google ads|facebook/,
        'python': /python|programming|coding|automation|scripting/,
        'mobile app': /app|mobile|android|ios|flutter|react native/
    };

    let detectedCourse = null;
    for (const [course, pattern] of Object.entries(courses)) {
        if (pattern.test(conversationText)) {
            detectedCourse = course;
            break;
        }
    }

    const hasGoal = /job|career|freelance|business|learn|skill|switch|salary|student|working|degree|graduate/.test(conversationText);

    if (detectedCourse && hasGoal) {
        return {
            background: latestMessage,
            goal: detectedCourse,
            identified: true
        };
    }
    return null;
}

// Detect sales signals
function detectSalesSignals(message) {
    const lower = message.toLowerCase();

    const buyingPatterns = [
        /how (do i|to) (pay|enroll|join|register|sign up)/,
        /send (me )?(the )?(payment )?link/,
        /i('ll| will) (take|enroll|join|do) it/,
        /(yes|ok|okay|sure),? (i('ll| will))? (join|enroll|take)/,
        /what (is|are) (the )?payment (option|method)/,
        /when (can|do) i start/,
        /i (want to|wanna) (join|enroll|register|start)/
    ];

    for (const pattern of buyingPatterns) {
        if (pattern.test(lower)) {
            return { buyingSignal: true, confirmation: true };
        }
    }

    const objectionPatterns = {
        price: /(too )?expensive|costly|price (is )?high|can't afford/,
        time: /(no|don't have) time|too busy|can't commit/,
        doubt: /not sure|doubt|can i (really )?learn|difficult/,
        thinking: /think about|let me (think|consider)|need time/,
        family: /discuss with|ask (my )?(family|wife|husband|parents)/
    };

    for (const [type, pattern] of Object.entries(objectionPatterns)) {
        if (pattern.test(lower)) {
            return { objection: type };
        }
    }

    return {};
}

// Enhanced notification
function notifySalesTeam(data) {
    console.log('\n🔔 ===== SALES NOTIFICATION =====');
    console.log('Stage:', data.stage || 'Lead Captured');
    console.log('Name:', data.name);
    console.log('Email:', data.email);
    console.log('Mobile:', data.mobile);

    if (data.course) console.log('Course:', data.course);
    if (data.value) console.log('Value:', '₹' + data.value);
    console.log('Time:', new Date().toLocaleString());
    console.log('================================\n');
}

// --- ENDPOINTS ---

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Stats
app.get('/api/stats', async (req, res) => {
    try {
        const totalConversations = await Conversation.countDocuments();
        const leads = await Lead.find();
        const sales = await Sale.find();

        const stats = {
            totalConversations,
            leadsAttempted: totalConversations,
            leadsCaptured: leads.length,
            leadCaptureRate: `${((leads.length / Math.max(totalConversations, 1)) * 100).toFixed(1)}%`,

            totalSales: sales.length,
            salesConversionRate: `${((sales.length / Math.max(leads.length, 1)) * 100).toFixed(1)}%`,
            totalRevenue: sales.reduce((sum, s) => sum + (s.totalValue || 0), 0),
            averageSaleValue: sales.length > 0 ?
                (sales.reduce((sum, s) => sum + (s.totalValue || 0), 0) / sales.length).toFixed(0) : 0,

            todayLeads: leads.filter(l => isToday(l.capturedAt)).length,
            todaySales: sales.filter(s => isToday(s.closedAt)).length,
            todayRevenue: sales.filter(s => isToday(s.closedAt))
                .reduce((sum, s) => sum + (s.totalValue || 0), 0)
        };

        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: 'Stats error' });
    }
});

// Get Leads
app.get('/api/leads', async (req, res) => {
    try {
        const leads = await Lead.find().sort({ capturedAt: -1 });
        res.json({
            total: leads.length,
            leads: leads
        });
    } catch (err) {
        res.status(500).json({ error: 'DB Error' });
    }
});

// Get Sales
app.get('/api/sales', async (req, res) => {
    try {
        const sales = await Sale.find().sort({ closedAt: -1 });
        res.json({
            total: sales.length,
            totalRevenue: sales.reduce((sum, s) => sum + (s.totalValue || 0), 0),
            sales: sales
        });
    } catch (err) {
        res.status(500).json({ error: 'DB Error' });
    }
});

// Chat Endpoint with Logic
app.post('/api/chat', async (req, res) => {
    try {
        const { message, conversationId } = req.body;

        if (!message || !conversationId) {
            return res.status(400).json({ error: 'Message and conversationId are required' });
        }

        // 1. Get or Create Conversation
        let conversation = await Conversation.findOne({ conversationId });

        if (!conversation) {
            // Check for returning lead
            const existingLead = await Lead.findOne({ conversationId });

            if (existingLead) {
                conversation = new Conversation({
                    conversationId,
                    stage: 'needs_discovery',
                    leadData: {
                        name: existingLead.name,
                        email: existingLead.email,
                        mobile: existingLead.mobile,
                        capturedAt: existingLead.capturedAt
                    }
                });
            } else {
                conversation = new Conversation({
                    conversationId,
                    stage: 'awaiting_name',
                    leadData: { name: null, email: null, mobile: null }
                });
            }
        }

        // Add user message
        conversation.messages.push({
            role: 'user',
            content: message
        });

        // Determine stage & context
        let systemInstructions = config.systemPrompt;
        let additionalContext = '';

        // LEAD CAPTURE LOGIC
        if (conversation.stage === 'awaiting_name') {
            if (isValidName(message)) {
                conversation.leadData.name = message.trim();
                conversation.stage = 'awaiting_email';
                additionalContext = `USER PROVIDED NAME: "${message}". Now ask for email.`;
            } else {
                additionalContext = `USER INPUT: "${message}". NOT a valid full name. Ask politely for full name.`;
            }
        }
        else if (conversation.stage === 'awaiting_email') {
            if (isValidEmail(message)) {
                conversation.leadData.email = extractEmail(message);
                conversation.stage = 'awaiting_mobile';
                additionalContext = `USER PROVIDED EMAIL: "${conversation.leadData.email}". Now ask for mobile.`;
            } else {
                additionalContext = `USER INPUT: "${message}". NOT a valid email. Ask for correct email.`;
            }
        }
        else if (conversation.stage === 'awaiting_mobile') {
            if (isValidMobile(message)) {
                const mobile = extractMobile(message);

                // SAVE LEAD TO DB
                try {
                    const leadId = 'LEAD_' + Date.now();
                    const newLead = new Lead({
                        leadId,
                        name: conversation.leadData.name,
                        email: conversation.leadData.email,
                        mobile: mobile,
                        conversationId: conversationId
                    });
                    await newLead.save();

                    conversation.leadData.mobile = mobile;
                    conversation.stage = 'needs_discovery';

                    notifySalesTeam({
                        ...conversation.leadData,
                        leadId,
                        stage: 'Lead Captured'
                    });

                    additionalContext = `🎉 LEAD CAPTURED! Name: ${conversation.leadData.name}. Thank them and move to needs discovery.`;
                } catch (err) {
                    console.error('Lead Save Error:', err);
                    additionalContext = "Internal Error saving lead.";
                }
            } else {
                additionalContext = `USER INPUT: "${message}". NOT a valid 10-digit mobile (start 6-9). Ask for correct mobile.`;
            }
        }

        // SALES STAGES
        else if (['needs_discovery', 'recommending_course', 'handling_objections', 'closing_sale'].includes(conversation.stage)) {

            // Needs Discovery
            if (conversation.stage === 'needs_discovery') {
                const needs = analyzeNeedsDiscovery(conversation.messages, message);
                if (needs) {
                    conversation.salesData.background = needs.background;
                    conversation.salesData.goal = needs.goal;
                    conversation.stage = 'recommending_course';
                    additionalContext = `User needs identified: ${needs.goal}. Recommend suitable course now.`;
                } else {
                    additionalContext = `Continue needs discovery. Ask about goals/background. Name: ${conversation.leadData.name}`;
                }
            }

            // Sales Signals
            const signals = detectSalesSignals(message);

            if (signals.buyingSignal) {
                conversation.stage = 'closing_sale';
                additionalContext = `🔥 BUYING SIGNAL! User wants to enroll. Move to FINAL CLOSE.`;
            }
            else if (signals.objection) {
                conversation.stage = 'handling_objections';
                conversation.salesData.objections.push({
                    objection: signals.objection,
                    timestamp: new Date()
                });
                additionalContext = `OBJECTION: "${signals.objection}". Handle it using the script.`;
            }
            else if (signals.confirmation && conversation.stage === 'closing_sale') {
                conversation.stage = 'payment_pending';
                conversation.salesData.enrollmentDate = new Date();

                // Save Sale
                const saleId = 'SALE_' + Date.now();
                const newSale = new Sale({
                    saleId,
                    leadId: 'LEAD_UNKNOWN',
                    name: conversation.leadData.name,
                    email: conversation.leadData.email,
                    mobile: conversation.leadData.mobile,
                    conversationId: conversationId,
                    status: 'pending'
                });
                await newSale.save();

                additionalContext = `✅ SALE CLOSED! User confirmed. Provide payment details.`;
            }
        }

        // Build final prompt
        const finalSystemPrompt = systemInstructions + '\n\n=== CURRENT CONTEXT ===\n' + additionalContext;

        // Helper to map messages for OpenAI
        const apiMessages = conversation.messages.map(m => ({
            role: m.role === 'assistant' ? 'assistant' : 'user', // standardizing roles
            content: m.content
        }));

        // Call OpenAI
        const response = await openai.chat.completions.create({
            model: config.openai.model,
            messages: [
                { role: 'system', content: finalSystemPrompt },
                ...apiMessages
            ],
            temperature: config.openai.temperature,
            max_tokens: config.openai.max_tokens
        });

        const aiMessage = response.choices[0].message.content;

        conversation.messages.push({
            role: 'assistant',
            content: aiMessage
        });

        conversation.metadata.lastActive = new Date();
        conversation.metadata.salesStage = conversation.stage;

        // Save Conversation to DB
        await conversation.save();

        res.json({
            response: aiMessage,
            stage: conversation.stage,
            leadCaptured: !!conversation.leadData.name && !!conversation.leadData.email && !!conversation.leadData.mobile,
            leadData: conversation.leadData.name ? {
                name: conversation.leadData.name,
                email: conversation.leadData.email
            } : null,
            conversationId: conversation.conversationId
        });

    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Start Server
app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
});
