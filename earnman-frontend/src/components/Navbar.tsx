import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hammer, Store, LayoutDashboard, LogOut, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="bg-gradient-to-r from-green-700 via-yellow-500 to-green-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
            <div className="bg-black rounded-lg p-1.5">
              <Hammer className="h-6 w-6 text-yellow-400" />
            </div>
            <span className="text-2xl font-extrabold text-black tracking-tight">
              Earn<span className="text-white">Man</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/tasks" className="flex items-center gap-1 text-black font-semibold hover:text-white transition-colors">
              <Hammer className="h-4 w-4" />
              Tasks
            </Link>
            <Link to="/marketplace" className="flex items-center gap-1 text-black font-semibold hover:text-white transition-colors">
              <Store className="h-4 w-4" />
              Marketplace
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="flex items-center gap-1 text-black font-semibold hover:text-white transition-colors">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <span className="text-black font-medium">Hi, {user.name.split(' ')[0]}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 bg-black text-yellow-400 px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1 bg-black text-yellow-400 px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-black" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link to="/tasks" onClick={() => setMenuOpen(false)} className="block py-2 px-3 text-black font-semibold hover:bg-green-600 rounded">
              Tasks
            </Link>
            <Link to="/marketplace" onClick={() => setMenuOpen(false)} className="block py-2 px-3 text-black font-semibold hover:bg-green-600 rounded">
              Marketplace
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block py-2 px-3 text-black font-semibold hover:bg-green-600 rounded">
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="block w-full text-left py-2 px-3 text-black font-semibold hover:bg-green-600 rounded">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2 px-3 text-black font-semibold hover:bg-green-600 rounded">
                Sign In
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
