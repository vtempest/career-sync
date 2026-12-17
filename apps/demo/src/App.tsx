import { NavLink, Route, Routes } from "react-router";
import CareersPage from "./pages/CareersPage";
import AdminPage from "./pages/AdminPage";
import HiringPage from "./pages/HiringPage";
import SchedulePage from "./pages/SchedulePage";

export default function App() {
  return (
    <div className="demo-shell">
      <nav className="demo-nav">
        <div className="demo-brand">jobs-portal</div>
        <div className="demo-nav-links">
          <NavLink to="/" end>
            Careers
          </NavLink>
          <NavLink to="/schedule">Schedule</NavLink>
          <NavLink to="/hiring">Hiring</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </div>
      </nav>
      <main className="demo-main">
        <Routes>
          <Route path="/" element={<CareersPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/hiring" element={<HiringPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}
