import PropTypes from 'prop-types';
import { NavLink, useNavigate } from 'react-router-dom';

import { logout } from '../services/api';
import Button from './ui/Button';

const linkClasses = ({ isActive }) =>
  `rounded-control px-3 py-1.5 font-semibold text-white no-underline hover:bg-white/10 hover:no-underline ${
    isActive ? 'bg-white/15' : ''
  }`;

const Navigation = ({ onLogout }) => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/login');
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    const randomEmoji = ['👋', '😊', '🌟', '✨'][Math.floor(Math.random() * 4)];
    return `Good ${timeOfDay}, ${user.firstname || 'User'} ${randomEmoji}`;
  })();

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card bg-ink px-4 py-3">
      <div className="flex flex-1 gap-2">
        <NavLink className={linkClasses} to="/users">
          Users
        </NavLink>
        <NavLink className={linkClasses} to="/products">
          Products
        </NavLink>
      </div>
      {/* Sur mobile, la salutation passe sous les liens pour laisser la place au bouton. */}
      <span className="order-last w-full text-sm text-white sm:order-none sm:w-auto sm:text-base">{greeting}</span>
      <Button onClick={handleLogout} variant="danger">
        Logout
      </Button>
    </nav>
  );
};

Navigation.propTypes = {
  onLogout: PropTypes.func.isRequired
};

export default Navigation;
