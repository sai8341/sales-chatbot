const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
    saleId: { type: String, required: true, unique: true },
    leadId: String,
    name: String,
    email: String,
    mobile: String,
    recommendedCourse: String,
    totalValue: Number,
    paymentMethod: String,
    status: { type: String, default: 'pending' }, // pending, completed, failed
    conversationId: { type: String, required: true },
    closedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sale', saleSchema);
