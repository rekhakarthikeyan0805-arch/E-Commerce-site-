import bcrypt from 'bcryptjs';
import { Router, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { COOKIE_NAME, JWT_SECRET, TOKEN_TTL_SECONDS } from '../config.ts';
import { createUser, findUserByEmail } from '../db.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';
import { cleanString, EMAIL_REGEX } from '../validators.ts';

const router = Router();

function issueSessionCookie(res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${TOKEN_TTL_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function signToken(user: { id: string; email: string; fullName: string }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.fullName },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL_SECONDS }
  );
}

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const fullName = cleanString(body.fullName ?? body.name, 100);
    const email = cleanString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword =
      body.confirmPassword !== undefined ? String(body.confirmPassword) : undefined;

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (password.length > 128) {
      res.status(400).json({ error: 'Password is too long.' });
      return;
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser({ fullName, email, passwordHash });
    const token = signToken(user);
    issueSessionCookie(res, token);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = cleanString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please enter a valid email and password.' });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(user);
    issueSessionCookie(res, token);

    res.json({
      message: 'Signed in successfully.',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// POST /auth/logout
router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ message: 'Signed out successfully.' });
});

// GET /auth/profile (protected)
router.get('/profile', requireAuth, (req, res) => {
  res.json({
    user: req.user,
  });
});

export default router;
