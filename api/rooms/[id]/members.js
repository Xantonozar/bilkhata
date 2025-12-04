import Room from '../../../../server/models/Room.js';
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

        const { id } = req.query;

        const room = await Room.findOne({ khataId: id })
            .populate('members', 'name email role');

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // Verify user is in this room
        if (!room.members.some(m => m._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(room.members.map(m => ({
            id: m._id,
            name: m.name,
            email: m.email,
            role: m.role
        })));
    } catch (error) {
        console.error('Get members error:', error);
        res.status(500).json({ message: 'Server error fetching members' });
    }
}
