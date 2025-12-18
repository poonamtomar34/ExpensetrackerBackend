const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true
    },
  expenseDate: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Expenses', expenseSchema);