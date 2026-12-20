import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  findProductById,
  listProducts,
  updateProduct,
} from '../db.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';
import { cleanString, isValidId, validateProductInput } from '../validators.ts';

const router = Router();

// GET /products
router.get('/', async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? cleanString(req.query.search, 100) : '';
    const category =
      typeof req.query.category === 'string' ? cleanString(req.query.category, 60) : '';
    const products = await listProducts({ search, category });
    res.json(products);
  } catch (err) {
    console.error('List products error:', err);
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// POST /products (preserves Task 1 functionality with strict validation)
router.post('/', async (req, res) => {
  try {
    const validation = validateProductInput(req.body, false);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error || 'Invalid product details.' });
      return;
    }
    const created = await createProduct({
      name: validation.data.name!,
      price: validation.data.price!,
      description: validation.data.description!,
      category: validation.data.category || 'Essentials',
      stock: validation.data.stock ?? 10,
      image: validation.data.image || '',
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

// GET /products/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      res.status(400).json({ error: 'Invalid product ID format.' });
      return;
    }
    const product = await findProductById(id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(product);
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ error: 'Failed to load product details.' });
  }
});

// PUT /products/:id (protected)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      res.status(400).json({ error: 'Invalid product ID format.' });
      return;
    }
    const validation = validateProductInput(req.body, true);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error || 'Invalid product update.' });
      return;
    }
    const updated = await updateProduct(id, validation.data);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

// DELETE /products/:id (protected)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      res.status(400).json({ error: 'Invalid product ID format.' });
      return;
    }
    const deleted = await deleteProduct(id);
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

export default router;
