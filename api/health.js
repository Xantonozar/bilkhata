export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    res.json({
        status: 'OK',
        message: 'BillKhata API is running',
        timestamp: new Date().toISOString()
    });
}
