# Stands in for OmniAuth: POST /auth/:provider, then GET /auth/:provider/callback.
class OmniauthController < ApplicationController
  def passthru
    redirect_to omniauth_callback_path(params[:provider]), allow_other_host: false
  end

  def callback
    session[:signed_in_as] = "#{params[:provider]}-user@example.com"
    redirect_to home_path, notice: "Signed in with #{params[:provider] == 'google_oauth2' ? 'Google' : 'Microsoft'}."
  end
end
