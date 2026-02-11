-- Ethos Channel Exporter task
-- Writes channel outputs periodically without requiring UI interaction

local N_CHANS = 16
local WRITE_INTERVAL = 0.1
local lastWrite = 0
local TICK_INTERVAL = 1.0
local lastTick = 0
local config = { taskName = "Channel Exporter", taskKey = "chanexp" }

local function writeInit(message)
  local f = io.open("RADIO:/logs/chanexp_task_init.txt", "a")
  if not f then
    f = io.open("LOGS:/chanexp_task_init.txt", "a")
  end
  if not f then
    return
  end
  f:write(message .. "\n")
  f:close()
end

local function scaleValue(value)
  local absVal = math.abs(value)
  if absVal <= 1 then
    return math.floor((value * 100) + 0.5)
  end
  if absVal <= 100 then
    return math.floor(value + 0.5)
  end
  return math.floor((value / 10.24) + 0.5)
end

local function getChannelValue(idx)
  local src = system.getSource({ category = CATEGORY_CHANNEL, member = (idx - 1), options = 0 })
  if not src then
    return 0
  end
  local ok, value = pcall(function()
    return src:value()
  end)
  if not ok or value == nil then
    return 0
  end
  return scaleValue(value)
end

local function openChannelFile()
  local f = io.open("RADIO:/logs/ethos_channels.json", "w")
  if f then
    return f
  end
  return io.open("LOGS:/ethos_channels.json", "w")
end

local function writeChannels()
  local f = openChannelFile()
  if not f then
    return
  end
  f:write("{\"channels\":[")
  for i = 1, N_CHANS do
    f:write(getChannelValue(i))
    if i < N_CHANS then
      f:write(",")
    end
  end
  f:write("]}")
  f:close()
end

local function writeTick(now)
  local f = io.open("RADIO:/logs/chanexp_tick.txt", "w")
  if not f then
    f = io.open("LOGS:/chanexp_tick.txt", "w")
  end
  if not f then
    return
  end
  f:write(string.format("tick %.2f\n", now))
  f:close()
end

local function taskWakeup()
  local now = os.clock()
  if now - lastWrite < WRITE_INTERVAL then
    return
  end
  lastWrite = now
  writeChannels()
  if now - lastTick >= TICK_INTERVAL then
    lastTick = now
    writeTick(now)
  end
end

local function init()
  if _G.chanexp_task_started then
    return
  end
  _G.chanexp_task_started = true
  writeInit("init")
  local ok, err = pcall(function()
    system.registerTask({ name = config.taskName, key = config.taskKey, wakeup = taskWakeup })
  end)
  if ok then
    writeInit("registerTask ok")
  else
    writeInit("registerTask error: " .. tostring(err))
  end
end

return { init = init }
