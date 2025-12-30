import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import ProtectedRoute from "./components/ProtectedRoute";

const Home = lazy(() => import("./components/Home"));
const Login = lazy(() => import("./components/Login"));
const Productivity = lazy(() => import("./components/Productivity"));

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading…
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/productivity"
          element={
            <ProtectedRoute>
              <Productivity />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
