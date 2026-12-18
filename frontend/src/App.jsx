import { SignedIn, SignedOut, SignInButton, SignOutButton, UserButton, useUser } from '@clerk/clerk-react'
import { Route, Routes, Navigate } from "react-router"
import HomePage from "./pages/HomePage"
import ProblemsPage from "./pages/ProblemsPage"
import { Toaster } from "react-hot-toast"
import DashboardPage from "./pages/Dashboardpage"

 

function App() {

   const {isSignedIn, isLoaded}=useUser();

   // this will get rid of the flickering effect
   if (!isLoaded) return null;
  return (
    <>
      <header>
        <Routes>

        <Route path="/" element={ !isSignedIn ? <HomePage/> :<Navigate to="/dashboard" replace/> } />
         <Route path="/dashboard" element={ !isSignedIn ? <DashboardPage/> :<Navigate to="/" replace/> } />
        <Route path="/problems" element={isSignedIn ? <ProblemsPage/> : <Navigate to="/" replace/>}/>



     
        </Routes>
        <Toaster toastOptions={{duration:3000}}   />
      </header>
      
    </>
  )
}

export default App

