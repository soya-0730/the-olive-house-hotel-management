import { Router } from 'express';
import Customer from '../models/Customer.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    next(error);
  }
});

export default router;
