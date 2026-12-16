#!/usr/bin/env node

require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../src/config/database');
const { ensureCustomOrderSettings } = require('../src/services/custom-order.service');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await connectDB(process.env.MONGODB_URI, process.env.MONGODB_DB_NAME);
  const settings = await ensureCustomOrderSettings();
  console.log(`Custom jewellery settings ready (${settings._id})`);
}

main().catch((error) => {
  console.error('Unable to seed custom jewellery settings', error.message);
  process.exitCode = 1;
}).finally(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
