import { Router } from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Customer from '../models/Customer.js';
import Room from '../models/Room.js';

const router = Router();

const toUtcDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
};

router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('room', 'roomNumber type pricePerNight')
      .populate('customer', 'name email phone')
      .sort({ checkIn: 1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { roomId, guest, checkIn, checkOut, guests } = req.body;
    if (!mongoose.isValidObjectId(roomId)) {
      res.status(400);
      throw new Error('Please select a valid room.');
    }
    if (!guest?.name?.trim() || !guest?.email?.trim() || !guest?.phone?.trim()) {
      res.status(400);
      throw new Error('Guest name, email and phone are required.');
    }

    const arrival = toUtcDate(checkIn);
    const departure = toUtcDate(checkOut);
    if (!arrival || !departure || departure <= arrival) {
      res.status(400);
      throw new Error('Check-out must be later than check-in. Use valid dates.');
    }

    const room = await Room.findOne({ _id: roomId, isActive: true });
    if (!room) {
      res.status(404);
      throw new Error('The selected room was not found or is inactive.');
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > room.capacity) {
      res.status(400);
      throw new Error(`Guests must be between 1 and this room's capacity (${room.capacity}).`);
    }

    // Date ranges overlap when existing check-in is before the new check-out
    // AND existing check-out is after the new check-in.
    const conflictingBooking = await Booking.findOne({
      room: room._id,
      status: 'confirmed',
      checkIn: { $lt: departure },
      checkOut: { $gt: arrival },
    });

    if (conflictingBooking) {
      res.status(409);
      throw new Error('This room is already booked for some or all of those dates.');
    }

    const email = guest.email.trim().toLowerCase();
    const customer = await Customer.findOneAndUpdate(
      { email },
      {
        $set: {
          name: guest.name.trim(),
          phone: guest.phone.trim(),
          email,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const booking = await Booking.create({
      room: room._id,
      customer: customer._id,
      checkIn: arrival,
      checkOut: departure,
      guests: guestCount,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('room', 'roomNumber type pricePerNight')
      .populate('customer', 'name email phone');

    res.status(201).json(populatedBooking);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) res.status(400);
    next(error);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400);
      throw new Error('Invalid booking ID.');
    }
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    )
      .populate('room', 'roomNumber type pricePerNight')
      .populate('customer', 'name email phone');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found.');
    }
    res.json(booking);
  } catch (error) {
    next(error);
  }
});

export default router;
