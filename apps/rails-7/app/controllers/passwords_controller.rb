class PasswordsController < ApplicationController
  def new
    @form = NewPasswordForm.new
  end

  def update
    @form = NewPasswordForm.new(params.require(:user).permit(:password, :password_confirmation))
    if @form.valid?
      redirect_to new_session_path, notice: "Your password was changed. Sign in with it."
    else
      render :new, status: :unprocessable_entity
    end
  end
end
