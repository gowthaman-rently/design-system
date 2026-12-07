# Pin npm packages by running ./bin/importmap

pin "application"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"

# The design system: one ES module with Lit inlined, vendored by bin/sync-design-system
# into vendor/javascript. `bin/importmap pin` can't fetch it (GitHub Packages).
pin "@gowthaman-rently/design-system-lit", to: "design-system-lit.js"
