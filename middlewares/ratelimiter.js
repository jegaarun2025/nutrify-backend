const limiter = require('express-rate-limit');

const ratelimiter = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"please try after 5 minutes "
})

module.exports = ratelimiter;
