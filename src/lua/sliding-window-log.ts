const script = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])

local windowStart = now - windowMs

redis.call('ZREMRANGEBYSCORE', key, '-inf', windowStart)

local counter = redis.call('INCR', key .. ':counter')
redis.call('ZADD', key, now, counter)

local currentRequests = redis.call('ZCARD', key)

redis.call('PEXPIRE', key, windowMs)

if currentRequests > limit then
    return 0
else
    return 1
end
`;

export default script;
