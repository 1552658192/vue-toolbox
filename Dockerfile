# 1. 构建阶段（打包 Vue3）
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. 运行阶段
FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
RUN npm install -g http-server
EXPOSE 3000
CMD ["http-server", "dist", "-p", "3000"]
