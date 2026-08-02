import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, Sparkles, ArrowRight, Eye, CheckCircle2, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-24 pb-20">
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto px-4 text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 text-indigo-800 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-800 dark:text-indigo-400" /> Multimodal AI Image & Text Similarity
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-textMain leading-tight">
            Lost Something? <br />
            Let <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">AI Reunite You</span> With It.
          </h1>

          <p className="max-w-2xl mx-auto text-textMuted text-lg leading-relaxed">
            Report lost or found items with text and images. Our advanced Sentence Transformers and OpenCLIP visual search match items instantly using vector embeddings.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/report-lost"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold text-sm shadow-xl shadow-red-500/20 transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              Report Lost Item <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/report-found"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              Report Found Item <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-8 rounded-2xl border border-borderMain space-y-4 hover:border-indigo-500/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-textMain">Sentence Transformers</h3>
          <p className="text-textMuted text-sm leading-relaxed">
            `all-MiniLM-L6-v2` encodes item title, category, and descriptions into dense semantic text embeddings.
          </p>
        </div>

        <div className="glass-card p-8 rounded-2xl border border-borderMain space-y-4 hover:border-purple-500/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <Eye className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-textMain">OpenCLIP Visual AI</h3>
          <p className="text-textMuted text-sm leading-relaxed">
            Extract deep visual feature vectors from uploaded images to recognize lost objects visually even with different angles.
          </p>
        </div>

        <div className="glass-card p-8 rounded-2xl border border-borderMain space-y-4 hover:border-emerald-500/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-textMain">FAISS Similarity & Email</h3>
          <p className="text-textMuted text-sm leading-relaxed">
            High-speed FAISS vector indexer computes high confidence matches and automatically triggers owner notifications.
          </p>
        </div>
      </section>

    </div>
  );
}
