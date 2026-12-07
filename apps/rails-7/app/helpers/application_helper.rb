module ApplicationHelper
  # The first error message for an attribute, for the `error` attribute of a field.
  def field_error(form_object, attribute)
    form_object.errors.full_messages_for(attribute).first
  end

  def flash_variant(type)
    { "notice" => "success", "alert" => "danger" }.fetch(type.to_s, "info")
  end
end
