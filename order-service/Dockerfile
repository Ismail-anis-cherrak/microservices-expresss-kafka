FROM node:20-alpine

WORKDIR /app
COPY order-service/package*.json ./
RUN npm install

COPY order-service ./order-service
COPY constants ./constants
WORKDIR /app/order-service

EXPOSE 3002
CMD ["npm", "start"]
