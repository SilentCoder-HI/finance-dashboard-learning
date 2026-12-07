import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import LearningPage from "./pages/LearningPage";
import DashboardApp from "./dashboard/App";
import { fetchMe, refreshSession } from "./features/auth/api/sessionApi";
import { useAppDispatch } from "./store";
import { clearUser, setAuthChecked, setUser } from "./store/slices/authSlice";
import { onAuthEvent } from "./features/auth/authChannel";

function AuthEventListener() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => onAuthEvent((type) => {
    if (type === "LOGOUT" || type === "SESSION_EXPIRED") {
      dispatch(clearUser());
      navigate("/login", { replace: true });
      return;
    }

    if (type === "LOGIN") {
      void fetchMe()
        .then((user) => {
          if (user) {
            dispatch(setUser(user));
            if (location.pathname === "/login") {
              navigate("/dashboard", { replace: true });
            }
          }
        })
        .catch((error) => console.error("Could not restore login from another tab:", error));
    }
  }), [dispatch, location.pathname, navigate]);

  return null;
}

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        let user = await fetchMe();

        if (!user && await refreshSession()) {
          user = await fetchMe();
        }

        if (active) {
          if (user) dispatch(setUser(user));
          else dispatch(clearUser());
        }
      } catch (error) {
        console.error("Could not restore the login session:", error);
        if (active) dispatch(clearUser());
      } finally {
        if (active) dispatch(setAuthChecked(true));
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AuthEventListener />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/learning" element={<LearningPage />} />
        <Route path="/dashboard/*" element={<DashboardApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
