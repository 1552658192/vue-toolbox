# 1. 构建阶段（打包 Vue3）
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build

# 2. 运行阶段（只在容器内运行，不对外暴露端口）
FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
RUN npm install -g http-server

# 启动服务（内部运行，不对外暴露端口）
CMD ["http-server", "dist", "-p", "3000"]