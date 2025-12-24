const Expense = require('../models/ExpenseTable');
const { successResponse, serverErrorResponse, clientErrorResponse} = require('../helpers/responseHandler');
const mongoose = require('mongoose');

const parseAmount = (amount) => {
  const amountStr = String(amount);

  if (!/^\d+(\.\d{1,2})?$/.test(amountStr)) {
    return null;
  }

  return mongoose.Types.Decimal128.fromString(amountStr);
};

const ExpenseController = {
  createExpense: async (req, res) => {
    const { title, category, amount, expenseDate } = req.body;
    const user = req.user;

    if (!user || !user.userId)
      return clientErrorResponse(res, 401, 'Unauthorized');

    if (!title || !category || amount === undefined)
      return clientErrorResponse(res, 400, 'Missing required fields');

    const parsedAmount = parseAmount(amount);
    if (!parsedAmount)
      return clientErrorResponse(res, 400, 'Invalid amount');

    try {
      const newExpense = await Expense.create({
        userId: user.userId,
        title,
        category,
        amount: parsedAmount,
        expenseDate: expenseDate ? new Date(expenseDate) : new Date()
      });

      return successResponse(
        res,
        'Expense created successfully',
        newExpense,
        201
      );
    } catch (error) {
      return serverErrorResponse(
        res,
        'Internal server error',
        error.message,
        500
      );
    }
  },

  updateExpenseById: async (req, res) => {
    const { id } = req.params;
    const { title, category, amount, expenseDate } = req.body;
    const user = req.user;

    if (!user || !user.userId)
      return clientErrorResponse(res, 401, 'Unauthorized');

    const update = {};

    if (title) update.title = title;
    if (category) update.category = category;

    if (amount !== undefined) {
      const parsedAmount = parseAmount(amount);
      if (!parsedAmount)
        return clientErrorResponse(res, 400, 'Invalid amount');
      update.amount = parsedAmount;
    }

    if (expenseDate) update.expenseDate = new Date(expenseDate);

    try {
      const updated = await Expense.findOneAndUpdate(
        { _id: id, userId: user.userId },
        { $set: { ...update, edited: true } },
        { new: true, runValidators: true }
      );

      if (!updated)
        return clientErrorResponse(res, 404, 'Expense not found');

      return successResponse(
        res,
        'Expense updated successfully',
        updated,
        200
      );
    } catch (error) {
      return serverErrorResponse(
        res,
        'Internal server error',
        error.message,
        500
      );
    }
  },

  getAllExpenses: async (req, res) => { 
    const user = req.user;

    if (!user || !user.userId)
      return clientErrorResponse(res, 401, 'Unauthorized');

    try {
      const expenses = await Expense.find({ userId: user.userId })
        .sort({ expenseDate: -1, createdAt: -1 })
        .lean();

      const formattedExpenses = expenses.map((exp) => ({
        ...exp,
        amount: exp.amount
          ? parseFloat(exp.amount.toString())
          : 0
      }));

      return successResponse(
        res,
        'Expenses retrieved successfully',
        formattedExpenses,
        200
      );
    } catch (error) {
      return serverErrorResponse(
        res,
        'Internal server error',
        error.message,
        500
      );
    }
  },

  deleteExpenseInBulkById: async (req, res) => {
    const user = req.user;
    const { ids } = req.body;

    if (!user || !user.userId)
      return clientErrorResponse(res, 401, 'Unauthorized');

    if (!Array.isArray(ids) || ids.length === 0)
      return clientErrorResponse(res, 400, 'ids must be a non-empty array');

    try {
      const result = await Expense.deleteMany({
        _id: { $in: ids },
        userId: user.userId
      });

      return successResponse(
        res,
        'Expenses deleted successfully',
        { deletedCount: result.deletedCount },
        200
      );
    } catch (error) {
      return serverErrorResponse(
        res,
        'Internal server error',
        error.message,
        500
      );
    }
  },

  getExpenseSummary: async (req, res) => {
    const user = req.user;

    if (!user || !user.userId)
      return clientErrorResponse(res, 401, 'Unauthorized');

    try {
      const userObjectId = new mongoose.Types.ObjectId(user.userId);

      const categories = await Expense.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' }
          }
        }
      ]);

      let totalExpense = 0;
      const categoryMap = {};

      categories.forEach((cal) => {
        const categoryTotal = parseFloat(cal.total.toString());

        totalExpense += categoryTotal;
        categoryMap[cal._id] = categoryTotal;
      });

      return successResponse(
        res, 
        'Expense summary retrieved successfully',
        {
          totalExpense,
          categories: categoryMap
        },
        200
      );
    } catch (error) {
      return serverErrorResponse(
        res,
        'Internal server error',
        error.message,
        500
      );
    }
  }
};

module.exports = ExpenseController;
