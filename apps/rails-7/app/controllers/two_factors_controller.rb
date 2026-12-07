class TwoFactorsController < ApplicationController
  before_action :require_password_step

  def show
    session[:resend_at] ||= Time.current.to_f + Demo::RESEND_SECONDS
    @form = TwoFactorForm.new
    @seconds_until_resend = seconds_until_resend
  end

  def verify
    @form = TwoFactorForm.new(params.require(:two_factor).permit(:code, :trust_device))
    if @form.valid?
      session[:signed_in_as] = session[:email]
      session[:trusted_device] = @form.trust_device
      session.delete(:two_factor_pending)
      session.delete(:resend_at)
      redirect_to home_path, notice: "Signed in."
    else
      @seconds_until_resend = seconds_until_resend
      render :show, status: :unprocessable_entity
    end
  end

  # Posted by ds-resend-button through its own form; answered with a Turbo Stream.
  def resend
    session[:resend_at] = Time.current.to_f + Demo::RESEND_SECONDS
    @seconds = Demo::RESEND_SECONDS
    respond_to do |format|
      format.turbo_stream
      format.html { redirect_to two_factor_path, notice: "We sent a new code." }
    end
  end

  private

  def require_password_step
    redirect_to new_session_path, alert: "Sign in first." unless session[:two_factor_pending]
  end

  def seconds_until_resend
    [(session[:resend_at].to_f - Time.current.to_f).ceil, 0].max
  end
end
