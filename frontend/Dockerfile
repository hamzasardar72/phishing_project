# Dockerfile for React Frontend
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 5173

# Using a simple dev server for this environment, 
# but for production you'd use Nginx
CMD ["npm", "run", "dev", "--", "--host"]
