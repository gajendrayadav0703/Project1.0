import { SignedIn, SignedOut, SignInButton, SignOutButton, UserButton, useUser } from '@clerk/clerk-react'
import { Route, Routes, Navigate } from "react-router"
import HomePage from "./pages/HomePage"
import ProblemsPage from "./pages/ProblemsPage"
import { Toaster } from 'react-hot-toast'


 

function App() {

   const {isSignedIn}=useUser()
  return (
    <>
      <header>
        <Routes>

        <Route path="/" element={<HomePage/>} />
        <Route path="/Problems" element={isSignedIn ? <ProblemsPage/> : <Navigate to={"/"}/>}/>



     
        </Routes>
        <Toaster toastOptions={{duration:3000}}   />
      </header>
      
    </>
  )
}

export default App

