import { useEffect, useState } from 'react'
import { CreateAccountPage, DonePage, NewPasswordPage, TwoFactorPage } from './auth/pages'
import { routes } from './auth/routes'
import { SignIn } from './auth/sign-in-form'
import { Showcase } from './Showcase'
import './App.css'

/** No router: each hash (#/auth/sign-in, …) is a page. */
const pages: Record<string, () => React.JSX.Element> = {
  [routes.signIn]: SignIn,
  [routes.twoFactor]: TwoFactorPage,
  [routes.newPassword]: NewPasswordPage,
  [routes.createAccount]: CreateAccountPage,
  [routes.done]: DonePage,
}

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

function App() {
  const Page = pages[useHash()] ?? Showcase
  return <Page />
}

export default App
