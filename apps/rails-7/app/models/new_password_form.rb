class NewPasswordForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :password, :string
  attribute :password_confirmation, :string

  validates :password, presence: true
  validates :password_confirmation, presence: true
  validate :password_rules
  validate :confirmation_matches

  private

  def password_rules
    return if password.blank?

    PasswordRules::RULES.each do |rule|
      errors.add(:password, "needs: #{rule[:message].downcase}") unless password.match?(rule[:pattern])
    end
  end

  def confirmation_matches
    return if password_confirmation.blank?

    errors.add(:password_confirmation, "doesn't match the password") unless password == password_confirmation
  end
end
