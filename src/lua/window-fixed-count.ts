const script = `
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])

local current = tonumber(redis.call('GET', key) or '0')

if current >= limit then
    return 0
end

redis.call('INCR', key)

if current == 0 then
    redis.call('PEXPIRE', key, window)
end

return 1
`;

export default script;
