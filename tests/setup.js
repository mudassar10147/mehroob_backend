const mongoose = require('mongoose');
const config = require('../src/config');

// Setup test database
beforeAll(async () => {
  // Connect to test database
  await mongoose.connect(config.database.mongodb.testUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

// Clean up after each test
afterEach(async () => {
  // Clear all collections
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});

// Close database connection after all tests
afterAll(async () => {
  await mongoose.connection.close();
});

// Global test timeout
jest.setTimeout(10000);
