import { ArrowRight, Settings } from 'lucide-react';
import { SocialLinks } from '../types';

interface FooterProps {
  socialLinks: SocialLinks;
  onEditLinksClick: () => void;
}

export default function Footer({ socialLinks, onEditLinksClick }: FooterProps) {
  return (
    <footer className="bg-[#0a0d14] text-[#8e95a5] py-16 px-4 sm:px-6 lg:px-8 border-t border-[#1e2330]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start md:items-center">
          
          {/* Logo & Description */}
          <div className="space-y-4">
            <span className="font-display text-2xl font-bold tracking-tight text-white flex items-center select-none">
              WALKIN<span className="text-[#5848ff] font-sans font-black text-3xl leading-none ml-0.5">.</span>
            </span>
            <p className="text-sm text-[#8e95a5] leading-relaxed max-w-xs">
              Your one-stop destination for the latest gadgets and technology.
            </p>
          </div>

          {/* Payment Method - eSewa */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Payment Method
            </h4>
            <div className="inline-block bg-white rounded-2xl p-4 shadow-lg shadow-black/10 border border-[#242b3d] hover:border-[#5848ff]/40 transition-colors">
              <div className="flex items-center space-x-3.5">
                <span className="text-[10px] text-[#555a64] font-medium uppercase tracking-wider select-none">
                  Pay by
                </span>
                
                {/* Custom SVG eSewa Logo */}
                <div className="flex items-center space-x-1.5" aria-label="eSewa logo">
                  {/* Styled leaf/e icon */}
                  <svg className="w-6 h-6" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="50" cy="50" r="45" fill="#60b246" />
                    <path d="M50 25C36 25 30 35 30 50C30 65 36 75 50 75C64 75 70 65 70 50C70 35 64 25 50 25ZM55 58C55 60 52 62 48 62C42 62 38 58 38 50C38 42 42 38 48 38C52 38 55 40 55 42V45H47V47H55V50H44V52H55V58Z" fill="white" />
                  </svg>
                  <span className="font-display font-black text-[22px] tracking-tight text-[#60b246] lowercase leading-none">
                    eSewa
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Follow Us - Social Links */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Follow Us
              </h4>
              <button
                onClick={onEditLinksClick}
                className="p-1 text-[#8e95a5] hover:text-white transition-colors hover:rotate-45 duration-300"
                title="Edit Social Links"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3.5">
              {/* Instagram link */}
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full bg-[#161a24] hover:bg-[#1f2533] text-white rounded-full py-3.5 px-6 group transition-all duration-300 border border-[#242b3d] hover:border-[#5848ff]/20"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 text-[10px] font-bold text-white">
                    IG
                  </span>
                  <span className="text-sm font-semibold tracking-wide">Instagram</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8e95a5] group-hover:translate-x-1 transition-transform group-hover:text-white" />
              </a>

              {/* Facebook link */}
              <a
                href={socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full bg-[#161a24] hover:bg-[#1f2533] text-white rounded-full py-3.5 px-6 group transition-all duration-300 border border-[#242b3d] hover:border-[#5848ff]/20"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#1877f2] text-[11px] font-black text-white font-sans">
                    f
                  </span>
                  <span className="text-sm font-semibold tracking-wide">Facebook</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8e95a5] group-hover:translate-x-1 transition-transform group-hover:text-white" />
              </a>
            </div>
          </div>

        </div>

        {/* Footer bottom bar */}
        <div className="mt-16 pt-8 border-t border-[#1e2330] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#555a64]">
          <p>© 2026 WALKIN. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
