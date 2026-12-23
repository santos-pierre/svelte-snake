FROM node:22.23.4-slim AS build
RUN npm install --global pnpm@11.29.1
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm build
RUN pnpm install --frozen-lockfile --ignore-scripts --prod

FROM node:22.23.4-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY --from=build /app/package.json /app/server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
