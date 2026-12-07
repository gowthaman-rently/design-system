import { Controller } from "@hotwired/stimulus"

// Rendered by a Turbo Stream: restarts the countdown of the ds-resend-button that
// `selector` matches, then removes itself.
export default class extends Controller {
  static values = { selector: String }

  connect() {
    document.querySelector(this.selectorValue)?.restart()
    this.element.remove()
  }
}
