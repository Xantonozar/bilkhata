import Menu from '../../../server/models/Menu.js';
import connectDB from '../../../lib/db.js';
import { protect } from '../../../lib/auth.js';
import runMiddleware from '../../../lib/runMiddleware.js';

export default async function handler(req, res) {
    await connectDB();

    const { khataId } = req.query;

    if (req.method === 'GET') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const menu = await Menu.findOne({ khataId }).sort({ createdAt: -1 });

            res.json(menu || { meals: [] });
        } catch (error) {
            console.error('Get menu error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else if (req.method === 'POST') {
        try {
            await runMiddleware(req, res, protect);

            if (req.user.khataId !== khataId) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const { meals } = req.body;

            await Menu.create({ khataId, meals });

            res.status(201).json({ message: 'Menu saved successfully' });
        } catch (error) {
            console.error('Save menu error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    } else {
        res.status(405).json({ message: 'Method not allowed' });
    }
}
