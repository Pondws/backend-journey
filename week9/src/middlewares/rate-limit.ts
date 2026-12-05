import { rateLimit, MemoryStore } from "express-rate-limit";

export const loginStore = new MemoryStore();
export const apiStore = new MemoryStore();

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,        // ช่วงเวลา 15 นาที
  limit: 5,                        // ลองผิดได้ 5 ครั้งต่อช่วง
  skipSuccessfulRequests: true,    // ⭐ นับเฉพาะครั้งที่ล็อกอินไม่สำเร็จ
  standardHeaders: "draft-7",      // ส่ง header บอกว่าเหลือกี่ครั้ง
  legacyHeaders: false,
  message: { error: "Too many login attempts, please try again later" },
  store: loginStore,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,             // 1 นาที
  limit: 100,                      // 100 request ต่อนาทีสำหรับ API ทั่วไป
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests" },
  store: apiStore,
});