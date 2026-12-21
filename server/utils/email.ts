import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const ADMIN_ORDER_EMAIL =
  process.env.ADMIN_ORDER_EMAIL?.trim() || 'salesmycomputer2025@gmail.com';

function createTransporter() {
  const user = process.env.EMAIL_USER?.trim() || process.env.SMTP_USER?.trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || '').replace(/\s+/g, '');

  if (!user || !pass) {
    return null;
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (host) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

function getSenderAddress(): string {
  const user =
    process.env.EMAIL_USER?.trim() ||
    process.env.SMTP_USER?.trim() ||
    ADMIN_ORDER_EMAIL;
  return `"My Computer BD" <${user}>`;
}

function buildItemsTableRows(items: any[]): string {
  if (!Array.isArray(items) || items.length === 0) {
    return '<tr><td colspan="4" style="padding:10px;border-bottom:1px solid #e2e8f0;">No items</td></tr>';
  }
  return items
    .map((item) => {
      const name = String(item.name || 'Product');
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.unitPrice || 0);
      const subtotal = Number(item.subtotal || unitPrice * qty);
      return `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${name}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#334155;font-size:13px;text-align:center;">${qty}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#334155;font-size:13px;text-align:right;">৳${unitPrice.toLocaleString()}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;text-align:right;font-weight:700;">৳${subtotal.toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');
}

export async function sendNewOrderAdminEmail(order: any): Promise<{ sent: boolean; reason?: string }> {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Email Notice] EMAIL_USER / EMAIL_PASS not configured. Skipped admin order email for', order?.orderId);
    return { sent: false, reason: 'SMTP credentials not configured' };
  }

  try {
    const orderId = order.orderId || 'N/A';
    const customer = order.customer || {};
    const delivery = order.delivery || {};
    const subtotal = Number(order.subtotal || 0);
    const deliveryCharge = Number(order.deliveryCharge || 0);
    const grandTotal = Number(order.grandTotal || 0);

    const html = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
        <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
          <h2 style="margin:0;font-size:18px;">New Order Placed — #${orderId}</h2>
          <p style="margin:6px 0 0;font-size:12px;color:#cbd5e1;">My Computer BD Storefront Notification</p>
        </div>
        <div style="padding:24px;">
          <h3 style="margin:0 0 10px;font-size:14px;color:#0f172a;">Customer Information</h3>
          <p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Name:</strong> ${customer.name || 'N/A'}</p>
          <p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Phone:</strong> ${customer.phone || 'N/A'}</p>
          <p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Email:</strong> ${customer.email || 'N/A'}</p>
          <p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Address:</strong> ${delivery.address || ''}${delivery.area ? `, ${delivery.area}` : ''}, ${delivery.district || ''}</p>
          ${delivery.note ? `<p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Note:</strong> ${delivery.note}</p>` : ''}

          <h3 style="margin:20px 0 10px;font-size:14px;color:#0f172a;">Payment Details</h3>
          <p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Method:</strong> ${order.paymentMethod || 'Cash on Delivery'}</p>
          ${order.senderNumber ? `<p style="margin:4px 0;font-size:13px;color:#334155;"><strong>Sender Number:</strong> ${order.senderNumber}</p>` : ''}
          ${order.trxId ? `<p style="margin:4px 0;font-size:13px;color:#334155;"><strong>TrxID:</strong> ${order.trxId}</p>` : ''}

          <h3 style="margin:20px 0 10px;font-size:14px;color:#0f172a;">Ordered Items</h3>
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;">
            <thead>
              <tr style="background:#f8fafc;">
                <th style="padding:10px 12px;text-align:left;font-size:12px;color:#475569;">Product</th>
                <th style="padding:10px 12px;text-align:center;font-size:12px;color:#475569;">Qty</th>
                <th style="padding:10px 12px;text-align:right;font-size:12px;color:#475569;">Unit Price</th>
                <th style="padding:10px 12px;text-align:right;font-size:12px;color:#475569;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${buildItemsTableRows(order.items)}
            </tbody>
          </table>

          <div style="margin-top:16px;padding:12px 16px;background:#f8fafc;border-radius:8px;font-size:13px;color:#0f172a;">
            <p style="margin:4px 0;"><strong>Subtotal:</strong> ৳${subtotal.toLocaleString()}</p>
            <p style="margin:4px 0;"><strong>Delivery Charge:</strong> ৳${deliveryCharge.toLocaleString()}</p>
            <p style="margin:6px 0 0;font-size:15px;color:#2563eb;"><strong>Grand Total: ৳${grandTotal.toLocaleString()}</strong></p>
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: getSenderAddress(),
      to: ADMIN_ORDER_EMAIL,
      replyTo: customer.email || undefined,
      subject: `New Order #${orderId} - ${customer.name || 'Customer'} (৳${grandTotal.toLocaleString()})`,
      html,
    });

    console.log(`[Email Sent] New order alert sent to ${ADMIN_ORDER_EMAIL} for #${orderId}`);
    return { sent: true };
  } catch (err: any) {
    console.error('[Email Error - Admin New Order]:', err?.message || err);
    return { sent: false, reason: err?.message || 'Failed to send email' };
  }
}

