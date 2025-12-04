import Notification from '../../../server/models/Notification.js';
import connectDB from '../../../lib/db.js';
import { protect } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await connectDB();

        const notifications = await Notification.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json(notifications.map(n => ({
            id: n._id,
            type: n.type,
            title: n.title,
            message: n.message,
            read: n.read,
            createdAt: n.createdAt
        })));
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ message: 'Server error fetching notifications' });
    }
}
