// src/server/routes/paymentMethods.ts
import { Router } from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyAdminToken } from '../middleware/auth.ts';
import { PaymentMethod } from '../models/PaymentMethod.ts';
import { connectDB, isDbConnected } from '../config/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const PAYMENT_METHODS_FILE = path.resolve(DATA_DIR, 'paymentMethods.json');

export const paymentMethodsRouter = Router();

const DEFAULT_PAYMENT_METHODS = [
  {
    _id: 'default-bkash',
    methodName: 'bKash',
    holderName: 'My Computer',
    accountNumber: '01400523305',
    accountType: 'Personal',
    logoUrl: '',
    instructions: 'Send Money to our official bKash Personal number and enter your TrxID.',
    status: 'active',
    displayOrder: 1,
  },
  {
    _id: 'default-nagad',
    methodName: 'Nagad',
    holderName: 'My Computer',
    accountNumber: '01400523305',
    accountType: 'Personal',
    logoUrl: '',
    instructions: 'Send Money to our official Nagad Personal number and enter your TrxID.',
    status: 'active',
    displayOrder: 2,
  },
  {
    _id: 'default-rocket',
    methodName: 'Rocket',
    holderName: 'My Computer',
    accountNumber: '01400523305',
    accountType: 'Personal',
    logoUrl: '',
    instructions: 'Send Money to our official Rocket Personal number and enter your TrxID.',
    status: 'active',
    displayOrder: 3,
  },
  {
    _id: 'default-upay',
    methodName: 'Upay',
    holderName: 'My Computer',
    accountNumber: '01400523305',
    accountType: 'Personal',
    logoUrl: '',
    instructions: 'Send Money to our official Upay Personal number and enter your TrxID.',
    status: 'active',
    displayOrder: 4,
  },
];

function getLocalMethods(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(PAYMENT_METHODS_FILE)) {
      fs.writeFileSync(PAYMENT_METHODS_FILE, JSON.stringify(DEFAULT_PAYMENT_METHODS, null, 2), 'utf8');
      return [...DEFAULT_PAYMENT_METHODS];
    }
    const raw = fs.readFileSync(PAYMENT_METHODS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    fs.writeFileSync(PAYMENT_METHODS_FILE, JSON.stringify(DEFAULT_PAYMENT_METHODS, null, 2), 'utf8');
    return [...DEFAULT_PAYMENT_METHODS];
  } catch {
    return [...DEFAULT_PAYMENT_METHODS];
  }
}

function saveLocalMethods(methods: any[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(PAYMENT_METHODS_FILE, JSON.stringify(methods, null, 2), 'utf8');
  } catch (err) {
    console.warn('[PaymentMethods] Local save skipped:', (err as any)?.message);
  }
}

async function ensureDbAndSeed() {
  try {
    await connectDB();
    if (isDbConnected()) {
      const count = await PaymentMethod.countDocuments();
      if (count === 0) {
        for (const m of DEFAULT_PAYMENT_METHODS) {
          const { _id, ...rest } = m;
          await PaymentMethod.findOneAndUpdate(
            { methodName: rest.methodName },
            { $setOnInsert: rest },
            { upsert: true }
          );
        }
      }
    }
  } catch (e) {
    console.warn('[PaymentMethods] DB connection notice:', (e as any).message);
  }
}

/** GET /api/payment-methods
 *  Public: returns all active payment methods (or all if ?all=true) sorted by displayOrder
 */
paymentMethodsRouter.get('/', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  await ensureDbAndSeed();
  try {
    const showAll = req.query.all === 'true';
    if (isDbConnected()) {
      const filter: Record<string, any> = showAll ? {} : { status: 'active' };
      const methods = await PaymentMethod.find(filter)
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
      return res.json({ success: true, methods });
    }

    let methods = getLocalMethods();
    if (!showAll) {
      methods = methods.filter(m => m.status === 'active');
    }
    methods.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    return res.json({ success: true, methods });
  } catch (err: any) {
    console.error('[GET payment methods] error:', err);
    return res.json({ success: true, methods: getLocalMethods() });
  }
});

/** POST /api/payment-methods
 *  Admin protected: create a new payment method
 */
paymentMethodsRouter.post('/', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDbAndSeed();
  const {
    methodName,
    holderName = 'My Computer',
    accountNumber,
    accountType = 'Personal',
    logoUrl = '',
    instructions = '',
    status = 'active',
    displayOrder = 0,
  } = req.body;

  const cleanName = (methodName || '').trim();
  const cleanHolder = (holderName || 'My Computer').trim();
  const cleanNumber = (accountNumber || '').trim();
  if (!cleanName || !cleanNumber) {
    return res.status(400).json({ success: false, error: 'Method name and account number are required' });
  }

  try {
    if (isDbConnected()) {
      const existing = await PaymentMethod.findOne({ methodName: cleanName });
      if (existing) {
        return res.status(409).json({ success: false, error: 'Payment method with this name already exists' });
      }
      const newMethod = new PaymentMethod({
        methodName: cleanName,
        holderName: cleanHolder,
        accountNumber: cleanNumber,
        accountType,
        logoUrl,
        instructions,
        status,
        displayOrder: Number(displayOrder) || 0,
      });
      await newMethod.save();
      return res.status(201).json({ success: true, method: newMethod });
    }

    const local = getLocalMethods();
    if (local.some(m => m.methodName.toLowerCase() === cleanName.toLowerCase())) {
      return res.status(409).json({ success: false, error: 'Payment method with this name already exists' });
    }
    const created = {
      _id: `pm-${Date.now()}`,
      methodName: cleanName,
      holderName: cleanHolder,
      accountNumber: cleanNumber,
      accountType,
      logoUrl,
      instructions,
      status,
      displayOrder: Number(displayOrder) || local.length + 1,
    };
    local.push(created);
    saveLocalMethods(local);
    return res.status(201).json({ success: true, method: created });
  } catch (err: any) {
    console.error('[POST payment method] error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Failed to create payment method' });
  }
});

/** PUT /api/payment-methods/:id
 *  Admin protected: update an existing method
 */
paymentMethodsRouter.put('/:id', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDbAndSeed();
  const { id } = req.params;
  const updates = { ...req.body };
  delete updates._id;

  try {
    if (isDbConnected()) {
      const updated = await PaymentMethod.findByIdAndUpdate(id, updates, { new: true });
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Payment method not found' });
      }
      return res.json({ success: true, method: updated });
    }

    const local = getLocalMethods();
    const idx = local.findIndex(m => m._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Payment method not found' });
    }
    local[idx] = { ...local[idx], ...updates, _id: id };
    saveLocalMethods(local);
    return res.json({ success: true, method: local[idx] });
  } catch (err: any) {
    console.error('[PUT payment method] error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Failed to update payment method' });
  }
});

/** DELETE /api/payment-methods/:id
 *  Admin protected: delete a payment method
 */
paymentMethodsRouter.delete('/:id', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDbAndSeed();
  const { id } = req.params;

  try {
    if (isDbConnected()) {
      const deleted = await PaymentMethod.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Payment method not found' });
      }
      return res.json({ success: true, message: 'Payment method deleted' });
    }

    const local = getLocalMethods();
    const filtered = local.filter(m => m._id !== id);
    if (filtered.length === local.length) {
      return res.status(404).json({ success: false, error: 'Payment method not found' });
    }
    saveLocalMethods(filtered);
    return res.json({ success: true, message: 'Payment method deleted' });
  } catch (err: any) {
    console.error('[DELETE payment method] error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Failed to delete payment method' });
  }
});
