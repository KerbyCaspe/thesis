const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

// Global test setup
beforeAll(async () => {
  // You can add test database setup here if needed
  console.log('Setting up test environment...');
});

afterAll(async () => {
  console.log('Cleaning up test environment...');
  await db.promise().end();
});

// Export configured app for testing
module.exports = {
  app,
  request,
  db
};
