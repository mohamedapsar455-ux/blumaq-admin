const { MongoMemoryReplSet } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let replSet;

async function setupDB() {
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    instanceOpts: [{ launchTimeout: 45000 }],
  });
  const uri = replSet.getUri();
  await mongoose.connect(uri);
  return uri;
}

async function teardownDB() {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
}

async function clearDB() {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
}

module.exports = { setupDB, teardownDB, clearDB };
