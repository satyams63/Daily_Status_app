import { useState } from 'react';

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [hasSearched, setHasSearched] = useState(false); // New state to check if user searched

  const fetchPinterestData = async (query) => {
    if (!query) return;
    setLoading(true);
    setHasSearched(true);
    const url = `https://pinterest-scraper-v2.p.rapidapi.com/video/?query=${encodeURIComponent(query)}&limit=15`;
    const options = {
      method: 'GET',
      headers: {
        'x-rapidapi-key': '229ef98848msh64735a8ec7c8810p14d745jsn88dc79d1ce13',
        'x-rapidapi-host': 'pinterest-scraper-v2.p.rapidapi.com'
      }
    };

    try {
      const response = await fetch(url, options);
      const result = await response.json();
      if (result.data?.videos) setPosts(result.data.videos);
    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') fetchPinterestData(searchQuery);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans">
      {/* --- NAVBAR --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center">
          <h1 className="text-xl font-black tracking-tighter text-indigo-600 uppercase">Daily Status</h1>
          
          <div className="flex w-full max-w-md bg-slate-100 rounded-2xl overflow-hidden border border-transparent focus-within:border-indigo-500/30 focus-within:bg-white transition-all shadow-sm">
            <input 
              type="text" 
              className="w-full bg-transparent py-2.5 px-4 outline-none text-sm font-medium"
              placeholder="Search status (e.g. Mahadev, Nature)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
            <button 
              onClick={() => fetchPinterestData(searchQuery)} 
              className="bg-indigo-600 text-white px-6 font-bold text-sm hover:bg-indigo-700 transition-colors active:scale-95"
            >
              Search
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {['all', 'video', 'image'].map((t) => (
              <button 
                key={t} 
                onClick={() => setFilter(t)} 
                className={`px-5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  filter === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto p-4 md:p-8">
        {/* --- WELCOME SCREEN (Jab tak search nahi kiya) --- */}
        {!hasSearched && !loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
             <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             </div>
             <h2 className="text-3xl font-black text-slate-800 mb-2">Ready to find some Status?</h2>
             <p className="text-slate-500 max-w-sm mb-8">Search for your favorite topics like "Radha Krishna", "Attitude Status" or "Nature" to begin.</p>
             
             <div className="flex flex-wrap justify-center gap-3">
                {['Mahadev', 'Quotes', 'Spiritual', 'Nature', 'Attitude'].map((tag) => (
                  <button 
                    key={tag} 
                    onClick={() => { setSearchQuery(tag); fetchPinterestData(tag); }}
                    className="px-6 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm"
                  >
                    #{tag}
                  </button>
                ))}
             </div>
          </div>
        )}

        {/* --- LOADING SKELETON --- */}
        {loading ? (
          <div className="columns-2 md:columns-4 gap-6 space-y-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-slate-200 animate-pulse rounded-[2.5rem] h-80 w-full" />
            ))}
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-6 space-y-6">
            {/* 1. VIDEO MAP */}
            {(filter === 'all' || filter === 'video') && posts.map((item, index) => {
              const vUrl = item.videos?.videoList?.VHlsv4?.url;
              const poster = item.images?.['170x']?.url;
              if (!vUrl) return null;
              return (
                <div key={`vid-${index}`} className="break-inside-avoid bg-white border border-slate-200 rounded-[2.2rem] overflow-hidden group hover:shadow-xl transition-all duration-300">
                   <div className="relative">
                      <video 
                        src={vUrl} poster={poster} 
                        className="w-full h-auto block" 
                        muted loop playsInline 
                        onMouseEnter={(e) => e.target.play()} 
                        onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
                      />
                      <span className="absolute top-4 left-4 bg-indigo-600 text-white text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-wider shadow-lg">Video</span>
                   </div>
                   <div className="p-4"><p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Video Status</p></div>
                </div>
              );
            })}

            {/* 2. IMAGE MAP */}
            {(filter === 'all' || filter === 'image') && posts.map((item, index) => {
              const imgUrl = item.images?.['170x']?.url;
              if (!imgUrl) return null;
              return (
                <div key={`img-${index}`} className="break-inside-avoid bg-white border border-slate-200 rounded-[2.2rem] overflow-hidden group hover:shadow-xl transition-all duration-300">
                   <div className="relative">
                      <img 
                        src={imgUrl} 
                        className="w-full h-auto block group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-4 left-4 bg-emerald-500 text-white text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-wider shadow-lg">Image</span>
                   </div>
                   <div className="p-4"><p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">HD Image</p></div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;