const script = `
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local fillRate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local count = redis.call('GET', key)
local lastRefill = redis.call('GET', key .. ':refill')

if lastRefill == false then
    redis.call('SET', key .. ':refill', now)
    redis.call('SET', key, 1)
    local windowMs = (limit / fillRate) * 1000
    redis.call('PEXPIRE', key, math.ceil(windowMs * 2))
    redis.call('PEXPIRE', key .. ':refill', math.ceil(windowMs * 2))
    return 1
end

local windowMs = (limit / fillRate) * 1000

if (now - tonumber(lastRefill)) >= windowMs then
    redis.call('SET', key, 1)
    redis.call('SET', key .. ':refill', now)
    redis.call('PEXPIRE', key, math.ceil(windowMs * 2))
    return 1
end

local currentCount = tonumber(count or '0')
if currentCount >= limit then
    return 0
end

redis.call('INCR', key)
return 1
`;

export default script;
