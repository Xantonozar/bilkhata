import Expense from '../../../server/models/Expense.js';
import connectDB from '../../../lib/db.js';
import { protect } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    await connectDB();

    const { khataId } = req.query;

    if (req.method === 'GET') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const expenses = await Expense.find({ khataId }).sort({ date: -1 });

            res.json(expenses);
        } catch (error) {
            console.error('Get expenses error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else if (req.method === 'POST') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const { amount, category, date, description } = req.body;

            const expense = await Expense.create({
                khataId,
                amount,
                category,
                date,
                description,
                createdBy: req.user._id
            });

            res.status(201).json({ message: 'Expense recorded', expense });
        } catch (error) {
            console.error('Save expense error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else {
        res.status(405).json({ message: 'Method not allowed' });
    }
}
