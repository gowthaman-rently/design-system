class ApplicationController < ActionController::Base
  helper_method :signed_in?

  after_action :log_params, if: -> { controller_name != "pages" && (request.post? || request.patch? || request.delete?) }

  private

  def signed_in?
    session[:signed_in_as].present?
  end

  def require_email_step
    redirect_to new_session_path, alert: "Enter your email first." if session[:email].blank?
  end

  # Test support: remembers what reached `params`, so a test can compare it with what the
  # browser sent. Lives in memory, in development and test only.
  def log_params
    return unless Rails.env.development? || Rails.env.test?

    DebugLog.add(path: request.path, params: request.request_parameters.except("authenticity_token"))
  end
end
