import Bill from '../../../server/models/Bill.js';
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

        const { roomId } = req.query;

        // Verify user belongs to this room
        if (req.user.khataId !== roomId) {
            return res.status(403).json({ message: 'Not authorized to view this room\'s bills' });
        }

        const bills = await Bill.find({ khataId: roomId })
            .populate('createdBy', 'name')
            .sort({ dueDate: -1 });

        // Convert to frontend format
        const formattedBills = bills.map(bill => ({
            id: bill._id,
            khataId: bill.khataId,
            title: bill.title,
            category: bill.category,
            totalAmount: bill.totalAmount,
            dueDate: bill.dueDate.toISOString().split('T')[0],
            description: bill.description,
            imageUrl: bill.imageUrl,
            createdBy: bill.createdBy._id,
            shares: bill.shares.map(share => ({
                userId: share.userId.toString(),
                userName: share.userName,
                amount: share.amount,
                status: share.status
            }))
        }));

        res.json(formattedBills);
    } catch (error) {
        console.error('Get bills error:', error);
        res.status(500).json({ message: 'Server error fetching bills' });
    }
}
