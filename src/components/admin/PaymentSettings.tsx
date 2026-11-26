// src/components/admin/PaymentSettings.tsx
import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import type { PaymentMethod } from '../../types/paymentMethod';
import { Loader2 } from 'lucide-react';

export const PaymentSettings: React.FC = () => {
  const { addToast } = useStore();
  const token =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('mc_admin_token') || localStorage.getItem('mc_admin_token')
      : null;
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMethods = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payment-methods', { headers: { Authorization: `Bearer ${token || ''}` } });
      const data = await res.json();
      if (res.ok && data.success) setMethods(data.methods);
      else throw new Error(data.error || 'Failed to load payment methods');
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  // Handlers for add/edit/delete will be implemented later
  return (
    <div className="p-6 bg-white rounded-2xl shadow">
      <h2 className="text-xl font-bold mb-4">Payment Settings</h2>
      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <div className="space-y-4">
          {methods.map((m) => (
            <div key={m._id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                {m.logoUrl ? <img src={m.logoUrl} alt={m.methodName} className="h-8 w-8 object-contain" /> : null}
                <div>
                  <div className="font-medium">{m.methodName}</div>
                  <div className="text-sm text-gray-600">{m.holderName} – {m.accountNumber}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={m.status === 'active' ? 'text-emerald-600' : 'text-gray-500'}>
                  {m.status === 'active' ? 'Active' : 'Inactive'}
                </span>
                {/* placeholder for edit/delete buttons */}
                <button className="text-blue-600 hover:underline">Edit</button>
                <button className="text-red-600 hover:underline">Delete</button>
              </div>
            </div>
          ))}
          <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded" onClick={() => addToast('Info', 'Add new method UI not implemented yet', 'info')}>Add New Payment Method</button>
        </div>
      )}
    </div>
  );
};
