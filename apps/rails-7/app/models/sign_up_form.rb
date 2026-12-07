class SignUpForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :first_name, :string
  attribute :last_name, :string
  attribute :email, :string
  attribute :state, :string
  attribute :sms_consent, :boolean, default: false
  attribute :terms, :boolean, default: false

  validates :first_name, :last_name, presence: true
  validates :email, presence: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "must be a valid email address" }, allow_blank: true
  validates :state, presence: { message: "must be chosen" }
  validates :state, inclusion: { in: Demo::STATES.keys, message: "isn't a state we serve" }, allow_blank: true
  validate :terms_checked

  private

  def terms_checked
    errors.add(:terms, "must be accepted") unless terms
  end
end
