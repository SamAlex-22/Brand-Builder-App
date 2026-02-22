/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Layout, 
  Newspaper, 
  Instagram, 
  BookOpen,
  Loader2, 
  ArrowRight, 
  Image as ImageIcon,
  RefreshCw,
  Download
} from 'lucide-react';
import { generateProductDescription, generateImage } from './services/gemini';

interface GeneratedImage {
  id: string;
  medium: string;
  url: string;
  loading: boolean;
  error?: string;
}

const MEDIUMS = [
  { id: 'billboard', name: 'Billboard', icon: Layout, description: 'Wide-angle outdoor advertising' },
  { id: 'newspaper', name: 'Newspaper Ad', icon: Newspaper, description: 'Classic print media aesthetic' },
  { id: 'social post', name: 'Social Post', icon: Instagram, description: 'Modern digital engagement' },
  { id: 'magazine ad', name: 'Magazine Ad', icon: BookOpen, description: 'Premium glossy editorial layout' },
];

export default function App() {
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [detailedDescription, setDetailedDescription] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>([]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsGenerating(true);
    setImages([]);
    
    try {
      // 1. Generate a consistent product description
      const detailed = await generateProductDescription(description);
      setDetailedDescription(detailed);

      // 2. Initialize image placeholders
      const initialImages = MEDIUMS.map(m => ({
        id: m.id,
        medium: m.name,
        url: '',
        loading: true
      }));
      setImages(initialImages);

      // 3. Generate images for each medium in parallel
      const generationPromises = MEDIUMS.map(async (medium) => {
        try {
          const url = await generateImage(detailed, medium.id);
          setImages(prev => prev.map(img => 
            img.id === medium.id ? { ...img, url, loading: false } : img
          ));
        } catch (err) {
          setImages(prev => prev.map(img => 
            img.id === medium.id ? { ...img, loading: false, error: 'Failed to generate' } : img
          ));
        }
      });

      await Promise.all(generationPromises);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateOne = async (id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, loading: true, error: undefined } : img
    ));

    try {
      const url = await generateImage(detailedDescription, id);
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, url, loading: false } : img
      ));
    } catch (err) {
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, loading: false, error: 'Failed to generate' } : img
      ));
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-zinc-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">BrandBuilder</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">Showcase</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Templates</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="max-w-3xl mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-[1.1]"
          >
            Imagine your brand <br />
            <span className="text-indigo-600">everywhere.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-zinc-500 leading-relaxed"
          >
            Describe your product and see it come to life across billboards, newspapers, and social media. 
            Powered by Gemini Nano-Banana for consistent, high-fidelity visuals.
          </motion.p>
        </div>

        {/* Input Section */}
        <section className="mb-20">
          <form onSubmit={handleGenerate} className="relative">
            <div className="p-2 bg-white rounded-2xl shadow-xl shadow-indigo-500/5 border border-zinc-200 flex flex-col md:flex-row gap-2">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. A sleek obsidian coffee maker with copper accents and a minimalist digital display..."
                className="flex-1 px-6 py-4 text-lg bg-transparent border-none focus:ring-0 placeholder:text-zinc-400"
                disabled={isGenerating}
              />
              <button
                type="submit"
                disabled={isGenerating || !description.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 text-white px-8 py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 group"
              >
                {isGenerating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Build Brand
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {images.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Generated Visuals</h2>
                <div className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full">
                  <ImageIcon className="w-4 h-4" />
                  Consistent Product Identity
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {images.map((img) => (
                  <motion.div
                    key={img.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="group relative flex flex-col bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[4/5] relative bg-zinc-50 flex items-center justify-center overflow-hidden">
                      {img.loading ? (
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                          <span className="text-sm font-medium text-zinc-400">Rendering {img.medium}...</span>
                        </div>
                      ) : img.error ? (
                        <div className="text-center p-6">
                          <p className="text-red-500 text-sm mb-2">{img.error}</p>
                          <button 
                            onClick={() => handleRegenerateOne(img.id)}
                            className="text-indigo-600 text-sm font-semibold hover:underline"
                          >
                            Try again
                          </button>
                        </div>
                      ) : (
                        <>
                          <img 
                            src={img.url} 
                            alt={img.medium}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                            <button 
                              onClick={() => handleRegenerateOne(img.id)}
                              className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-900 hover:bg-indigo-50 transition-colors"
                              title="Regenerate"
                            >
                              <RefreshCw className="w-5 h-5" />
                            </button>
                            <a 
                              href={img.url} 
                              download={`${img.medium.toLowerCase().replace(' ', '-')}.png`}
                              className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-900 hover:bg-indigo-50 transition-colors"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="p-5 border-t border-zinc-100">
                      <div className="flex items-center gap-3 mb-1">
                        {MEDIUMS.find(m => m.id === img.id)?.icon && (
                          <div className="p-2 bg-indigo-50 rounded-lg">
                            {React.createElement(MEDIUMS.find(m => m.id === img.id)!.icon, { className: "w-4 h-4 text-indigo-600" })}
                          </div>
                        )}
                        <h3 className="font-bold text-lg">{img.medium}</h3>
                      </div>
                      <p className="text-sm text-zinc-500">
                        {MEDIUMS.find(m => m.id === img.id)?.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State / Features */}
        {!images.length && !isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-24"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold">AI Consistency</h3>
              <p className="text-zinc-500 leading-relaxed">
                Our multi-pass generation ensures your product looks identical whether it's on a 50ft billboard or a smartphone screen.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold">No People, Pure Product</h3>
              <p className="text-zinc-500 leading-relaxed">
                Strict constraints ensure the focus remains entirely on your industrial design and branding, with zero human distractions.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                <Layout className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold">Ready to Ship</h3>
              <p className="text-zinc-500 leading-relaxed">
                Download high-resolution assets optimized for each platform's specific aspect ratio and aesthetic requirements.
              </p>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight">BrandBuilder</span>
          </div>
          <p className="text-sm text-zinc-400">
            © 2024 BrandBuilder AI. All rights reserved. Built with Gemini Nano-Banana.
          </p>
          <div className="flex gap-6 text-sm font-medium text-zinc-400">
            <a href="#" className="hover:text-zinc-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
