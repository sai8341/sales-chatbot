const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    leadId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    capturedAt: { type: Date, default: Date.now },
    conversationId: { type: String, required: true },
    source: { type: String, default: 'chatbot' },
    status: { type: String, default: 'new' }, // new, contacted, enrolled
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', leadSchema);
