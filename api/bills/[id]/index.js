import Bill from '../../../server/models/Bill.js';
import connectDB from '../../../lib/db.js';
import { protect, isManager } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    await connectDB();

    const { id } = req.query;

    if (req.method === 'PUT') {
        try {
            await runMiddleware(req, res, protect);
            await runMiddleware(req, res, isManager);

            const { title, category, totalAmount, dueDate, description, imageUrl, shares } = req.body;

            const bill = await Bill.findById(id);

            if (!bill) {
                return res.status(404).json({ message: 'Bill not found' });
            }

            if (req.user.khataId !== bill.khataId) {
                return res.status(403).json({ message: 'Not authorized to update this bill' });
            }

            // Update fields
            if (title !== undefined) bill.title = title;
            if (category !== undefined) bill.category = category;
            if (totalAmount !== undefined) bill.totalAmount = totalAmount;
            if (dueDate !== undefined) bill.dueDate = dueDate;
            if (description !== undefined) bill.description = description;
            if (imageUrl !== undefined) bill.imageUrl = imageUrl;
            if (shares !== undefined) {
                bill.shares = shares.map(share => ({
                    userId: share.userId,
                    userName: share.userName,
                    amount: share.amount,
                    status: share.status || 'Unpaid'
                }));
            }

            await bill.save();

            res.json({
                message: 'Bill updated successfully',
                bill: {
                    id: bill._id,
                    khataId: bill.khataId,
                    title: bill.title,
                    category: bill.category,
                    totalAmount: bill.totalAmount,
                    dueDate: bill.dueDate.toISOString().split('T')[0],
                    description: bill.description,
                    imageUrl: bill.imageUrl,
                    shares: bill.shares.map(share => ({
                        userId: share.userId.toString(),
                        userName: share.userName,
                        amount: share.amount,
                        status: share.status
                    }))
                }
            });
        } catch (error) {
            console.error('Update bill error:', error);
            res.status(500).json({ message: 'Server error updating bill' });
        }
    } else if (req.method === 'DELETE') {
        try {
            await runMiddleware(req, res, protect);
            await runMiddleware(req, res, isManager);

            const bill = await Bill.findById(id);

            if (!bill) {
                return res.status(404).json({ message: 'Bill not found' });
            }

            if (req.user.khataId !== bill.khataId) {
                return res.status(403).json({ message: 'Not authorized to delete this bill' });
            }

            await Bill.findByIdAndDelete(id);

            res.json({ message: 'Bill deleted successfully' });
        } catch (error) {
            console.error('Delete bill error:', error);
            res.status(500).json({ message: 'Server error deleting bill' });
        }
    } else {
        res.status(405).json({ message: 'Method not allowed' });
    }
}
