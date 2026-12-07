import {
  AttachInternals,
  Build,
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Listen,
  Prop,
  Watch,
  h,
} from "@stencil/core";
import { icon, type IconName } from "../../utils/icons";

export type AlertVariant = "info" | "success" | "warning" | "danger";

const icons: Record<AlertVariant, IconName> = {
  info: "info",
  success: "check-circle",
  warning: "warning",
  danger: "error",
};

/** `danger` and `warning` interrupt screen reader users; `info` and `success` wait their turn. */
const roleFor = (variant: AlertVariant) =>
  variant === "danger" || variant === "warning" ? "alert" : "status";

/**
 * A message: information, success, a warning or an error. For flash messages, form error
 * summaries and notices.
 *
 * Screen readers announce `danger` and `warning` alerts at once (`role="alert"`), including
 * ones inserted later, e.g. by a Turbo Stream. `info` and `success` are `role="status"`:
 * announced politely when their text changes.
 *
 * `auto-dismiss="5"` hides an `info` or `success` alert after 5 seconds. The time stops while
 * the pointer is over the alert, focus is inside it or the page is in a background tab.
 * `danger` and `warning` alerts ignore it: they stay until the user closes them.
 *
 * @slot - The message. Can contain links and lists.
 * @slot icon - Replaces the variant's icon.
 * @part base - The box.
 * @part icon - Wrapper around the icon.
 * @part content - Wrapper around the heading and message.
 * @part heading - The heading.
 * @part message - Wrapper around the message.
 * @part close-button - The close button.
 */
@Component({
  tag: "ds-alert",
  styleUrls: ["../../styles/base.css", "alert.css"],
  shadow: true,
})
export class DsAlert {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  @Prop({ reflect: true, mutable: true }) variant: AlertVariant = "info";
  /** Bold first line, e.g. "There are 2 problems with your details". */
  @Prop() heading = "";
  /** Shows a close button. */
  @Prop() dismissible = false;
  /** Accessible name of the close button. Translate it for other languages. */
  @Prop({ attribute: "close-label" }) closeLabel = "Dismiss";
  /**
   * Seconds until an `info` or `success` alert hides itself; 0 (default) to keep it. Use it
   * only for messages the user doesn't need to act on or read again, e.g. "Settings saved".
   */
  @Prop({ attribute: "auto-dismiss" }) autoDismiss = 0;

  /**
   * Before the alert hides (`hidden`): the user clicked the close button (`event.detail.reason`
   * is `'button'`) or `auto-dismiss` ran out (`'timeout'`). Call `preventDefault()` to keep it.
   */
  @Event({ eventName: "ds-close", cancelable: true }) dsClose!: EventEmitter<{
    reason: "button" | "timeout";
  }>;

  /** Auto-dismiss: milliseconds left, while it's running or paused. */
  private remaining = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private timerStartedAt = 0;
  /** Why the auto-dismiss time is stopped: the pointer, focus or a hidden page. */
  private readonly pausedBy = new Set<"pointer" | "focus" | "page">();
  private loaded = false;

  @Listen("pointerenter")
  handlePointerEnter() {
    this.pause("pointer");
  }
  @Listen("pointerleave")
  handlePointerLeave() {
    this.resume("pointer");
  }
  @Listen("focusin")
  handleFocusIn() {
    this.pause("focus");
  }
  @Listen("focusout")
  handleFocusOut() {
    // Focus may be moving to another element inside; check once it has landed.
    queueMicrotask(() => {
      if (!this.el.matches(":focus-within")) this.resume("focus");
    });
  }

  // The role is on the host, so the light-DOM message is inside the live region. It's set
  // synchronously (on insertion and when `variant` changes), not on the next render: a screen
  // reader announces an alert when it's inserted. Not on the server: it has no ElementInternals.

  private syncRole() {
    if (!Build.isServer) this.internals.role = roleFor(this.variant);
  }

  @Watch("variant")
  handleVariantChange() {
    this.syncRole();
    this.startTimer();
  }

  @Watch("autoDismiss")
  handleAutoDismissChange() {
    this.startTimer();
  }

  connectedCallback() {
    if (Build.isServer) return;
    this.syncRole();
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    this.handleVisibilityChange();
    if (this.loaded) this.startTimer();
  }

  componentWillLoad() {
    this.syncRole();
  }

  componentDidLoad() {
    this.loaded = true;
    if (!Build.isServer) this.startTimer();
  }

  disconnectedCallback() {
    document.removeEventListener(
      "visibilitychange",
      this.handleVisibilityChange,
    );
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  /** Starts the auto-dismiss time from the beginning. */
  private startTimer() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.remaining =
      this.autoDismiss > 0 && roleFor(this.variant) === "status"
        ? this.autoDismiss * 1000
        : 0;
    this.run();
  }

  private run() {
    if (
      this.timer ||
      this.remaining <= 0 ||
      this.pausedBy.size ||
      this.el.hidden ||
      !this.el.isConnected
    )
      return;
    this.timerStartedAt = performance.now();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.remaining = 0;
      this.close("timeout");
    }, this.remaining);
  }

  private pause(reason: "pointer" | "focus" | "page") {
    this.pausedBy.add(reason);
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = undefined;
    // At least a moment, so a paused alert never ends up with no time left and stays forever.
    this.remaining = Math.max(
      500,
      this.remaining - (performance.now() - this.timerStartedAt),
    );
  }

  private resume(reason: "pointer" | "focus" | "page") {
    this.pausedBy.delete(reason);
    this.run();
  }

  private handleVisibilityChange = () => {
    if (document.hidden) this.pause("page");
    else this.resume("page");
  };

  private close(reason: "button" | "timeout") {
    if (!this.dsClose.emit({ reason }).defaultPrevented) this.el.hidden = true;
  }

  render() {
    const variant = this.variant in icons ? this.variant : "info";
    return (
      // On the server there are no ElementInternals: write the role into the HTML instead.
      <Host role={Build.isServer ? roleFor(this.variant) : undefined}>
        <div part="base" class={{ alert: true, [variant]: true }}>
          <span part="icon" class="icon">
            <slot name="icon">{icon(icons[variant])}</slot>
          </span>
          <div part="content" class="content">
            {this.heading ? (
              <div part="heading" class="heading">
                {this.heading}
              </div>
            ) : null}
            <div part="message" class="message">
              <slot></slot>
            </div>
          </div>
          {this.dismissible ? (
            <button
              part="close-button"
              class="close"
              type="button"
              aria-label={this.closeLabel}
              onClick={() => this.close("button")}
            >
              {icon("close")}
            </button>
          ) : null}
        </div>
      </Host>
    );
  }
}
