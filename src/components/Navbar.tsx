import React, { useState } from 'react';
import { ShoppingBag, User, LogOut, Settings, Menu, X, ShieldAlert, Heart } from 'lucide-react';
import { User as UserType, CartItem } from '../types';

interface NavbarProps {
  currentUser: UserType | null;
  cart: CartItem[];
  wishlistCount: number;
  activePage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export default function Navbar({ currentUser, cart, wishlistCount, activePage, onNavigate, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Shop', page: 'shop' },
    { label: 'Wishlist', page: 'wishlist' },
    { label: 'Contact Us', page: 'contact' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center z-10">
            <button 
              onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
              className="flex items-center space-x-2 text-2xl font-extrabold tracking-tight cursor-pointer focus:outline-none"
              id="navbar-brand-btn"
            >
              <span className="bg-red-600 text-white px-3 py-1.5 rounded-md font-black shadow-sm">RED</span>
              <span className="text-gray-900">STORE</span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8 absolute left-1/2 -translate-x-1/2 h-full">
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => onNavigate(link.page)}
                className={`text-sm font-semibold tracking-wide transition-colors duration-150 cursor-pointer hover:text-red-600 py-2 focus:outline-none ${
                  activePage === link.page 
                    ? 'text-red-600 border-b-2 border-red-600' 
                    : 'text-gray-600'
                }`}
                id={`nav-link-${link.page}`}
              >
                {link.label}
              </button>
            ))}

            {/* Admin link - only show if Admin */}
            {currentUser?.role === 'Admin' && (
              <button
                onClick={() => onNavigate('admin')}
                className={`flex items-center space-x-1.5 text-sm font-bold tracking-wide transition-colors duration-150 cursor-pointer hover:text-red-700 bg-red-50 text-red-700 px-3 py-1.5 rounded-lg border border-red-100 focus:outline-none ${
                  activePage === 'admin' ? 'ring-2 ring-red-500/20 bg-red-100' : ''
                }`}
                id="nav-link-admin"
              >
                <Settings className="w-4 h-4" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>

          {/* Actions Menu (Cart, Login/Profile) */}
          <div className="hidden lg:flex items-center space-x-5 z-10">
            {/* Wishlist Icon */}
            <button
              onClick={() => onNavigate('wishlist')}
              className="relative p-2.5 text-gray-700 hover:text-red-600 transition-colors cursor-pointer rounded-full hover:bg-gray-50 focus:outline-none"
              id="navbar-wishlist-btn"
              title="My Wishlist"
            >
              <Heart className={`w-6 h-6 ${activePage === 'wishlist' ? 'fill-red-600 text-red-600' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2.5 text-gray-700 hover:text-red-600 transition-colors cursor-pointer rounded-full hover:bg-gray-50 focus:outline-none"
              id="navbar-cart-btn"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center border-2 border-white animate-pulse">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Session Profile Button */}
            {currentUser ? (
              <div className="flex items-center space-x-4 border-l border-gray-100 pl-4">
                <button
                  onClick={() => onNavigate('profile')}
                  className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition-colors cursor-pointer focus:outline-none"
                  id="navbar-profile-btn"
                >
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-sm border border-red-200">
                    {currentUser.fullName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-800">{currentUser.fullName}</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors cursor-pointer rounded-full hover:bg-gray-50 focus:outline-none"
                  id="navbar-logout-btn"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all shadow-xs hover:shadow-md cursor-pointer focus:outline-none"
                id="navbar-login-btn"
              >
                <User className="w-4 h-4" />
                <span>Login / Register</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-4">
            <button
              onClick={() => onNavigate('wishlist')}
              className="relative p-2 text-gray-700 hover:text-red-600 transition-colors rounded-full focus:outline-none"
              id="mobile-wishlist-btn"
              title="My Wishlist"
            >
              <Heart className={`w-6 h-6 ${activePage === 'wishlist' ? 'fill-red-600 text-red-600' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold rounded-full h-4.5 w-4.5 flex items-center justify-center border border-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 text-gray-700 hover:text-red-600 transition-colors rounded-full focus:outline-none"
              id="mobile-cart-btn"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold rounded-full h-4.5 w-4.5 flex items-center justify-center border border-white">
                  {cartItemCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-gray-50 rounded-lg focus:outline-none"
              id="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-6 space-y-3 shadow-md animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => { onNavigate(link.page); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-semibold transition-colors ${
                  activePage === link.page 
                    ? 'bg-red-50 text-red-600' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                id={`mobile-nav-link-${link.page}`}
              >
                {link.label}
              </button>
            ))}
            {currentUser?.role === 'Admin' && (
              <button
                onClick={() => { onNavigate('admin'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-2 text-left px-3 py-2.5 rounded-lg text-base font-bold text-red-700 bg-red-50/50 border border-red-100 ${
                  activePage === 'admin' ? 'bg-red-50' : ''
                }`}
                id="mobile-nav-link-admin"
              >
                <Settings className="w-4 h-4" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>

          <div className="border-t border-gray-100 pt-3">
            {currentUser ? (
              <div className="space-y-2">
                <button
                  onClick={() => { onNavigate('profile'); setMobileMenuOpen(false); }}
                  className="flex items-center space-x-3 w-full px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg"
                  id="mobile-profile-btn"
                >
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-sm">
                    {currentUser.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-gray-800">{currentUser.fullName}</div>
                    <div className="text-xs text-gray-500">{currentUser.email}</div>
                  </div>
                </button>
                <button
                  onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                  className="flex items-center space-x-2 w-full px-3 py-2.5 text-gray-600 hover:bg-gray-50 hover:text-red-600 rounded-lg text-sm font-semibold"
                  id="mobile-logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => { onNavigate('login'); setMobileMenuOpen(false); }}
                className="flex items-center justify-center space-x-1.5 w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg text-sm font-bold shadow-xs"
                id="mobile-login-btn"
              >
                <User className="w-4 h-4" />
                <span>Login / Register</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
