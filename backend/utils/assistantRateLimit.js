// Simple in-memory limits so one account (or everyone together) cannot use up the AI quota.
// They reset when the server restarts, which is fine for a small app.

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 15;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_PER_DAY = 100;

// Free AI plans only allow a few requests per minute for the whole app.
// Set AI_GLOBAL_PER_MINUTE higher if your plan allows more.
const MINUTE_MS = 60 * 1000;
const GLOBAL_PER_MINUTE = Number(process.env.AI_GLOBAL_PER_MINUTE) || 4;

const hits = new Map();
let globalHits = [];

function assistantRateLimit(req, res, next) {
    const key = String(req.user.userid);
    const now = Date.now();

    const recent = (hits.get(key) || []).filter(time => now - time < DAY_MS);
    const inWindow = recent.filter(time => now - time < WINDOW_MS).length;

    if (inWindow >= MAX_PER_WINDOW || recent.length >= MAX_PER_DAY) {
        return res.status(429).json({
            message: "You're sending messages too quickly. Please wait a few minutes and try again."
        });
    }

    globalHits = globalHits.filter(time => now - time < MINUTE_MS);

    if (globalHits.length >= GLOBAL_PER_MINUTE) {
        return res.status(429).json({
            message: "The assistant is busy right now. Please try again in a minute."
        });
    }

    recent.push(now);
    hits.set(key, recent);
    globalHits.push(now);

    next();
}

// forget people who have not used the assistant for a day
setInterval(() => {
    const now = Date.now();

    for (const [key, times] of hits) {
        if (!times.some(time => now - time < DAY_MS)) {
            hits.delete(key);
        }
    }
}, 60 * 60 * 1000).unref();

module.exports = assistantRateLimit;