// Page addresses. This app has no router: App.tsx shows a page for each hash.
export const routes = {
  home: '#/',
  signIn: '#/auth/sign-in',
  twoFactor: '#/auth/two-factor',
  newPassword: '#/auth/new-password',
  createAccount: '#/auth/create-account',
  done: '#/auth/done',
}

export const navigate = (route: string) => {
  window.location.hash = route
}
