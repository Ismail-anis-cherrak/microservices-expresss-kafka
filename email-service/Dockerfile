FROM node:20-alpine

WORKDIR /app
COPY email-service/package*.json ./
RUN npm install

COPY email-service ./email-service
COPY constants ./constants
WORKDIR /app/email-service

EXPOSE 3003
CMD ["npm", "start"]
