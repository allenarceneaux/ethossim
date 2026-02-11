-- Ethos Channel Exporter widget
-- Writes channel outputs while the widget is active

local N_CHANS = 16
local WRITE_INTERVAL = 0.1
local lastWrite = 0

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

local function widgetWakeup()
  local now = os.clock()
  if now - lastWrite < WRITE_INTERVAL then
    return
  end
  lastWrite = now
  writeChannels()
end

local function widgetName()
  return "Channel Exporter"
end

local function widgetCreate()
  return {}
end

local function widgetPaint()
end

local function widgetConfigure()
end

local function init()
  system.registerWidget({
    key = "chexp",
    name = widgetName,
    create = widgetCreate,
    paint = widgetPaint,
    configure = widgetConfigure,
    wakeup = widgetWakeup,
  })
end

return { init = init }
