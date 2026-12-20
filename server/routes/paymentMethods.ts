// src/server/routes/paymentMethods.ts
import { Router } from 'express';
import type { Request, Response } from 'express';
import { verifyAdminToken } from '../middleware/auth.ts';
import { PaymentMethod } from '../models/PaymentMethod.ts';
import { connectDB } from '../config/db.ts';

export const paymentMethodsRouter = Router();

// Helper to ensure DB connection
async function ensureDb() {
  try {
    await connectDB();
  } catch (e) {
    console.warn('[PaymentMethods] DB connection error:', (e as any).message);
  }
}

/** GET /api/payment-methods
 *  Public: returns all active payment methods sorted by displayOrder
 */
paymentMethodsRouter.get('/', async (req: Request, res: Response) => {
  await ensureDb();
  try {
    const showAll = req.query.all === 'true';
    const filter: Record<string, any> = showAll ? {} : { status: 'active' };
    const methods = await PaymentMethod.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    res.json({ success: true, methods });
  } catch (err: any) {
    console.error('[GET payment methods] error:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch payment methods' });
  }
});

/** POST /api/payment-methods
 *  Admin protected: create a new payment method
 */
paymentMethodsRouter.post('/', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDb();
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
    res.status(201).json({ success: true, method: newMethod });
  } catch (err: any) {
    console.error('[POST payment method] error:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to create payment method' });
  }
});

/** PUT /api/payment-methods/:id
 *  Admin protected: update an existing method
 */
paymentMethodsRouter.put('/:id', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDb();
  const { id } = req.params;
  const updates = req.body;
  try {
    const updated = await PaymentMethod.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Payment method not found' });
    }
    res.json({ success: true, method: updated });
  } catch (err: any) {
    console.error('[PUT payment method] error:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to update payment method' });
  }
});

/** DELETE /api/payment-methods/:id
 *  Admin protected: delete a payment method
 */
paymentMethodsRouter.delete('/:id', verifyAdminToken, async (req: Request, res: Response) => {
  await ensureDb();
  const { id } = req.params;
  try {
    const deleted = await PaymentMethod.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Payment method not found' });
    }
    res.json({ success: true, message: 'Payment method deleted' });
  } catch (err: any) {
    console.error('[DELETE payment method] error:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to delete payment method' });
  }
});
