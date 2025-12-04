import Deposit from '../../../server/models/Deposit.js';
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

            const deposits = await Deposit.find({ khataId }).sort({ date: -1 });

            res.json(deposits);
        } catch (error) {
            console.error('Get deposits error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else if (req.method === 'POST') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const { amount, date, userId, description } = req.body;

            const deposit = await Deposit.create({
                khataId,
                userId,
                amount,
                date,
                description
            });

            res.status(201).json({ message: 'Deposit recorded', deposit });
        } catch (error) {
            console.error('Save deposit error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else {
        res.status(405).json({ message: 'Method not allowed' });
    }
}
