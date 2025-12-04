import Room from '../../../server/models/Room.js';
import User from '../../../server/models/User.js';
import connectDB from '../../../lib/db.js';
import { protect } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await connectDB();

        const { khataId } = req.body;

        if (!khataId) {
            return res.status(400).json({ message: 'Khata ID is required' });
        }

        // Find room
        const room = await Room.findOne({ khataId });
        if (!room) {
            return res.status(404).json({ message: 'Room not found with this Khata ID' });
        }

        // Check if already a member
        if (room.members.includes(req.user._id)) {
            return res.status(400).json({ message: 'You are already a member of this room' });
        }

        // Check if already has pending request
        if (room.pendingRequests.some(pr => pr.userId.toString() === req.user._id.toString())) {
            return res.status(400).json({ message: 'You already have a pending request' });
        }

        // Add to pending requests
        room.pendingRequests.push({
            userId: req.user._id,
            userName: req.user.name,
            userEmail: req.user.email,
            requestedAt: new Date()
        });
        await room.save();

        // Update user status
        await User.findByIdAndUpdate(req.user._id, {
            roomStatus: 'Pending',
            khataId
        });

        res.json({ message: 'Join request sent successfully' });
    } catch (error) {
        console.error('Join room error:', error);
        res.status(500).json({ message: 'Server error joining room' });
    }
}
