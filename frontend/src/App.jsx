
import { useUser } from "@clerk/react";
import { Route, Routes, Navigate } from "react-router";

import HomePage from "./pages/HomePage";
import ProblemsListPage from "./pages/ProblemsListPage";
import ProblemPage from "./pages/ProblemsPage";
import DashboardPage from "./pages/Dashboardpage";
import SessionPage from "./pages/SessionPage"

import { Toaster } from "react-hot-toast";
import ProblemImportTestPage from "./pages/ProblemImportTestPage";
import ImportProblemsPage from "./pages/ImportProblemsPage";
import ImportedProblemPage from "./pages/ImportedProblemPage";

function App() {
  const { isSignedIn, isLoaded } = useUser();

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
       {/*import problems */}
        <Route
       path="/import-problems"
       element={
        isSignedIn ? (
            <ImportProblemsPage />
        ) : (
            <Navigate to="/" replace />
        )
      }
      />

        <Route
       path="/imported-problem/:id"
       element={isSignedIn ? <ImportedProblemPage /> : <Navigate to="/" replace />}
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

        {/* All problems listing page */}
        <Route
          path="/problems"
          element={
            isSignedIn ? (
              <ProblemsListPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
       path="/test-import"
       element={
        isSignedIn ? (
            <ProblemImportTestPage />
        ) : (
            <Navigate to="/" replace />
        )
       }
      />

        {/* Individual problem description and code editor */}
        <Route
          path="/problem/:id"
          element={
            isSignedIn ? (
              <ProblemPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/session/:id"
          element={
            isSignedIn ? (
              <SessionPage />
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
