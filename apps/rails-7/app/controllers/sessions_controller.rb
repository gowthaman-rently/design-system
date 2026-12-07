class SessionsController < ApplicationController
  before_action :require_email_step, only: %i[password create]

  def new
    @form = EmailForm.new(email: session[:email])
  end

  def email
    @form = EmailForm.new(params.require(:user).permit(:email))
    @form.email = @form.email.to_s.strip
    if @form.valid?
      session[:email] = @form.email
      redirect_to password_session_path
    else
      render :new, status: :unprocessable_entity
    end
  end

  def password
    @form = PasswordForm.new(email: session[:email])
  end

  def create
    @form = PasswordForm.new(params.require(:user).permit(:password, :remember_me).merge(email: session[:email]))
    if @form.valid?
      session[:remember_me] = @form.remember_me
      session[:two_factor_pending] = true
      redirect_to two_factor_path
    else
      # Devise style: one flash message, no field error.
      flash.now[:alert] = @form.errors[:base].first if @form.errors[:base].any?
      @form.password = nil
      render :password, status: :unprocessable_entity
    end
  end

  def destroy
    reset_session
    redirect_to new_session_path, notice: "Signed out."
  end
end
