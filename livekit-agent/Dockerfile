FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --omit=dev

COPY tsconfig.json agent.ts ./

# Pre-download Silero VAD & TurnDetector weights at image build time when supported
RUN npx tsx agent.ts download-files || true

ENV NODE_ENV=production

CMD ["npx", "tsx", "agent.ts", "start"]
