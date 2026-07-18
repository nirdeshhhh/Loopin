/**
 * CreateLoopModal — full-featured modal to create a new loop.
 * Supports title, description, category, emoji picker, duration, and visibility.
 */
import { useState } from 'react';
import { X, Zap, Lock, Globe } from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = ['Fitness', 'Coding', 'Reading', 'Mindfulness', 'Productivity', 'Other'];
const DURATIONS = [7, 14, 21, 30, 60, 90];
const EMOJIS = ['💪', '💻', '📚', '🧘', '⚡', '🎯', '🏃', '✍️', '🎨', '🔁', '🌱', '🚀'];

const CreateLoopModal = ({ isOpen, onClose, onCreated }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Coding',
    durationDays: 30,
    coverEmoji: '🔁',
    visibility: 'public',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/loops', form);
      onCreated(res.data.data);
      onClose();
      // Reset form
      setForm({ title: '', description: '', category: 'Coding', durationDays: 30, coverEmoji: '🔁', visibility: 'public' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create loop');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-surface-light dark:bg-surface-dark rounded-3xl shadow-2xl border border-zinc-100 dark:border-zinc-800 animate-scale-in overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-lg font-bold">Create a Loop</h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">

          {/* Emoji Picker */}
          <div>
            <label className="label">Loop Emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, coverEmoji: emoji }))}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all duration-200 ${
                    form.coverEmoji === emoji
                      ? 'bg-gradient-brand shadow-glow-purple scale-110'
                      : 'bg-zinc-100 dark:bg-zinc-800 hover:scale-105'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="label" htmlFor="loop-title">Title</label>
            <input
              id="loop-title"
              name="title"
              type="text"
              required
              maxLength={50}
              placeholder="e.g. 30-Day Coding Streak"
              value={form.title}
              onChange={handleChange}
              className="input"
            />
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="loop-desc">Description</label>
            <textarea
              id="loop-desc"
              name="description"
              required
              maxLength={500}
              rows={3}
              placeholder="What's this loop about? What's the daily commitment?"
              value={form.description}
              onChange={handleChange}
              className="input resize-none"
            />
          </div>

          {/* Category + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="loop-category">Category</label>
              <select
                id="loop-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="loop-duration">Duration</label>
              <select
                id="loop-duration"
                name="durationDays"
                value={form.durationDays}
                onChange={handleChange}
                className="input"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>{d} Days</option>
                ))}
              </select>
            </div>
          </div>

          {/* Visibility */}
          <div>
            <label className="label">Visibility</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'public', icon: Globe, label: 'Public', sub: 'Appears in Explore' },
                { value: 'private', icon: Lock, label: 'Private', sub: 'Invite only' },
              ].map(({ value, icon: Icon, label, sub }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, visibility: value }))}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all duration-200 ${
                    form.visibility === value
                      ? 'border-primary bg-purple-50 dark:bg-purple-900/20 text-primary dark:text-primary-light'
                      : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold leading-none mb-0.5">{label}</p>
                    <p className="text-xs opacity-60">{sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-danger bg-danger/10 px-4 py-3 rounded-xl">{error}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-gradient w-full py-3 text-base mt-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </span>
            ) : (
              '🚀 Launch Loop'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateLoopModal;
