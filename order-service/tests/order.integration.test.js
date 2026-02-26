const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.mock('../src/kafka/producer', () => ({
  publishEvent: jest.fn()
}));

const { app } = require('../src/app');
const { Order } = require('../src/models/order.model');

describe('POST /api/orders', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterEach(async () => {
    await Order.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  it('creates an order with valid payload', async () => {
    const response = await request(app)
      .post('/api/orders')
      .send({
        userId: 'user-123',
        items: [{ name: 'Book', quantity: 2, price: 10 }],
        totalPrice: 20
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.userId).toBe('user-123');

    const order = await Order.findOne({ userId: 'user-123' });
    expect(order).toBeTruthy();
    expect(order.totalPrice).toBe(20);
  });
});
