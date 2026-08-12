import rateLimit from 'express-rate-limit';

export const inquiryRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // max 5 inquiries per IP per hour, regardless of which property
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many inquiries submitted. Please try again later.' },
});