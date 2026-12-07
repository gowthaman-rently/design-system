# Strict CSP: no 'unsafe-inline' and no 'unsafe-eval'. importmap-rails' inline <script>s and
# Turbo's progress-bar <style> carry the per-request nonce (csp_meta_tag tells Turbo the nonce).
Rails.application.configure do
  config.content_security_policy do |policy|
    policy.default_src :none
    policy.script_src  :self
    policy.style_src   :self
    # data: only for @tailwindcss/forms: its <select> chevron and checkbox tick are data: SVG backgrounds.
    policy.img_src     :self, :data
    policy.font_src    :self
    policy.connect_src :self
    policy.object_src  :none
    policy.base_uri    :self
    policy.form_action :self
    policy.frame_ancestors :none
    policy.report_uri "/csp_reports"
  end

  config.content_security_policy_nonce_generator = ->(_request) { SecureRandom.base64(16) }
  config.content_security_policy_nonce_directives = %w[script-src style-src]
end
