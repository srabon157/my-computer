// PaymentMethod model for dynamic payment settings
import mongoose, { Schema, Document } from 'mongoose';

export interface IPaymentMethod extends Document {
  methodName: string; // e.g., 'bKash', 'Nagad'
  holderName: string;
  accountNumber: string;
  accountType: string; // Personal / Merchant / Agent / Other
  logoUrl: string; // URL to uploaded logo
  instructions: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentMethodSchema = new Schema<IPaymentMethod>(
  {
    methodName: { type: String, required: true, unique: true },
    holderName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    accountType: { type: String, default: 'Personal' },
    logoUrl: { type: String, default: '' },
    instructions: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PaymentMethod = mongoose.model<IPaymentMethod>('PaymentMethod', PaymentMethodSchema);