export async function sendOrderConfirmedCustomerEmail(order: any): Promise<{ sent: boolean; reason?: string }> {
  const customerEmail = order?.customer?.email?.trim();
  if (!customerEmail) {
    console.warn('[Email Notice] No customer email on order', order?.orderId);
    return { sent: false, reason: 'Customer email missing' };
  }

  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Email Notice] EMAIL_USER / EMAIL_PASS not configured. Skipped confirmation email to', customerEmail);
    return { sent: false, reason: 'SMTP credentials not configured' };
  }

  try {
    const orderId = order.orderId || 'N/A';
    const customer = order.customer || {};
    const delivery = order.delivery || {};
    const subtotal = Number(order.subtotal || 0);
    const deliveryCharge = Number(order.deliveryCharge || 0);
    const grandTotal = Number(order.grandTotal || 0);

    const html = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
        <div style="background:#16a34a;color:#ffffff;padding:22px 24px;">
          <h2 style="margin:0;font-size:20px;">Your Order is Confirmed!</h2>
          <p style="margin:6px 0 0;font-size:13px;color:#dcfce7;">Order ID: #${orderId} • My Computer BD</p>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;font-size:14px;color:#0f172a;">
            Hello <strong>${customer.name || 'Valued Customer'}</strong>,
          </p>
          <p style="margin:0 0 18px;font-size:13px;color:#334155;line-height:1.6;">
            Thank you for shopping with <strong>My Computer BD</strong>! Your order <strong>#${orderId}</strong> has been confirmed by our team and is now being prepared for delivery.
          </p>

          <h3 style="margin:0 0 10px;font-size:14px;color:#0f172a;">Order Summary</h3>
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;">
            <thead>
              <tr style="background:#f8fafc;">
                <th style="padding:10px 12px;text-align:left;font-size:12px;color:#475569;">Product</th>
                <th style="padding:10px 12px;text-align:center;font-size:12px;color:#475569;">Qty</th>
                <th style="padding:10px 12px;text-align:right;font-size:12px;color:#475569;">Unit Price</th>
                <th style="padding:10px 12px;text-align:right;font-size:12px;color:#475569;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${buildItemsTableRows(order.items)}
            </tbody>
          </table>

          <div style="margin-top:16px;padding:12px 16px;background:#f8fafc;border-radius:8px;font-size:13px;color:#0f172a;">
            <p style="margin:4px 0;"><strong>Subtotal:</strong> ৳${subtotal.toLocaleString()}</p>
            <p style="margin:4px 0;"><strong>Delivery Charge:</strong> ৳${deliveryCharge.toLocaleString()}</p>
            <p style="margin:6px 0 0;font-size:15px;color:#16a34a;"><strong>Total Payable: ৳${grandTotal.toLocaleString()}</strong></p>
          </div>

          <div style="margin-top:18px;font-size:13px;color:#334155;">
            <p style="margin:4px 0;"><strong>Payment Method:</strong> ${order.paymentMethod || 'Cash on Delivery'}</p>
            <p style="margin:4px 0;"><strong>Delivery Address:</strong> ${delivery.address || ''}${delivery.area ? `, ${delivery.area}` : ''}, ${delivery.district || ''}</p>
          </div>

          <p style="margin:20px 0 0;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:14px;">
            Need help? Call/WhatsApp us at <strong>01400523305</strong> or reply to this email.<br/>
            Thank you for choosing <strong>My Computer BD</strong>!
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: getSenderAddress(),
      to: customerEmail,
      subject: `Order Confirmed #${orderId} - My Computer BD`,
      html,
    });

    console.log(`[Email Sent] Confirmation sent to ${customerEmail} for #${orderId}`);
    return { sent: true };
  } catch (err: any) {
    console.error('[Email Error - Customer Confirmation]:', err?.message || err);
    return { sent: false, reason: err?.message || 'Failed to send email' };
  }
}
