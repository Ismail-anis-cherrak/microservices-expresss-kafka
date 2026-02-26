FROM node:20-alpine

WORKDIR /app
COPY user-service/package*.json ./
RUN npm install

COPY user-service ./user-service
COPY constants ./constants
WORKDIR /app/user-service

EXPOSE 3001
CMD ["npm", "start"]
