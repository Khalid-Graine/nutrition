import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import './index.css';
import { AuthProvider, useAuth } from './data.jsx';
import Diary from './pages/Diary.jsx';
import AddFood from './pages/AddFood.jsx';
import FoodDetail from './pages/FoodDetail.jsx';
import Settings from './pages/Settings.jsx';
import SignIn from './pages/SignIn.jsx';
import { BottomNav } from './components/ui.jsx';

function App() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user === undefined) return <div className="min-h-screen" />; // checking login
  if (!user) return <SignIn />;
  const showNav = pathname === '/' || pathname === '/settings';
  return (
    <div className="max-w-xl mx-auto min-h-screen">
      <Routes>
        <Route path="/" element={<Diary />} />
        <Route path="/add" element={<AddFood />} />
        <Route path="/food/:fdcId" element={<FoodDetail />} />
        <Route path="/entry/:entryId" element={<FoodDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Diary />} />
      </Routes>
      {showNav && <BottomNav />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
