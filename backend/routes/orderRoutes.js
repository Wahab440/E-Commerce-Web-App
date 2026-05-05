const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { verifyToken } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/adminMiddleware');

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_METHODS = ['cod', 'card', 'easypaisa', 'jazzcash'];
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'];

const buildPaymentLabel = (method) => {
  const labels = {
    cod: 'Cash on Delivery',
    card: 'Credit / Debit Card',
    easypaisa: 'Easypaisa',
    jazzcash: 'JazzCash',
  };
  return labels[method] || method;
};

router.post('/', verifyToken, async (req, res) => {
  try {
    const { items, payment } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'No items provided' });
    if (!payment || !payment.method) return res.status(400).json({ message: 'Payment method is required' });
    if (!PAYMENT_METHODS.includes(payment.method)) return res.status(400).json({ message: 'Invalid payment method' });

    // Validate stock and compute total
    let total = 0;
    const resolvedItems = [];
    for (const it of items) {
      const prod = await Product.findById(it.product);
      if (!prod) return res.status(400).json({ message: `Product not found: ${it.product}` });
      if (prod.stock < it.quantity) return res.status(400).json({ message: `Insufficient stock for ${prod.name}` });
      total += prod.price * it.quantity;
      resolvedItems.push({ product: prod._id, quantity: it.quantity, price: prod.price });
    }

    const orderData = {
      user: req.user.id,
      items: resolvedItems,
      total,
      payment: {
        method: payment.method,
        status: 'unpaid',
        paidAt: null,
        transactionId: null,
      },
      status: 'pending',
    };

    if (payment.method !== 'cod') {
      orderData.payment.status = 'paid';
      orderData.payment.paidAt = new Date();
      orderData.payment.transactionId = `TXN-${Date.now()}`;
      orderData.status = 'processing';
    }

    const order = new Order(orderData);
    await order.save();

    // decrement stock
    for (const it of items) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity } });
    }
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl price')
      .sort('-createdAt');

    res.status(201).json({ order: populatedOrder });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/my', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('items.product', 'name imageUrl price').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl price')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (status !== undefined) {
      if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid order status' });
      order.status = status;
    }

    if (paymentStatus !== undefined) {
      if (!PAYMENT_STATUSES.includes(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status' });
      order.payment.status = paymentStatus;
      if (paymentStatus === 'paid') {
        order.payment.paidAt = new Date();
        if (!order.payment.transactionId) {
          order.payment.transactionId = `TXN-${Date.now()}`;
        }
      }
    }

    await order.save();
    const updatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl price');
    res.json({ order: updatedOrder });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
