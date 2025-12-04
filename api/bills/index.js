import Bill from '../../server/models/Bill.js';
import Room from '../../server/models/Room.js';
import connectDB from '../../lib/db.js';
import { protect, isManager } from '../../lib/auth.js';
import runMiddleware from '../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await runMiddleware(req, res, isManager);
        await connectDB();

        const { title, category, totalAmount, dueDate, description, imageUrl, shares } = req.body;

        // Validations
        if (!title || !category || !totalAmount || !dueDate || !shares) {
            return res.status(400).json({ message: 'Required fields missing' });
        }

        if (!req.user.khataId) {
            return res.status(400).json({ message: 'You must be in a room to create bills' });
        }

        // Verify room exists
        const room = await Room.findOne({ khataId: req.user.khataId });
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // Verify user is the manager
        if (room.manager.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only the room manager can create bills' });
        }

        // Create bill
        const bill = await Bill.create({
            khataId: req.user.khataId,
            title,
            category,
            totalAmount,
            dueDate,
            description,
            imageUrl,
            createdBy: req.user._id,
            shares: shares.map(share => ({
                userId: share.userId,
                userName: share.userName,
                amount: share.amount,
                status: share.status || 'Unpaid'
            }))
        });

        res.status(201).json({
            message: 'Bill created successfully',
            bill: {
                id: bill._id,
                khataId: bill.khataId,
                title: bill.title,
                category: bill.category,
                totalAmount: bill.totalAmount,
                dueDate: bill.dueDate.toISOString().split('T')[0],
                shares: bill.shares
            }
        });
    } catch (error) {
        console.error('Create bill error:', error);
        res.status(500).json({ message: 'Server error creating bill' });
    }
}
