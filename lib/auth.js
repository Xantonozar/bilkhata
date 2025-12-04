import jwt from 'jsonwebtoken';
import User from '../server/models/User.js';
import connectDB from './db.js';

export async function protect(req, res, next) {
    await connectDB();

    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);

        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
}

export async function isManager(req, res, next) {
    if (req.user && req.user.role === 'Manager') {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied. Manager role required.' });
    }
}

export function generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
}
