class EmailForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :email, :string

  validates :email, presence: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "must be a valid email address" }, allow_blank: true
  validate :account_exists

  private

  def account_exists
    errors.add(:email, "has no account. Check the address or create one.") if email.to_s.strip.downcase == Demo::NO_ACCOUNT
  end
end
