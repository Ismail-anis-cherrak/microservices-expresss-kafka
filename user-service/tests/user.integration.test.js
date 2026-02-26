const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.mock('../src/kafka/producer', () => ({
  publishEvent: jest.fn()
}));

const { app } = require('../src/app');
const { User } = require('../src/models/user.model');

describe('POST /api/users', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  it('creates a user with valid payload', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'Alice', email: 'alice@example.com' });

    expect(response.statusCode).toBe(201);
    expect(response.body.email).toBe('alice@example.com');

    const user = await User.findOne({ email: 'alice@example.com' });
    expect(user).toBeTruthy();
    expect(user.orderCount).toBe(0);
  });
});
