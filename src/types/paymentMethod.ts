// src/types/paymentMethod.ts
export interface PaymentMethod {
  _id: string;
  methodName: string;
  holderName: string;
  accountNumber: string;
  accountType: string;
  logoUrl: string;
  instructions: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}
