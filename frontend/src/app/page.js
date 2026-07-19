'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight, History, Sparkles } from 'lucide-react';

export default function Home() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const promptExamples = [
    'Find AI startups in Bangalore looking for a frontend developer',
    'List Y Combinator companies in Fintech from 2026',
    'Who are the founders of Vercel and Anthropic?',
  ];

  const recentSearches = [
    'YC startups in Bangalore',
    'Top 9 Bengaluru Startups — Newly Funded & Hiring',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Connect to our robust backend API pipeline
      const res = await fetch('http://localhost:3001/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to execute search pipeline.');
      }

      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center relative overflow-hidden bg-black text-neutral-200 font-sans">
      {/* Background glow effects - Linear style */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/20 via-purple-500/10 to-transparent blur-3xl rounded-full" />
      </div>

      <div className="z-10 w-full max-w-3xl px-6 flex flex-col items-center gap-12">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900/50 border border-neutral-800 text-xs font-medium text-neutral-400 backdrop-blur-md mb-4">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Atlas Intelligence Pipeline</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60">
            Discover Companies
          </h1>
          <p className="text-neutral-400 text-lg md:text-xl max-w-xl">
            A comprehensive pipeline to discover, extract, and research the
            world's most innovative startups.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleSubmit}
          className="w-full relative group"
        >
          <div
            className={`absolute -inset-1 bg-gradient-to-r from-indigo-500/30 to-purple-500/30 rounded-2xl blur-lg transition-opacity duration-500 ${
              isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
            }`}
          />
          <div className="relative flex items-center w-full bg-neutral-900/80 border border-neutral-800 rounded-2xl overflow-hidden backdrop-blur-xl transition-all duration-300">
            <div className="pl-6 pr-3 py-5">
              <Search
                className={`w-6 h-6 transition-colors duration-300 ${
                  isFocused ? 'text-indigo-400' : 'text-neutral-500'
                }`}
              />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Ask anything about companies, startups, or founders..."
              className="flex-1 bg-transparent border-none outline-none text-lg md:text-xl text-white placeholder:text-neutral-600 py-6 pr-4 w-full"
            />
            <div className="pr-4 py-3 flex items-center">
              <button
                type="submit"
                disabled={!query.trim() || isLoading}
                className="group relative flex items-center justify-center h-12 w-12 rounded-xl bg-white text-black disabled:bg-neutral-800 disabled:text-neutral-500 transition-all duration-300 hover:scale-105 active:scale-95 overflow-hidden"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-neutral-400 border-t-black rounded-full animate-spin relative z-10" />
                ) : (
                  <>
                    <ArrowRight className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:translate-x-1 disabled:group-hover:translate-x-0" />
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-100 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.form>

        <div className="w-full grid md:grid-cols-2 gap-10 pt-4">
          {/* Prompt Examples */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4"
          >
            <h3 className="text-sm font-medium text-neutral-500 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Try asking
            </h3>
            <div className="flex flex-col gap-2">
              {promptExamples.map((example, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(example)}
                  className="text-left px-4 py-3 rounded-xl border border-neutral-800/50 bg-neutral-900/30 text-sm text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200 hover:border-neutral-700 transition-all duration-200"
                >
                  {example}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Recent Searches */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4"
          >
            <h3 className="text-sm font-medium text-neutral-500 flex items-center gap-2">
              <History className="w-4 h-4" /> Recent searches
            </h3>
            <div className="flex flex-col gap-2">
              {recentSearches.map((recent, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(recent)}
                  className="flex items-center gap-3 text-left px-4 py-3 rounded-xl border border-transparent hover:bg-neutral-900/50 text-sm text-neutral-400 hover:text-neutral-200 transition-all duration-200 group"
                >
                  <History className="w-4 h-4 text-neutral-600 group-hover:text-neutral-400" />
                  <span className="truncate">{recent}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Results Area */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full mt-4 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-400 text-sm"
          >
            {error}
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full mt-4 flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-semibold">
                Discovered {result.resultsCount} Companies
              </h2>
              {result.cached && (
                <span className="text-xs bg-indigo-900/30 text-indigo-400 border border-indigo-800/50 px-2 py-1 rounded-md">
                  Loaded from Cache
                </span>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {result.companies &&
                result.companies.map((company) => (
                  <div
                    key={company.id}
                    className="p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800 backdrop-blur-sm flex flex-col gap-3"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-2xl font-semibold text-white">
                        {company.name}
                      </h3>
                      {company.domain && (
                        <a
                          href={company.domain}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-400 text-sm hover:underline"
                        >
                          Visit Website
                        </a>
                      )}
                    </div>
                    <p className="text-neutral-300 text-sm leading-relaxed">
                      {company.companySummary || company.description}
                    </p>

                    {company.matchReason && (
                      <div className="mt-2 bg-neutral-950 rounded-xl p-4 border border-neutral-800/80">
                        <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">
                          Why it matches
                        </p>
                        <p className="text-sm text-neutral-400">
                          {company.matchReason}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
