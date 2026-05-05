const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: { type: Number, required: true, min: 1 },
    price:    { type: Number, required: true }
  }],
  total:     { type: Number, required: true },
  payment: {
    method: { type: String, enum: ['cod', 'card', 'easypaisa', 'jazzcash'], required: true },
    status: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
    paidAt: { type: Date, default: null },
    transactionId: { type: String, default: null }
  },
  status:    { type: String, enum: ['pending','processing','shipped','delivered','cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
