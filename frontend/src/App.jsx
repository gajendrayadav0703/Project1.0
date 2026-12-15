

import './App.css'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react'

function App() {
  return (
    <>
      <header>
        <h1>Welcome to the App</h1>
        <Show when="signed-out">
          <SignInButton>
            <button>LOGIN IN</button>
          </SignInButton>
          <SignUpButton />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>
    </>
  )
}

export default App