class PasswordForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :email, :string
  attribute :password, :string
  attribute :remember_me, :boolean, default: false

  validates :password, presence: true
  validate :correct_password

  private

  def correct_password
    errors.add(:base, "Invalid email or password.") if password.present? && password != Demo::PASSWORD
  end
end
