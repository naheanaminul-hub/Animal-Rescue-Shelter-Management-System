const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { pool } = require('./db');

const seedAdmin = async () => {
  const email = (process.env.ADMIN_SEED_EMAIL || 'admin@pawrescuebd.org').trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_SEED_NAME || 'PawRescue Admin';

  const [existing] = await pool.query('SELECT id, role FROM users WHERE email = ? LIMIT 1', [email]);
  if (existing.length > 0) {
    if (existing[0].role !== 'admin') {
      await pool.query("UPDATE users SET role = 'admin', status = 'active' WHERE id = ?", [
        existing[0].id,
      ]);
      console.log(`✅ Promoted existing user ${email} to admin.`);
    } else {
      console.log(`ℹ️ Admin account ${email} already exists.`);
    }
    await pool.end();
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, phone, address, role, status)
     VALUES (?, ?, ?, '+8801700000000', 'Dhaka, Bangladesh', 'admin', 'active')`,
    [name, email, hash]
  );
  console.log(`✅ Default admin account created: ${email}`);
  await pool.end();
};

seedAdmin().catch((err) => {
  console.error('❌ Failed to seed admin user:', err.message);
  process.exit(1);
});
