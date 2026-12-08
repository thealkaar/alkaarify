import React, { useState, useEffect } from 'react';
import { usePlaylists } from '../../context/PlaylistContext';
import { X, FolderPlus, Sparkles, Loader2, Disc3 } from 'lucide-react';

export default function PlaylistModal() {
  const { modalOpen, editingPlaylist, closeModal, handleSavePlaylist } = usePlaylists();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingPlaylist) {
      setName(editingPlaylist.name || '');
      setDescription(editingPlaylist.description || '');
    } else {
      setName('');
      setDescription('');
    }
  }, [editingPlaylist, modalOpen]);

  if (!modalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    const success = await handleSavePlaylist(name.trim(), description.trim());
    setSaving(false);
    if (success) {
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none">
      <div className="relative w-full max-w-md bg-pure-white border border-neutral-200 rounded-3xl shadow-2xl overflow-hidden animate-scale-up">
        {/* Top Crimson Laser Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-crimson-900 via-crimson-700 to-crimson-500 shadow-[0_0_14px_rgba(153,0,17,0.4)]" />

        <button
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 text-neutral-400 hover:text-noir-900 rounded-xl hover:bg-neutral-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="p-3.5 bg-crimson-50 text-crimson-800 rounded-2xl border border-crimson-200 shadow-sm">
              <Disc3 className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-noir-900 font-display tracking-tight">
                {editingPlaylist ? 'Edit Playlist' : 'New Master Set'}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5 font-sans">
                {editingPlaylist ? 'Update track metadata and description' : 'Curate custom high-fidelity listening sets'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5 font-mono">
                Playlist Title *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Noir Late Night, Golden Era Hip Hop"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-sm focus:outline-none focus:border-crimson-600 focus:ring-1 focus:ring-crimson-500/30 transition-all font-sans"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 font-mono">
                  Acoustic Notes (Optional)
                </label>
                <span className="text-[10px] font-mono text-neutral-400">
                  {description.length}/250
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={250}
                placeholder="Describe the mood, acoustic vibe, or instrumentation of this set..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-noir-900 text-sm focus:outline-none focus:border-crimson-600 resize-none font-sans"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-neutral-500 hover:text-noir-900 hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="px-6 py-3 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center gap-2 text-xs tracking-wide font-sans"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingPlaylist ? 'SAVE CHANGES' : 'CREATE PLAYLIST'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

