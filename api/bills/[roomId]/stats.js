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
            return res.status(403).json({ message: 'Not authorized' });
        }

        const bills = await Bill.find({ khataId: roomId });

        // Calculate stats
        let totalUnpaid = 0;
        let totalPaid = 0;
        let totalOverdue = 0;
        let pendingApprovals = 0;

        bills.forEach(bill => {
            bill.shares.forEach(share => {
                if (share.userId.toString() === req.user._id.toString()) {
                    switch (share.status) {
                        case 'Unpaid':
                            totalUnpaid += share.amount;
                            break;
                        case 'Paid':
                            totalPaid += share.amount;
                            break;
                        case 'Overdue':
                            totalOverdue += share.amount;
                            break;
                        case 'Pending Approval':
                            pendingApprovals += 1;
                            break;
                    }
                }
            });
        });

        res.json({
            totalUnpaid,
            totalPaid,
            totalOverdue,
            pendingApprovals
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error fetching statistics' });
    }
}
