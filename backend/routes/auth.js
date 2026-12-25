import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models/index.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const validate = (req, res, next) => { const result = validationResult(req); return result.isEmpty() ? next() : res.status(400).json({ message: result.array()[0].msg }); };
const tokenFor = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar });
router.post('/register', [body('name').trim().isLength({ min: 2 }).withMessage('Name must have at least 2 characters.'), body('email').isEmail().normalizeEmail().withMessage('Enter a valid email.'), body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'), validate], async (req, res, next) => {
  try { const exists = await User.exists({ email: req.body.email }); if (exists) return res.status(409).json({ message: 'An account with this email already exists.' }); const user = await User.create({ name: req.body.name, email: req.body.email, password: await bcrypt.hash(req.body.password, 12) }); res.status(201).json({ token: tokenFor(user), user: safeUser(user) }); } catch (error) { next(error); }
});
router.post('/login', [body('email').isEmail().normalizeEmail().withMessage('Enter a valid email.'), body('password').notEmpty().withMessage('Password is required.'), validate], async (req, res, next) => {
  try { const user = await User.findOne({ email: req.body.email }).select('+password'); if (!user || !await bcrypt.compare(req.body.password, user.password)) return res.status(401).json({ message: 'Email or password is incorrect.' }); res.json({ token: tokenFor(user), user: safeUser(user) }); } catch (error) { next(error); }
});
router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));
router.patch('/me', protect, [body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must have at least 2 characters.'), body('email').optional().isEmail().normalizeEmail().withMessage('Enter a valid email.'), validate], async (req, res, next) => { try { if (req.body.name !== undefined) req.user.name = req.body.name; if (req.body.email !== undefined) req.user.email = req.body.email; await req.user.save(); res.json({ user: safeUser(req.user) }); } catch (error) { next(error); } });
router.patch('/password', protect, [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'), validate], async (req, res, next) => { try { const user = await User.findById(req.user.id).select('+password'); if (!await bcrypt.compare(req.body.currentPassword, user.password)) return res.status(400).json({ message: 'Current password is incorrect.' }); user.password = await bcrypt.hash(req.body.newPassword, 12); await user.save(); res.json({ message: 'Password changed.' }); } catch (error) { next(error); } });
router.post('/forgot-password', (_req, res) => res.status(501).json({ message: 'Password reset email is not configured yet. Contact your workspace administrator.' }));
export default router;
