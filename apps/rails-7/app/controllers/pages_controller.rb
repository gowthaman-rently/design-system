class PagesController < ApplicationController
  skip_forgery_protection only: %i[csp_report clear_debug_params]

  def home; end
  def terms; end
  def privacy; end

  def debug_params
    render json: DebugLog::ENTRIES
  end

  def clear_debug_params
    DebugLog.clear
    head :no_content
  end

  def csp_report
    Rails.logger.warn("CSP violation: #{request.raw_post}")
    head :no_content
  end
end
