# One list of rules, used by the view (data-pattern on ds-password-checklist) and by the
# model validation. Keep patterns to syntax Ruby and JavaScript share.
module PasswordRules
  RULES = [
    { pattern: /.{8,}/, message: "At least 8 characters" },
    { pattern: /[A-Z]/, message: "An uppercase letter" },
    { pattern: /[0-9]/, message: "A number" }
  ].freeze
end
