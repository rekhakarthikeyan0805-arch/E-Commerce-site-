import { Router } from 'express';
import {
  createOrderWithStockCheck,
  findOrderByIdOrCode,
  listOrdersByUser,
  OrderError,
} from '../db.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';
import {
  cleanString,
  EMAIL_REGEX,
  isValidId,
  PHONE_REGEX,
  PINCODE_REGEX,
} from '../validators.ts';

const router = Router();

// All order routes require authentication
router.use(requireAuth);

// POST /orders
router.post('/', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const rawAddress =
      body.deliveryAddress && typeof body.deliveryAddress === 'object'
        ? (body.deliveryAddress as Record<string, unknown>)
        : {};

    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your order must contain at least one product.' });
      return;
    }
    if (rawItems.length > 50) {
      res.status(400).json({ error: 'Too many distinct items in a single order.' });
      return;
    }

    const requestedItems: Array<{ productId: string; quantity: number }> = [];
    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') {
        res.status(400).json({ error: 'Invalid cart item entry.' });
        return;
      }
      const itemObj = entry as Record<string, unknown>;
      const productId = itemObj.productId;
      const quantity = Number(itemObj.quantity);

      if (!isValidId(productId)) {
        res.status(400).json({ error: 'Invalid product ID in order.' });
        return;
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
        res.status(400).json({ error: 'Quantity must be a whole number between 1 and 999.' });
        return;
      }
      requestedItems.push({ productId, quantity });
    }

    const fullName = cleanString(rawAddress.fullName, 100);
    const email = cleanString(rawAddress.email, 160).toLowerCase();
    const phone = cleanString(rawAddress.phone, 24);
    const address = cleanString(rawAddress.address, 300);
    const city = cleanString(rawAddress.city, 80);
    const state = cleanString(rawAddress.state, 80);
    const pincode = cleanString(rawAddress.pincode, 12);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter the recipient full name.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid contact email address.' });
      return;
    }
    if (!PHONE_REGEX.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (address.length < 6) {
      res.status(400).json({ error: 'Please enter your complete delivery address.' });
      return;
    }
    if (city.length < 2) {
      res.status(400).json({ error: 'Please enter a valid city.' });
      return;
    }
    if (state.length < 2) {
      res.status(400).json({ error: 'Please enter a valid state.' });
      return;
    }
    if (!PINCODE_REGEX.test(pincode)) {
      res.status(400).json({ error: 'Please enter a valid pincode or postal code.' });
      return;
    }

    const order = await createOrderWithStockCheck({
      userId: req.user!.id,
      requestedItems,
      deliveryAddress: {
        fullName,
        email,
        phone,
        address,
        city,
        state,
        pincode,
      },
    });

    res.status(201).json({
      message: 'Order placed successfully.',
      order,
    });
  } catch (err) {
    if (err instanceof OrderError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Unable to process order right now.' });
  }
});

// GET /orders/my-orders
router.get('/my-orders', async (req, res) => {
  try {
    const orders = await listOrdersByUser(req.user!.id);
    res.json(orders);
  } catch (err) {
    console.error('List my orders error:', err);
    res.status(500).json({ error: 'Failed to load your orders.' });
  }
});

// GET /orders/:id
router.get('/:id', async (req, res) => {
  try {
    const idParam = cleanString(req.params.id, 60);
    if (!idParam) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    const order = await findOrderByIdOrCode(idParam);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.user!.id) {
      res.status(403).json({ error: 'You do not have permission to view this order.' });
      return;
    }
    res.json(order);
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ error: 'Failed to fetch order details.' });
  }
});

export default router;
