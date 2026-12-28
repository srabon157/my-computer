export interface QuotationItem {
  name: string;
  slotLabel?: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

function numberToWords(num: number): string {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return 'Zero';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertBelowThousand = (val: number): string => {
    let str = '';
    if (val >= 100) {
      str += `${ones[Math.floor(val / 100)]} Hundred `;
      val %= 100;
    }
    if (val >= 20) {
      str += `${tens[Math.floor(val / 10)]} `;
      val %= 10;
    }
    if (val > 0) {
      str += `${ones[val]} `;
    }
    return str.trim();
  };

  let remaining = n;
  const parts: string[] = [];

  if (remaining >= 10000000) {
    parts.push(`${convertBelowThousand(Math.floor(remaining / 10000000))} Crore`);
    remaining %= 10000000;
  }
  if (remaining >= 100000) {
    parts.push(`${convertBelowThousand(Math.floor(remaining / 100000))} Lakh`);
    remaining %= 100000;
  }
  if (remaining >= 1000) {
    parts.push(`${convertBelowThousand(Math.floor(remaining / 1000))} Thousand`);
    remaining %= 1000;
  }
  if (remaining > 0) {
    parts.push(convertBelowThousand(remaining));
  }

  return parts.join(' ').trim();
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openQuotationDocument(options: {
  title: 'PC BUILDER QUOTATION' | 'CC BUILDER QUOTATION';
  items: QuotationItem[];
  logoUrl?: string;
}) {
  const { title, items, logoUrl = '/images/quotation-logo.png' } = options;

  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const yy = String(yyyy).slice(-2);
  const dateStr = `${dd}/${mm}/${yyyy}`;
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const quoteNo = `#QTN-${yy}${mm}${dd}${String(Math.floor(100 + Math.random() * 900))}`;

  const grandTotal = items.reduce((sum, item) => sum + item.amount, 0);
  const words = `${numberToWords(grandTotal)} Taka Only.`;

  const minRows = Math.max(5, items.length);
  const rowsHtml = Array.from({ length: minRows })
    .map((_, idx) => {
      const item = items[idx];
      const rowNum = String(idx + 1).padStart(2, '0');
      if (!item) {
        return `
          <tr>
            <td class="mc-q-center">${rowNum}</td>
            <td>&nbsp;</td>
            <td class="mc-q-center"></td>
            <td class="mc-q-right"></td>
            <td class="mc-q-right"></td>
          </tr>
        `;
      }
      const desc = item.slotLabel
        ? `<strong>${escapeHtml(item.slotLabel)}:</strong> ${escapeHtml(item.name)}`
        : escapeHtml(item.name);
      return `
        <tr>
          <td class="mc-q-center">${rowNum}</td>
          <td>${desc}</td>
          <td class="mc-q-center">${item.quantity}</td>
          <td class="mc-q-right">৳${item.unitPrice.toLocaleString()}</td>
          <td class="mc-q-right">৳${item.amount.toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');

  // Remove any existing overlay/styles
  document.getElementById('mc-quotation-overlay')?.remove();
  document.getElementById('mc-quotation-styles')?.remove();

  // Inject scoped styles + @media print rules (100% compatible with Vercel HTTPS, zero iframe/popup issues)
  const styleEl = document.createElement('style');
  styleEl.id = 'mc-quotation-styles';
  styleEl.textContent = `
    #mc-quotation-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(4px);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      overflow-y: auto;
      font-family: 'Segoe UI', Arial, sans-serif;
    }
    .mc-q-toolbar {
      width: 100%;
      max-width: 820px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 14px 14px 0 0;
      border: 1px solid #334155;
      border-bottom: none;
      flex-shrink: 0;
    }
    .mc-q-page {
      width: 100%;
      max-width: 820px;
      min-height: 1020px;
      background: #ffffff;
      color: #0f172a;
      padding: 32px 38px 24px;
      border-radius: 0 0 14px 14px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex-shrink: 0;
    }
    .mc-q-header-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border: 1.5px dashed #64748b;
      margin-bottom: 10px;
    }
    .mc-q-header-left {
      padding: 14px 18px;
      border-right: 1.5px dashed #64748b;
      display: flex;
      align-items: center;
    }
    .mc-q-header-left img {
      max-height: 68px;
      max-width: 260px;
      object-fit: contain;
      background: transparent;
    }
    .mc-q-header-right {
      padding: 14px 18px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: center;
    }
    .mc-q-heading {
      font-size: 28px;
      font-weight: 900;
      letter-spacing: 1px;
      color: #0f172a;
      line-height: 1.1;
    }
    .mc-q-subheading {
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      letter-spacing: 0.8px;
      margin-top: 4px;
    }
    .mc-q-info-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border: 1.5px dashed #64748b;
      background: #f8fafc;
      margin-bottom: 20px;
      font-size: 12px;
      line-height: 1.65;
    }
    .mc-q-info-left {
      padding: 12px 16px;
      border-right: 1.5px dashed #64748b;
    }
    .mc-q-info-right {
      padding: 12px 16px;
      text-align: right;
    }
    .mc-q-label {
      font-weight: 800;
      font-size: 11px;
      text-transform: uppercase;
      margin-top: 10px;
      color: #0f172a;
    }
    .mc-q-section-title {
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 0.4px;
      margin-bottom: 8px;
      text-transform: uppercase;
      color: #0f172a;
    }
    .mc-q-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    .mc-q-table th {
      background: #1b5e96;
      color: #ffffff;
      font-weight: 800;
      padding: 9px 10px;
      border: 1px solid #0f172a;
      text-transform: uppercase;
      font-size: 11px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .mc-q-table td {
      border: 1px solid #0f172a;
      padding: 7px 10px;
      vertical-align: middle;
    }
    .mc-q-center { text-align: center; }
    .mc-q-right { text-align: right; }
    .mc-q-total-row td {
      font-weight: 900;
      font-size: 13px;
      background: #ffffff;
    }
    .mc-q-summary {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    .mc-q-summary td {
      border: 1px solid #94a3b8;
      padding: 8px 12px;
      font-size: 12.5px;
    }
    .mc-q-grand {
      background: #e8eef5;
      font-weight: 900;
      font-size: 13.5px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .mc-q-words {
      margin-top: 12px;
      font-size: 12px;
      font-weight: 800;
      color: #0f172a;
    }
    .mc-q-terms {
      margin-top: 14px;
      font-size: 10.5px;
      color: #475569;
      line-height: 1.55;
    }
    .mc-q-terms-title {
      font-size: 11.5px;
      font-weight: 900;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .mc-q-terms ol {
      padding-left: 16px;
      list-style-type: decimal;
    }
    .mc-q-terms li { margin-bottom: 2px; }
    .mc-q-sigs {
      display: flex;
      justify-content: space-between;
      margin-top: 56px;
      padding: 0 12px;
    }
    .mc-q-sig-box {
      width: 210px;
      text-align: center;
      border-top: 1.5px solid #0f172a;
      padding-top: 6px;
      font-size: 11px;
      color: #475569;
      font-weight: 600;
    }
    .mc-q-footer {
      text-align: center;
      font-size: 10.5px;
      color: #64748b;
      margin-top: 32px;
    }
    @media print {
      #root,
      body > *:not(#mc-quotation-overlay) {
        display: none !important;
      }
      #mc-quotation-overlay {
        position: static !important;
        background: #ffffff !important;
        padding: 0 !important;
        overflow: visible !important;
        display: block !important;
      }
      .mc-q-toolbar {
        display: none !important;
      }
      .mc-q-page {
        box-shadow: none !important;
        border-radius: 0 !important;
        max-width: 100% !important;
        min-height: auto !important;
        padding: 12px 18px !important;
      }
    }
  `;
  document.head.appendChild(styleEl);

  const overlay = document.createElement('div');
  overlay.id = 'mc-quotation-overlay';
  overlay.innerHTML = `
    <div class="mc-q-toolbar">
      <span style="font-size:13px;font-weight:700;">Quotation Preview — ${quoteNo}</span>
      <div style="display:flex;gap:10px;">
        <button id="mc-quote-print-btn" style="background:#2563eb;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;">Print / Download PDF</button>
        <button id="mc-quote-close-btn" style="background:#334155;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;">Close</button>
      </div>
    </div>

    <div class="mc-q-page">
      <div>
        <div class="mc-q-header-box">
          <div class="mc-q-header-left">
            <img src="${logoUrl}" alt="My Computer" onerror="this.style.display='none'" />
          </div>
          <div class="mc-q-header-right">
            <div class="mc-q-heading">QUOTATION</div>
            <div class="mc-q-subheading">${escapeHtml(title)}</div>
          </div>
        </div>

        <div class="mc-q-info-box">
          <div class="mc-q-info-left">
            <div>Katia, Narkeltola More, Satkhira.</div>
            <div>+880 1400 523305</div>
            <div>salesmycomputer2025@gmail.com</div>
            <div class="mc-q-label">QUOTATION FOR</div>
          </div>
          <div class="mc-q-info-right">
            <div><strong>QUOTATION NO. ${quoteNo}</strong></div>
            <div>DATE: ${dateStr}</div>
            <div>QUOTATION BY My Computer</div>
          </div>
        </div>

        <div class="mc-q-section-title">QUOTATION DETAILS</div>
        <table class="mc-q-table">
          <thead>
            <tr>
              <th style="width: 48px;">#</th>
              <th>PRODUCT DESCRIPTION</th>
              <th style="width: 72px;">QTY</th>
              <th style="width: 115px;">UNIT PRICE</th>
              <th style="width: 120px;">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="mc-q-total-row">
              <td colspan="3" style="border-bottom:none;border-left:none;"></td>
              <td class="mc-q-center">TOTAL</td>
              <td class="mc-q-right">৳${grandTotal.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        <table class="mc-q-summary">
          <tr>
            <td style="width: 50%;">Subtotal</td>
            <td class="mc-q-right">৳${grandTotal.toLocaleString()}</td>
          </tr>
          <tr class="mc-q-grand">
            <td>GRAND TOTAL</td>
            <td class="mc-q-right">৳${grandTotal.toLocaleString()}</td>
          </tr>
        </table>

        <div class="mc-q-words">Amount in words: ${words}</div>

        <div class="mc-q-terms">
          <div class="mc-q-terms-title">TERMS &amp; CONDITIONS</div>
          <ol>
            <li>Goods once sold will not be refunded or exchanged.</li>
            <li>Products covered by warranty will be repaired or replaced by the manufacturer.</li>
            <li>The warranty process and fix duration are controlled by the manufacturer.</li>
            <li>Manufacturer warranty does not cover remote controls, software, data, passwords/BIOS passwords, cartridges, toner, heads, rollers, drums, element covers, maintenance kits, supplied cables, gifts/free items or zero-priced products, GPUs used in data mining, removed stickers or tampered serials, compatible toner/ink use, fungus or damp, up to 3 display dots, display scratches, liquid spillage, burnt or physically damaged items, conditional products, or partial/incomplete product claims.</li>
          </ol>
        </div>

        <div class="mc-q-sigs">
          <div class="mc-q-sig-box">Customer Signature</div>
          <div class="mc-q-sig-box">Authorized Signature</div>
        </div>
      </div>

      <div class="mc-q-footer">
        Thank you for choosing My Computer. | Printed on ${dateStr} ${timeStr} by My Computer
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const closeOverlay = () => {
    overlay.remove();
    styleEl.remove();
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay();
  });

  overlay.querySelector('#mc-quote-close-btn')?.addEventListener('click', closeOverlay);
  overlay.querySelector('#mc-quote-print-btn')?.addEventListener('click', () => {
    const rootEl = document.getElementById('root');
    const prevDisplay = rootEl ? rootEl.style.display : '';
    if (rootEl) rootEl.style.display = 'none';
    const restore = () => {
      if (rootEl) rootEl.style.display = prevDisplay;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
    setTimeout(restore, 1000);
  });
}
