import { rateLimit } from 'express-rate-limit';

export const limiter = (limit: number = 5) =>
  rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    limit: limit, // Limit each IP to `limit` requests per window
    standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });

// export const limiter = rateLimit({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   limit: 5, // Limit each IP to 5 requests per `window` (here, per 1 minute).
//   standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
//   legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
// });

// export const limiter10 = rateLimit({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   limit: 10, // Limit each IP to 10 requests per `window` (here, per 1 minute).
//   standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
//   legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
// });
