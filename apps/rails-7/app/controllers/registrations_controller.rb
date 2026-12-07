class RegistrationsController < ApplicationController
  def new
    @form = SignUpForm.new
  end

  def create
    @form = SignUpForm.new(params.require(:user).permit(:first_name, :last_name, :email, :state, :sms_consent, :terms))
    if @form.valid?
      session[:signed_in_as] = @form.email
      redirect_to home_path, notice: "Welcome, #{@form.first_name}. Your account was created."
    else
      render :new, status: :unprocessable_entity
    end
  end
end
