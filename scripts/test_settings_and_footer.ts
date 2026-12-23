import { app } from '../server/app.ts';
import { connectDB, isDbConnected } from '../server/config/db.ts';
import { generateToken } from '../server/middleware/auth.ts';
import http from 'http';

async function runSettingsTest() {
  console.log('--- Starting Settings & Footer Branch Sync Test Suite ---');

  await connectDB();
  console.log('[Setup] MongoDB Atlas Connected:', isDbConnected());

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(5998, resolve));
  const baseUrl = 'http://localhost:5998';

  const token = generateToken({
    userId: 'admin-tester-id',
    email: 'admin@mycomputer.com.bd',
    role: 'admin',
  });

  try {
    // 1. GET /api/settings
    console.log('\n[TEST 1] GET /api/settings...');
    const getRes = await fetch(`${baseUrl}/api/settings`);
    const getData = await getRes.json();
    console.log('GET /api/settings status:', getRes.status, 'success:', getData.success);
    if (!getData.success || !getData.settings) {
      throw new Error('GET /api/settings failed');
    }
    console.log('Current Footer Branch 1:', getData.settings.footer?.branch1);
    console.log('Current Footer Branch 2:', getData.settings.footer?.branch2);

    // 2. PUT /api/settings with custom branch addresses
    console.log('\n[TEST 2] PUT /api/settings with Satkhira & Jashore branch updates...');
    const payload = {
      footer: {
        aboutText: 'My Computer is Bangladesh’s premier technology destination.',
        hotline: '+8801400523305',
        email: 'salesmycomputer2025@gmail.com',
        openingHours: 'প্রতিদিন: সকাল ১০:০০ - রাত ৮:০০',
        branch1Title: 'সাতক্ষীরা ব্রাঞ্চ',
        branch1: 'সাতক্ষীরা নারিকেল তলা ট্রাক স্ট্যান্ডের অপোজিট সাইডে',
        branch1Phone: '+880 1400-523305',
        branch2Title: 'যশোর ব্রাঞ্চ',
        branch2: 'যশোর জেস টাওয়ার লিফটের ৪',
        branch2Phone: '+880 1400-523305',
        tradeLicense: 'TRAD/DNCC/024881/2023',
        copyrightText: '© 2026 My Computer BD Ltd. All Rights Reserved.',
      }
    };

    const putRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const putData = await putRes.json();
    console.log('PUT /api/settings status:', putRes.status, 'success:', putData.success);
    if (!putData.success) {
      throw new Error(`PUT /api/settings failed: ${putData.error}`);
    }

    const savedFooter = putData.settings.footer;
    console.log('Saved Branch 1:', savedFooter?.branch1);
    console.log('Saved Branch 2:', savedFooter?.branch2);

    if (
      savedFooter?.branch1 !== 'সাতক্ষীরা নারিকেল তলা ট্রাক স্ট্যান্ডের অপোজিট সাইডে' ||
      savedFooter?.branch2 !== 'যশোর জেস টাওয়ার লিফটের ৪'
    ) {
      throw new Error('Branch address mismatch in saved settings');
    }

    // 3. GET /api/settings verification
    console.log('\n[TEST 3] GET /api/settings to verify persistence...');
    const verifyRes = await fetch(`${baseUrl}/api/settings`);
    const verifyData = await verifyRes.json();
    if (
      verifyData.settings.footer?.branch1 !== 'সাতক্ষীরা নারিকেল তলা ট্রাক স্ট্যান্ডের অপোজিট সাইডে' ||
      verifyData.settings.footer?.branch2 !== 'যশোর জেস টাওয়ার লিফটের ৪'
    ) {
      throw new Error('Persistence verification failed');
    }

    console.log('\n=== ALL SETTINGS & FOOTER TESTS PASSED! ===');
  } finally {
    server.close();
    process.exit(0);
  }
}

runSettingsTest().catch(err => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
