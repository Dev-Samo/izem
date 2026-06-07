import React from 'react';
import { Instagram, Twitter, Github, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="glassmorphic-footer py-6 px-4 text-center text-white/80">
      <div className="flex justify-center gap-6 mb-4">
        <a href="#" className="hover:text-white transition-colors">Home</a>
        <a href="#about" className="hover:text-white transition-colors">About</a>
        <a href="#contact" className="hover:text-white transition-colors">Contact</a>
      </div>
      <div className="flex justify-center gap-4 mb-4">
        <a href="https://github.com/samo-dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
          <Github className="w-5 h-5" />
        </a>
        <a href="https://twitter.com/samo_dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
          <Twitter className="w-5 h-5" />
        </a>
        <a href="https://instagram.com/samo_dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
          <Instagram className="w-5 h-5" />
        </a>
        <a href="https://linkedin.com/in/samo-dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
          <Linkedin className="w-5 h-5" />
        </a>
      </div>
      <p className="text-xs">© 2026 samo.dev – All rights reserved.</p>
    </footer>
  );
}
