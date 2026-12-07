import { Controller } from "@hotwired/stimulus"

// Submits the form as soon as the last digit is entered (ds-complete).
export default class extends Controller {
  submit() {
    this.element.form.requestSubmit()
  }
}
