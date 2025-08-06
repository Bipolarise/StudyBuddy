import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import { useAppContext } from "@/context/AppContext";
// Public Pages
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import NotFound from "@/pages/NotFound";

// User Pages
import Home from "@/pages/Home";
import Sessions from "@/pages/Sessions";
import Profile from "../pages/Profile";

export default function AppRouter() {
  const { user, loading } = useAppContext();

  if (loading) {
  } else {
    return (
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <div className="">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* User Routes */}
              <Route
                path="/"
                element={
                  user?.type === "user" ? <Home /> : <Navigate to="/login" />
                }
              />
              <Route
                path="/sessions"
                element={
                  user?.type === "user" ? (
                    <Sessions />
                  ) : (
                    <Navigate to="/login" />
                  )
                }
              />
              <Route
                path="/profile"
                element={
                  user?.type === "user" ? <Profile /> : <Navigate to="/login" />
                }
              />

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
        <ScrollToTop />
      </BrowserRouter>
    );
  }
}
