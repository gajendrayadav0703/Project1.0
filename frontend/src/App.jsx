
import { useUser } from "@clerk/react";
import { Route, Routes, Navigate } from "react-router";

import HomePage from "./pages/HomePage";
import ProblemsPage from "./pages/ProblemsPage";
import DashboardPage from "./pages/Dashboardpage";

import { Toaster } from "react-hot-toast";

function App() {
  const { isSignedIn, isLoaded } = useUser();

  // Prevent flickering while Clerk loads
  if (!isLoaded) return null;

  return (
    <>
      <Routes>
        {/* Home page */}
        <Route
          path="/"
          element={
            !isSignedIn ? (
              <HomePage />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            isSignedIn ? (
              <DashboardPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Problems page - default problem */}
        <Route
          path="/problems"
          element={
            isSignedIn ? (
              <Navigate to="/problem/two-sum" replace />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Dynamic problem route */}
        <Route
          path="/problem/:id"
          element={
            isSignedIn ? (
              <ProblemsPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      <Toaster toastOptions={{ duration: 3000 }} />
    </>
  );
}

export default App;
