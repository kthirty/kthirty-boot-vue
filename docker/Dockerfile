# syntax=docker/dockerfile:1
# 前端镜像：多阶段构建，pnpm 编译 + nginx 运行
# 由 GitHub Actions 调用，服务器不参与构建

FROM node:22-slim AS builder
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    NODE_OPTIONS=--max-old-space-size=4096 \
    TZ=Asia/Shanghai \
    CI=true
RUN npm i -g corepack@latest && corepack enable
WORKDIR /app
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile
RUN pnpm build:antd

FROM nginx:1.27-alpine
LABEL org.opencontainers.image.source="https://github.com/kthirty/kthirty-boot-vue"
ENV TZ=Asia/Shanghai
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone \
    && rm -rf /etc/nginx/conf.d/default.conf
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web-antd/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
CMD ["nginx","-g","daemon off;"]
