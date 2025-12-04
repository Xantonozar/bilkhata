import Meal from '../../../../server/models/Meal.js';
import connectDB from '../../../../lib/db.js';
import { protect } from '../../../../lib/auth.js';
import runMiddleware from '../../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await connectDB();

        const { khataId } = req.query;

        if (req.user.khataId !== khataId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const meals = await Meal.find({ khataId });

        // Calculate summary
        const summary = meals.reduce((acc, meal) => {
            const userId = meal.userId.toString();
            if (!acc[userId]) {
                acc[userId] = { breakfast: 0, lunch: 0, dinner: 0, total: 0 };
            }
            acc[userId].breakfast += meal.breakfast;
            acc[userId].lunch += meal.lunch;
            acc[userId].dinner += meal.dinner;
            acc[userId].total += meal.breakfast + meal.lunch + meal.dinner;
            return acc;
        }, {});

        res.json(summary);
    } catch (error) {
        console.error('Get meal summary error:', error);
        res.status(500).json({ message: 'Server error' });
    }
}
