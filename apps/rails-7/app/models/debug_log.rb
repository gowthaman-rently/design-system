module DebugLog
  ENTRIES = []

  def self.add(entry) = (ENTRIES << entry; ENTRIES.shift while ENTRIES.size > 100)
  def self.clear = ENTRIES.clear
end
