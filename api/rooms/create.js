import Room from '../../../server/models/Room.js';
import User from '../../../server/models/User.js';
import connectDB from '../../../lib/db.js';
import { protect, isManager } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await runMiddleware(req, res, isManager);
        await connectDB();

        const { name, khataId } = req.body;

        if (!name || !khataId) {
            return res.status(400).json({ message: 'Name and Khata ID are required' });
        }

        // Check if room already exists
        const roomExists = await Room.findOne({ khataId });
        if (roomExists) {
            return res.status(400).json({ message: 'A room with this Khata ID already exists' });
        }

        // Create room
        const room = await Room.create({
            name,
            khataId,
            manager: req.user._id,
            members: [req.user._id],
            pendingRequests: []
        });

        // Update user
        await User.findByIdAndUpdate(req.user._id, {
            khataId,
            roomStatus: 'Approved'
        });

        res.status(201).json({
            message: 'Room created successfully',
            room: {
                id: room._id,
                name: room.name,
                khataId: room.khataId
            }
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({ message: 'Server error creating room' });
    }
}
