import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
  Sparkles,
  CheckCheck,
  ArrowRight,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import Dropdown from '../common/Dropdown';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const PAGE_ITEMS = [
  { path: '/dashboard', title: 'Dashboard', keywords: 'home overview stats streak' },
  { path: '/dashboard/subjects', title: 'My Subjects', keywords: 'syllabus courses units credits' },
  { path: '/dashboard/planner', title: 'Study Planner', keywords: 'tasks calendar daily schedule' },
  { path: '/dashboard/exams', title: 'Exam Schedule', keywords: 'countdown mid-term end-sem dates' },
  { path: '/dashboard/pomodoro', title: 'Pomodoro Timer', keywords: 'focus sprint timer clock' },
  { path: '/dashboard/revision', title: 'Revision Center', keywords: 'spaced repetition formulas review' },
  { path: '/dashboard/ai-assistant', title: 'AI Study Assistant', keywords: 'tutor chat doubts quiz' },
  { path: '/dashboard/notes', title: 'Notes & Resources', keywords: 'pdfs slides cheatsheets' },
  { path: '/dashboard/groups', title: 'Study Groups', keywords: 'peers collaborate rooms' },
  { path: '/dashboard/leaderboard', title: 'Leaderboard', keywords: 'rankings points competition' },
  { path: '/dashboard/analytics', title: 'Analytics', keywords: 'charts velocity progress' },
  { path: '/dashboard/settings', title: 'Settings', keywords: 'profile account theme logout college' },
];

const PAGE_TITLES = Object.fromEntries(PAGE_ITEMS.map((item) => [item.path, item.title]));

export const TopNav = ({ openMobile }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(() =>
    localStorage.getItem('acadly_welcome_notif_read') === 'true' ? 0 : 1
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef(null);
  const searchRef = useRef(null);

  const currentTitle =
    PAGE_TITLES[pathname] ||
    (pathname.startsWith('/dashboard/subjects/') ? 'Syllabus Tracker' : 'Dashboard');

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PAGE_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const handleSelectSearch = (path) => {
    navigate(path);
    setSearchQuery('');
    setSearchFocused(false);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && filteredPages.length > 0) {
      e.preventDefault();
      handleSelectSearch(filteredPages[0].path);
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between transition-colors">
      {/* Left: Mobile trigger & Page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={openMobile}
          className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            {currentTitle}
          </h1>
        </div>
      </div>

      {/* Middle: Quick Jump Search Input */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-8" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Jump to subjects, planner, timer, settings..."
            aria-label="Quick navigation search"
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />

          {searchFocused && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-elevated py-2 z-50">
              {filteredPages.length > 0 ? (
                filteredPages.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleSelectSearch(item.path)}
                    className="w-full flex items-center justify-between px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/40 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
                  >
                    <span className="font-medium">{item.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))
              ) : (
                <div className="px-4 py-2.5 text-xs text-slate-400">
                  No matching modules for &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-600 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-elevated p-4 text-sm z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white">Notifications</span>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setUnreadCount(0);
                      localStorage.setItem('acadly_welcome_notif_read', 'true');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">All caught up</span>
                )}
              </div>
              <div className="py-3 space-y-3">
                <div
                  className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                    unreadCount > 0
                      ? 'bg-brand-50/50 dark:bg-brand-950/40'
                      : 'bg-slate-50/60 dark:bg-slate-800/40'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      Welcome to Acadly!
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Get started by reviewing your semester profile in Settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <Dropdown
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="User menu"
            >
              <Avatar src={user?.avatar} name={user?.name} size="sm" />
              <span className="hidden sm:inline text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[120px] truncate">
                {user?.name || 'Student'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>
          }
        >
          {({ close }) => (
            <>
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {user?.name}
                </p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              </div>

              <Link
                to="/dashboard/settings"
                onClick={close}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>My Profile</span>
              </Link>

              <Link
                to="/dashboard/settings"
                onClick={close}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Account Settings</span>
              </Link>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              <button
                type="button"
                onClick={() => {
                  close();
                  handleLogout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
};

export default TopNav;
