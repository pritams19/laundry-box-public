/**
 * Bootstrap Script - Create First Admin User
 * 
 * This script creates the first admin user in the database.
 * Run this ONCE after setting up your database.
 * 
 * Usage:
 *   npm run bootstrap
 *   or
 *   node scripts/create-admin.js
 */

import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const BCRYPT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function createFirstAdmin() {
  let client;
  
  try {
    console.log('🔌 Connecting to database...');
    client = await pool.connect();
    console.log('✅ Connected to database');

    // Check if any users exist
    const existingUsers = await client.query('SELECT COUNT(*) as count FROM users');
    const userCount = parseInt(existingUsers.rows[0].count);

    if (userCount > 0) {
      console.log('⚠️  Users already exist in the database.');
      console.log(`   Found ${userCount} user(s).`);
      console.log('   Aborting to prevent duplicate admin users.');
      console.log('   If you want to create another admin, use the application UI or API.');
      return;
    }

    console.log('\n📝 Creating first admin user...\n');

    // Admin user details
    const adminUser = {
      id: uuidv4(),
      name: 'System Administrator',
      username: 'admin',
      password: 'Admin@12345', // Default password - CHANGE THIS after first login!
      role: 'admin',
      isActive: true,
      email: 'admin@laundrybox.local',
      phoneNumber: null,
      address: null,
    };

    // Hash the password
    console.log('🔐 Hashing password...');
    const passwordHash = await bcrypt.hash(adminUser.password, BCRYPT_SALT_ROUNDS);
    console.log('✅ Password hashed');

    // Insert admin user
    console.log('💾 Inserting admin user into database...');
    await client.query(
      `INSERT INTO users (
        id, name, username, password_hash, role, is_active, 
        email, phone_number, address, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [
        adminUser.id,
        adminUser.name,
        adminUser.username,
        passwordHash,
        adminUser.role,
        adminUser.isActive,
        adminUser.email,
        adminUser.phoneNumber,
        adminUser.address,
      ]
    );

    console.log('✅ Admin user created successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Username: ${adminUser.username}`);
    console.log(`   Password: ${adminUser.password}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  IMPORTANT: Change this password after first login!\n');
    console.log('🌐 You can now login at: http://localhost:5173/auth');
    console.log('');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Run the script
createFirstAdmin()
  .then(() => {
    console.log('✅ Bootstrap completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Bootstrap failed:', error.message);
    process.exit(1);
  });
