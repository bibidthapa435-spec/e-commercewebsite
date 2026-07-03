import React, { useState } from 'react';
import { X, Link2, Check, RefreshCw } from 'lucide-react';
import { SocialLinks } from '../types';

interface AdminLinksModalProps {
  isOpen: boolean;
  onClose: () => void;
  socialLinks: SocialLinks;
  onSaveLinks: (links: SocialLinks) => void;
}

export default function AdminLinksModal({
  isOpen,
  onClose,
  socialLinks,
  onSaveLinks
}: AdminLinksModalProps) {
  const [instagram, setInstagram] = useState(socialLinks.instagram);
  const [facebook, setFacebook] = useState(socialLinks.facebook);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveLinks({ instagram, facebook });
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  const resetToDefault = () => {
    setInstagram('https://instagram.com');
    setFacebook('https://facebook.com');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0d14]/60 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full border border-[#eef1f6] animate-scale-in">
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-[#f1f3f7] hover:bg-[#e2e8f0] text-[#555a64] hover:text-[#0a0d14] rounded-full transition-all duration-200 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2.5 bg-[#5848ff]/10 rounded-xl text-[#5848ff]">
                <Link2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#0a0d14]">
                  Edit Social Links
                </h3>
                <p className="text-xs text-[#8e95a5]">
                  Set your Facebook and Instagram redirections
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Instagram URL */}
              <div>
                <label className="block text-xs font-bold text-[#0a0d14] uppercase tracking-wider mb-2">
                  Instagram Link
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://instagram.com/yourprofile"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full bg-[#f1f3f7] text-[#0a0d14] text-sm rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                />
              </div>

              {/* Facebook URL */}
              <div>
                <label className="block text-xs font-bold text-[#0a0d14] uppercase tracking-wider mb-2">
                  Facebook Link
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://facebook.com/yourprofile"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  className="w-full bg-[#f1f3f7] text-[#0a0d14] text-sm rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                />
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#f1f3f7] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={resetToDefault}
                className="flex items-center space-x-1.5 text-xs font-semibold text-[#8e95a5] hover:text-[#0a0d14] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>

              <button
                type="submit"
                disabled={isSaved}
                className={`flex items-center justify-center gap-2 font-semibold text-xs py-3 px-5 rounded-full transition-all duration-200 ${
                  isSaved
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[#5848ff] hover:bg-[#4737eb] text-white active:scale-97'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4 animate-scale-in" />
                    <span>Links Applied!</span>
                  </>
                ) : (
                  <span>Apply Changes</span>
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
