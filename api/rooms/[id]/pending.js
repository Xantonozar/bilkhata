import Room from '../../../../server/models/Room.js';
import connectDB from '../../../../lib/db.js';
import { protect, isManager } from '../../../../lib/auth.js';
import runMiddleware from '../../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await runMiddleware(req, res, isManager);
        await connectDB();

        const { id } = req.query;

        const room = await Room.findOne({ khataId: id });

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        if (room.manager.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only manager can view pending requests' });
        }

        res.json(room.pendingRequests.map(pr => ({
            id: pr.userId.toString(),
            userName: pr.userName,
            userEmail: pr.userEmail,
            requestedAt: pr.requestedAt
        })));
    } catch (error) {
        console.error('Get pending requests error:', error);
        res.status(500).json({ message: 'Server error fetching pending requests' });
    }
}
