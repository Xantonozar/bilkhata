import Meal from '../../../server/models/Meal.js';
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

            const meals = await Meal.find({ khataId }).sort({ date: -1 });

            res.json(meals);
        } catch (error) {
            console.error('Get meals error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else if (req.method === 'POST') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const { userId, date, breakfast, lunch, dinner } = req.body;

            const meal = await Meal.create({
                khataId,
                userId,
                date,
                breakfast,
                lunch,
                dinner
            });

            res.status(201).json({ message: 'Meal saved', meal });
        } catch (error) {
            console.error('Save meal error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else {
        res.status(405).json({ message: 'Method not allowed' });
    }
}
