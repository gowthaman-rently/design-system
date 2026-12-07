'use client'

// The two-factor code form. It submits itself when the last digit is typed. "Resend code"
// posts a separate form, through the button's `form` attribute. Same file in both apps.
import { useActionState, useRef } from 'react'
import type { DsResendButton } from '@gowthaman-rently/design-system-lit'
import { Alert, Button, Checkbox, OtpField, ResendButton } from '@gowthaman-rently/design-system-lit/react'
import { resendCode, verifyCode } from './actions'
import { twoFactorStart, type ResendState } from './logic'

export function TwoFactorForm() {
  const form = useRef<HTMLFormElement>(null)
  const resendButton = useRef<DsResendButton>(null)
  const [state, formAction, pending] = useActionState(verifyCode, twoFactorStart)
  const [resent, resendAction] = useActionState(async (): Promise<ResendState> => {
    const next = await resendCode()
    resendButton.current?.restart()
    return next
  }, { sentAt: 0 })

  return (
    <>
      <Alert>We sent a 6-digit code to the phone number ending in 1234.</Alert>
      {resent.sentAt > 0 && (
        // A new key for each code sent, so the message shows again after it has hidden itself.
        <Alert key={resent.sentAt} variant="success" autoDismiss={6}>
          We sent you a new code.
        </Alert>
      )}
      <form ref={form} action={formAction} className="auth-stack">
        <OtpField
          id="code"
          name="code"
          label="Verification code"
          required
          autoFocus
          error={state.error}
          onComplete={() => form.current?.requestSubmit()}
        />
        <div className="auth-row">
          <Checkbox name="trust_device" defaultChecked={state.trustDevice}>
            Trust this device for 30 days
          </Checkbox>
          <ResendButton ref={resendButton} form="resend-code" type="submit" seconds={30}>
            Resend code
          </ResendButton>
        </div>
        <Button type="submit" fullWidth loading={pending}>
          Verify
        </Button>
      </form>
      <form id="resend-code" action={resendAction} hidden />
    </>
  )
}
