import Room from '../../../../../server/models/Room.js';
import User from '../../../../../server/models/User.js';
import connectDB from '../../../../../lib/db.js';
import { protect, isManager } from '../../../../../lib/auth.js';
import runMiddleware from '../../../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await runMiddleware(req, res, isManager);
        await connectDB();

        const { id, userId } = req.query;

        const room = await Room.findOne({ khataId: id });

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        if (room.manager.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only manager can approve requests' });
        }

        // Find and remove pending request
        const requestIndex = room.pendingRequests.findIndex(
            pr => pr.userId.toString() === userId
        );

        if (requestIndex === -1) {
            return res.status(404).json({ message: 'Pending request not found' });
        }

        room.pendingRequests.splice(requestIndex, 1);
        room.members.push(userId);
        await room.save();

        // Update user
        await User.findByIdAndUpdate(userId, {
            roomStatus: 'Approved',
            khataId: id
        });

        res.json({ message: 'User approved successfully' });
    } catch (error) {
        console.error('Approve user error:', error);
        res.status(500).json({ message: 'Server error approving user' });
    }
}
