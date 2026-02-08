const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    conversationId: { type: String, required: true, unique: true },
    messages: [{
        role: { type: String, required: true }, // user, assistant, system
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now }
    }],
    stage: { type: String, default: 'awaiting_name' },
    leadData: {
        name: String,
        email: String,
        mobile: String,
        capturedAt: Date
    },
    salesData: {
        interestedCourse: String,
        background: String,
        goal: String,
        budget: String,
        objections: [{
            objection: String,
            timestamp: Date
        }],
        recommendedCourse: String,
        paymentMethod: String,
        enrollmentDate: Date,
        totalValue: Number
    },
    metadata: {
        leadScore: { type: Number, default: 0 },
        qualification: { type: String, default: 'cold' },
        salesStage: String,
        lastActive: { type: Date, default: Date.now }
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Conversation', conversationSchema);
