import { Router } from 'express';
import mongoose from 'mongoose';
import Room from '../models/Room.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rooms = await Room.find({ isActive: true }).sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { roomNumber, type, pricePerNight, capacity, description } = req.body;
    if (!roomNumber || !type || pricePerNight === undefined || capacity === undefined) {
      res.status(400);
      throw new Error('Room number, type, price and capacity are required.');
    }

    const room = await Room.create({
      roomNumber,
      type,
      pricePerNight: Number(pricePerNight),
      capacity: Number(capacity),
      description,
    });
    res.status(201).json(room);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) res.status(400);
    if (error.code === 11000) {
      res.status(409);
      error.message = 'That room number already exists.';
    }
    next(error);
  }
});

export default router;
