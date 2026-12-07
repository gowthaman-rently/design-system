class TwoFactorForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :code, :string
  attribute :trust_device, :boolean, default: false

  validates :code, presence: true
  validate :correct_code

  private

  def correct_code
    errors.add(:code, "is incorrect. Try 123456.") if code.present? && code != Demo::OTP
  end
end
