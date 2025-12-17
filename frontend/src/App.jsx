import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, Download, ExternalLink, BarChart2, TrendingUp, TrendingDown, Minus, ShieldCheck, X } from 'lucide-react';

function App() {
  const [seedKeyword, setSeedKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [analyzingKeyword, setAnalyzingKeyword] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!seedKeyword.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${API_BASE_URL}/api/mine`, {
        seed_keyword: seedKeyword,
        strategies: ["alphabet", "wildcard", "questions"]
      });
      setResults(response.data.results);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch keywords. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (keyword) => {
    setAnalyzingKeyword(keyword);
    setAnalysisData(null);
    setShowModal(true);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${API_BASE_URL}/api/analyze`, {
        keyword: keyword
      });
      setAnalysisData(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingKeyword(null);
    }
  };

  const exportCSV = () => {
    if (!results) return;
    let csvContent = "data:text/csv;charset=utf-8,Strategy,Keyword\n";
    
    Object.keys(results).forEach(strategy => {
      results[strategy].forEach(keyword => {
        csvContent += `${strategy},${keyword}\n`;
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `blue_ocean_keywords_${seedKeyword}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 relative">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-extrabold text-blue-600 tracking-tight">
            Blue Ocean Keywords
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Discover untapped keyword opportunities using the "Alphabet Soup", "Wildcard", and "Question" strategies.
          </p>
        </header>

        {/* Search Input */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-3xl mx-auto">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={seedKeyword}
                onChange={(e) => setSeedKeyword(e.target.value)}
                placeholder="Enter a seed keyword (e.g., 'pdf converter')"
                className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none text-lg"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
            </div>
            <button
              type="submit"
              disabled={loading || !seedKeyword}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Mine Keywords'}
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-3xl mx-auto p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-center">
            {error}
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">
                Found Keywords
              </h2>
              <button
                onClick={exportCSV}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium px-4 py-2 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Download className="w-5 h-5" />
                Export CSV
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              
              <ResultCard 
                title="Alphabet Soup" 
                description="A-Z variations appended to your seed."
                keywords={results.alphabet || []}
                color="bg-emerald-50 border-emerald-100 text-emerald-800"
                icon="🔤"
                onAnalyze={handleAnalyze}
              />

              <ResultCard 
                title="Wildcard Magic" 
                description="Google's '*' operator filling in the blanks."
                keywords={results.wildcard || []}
                color="bg-purple-50 border-purple-100 text-purple-800"
                icon="✨"
                onAnalyze={handleAnalyze}
              />

              <ResultCard 
                title="User Questions" 
                description="Intent-driven questions (How, Why, Best...)."
                keywords={results.questions || []}
                color="bg-amber-50 border-amber-100 text-amber-800"
                icon="❓"
                onAnalyze={handleAnalyze}
              />
            </div>
          </div>
        )}
      </div>

      {/* Analysis Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-bold text-slate-800">Keyword Analysis</h3>
                <p className="text-slate-500 mt-1">{analysisData?.keyword || analyzingKeyword}</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="p-6">
              {(!analysisData && analyzingKeyword) ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
                  <p>Analyzing competition and trends...</p>
                </div>
              ) : analysisData ? (
                <div className="space-y-8">
                  
                  {/* Blue Ocean Score */}
                  <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-slate-700 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-blue-600" />
                        Blue Ocean Score
                      </h4>
                      <span className={`text-2xl font-bold ${
                        analysisData.competition.score > 60 ? 'text-green-600' : 
                        analysisData.competition.score > 30 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {analysisData.competition.score}/100
                      </span>
                    </div>
                    
                    <div className="w-full bg-slate-200 rounded-full h-3 mb-4">
                      <div 
                        className={`h-3 rounded-full transition-all duration-1000 ${
                          analysisData.competition.score > 60 ? 'bg-green-500' : 
                          analysisData.competition.score > 30 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${analysisData.competition.score}%` }}
                      />
                    </div>
                    
                    <div className="text-sm text-slate-600">
                      We found <strong>{analysisData.competition.weak_spots}</strong> "weak" competitors in the top 10 results.
                      {analysisData.competition.top_domains.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-2">Top Domains Found:</p>
                          <div className="flex flex-wrap gap-2">
                            {analysisData.competition.top_domains.map((d, i) => (
                              <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-600">
                                {d}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Search Trend */}
                  <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-slate-700 flex items-center gap-2">
                        <BarChart2 className="w-5 h-5 text-blue-600" />
                        Search Interest (Last 12 Months)
                      </h4>
                      <div className="flex items-center gap-2">
                        {analysisData.trend.direction === 'rising' && <TrendingUp className="w-5 h-5 text-green-500" />}
                        {analysisData.trend.direction === 'falling' && <TrendingDown className="w-5 h-5 text-red-500" />}
                        {analysisData.trend.direction === 'stable' && <Minus className="w-5 h-5 text-slate-400" />}
                        <span className="font-medium capitalize text-slate-700">{analysisData.trend.direction}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-end gap-4">
                      <div>
                        <span className="text-3xl font-bold text-slate-900">{analysisData.trend.score}</span>
                        <span className="text-slate-500 text-sm ml-1">/100 avg</span>
                      </div>
                      <div className="text-sm text-slate-500 pb-1">
                        Status: {analysisData.trend.status}
                      </div>
                    </div>
                  </div>

                </div>
              ) : null}
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100 rounded-b-2xl flex justify-end">
              <button 
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultCard({ title, description, keywords, color, icon, onAnalyze }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[600px]">
      <div className={`p-4 border-b border-slate-100 ${color} rounded-t-xl bg-opacity-30`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{icon}</span>
          <h3 className="font-bold text-lg">{title}</h3>
        </div>
        <p className="text-xs opacity-70">{description}</p>
        <div className="mt-2 text-sm font-medium">
          {keywords.length} keywords found
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {keywords.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
            <p className="text-sm">No specific results found for this strategy.</p>
          </div>
        ) : (
          keywords.map((kw, idx) => (
            <div 
              key={idx}
              className="group flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors text-sm text-slate-700 border border-transparent hover:border-slate-100"
            >
              <span className="truncate flex-1 mr-2" title={kw}>{kw}</span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onAnalyze(kw)}
                  className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors"
                  title="Analyze Keyword"
                >
                  <BarChart2 className="w-4 h-4" />
                </button>
                <a 
                  href={`https://www.google.com/search?q=${encodeURIComponent(kw)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  title="Search on Google"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
