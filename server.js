
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import User from './User.js';
import auth from './auth.js';

const app = express();

// Middleware
app.use(express.json());

// Bosh sahifa
app.get('/', (req, res) => {
    res.send('Backend server ishlayapti! 🚀');
});

// Auth routes
app.use('/api/auth', authRoutes);

// Foydalanuvchi ma'lumotlari
app.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: 'User topilmadi'
            });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: 'Server xatosi',
            error: error.message
        });
    }
});

// MongoDB ulanishi va serverni ishga tushirish
mongoose.connect('mongodb://localhost:27017/myapp')
    .then(() => {
        console.log('MongoDB connected!');

        app.listen(3000, () => {
            console.log('Server is running on port 3000');
        });
    })
    .catch((error) => {
        console.error('MongoDB connection error:', error);
    });
 