import Bill from '../../../server/models/Bill.js';
import Notification from '../../../server/models/Notification.js';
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

        const { id } = req.query;

        const bill = await Bill.findById(id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        if (req.user.khataId !== bill.khataId) {
            return res.status(403).json({ message: 'Not authorized to send reminders for this bill' });
        }

        // Find unpaid shares
        const unpaidShares = bill.shares.filter(share =>
            share.status === 'Unpaid' || share.status === 'Overdue'
        );

        if (unpaidShares.length === 0) {
            return res.json({ message: 'No unpaid shares to remind', count: 0 });
        }

        // Create notifications for each unpaid member
        const notifications = await Promise.all(
            unpaidShares.map(share =>
                Notification.create({
                    userId: share.userId,
                    type: 'payment_reminder',
                    title: 'Payment Reminder',
                    message: `Reminder: You have an unpaid ${bill.category} bill "${bill.title}" of ৳${share.amount.toFixed(2)}. Due date: ${new Date(bill.dueDate).toLocaleDateString()}`,
                    read: false
                })
            )
        );

        res.json({
            message: 'Payment reminders sent successfully',
            count: notifications.length
        });
    } catch (error) {
        console.error('Send reminder error:', error);
        res.status(500).json({ message: 'Server error sending reminders' });
    }
}
