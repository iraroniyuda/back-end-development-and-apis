import express from 'express';

import {
    getWatchlist,
    addMovie,
    updateMovie,
    deleteMovie
} from '../utils/db.js';

import {
    authenticate
} from '../middleware/authenticate.js';

import {
    authorizeModification
} from '../middleware/authorize.js';

const router = express.Router();

router.use(authenticate);

router.get('/:userId', (req, res) => {
    const list = getWatchlist(
        Number(req.params.userId)
    );

    if (list === null) {
        return res.status(404).json({
            error: 'User not found.'
        });
    }

    return res.status(200).json(list);
});

router.post(
    '/:userId/movies',
    authorizeModification,
    (req, res) => {
        const { title, genre } = req.body ?? {};

        if (
            typeof title !== 'string' ||
            typeof genre !== 'string' ||
            !title.trim() ||
            !genre.trim()
        ) {
            return res.status(400).json({
                error: 'Title and genre are required.'
            });
        }

        const movie = addMovie(
            Number(req.params.userId),
            {
                title: title.trim(),
                genre: genre.trim()
            }
        );

        if (!movie) {
            return res.status(404).json({
                error: 'User not found.'
            });
        }

        return res.status(201).json(movie);
    }
);

router.put(
    '/:userId/movies/:movieId',
    authorizeModification,
    (req, res) => {
        const body = req.body ?? {};
        const updates = {};

        for (const key of ['title', 'genre']) {
            if (Object.hasOwn(body, key)) {
                if (
                    typeof body[key] !== 'string' ||
                    !body[key].trim()
                ) {
                    return res.status(400).json({
                        error: `Invalid ${key}.`
                    });
                }

                updates[key] = body[key].trim();
            }
        }

        if (Object.hasOwn(body, 'watched')) {
            if (typeof body.watched !== 'boolean') {
                return res.status(400).json({
                    error: 'Invalid watched value.'
                });
            }

            updates.watched = body.watched;
        }

        const movie = updateMovie(
            Number(req.params.userId),
            Number(req.params.movieId),
            updates
        );

        if (!movie) {
            return res.status(404).json({
                error: 'Movie or user not found.'
            });
        }

        return res.status(200).json(movie);
    }
);

router.delete(
    '/:userId/movies/:movieId',
    authorizeModification,
    (req, res) => {
        const deleted = deleteMovie(
            Number(req.params.userId),
            Number(req.params.movieId)
        );

        if (!deleted) {
            return res.status(404).json({
                error: 'Movie or user not found.'
            });
        }

        return res.status(200).json({
            message: 'Movie deleted successfully.'
        });
    }
);

export default router;
