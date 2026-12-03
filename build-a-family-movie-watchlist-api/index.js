import express from 'express';
import helmet from 'helmet';

import authRoutes from './routes/auth.js';
import watchlistRoutes from './routes/watchlist.js';

const PORT = Number(process.env.PORT || 3000);
const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required.');
}

app.use(helmet());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Family Movie Watchlist API');
});

app.use('/api/auth', authRoutes);
app.use('/api/watchlist', watchlistRoutes);

app.listen(PORT, '0.0.0.0', () => {
    console.log(
        `Family Movie Watchlist API running on port ${PORT}`
    );
});
