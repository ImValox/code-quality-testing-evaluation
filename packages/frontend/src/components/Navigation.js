import { NavLink, useNavigate } from 'react-router-dom';

import { logout } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { getStoredUser, isAdmin } from '../utils/roles';
import ThemeToggle from './ThemeToggle';
import Button from './ui/Button';

const linkClasses = ({ isActive }) =>
  `rounded-control px-2 py-1.5 font-semibold text-on-nav no-underline hover:bg-on-nav/10 hover:no-underline sm:px-3 ${
    isActive ? 'bg-on-nav/15' : ''
  }`;

const Navigation = () => {
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);
  const navigate = useNavigate();

  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    syncFromStorage();
    navigate('/login');
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    const randomEmoji = ['👋', '😊', '🌟', '✨'][Math.floor(Math.random() * 4)];
    return `Good ${timeOfDay}, ${user.firstname || 'User'} ${randomEmoji}`;
  })();

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 rounded-card bg-nav px-4 py-3 sm:gap-x-4">
      <div className="flex flex-1 gap-2">
        {isAdmin() && (
          <NavLink className={linkClasses} to="/users">
            Users
          </NavLink>
        )}
        <NavLink className={linkClasses} to="/products">
          Products
        </NavLink>
      </div>
      {/* Sur mobile, la salutation passe sous les liens pour laisser la place au bouton. */}
      <span className="order-last w-full text-sm text-on-nav sm:order-none sm:w-auto sm:text-base">{greeting}</span>
      <div className="flex gap-2">
        <ThemeToggle />
        <Button onClick={handleLogout} variant="danger">
          Logout
        </Button>
      </div>
    </nav>
  );
};

export default Navigation;
