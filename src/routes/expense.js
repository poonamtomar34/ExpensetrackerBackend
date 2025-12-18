const express = require('express');
const router = express.Router();
const ExpenseController = require('../controllers/ExpenseController');
const auth = require('../middleware/auth');

router.post('/', auth, ExpenseController.createExpense);
router.get('/', auth, ExpenseController.getAllExpenses);
router.put('/:id', auth, ExpenseController.updateExpenseById);
router.delete('/bulk', auth, ExpenseController.deleteExpenseInBulkById);
router.get('/summary', auth, ExpenseController.getExpenseSummary);

module.exports = router;
