import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/AuthContext';
import './Header.css';

const Header = () => {
  const { currentUser, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-text">TastyTap</span>
        </Link>

        <nav className="nav">
          {currentUser ? (
            <>
              <Link to="/" className={`nav-link ${isActive('/')}`}>
                Меню
              </Link>
              <Link to="/orders" className={`nav-link ${isActive('/orders')}`}>
                Мои заказы
              </Link>
              {(hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN')) && (
                <Link to="/manager" className={`nav-link ${isActive('/manager')}`}>
                  Управление
                </Link>
              )}
              <div className="user-info">
                <span className="username">{currentUser.username}</span>
                <button onClick={handleLogout} className="btn-logout">
                  Выход
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Вход</Link>
              <Link to="/register" className="nav-link">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;