# Fixed facts for the demo: there is no database.
module Demo
  NO_ACCOUNT = "nobody@example.com"
  PASSWORD = "Password1"
  OTP = "123456"
  RESEND_SECONDS = Integer(ENV.fetch("RESEND_SECONDS", 30))
  STATES = { "CA" => "California", "NY" => "New York", "TX" => "Texas", "WA" => "Washington" }.freeze
end
