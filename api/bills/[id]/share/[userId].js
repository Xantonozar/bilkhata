import Bill from '../../../../server/models/Bill.js';
import connectDB from '../../../../lib/db.js';
import { protect } from '../../../../lib/auth.js';
import runMiddleware from '../../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    if (req.method !== 'PUT') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await runMiddleware(req, res, protect);
        await connectDB();

        const { id, userId } = req.query;
        const { status } = req.body;

        if (!['Unpaid', 'Pending Approval', 'Paid', 'Overdue'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const bill = await Bill.findById(id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        if (req.user.khataId !== bill.khataId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Find the share
        const shareIndex = bill.shares.findIndex(
            s => s.userId.toString() === userId
        );

        if (shareIndex === -1) {
            return res.status(404).json({ message: 'Share not found' });
        }

        // Update status
        bill.shares[shareIndex].status = status;
        await bill.save();

        res.json({
            message: 'Payment status updated successfully',
            share: bill.shares[shareIndex]
        });
    } catch (error) {
        console.error('Update bill status error:', error);
        res.status(500).json({ message: 'Server error updating payment status' });
    }
}
