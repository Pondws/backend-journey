# 1. เริ่มจาก image ที่มี Node 26 ติดตั้งไว้แล้ว
FROM node:26-slim

# 2. โฟลเดอร์ทำงานใน container
WORKDIR /app

# 3. ก๊อปแค่ package.json ก่อน แล้วติดตั้ง (เหตุผลอยู่ด้านล่าง)
COPY package.json package-lock.json ./
RUN npm ci

# 4. ก๊อปโค้ดทั้งหมด
COPY . .

# 5. สร้าง Prisma Client (ตอนนี้ยังไม่มี database ใส่ค่าหลอกไว้ให้ config อ่านได้)
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate

# 6. ไม่รันด้วย root (ถ้าแอปโดนเจาะ แฮกเกอร์จะได้สิทธิ์น้อยลง)
ENV NODE_ENV=production
USER node

EXPOSE 3000
CMD ["node", "--import", "tsx", "src/server.ts"]