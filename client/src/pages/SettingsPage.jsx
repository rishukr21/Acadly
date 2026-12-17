import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Moon,
  Sun,
  LogOut,
  Save,
  ShieldCheck,
  Calendar,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';

const POPULAR_BRANCHES = [
  'Computer Science & Engineering',
  'Artificial Intelligence & Machine Learning',
  'Information Technology',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science',
];

const AVATAR_PRESETS = ['Felix', 'Aneka', 'Aria', 'Jasper', 'Milo', 'Sora', 'Leo', 'Zoe'];

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
    college: user?.college || '',
    degree: user?.degree || 'B.Tech',
    branch: user?.branch || 'Computer Science & Engineering',
    semester: user?.semester || 1,
    academicYear: user?.academicYear || '2025-2026',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        avatar: user.avatar || '',
        college: user.college || '',
        degree: user.degree || 'B.Tech',
        branch: user.branch || 'Computer Science & Engineering',
        semester: user.semester || 1,
        academicYear: user.academicYear || '2025-2026',
      });
    }
  }, [user]);

  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    if (!formData.college.trim()) {
      toast.error('College name is required.');
      return;
    }
    setLoading(true);
    try {
      const response = await userService.updateProfile(formData);
      if (response.success && response.data?.user) {
        updateUser(response.data.user);
        toast.success('Your profile settings have been successfully updated!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeSelect = async (selectedTheme) => {
    setTheme(selectedTheme);
    try {
      const response = await userService.updateTheme(selectedTheme);
      if (response.success && user) {
        updateUser({ ...user, themePreference: selectedTheme });
      }
      toast.success(`Switched to ${selectedTheme} mode.`);
    } catch {
      // Theme still persisted in localStorage even if network call fails
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.info('You have logged out.');
    navigate('/login');
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const branchOptions = POPULAR_BRANCHES.includes(formData.branch)
    ? POPULAR_BRANCHES
    : [formData.branch, ...POPULAR_BRANCHES].filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Account Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal information, academic affiliation, and application preferences.
        </p>
      </div>

      {/* Profile Overview Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Avatar src={formData.avatar || user?.avatar} name={formData.name || user?.name} size="xl" />
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {user?.name}
            </h3>
            <p className="text-xs text-slate-400 font-mono">{user?.email}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300">
                {user?.degree || 'B.Tech'} • Semester {user?.semester || 1}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {user?.college || 'Engineering Undergraduate'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Academic Details Form */}
      <form onSubmit={handleSaveProfile}>
        <Card>
          <CardHeader>
            <CardTitle>Academic &amp; Personal Details</CardTitle>
            <p className="text-xs text-slate-400 mt-0.5">
              These details help Acadly structure your semester syllabus and schedules.
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Avatar Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Profile Avatar
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {AVATAR_PRESETS.map((preset) => {
                  const url = `https://api.dicebear.com/7.x/bottts/svg?seed=${preset}&backgroundColor=7c3aed`;
                  const isSelected = formData.avatar === url;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleChange('avatar', url)}
                      className={`w-8 h-8 rounded-full overflow-hidden border-2 bg-brand-100 dark:bg-brand-950 transition-transform hover:scale-110 ${
                        isSelected
                          ? 'border-brand-600 ring-2 ring-brand-500/20'
                          : 'border-transparent'
                      }`}
                      aria-label={`Select ${preset} avatar`}
                    >
                      <img src={url} alt={preset} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleChange('avatar', '')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    formData.avatar === ''
                      ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-500 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Use Initials
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />

              <Input
                label="College / Institute Name"
                value={formData.college}
                onChange={(e) => handleChange('college', e.target.value)}
                placeholder="e.g. NIT Trichy"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="settings-degree"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Degree
                </label>
                <select
                  id="settings-degree"
                  value={formData.degree}
                  onChange={(e) => handleChange('degree', e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="B.Tech">B.Tech</option>
                  <option value="B.E.">B.E.</option>
                  <option value="Dual Degree">Dual Degree</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-semester"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Current Semester
                </label>
                <select
                  id="settings-semester"
                  value={formData.semester}
                  onChange={(e) => handleChange('semester', Number(e.target.value))}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:ring-2 focus:ring-brand-500/20"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Academic Year"
                value={formData.academicYear}
                onChange={(e) => handleChange('academicYear', e.target.value)}
                placeholder="2025-2026"
                required
              />
            </div>

            <div>
              <label
                htmlFor="settings-branch"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Branch / Engineering Discipline
              </label>
              <select
                id="settings-branch"
                value={formData.branch}
                onChange={(e) => handleChange('branch', e.target.value)}
                className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:ring-2 focus:ring-brand-500/20"
              >
                {branchOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end">
            <Button type="submit" isLoading={loading} leftIcon={<Save className="w-4 h-4" />}>
              Save Profile Changes
            </Button>
          </CardFooter>
        </Card>
      </form>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <p className="text-xs text-slate-400 mt-0.5">
            Authentication method and account metadata stored in MongoDB.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <Mail className="w-4 h-4 text-brand-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-slate-400">Primary Email</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <div>
                <p className="text-slate-400">Authentication Method</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {user?.googleId ? 'Google OAuth Linked' : 'Email & Password (JWT Cookie)'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <p className="text-slate-400">Member Since</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatDate(user?.createdAt)}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0" />
              <div>
                <p className="text-slate-400">Onboarding Status</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {user?.onboardingCompleted ? 'Completed' : 'Pending'} (Updated {formatDate(user?.updatedAt)})
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Theme Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance &amp; Theme</CardTitle>
          <p className="text-xs text-slate-400 mt-0.5">
            Choose how Acadly looks to suit your study environment and reduce eye strain.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <button
              type="button"
              onClick={() => handleThemeSelect('light')}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                theme === 'light'
                  ? 'bg-brand-50 border-brand-500 text-brand-900 ring-2 ring-brand-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500" />
              <div>
                <p className="text-xs font-bold">Light Mode</p>
                <p className="text-[10px] text-slate-500">Crisp and clean daylight</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleThemeSelect('dark')}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                theme === 'dark'
                  ? 'bg-brand-950/60 border-brand-500 text-white ring-2 ring-brand-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Moon className="w-5 h-5 text-brand-400" />
              <div>
                <p className="text-xs font-bold">Dark Mode</p>
                <p className="text-[10px] text-slate-400">Easy on the eyes for night study</p>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Account Security & Logout */}
      <Card className="border-rose-200/50 dark:border-rose-900/30">
        <CardHeader>
          <CardTitle className="text-rose-600 dark:text-rose-400">Session &amp; Security</CardTitle>
          <p className="text-xs text-slate-400 mt-0.5">Manage your active authentication session</p>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Sign out from this device
            </p>
            <p className="text-[11px] text-slate-500">
              Clears your secure session cookie from this browser.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout} leftIcon={<LogOut className="w-3.5 h-3.5" />}>
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
