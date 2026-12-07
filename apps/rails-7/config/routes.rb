Rails.application.routes.draw do
  root to: redirect("/sign_in")

  # Sign in: email step, then password step.
  get    "sign_in",          to: "sessions#new",      as: :new_session
  post   "sign_in/email",    to: "sessions#email",    as: :session_email
  get    "sign_in/password", to: "sessions#password", as: :password_session
  post   "sign_in/password", to: "sessions#create",   as: :session
  delete "sign_out",         to: "sessions#destroy",  as: :sign_out

  # Two-factor.
  get  "two_factor",        to: "two_factors#show",   as: :two_factor
  post "two_factor",        to: "two_factors#verify"
  post "two_factor/resend", to: "two_factors#resend", as: :resend_two_factor

  # New password.
  get   "password/new", to: "passwords#new",    as: :new_password
  patch "password",     to: "passwords#update", as: :password

  # Create account.
  get  "sign_up", to: "registrations#new",    as: :new_registration
  post "sign_up", to: "registrations#create", as: :registration

  # A fake OmniAuth: POST /auth/:provider redirects to the callback.
  post "auth/:provider",          to: "omniauth#passthru", as: :omniauth_authorize,
                                  constraints: { provider: /google_oauth2|microsoft_graph/ }
  get  "auth/:provider/callback", to: "omniauth#callback", as: :omniauth_callback,
                                  constraints: { provider: /google_oauth2|microsoft_graph/ }

  get "home",    to: "pages#home",    as: :home
  get "terms",   to: "pages#terms",   as: :terms
  get "privacy", to: "pages#privacy", as: :privacy

  # Test support: the params the server received, newest last. Development and test only.
  if Rails.env.development? || Rails.env.test?
    get    "debug/params", to: "pages#debug_params"
    delete "debug/params", to: "pages#clear_debug_params"
  end
  post "csp_reports", to: "pages#csp_report"
end
