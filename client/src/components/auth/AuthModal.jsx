import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getSecurityQuestion, resetPassword } from '../../services/api';
import AlkaarifyLogo from '../layout/AlkaarifyLogo';
import { X, Lock, User, HelpCircle, KeyRound, ArrowRight, Loader2, Sparkles, ShieldCheck } from 'lucide-react';

const PRESET_SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What is your mother's maiden name?",
  "In what city or town were you born?",
  "What was the model of your first car?",
  "What was your childhood nickname?",
  "What was the name of your elementary school?",
  "Custom security question..."
];

export default function AuthModal() {
  const { authModalOpen, authModalTab, setAuthModalTab, closeAuth, login, register } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState(PRESET_SECURITY_QUESTIONS[0]);
  const [customQuestion, setCustomQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotStep, setForgotStep] = useState(1);
  const [recoveredQuestion, setRecoveredQuestion] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');

  if (!authModalOpen) return null;

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setSelectedQuestion(PRESET_SECURITY_QUESTIONS[0]);
    setCustomQuestion('');
    setSecurityAnswer('');
    setForgotStep(1);
    setRecoveredQuestion('');
    setNewPassword('');
    setNewPasswordConfirm('');
  };

  const handleClose = () => {
    resetForm();
    closeAuth();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    const res = await login(username.trim(), password);
    setSubmitting(false);
    if (res.success) {
      resetForm();
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password || !securityAnswer.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    const questionToSave = selectedQuestion === "Custom security question..." ? customQuestion.trim() : selectedQuestion;
    if (!questionToSave) {
      toast.error('Please specify a security question.');
      return;
    }

    setSubmitting(true);
    const res = await register(username.trim(), password, questionToSave, securityAnswer.trim());
    setSubmitting(false);
    if (res.success) {
      resetForm();
    }
  };

  const handleFetchQuestion = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Please enter your username.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await getSecurityQuestion(username.trim());
      setRecoveredQuestion(data.security_question);
      setForgotStep(2);
      toast.info('Security question loaded.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not find an account with that username.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!securityAnswer.trim() || !newPassword) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== newPasswordConfirm) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await resetPassword(username.trim(), securityAnswer.trim(), newPassword);
      toast.success(res.message);
      setAuthModalTab('login');
      setForgotStep(1);
      setPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Password reset failed. Check your answer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-md bg-pure-white border border-neutral-200 rounded-3xl shadow-2xl overflow-hidden">
        {/* Top Crimson Laser Strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-crimson-900 via-crimson-700 to-crimson-500 shadow-[0_0_14px_rgba(153,0,17,0.4)]" />

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 text-neutral-400 hover:text-noir-900 rounded-xl hover:bg-neutral-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="px-8 pt-8 pb-4 text-center">
          <div className="flex justify-center mb-4">
            <AlkaarifyLogo size="sm" showWordmark={true} />
          </div>

          <h3 className="text-2xl font-black text-noir-900 font-display tracking-tight">
            {authModalTab === 'login' && 'Studio Access'}
            {authModalTab === 'register' && 'Member Registration'}
            {authModalTab === 'forgot' && 'Account Recovery'}
          </h3>
          <p className="text-xs text-neutral-500 mt-1 font-sans">
            {authModalTab === 'login' && 'Sign in to access your playlists and favorited tracks'}
            {authModalTab === 'register' && 'Instant passkey setup with security recovery'}
            {authModalTab === 'forgot' && 'Answer your security question to restore studio access'}
          </p>

          {/* Navigation Tabs */}
          {authModalTab !== 'forgot' && (
            <div className="flex p-1 mt-6 bg-neutral-100 rounded-2xl border border-neutral-200">
              <button
                type="button"
                onClick={() => setAuthModalTab('login')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  authModalTab === 'login'
                    ? 'bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white shadow-crimson-button'
                    : 'text-neutral-500 hover:text-noir-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthModalTab('register')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  authModalTab === 'register'
                    ? 'bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white shadow-crimson-button'
                    : 'text-neutral-500 hover:text-noir-900'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* Form Body */}
        <div className="px-8 pb-8">
          {/* 1. LOGIN FORM */}
          {authModalTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5 font-mono">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-crimson-800 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-sm focus:outline-none focus:border-crimson-600 focus:ring-1 focus:ring-crimson-500/30 transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 font-mono">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalTab('forgot');
                      setForgotStep(1);
                    }}
                    className="text-xs text-crimson-800 hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-crimson-800 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-sm focus:outline-none focus:border-crimson-600 focus:ring-1 focus:ring-crimson-500/30 transition-all font-sans"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3.5 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs tracking-wide font-sans"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'ENTER ALKAARIFY STUDIO'}
              </button>
            </form>
          )}

          {/* 2. REGISTER FORM */}
          {authModalTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 max-h-[65vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-crimson-800 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Choose unique username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Min. 6 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                    Confirm
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                  Recovery Security Question
                </label>
                <div className="relative">
                  <HelpCircle className="w-4 h-4 text-crimson-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={selectedQuestion}
                    onChange={(e) => setSelectedQuestion(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600 cursor-pointer appearance-none"
                  >
                    {PRESET_SECURITY_QUESTIONS.map((q) => (
                      <option key={q} value={q} className="bg-white text-noir-900">
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedQuestion === 'Custom security question...' && (
                  <input
                    type="text"
                    required
                    placeholder="Type your custom security question"
                    value={customQuestion}
                    onChange={(e) => setCustomQuestion(e.target.value)}
                    className="w-full mt-2 px-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                  Security Answer
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your confidential answer"
                  value={securityAnswer}
                  onChange={(e) => setSecurityAnswer(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs tracking-wide font-sans"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'CREATE STUDIO ACCOUNT'}
              </button>
            </form>
          )}

          {/* 3. FORGOT PASSWORD */}
          {authModalTab === 'forgot' && (
            <div>
              {forgotStep === 1 ? (
                <form onSubmit={handleFetchQuestion} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5 font-mono">
                      Your Username
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-crimson-800 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Enter username to recover"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-sm focus:outline-none focus:border-crimson-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 transition-all flex items-center justify-center gap-2 text-xs font-sans tracking-wide"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                      <>
                        <span>VERIFY ACCOUNT QUESTION</span>
                        <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setAuthModalTab('login')}
                      className="text-xs text-neutral-500 hover:text-crimson-800 font-medium"
                    >
                      ← Back to Sign In
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
                  <div className="p-4 bg-crimson-50/70 rounded-2xl border border-crimson-200">
                    <span className="text-[10px] font-bold font-mono text-crimson-800 uppercase tracking-widest block mb-1">
                      SECURITY QUESTION
                    </span>
                    <p className="text-sm font-semibold text-noir-950">
                      {recoveredQuestion}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                      Your Answer
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Type your security answer"
                      value={securityAnswer}
                      onChange={(e) => setSecurityAnswer(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Min. 6 chars"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1 font-mono">
                        Confirm New
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Repeat new"
                        value={newPasswordConfirm}
                        onChange={(e) => setNewPasswordConfirm(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-xs focus:outline-none focus:border-crimson-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 transition-all flex items-center justify-center gap-2 text-xs font-sans tracking-wide"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'RESET PASSWORD & SIGN IN'}
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      className="text-xs text-neutral-500 hover:text-crimson-800"
                    >
                      ← Change Username
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

