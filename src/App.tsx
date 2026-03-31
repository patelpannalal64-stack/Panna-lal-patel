import React, { useState } from 'react';
import { Download, Link as LinkIcon, AlertCircle, Loader2, Play, CheckCircle2, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoInfo {
  videoUrl: string;
  title: string;
  thumbnail: string;
  originalUrl: string;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setVideoInfo(null);

    try {
      const response = await fetch('/api/fetch-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch video');
      }

      setVideoInfo(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!videoInfo) return;
    window.open(videoInfo.videoUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1A1A1A] font-sans selection:bg-[#FF2442] selection:text-white">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FF2442] rounded-lg flex items-center justify-center">
              <Play className="w-5 h-5 text-white fill-current" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">RedNote <span className="text-[#FF2442]">Downloader</span></h1>
          </div>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-[#FF2442] transition-colors"
          >
            <Github className="w-6 h-6" />
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12 md:py-20">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight"
          >
            Download Xiaohongshu Videos <br />
            <span className="text-[#FF2442]">Without Watermark</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 text-lg max-w-xl mx-auto"
          >
            Fast, free, and easy to use. Just paste your RedNote link below and get your video instantly.
          </motion.p>
        </div>

        {/* Input Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-2 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 mb-8"
        >
          <form onSubmit={handleFetch} className="flex flex-col md:flex-row gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <LinkIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Paste RedNote link here (e.g., http://xhslink.com/...)"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#FF2442] outline-none transition-all text-lg"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="bg-[#FF2442] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#E01F3B] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#FF2442]/20"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Download className="w-6 h-6" />
                  <span>Download</span>
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3 mb-8"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result Section */}
        <AnimatePresence>
          {videoInfo && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-gray-200/50 border border-gray-100"
            >
              <div className="grid md:grid-cols-2">
                <div className="relative aspect-[3/4] bg-black">
                  <img 
                    src={videoInfo.thumbnail} 
                    alt="Video Thumbnail" 
                    className="w-full h-full object-cover opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                      <Play className="w-8 h-8 text-white fill-current ml-1" />
                    </div>
                  </div>
                </div>
                <div className="p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[#FF2442] font-bold text-sm uppercase tracking-wider mb-4">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready to Download</span>
                    </div>
                    <h3 className="text-2xl font-bold mb-4 line-clamp-3 leading-tight">
                      {videoInfo.title || "RedNote Video"}
                    </h3>
                    <p className="text-gray-500 text-sm mb-6 break-all line-clamp-1">
                      {videoInfo.originalUrl}
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <button
                      onClick={handleDownload}
                      className="w-full bg-[#FF2442] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#E01F3B] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#FF2442]/20"
                    >
                      <Download className="w-6 h-6" />
                      Download Video
                    </button>
                    <p className="text-center text-xs text-gray-400">
                      Right-click and "Save Video As" if download doesn't start automatically.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features Section */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-[#FF2442]" />
            </div>
            <h4 className="font-bold mb-2">No Watermark</h4>
            <p className="text-gray-500 text-sm">Download clean videos without the platform watermark.</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-6 h-6 text-[#FF2442]" />
            </div>
            <h4 className="font-bold mb-2">High Quality</h4>
            <p className="text-gray-500 text-sm">Get the highest resolution available for every video.</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <LinkIcon className="w-6 h-6 text-[#FF2442]" />
            </div>
            <h4 className="font-bold mb-2">Unlimited</h4>
            <p className="text-gray-500 text-sm">Download as many videos as you want, completely free.</p>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm mb-4">
            &copy; {new Date().getFullYear()} RedNote Downloader. Not affiliated with Xiaohongshu.
          </p>
          <div className="flex justify-center gap-6 text-gray-400 text-sm">
            <a href="#" className="hover:text-[#FF2442] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#FF2442] transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-[#FF2442] transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
