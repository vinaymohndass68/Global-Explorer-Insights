
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  MapPin, 
  Users, 
  Globe, 
  TrendingUp, 
  Gem, 
  Compass,
  ArrowRight,
  Loader2,
  Info,
  Download,
  Newspaper,
  ExternalLink
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getCountryIntelligence } from './services/geminiService';
import { CountryData, SearchState } from './types';
import InfoCard from './components/InfoCard';
import StatBox from './components/StatBox';
// @ts-ignore
import html2pdf from 'html2pdf.js';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe"
];

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<SearchState>({
    isLoading: false,
    error: null,
    data: null,
  });

  useEffect(() => {
    if (query.length > 0) {
      const filtered = COUNTRIES.filter(c => 
        c.toLowerCase().startsWith(query.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const handleSearch = async (countryName?: string) => {
    const searchTarget = countryName || query;
    if (!searchTarget.trim()) return;

    setQuery(searchTarget);
    setShowSuggestions(false);
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const result = await getCountryIntelligence(searchTarget);
      setState({ isLoading: false, error: null, data: result });
    } catch (err: any) {
      console.error(err);
      setState({ isLoading: false, error: 'Failed to fetch country data. Please try another name.', data: null });
    }
  };

  const downloadPDF = () => {
    if (!reportRef.current || !state.data) return;
    setIsDownloading(true);
    
    const element = reportRef.current;
    const html2pdfLib = (html2pdf as any).default || html2pdf;
    
    if (typeof html2pdfLib !== 'function') {
      console.error("PDF Library is not a function:", html2pdfLib);
      setIsDownloading(false);
      return;
    }

    const opt = {
      margin: 10,
      filename: `${state.data.name.replace(/\s+/g, '_')}_Intelligence_Report.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        logging: false,
        backgroundColor: '#f8fafc' 
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdfLib().from(element).set(opt).save()
      .then(() => setIsDownloading(false))
      .catch((err: any) => {
        console.error("PDF Export Error", err);
        setIsDownloading(false);
      });
  };

  const formatPopulation = (num: number) => {
    if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    return num.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header & Search */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Atlas Intelligence</h1>
            </div>
            
            <div className="relative max-w-md w-full">
              <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="relative">
                <input
                  type="text"
                  placeholder="Enter country name..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all outline-none"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => query.length > 0 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <button 
                  type="submit"
                  disabled={state.isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {state.isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Analyze'}
                </button>
              </form>

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-[60] overflow-hidden">
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearch(suggestion)}
                      className="w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-between group"
                    >
                      <span>{suggestion}</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 w-full pb-24">
        {!state.data && !state.isLoading && !state.error && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-lg">
              <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Compass className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Explore the World</h2>
              <p className="text-slate-500 mb-8">Enter any country name to get deep insights into its demographics, resources, and economic standing.</p>
              <div className="grid grid-cols-2 gap-4">
                {['Japan', 'Brazil', 'Nigeria', 'Germany'].map(c => (
                  <button
                    key={c}
                    onClick={() => handleSearch(c)}
                    className="p-3 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 rounded-xl text-sm font-medium transition-colors border border-transparent hover:border-blue-100"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {state.isLoading && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <p className="mt-4 text-slate-500 font-medium animate-pulse">Gathering intelligence for {query}...</p>
          </div>
        )}

        {state.error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
            <p className="text-red-600 font-medium">{state.error}</p>
            <button 
              onClick={() => handleSearch()}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
            >
              Retry Search
            </button>
          </div>
        )}

        {state.data && (
          <div className="space-y-6">
             <div className="flex justify-end">
                <button 
                  onClick={downloadPDF}
                  disabled={isDownloading}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors text-sm font-semibold disabled:opacity-50 shadow-md"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating Report...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Export Intelligence (PDF)
                    </>
                  )}
                </button>
              </div>

            <div id="report-content" ref={reportRef} className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Summary Header */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-8">
                  <div className="space-y-4">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase tracking-widest">
                      Analytical Dossier
                    </span>
                    <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">{state.data.name}</h2>
                    <div className="flex flex-wrap gap-6 text-slate-500 font-medium">
                      <div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-500" /> <span>{state.data.capital}</span></div>
                      <div className="flex items-center gap-2"><Users className="w-5 h-5 text-blue-500" /> <span>{formatPopulation(state.data.population)}</span></div>
                      <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-blue-500" /> <span>World Rank #{state.data.economicRanking}</span></div>
                    </div>
                  </div>
                  {state.data.funFact && (
                    <div className="md:max-w-xs lg:max-w-md bg-slate-50 p-6 rounded-2xl border border-slate-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 -rotate-12 translate-x-4 -translate-y-4 rounded-full"></div>
                      <p className="text-sm italic text-slate-700 flex gap-3 relative z-10">
                        <Info className="w-5 h-5 flex-shrink-0 text-blue-600" />
                        <span>{state.data.funFact}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Layout Container */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Stats & Geography Column */}
                <div className="lg:col-span-4 space-y-8">
                  <InfoCard title="National Territory" icon={<Compass className="w-6 h-6" />} className="h-full">
                    <div className="flex flex-wrap gap-2 pt-2">
                      {state.data.borderingCountries.length > 0 ? (
                        state.data.borderingCountries.map((c, i) => (
                          <span key={i} className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-sm hover:border-blue-200 transition-colors">
                            <ArrowRight className="w-3 h-3 text-blue-500" /> {c}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 italic py-2">No land borders (Insular territory)</p>
                      )}
                    </div>
                  </InfoCard>

                  <InfoCard title="Population Metrics" icon={<Users className="w-6 h-6" />}>
                    <div className="space-y-6 py-2">
                      <div className="space-y-3">
                        <div className="flex justify-between text-xs font-bold uppercase text-slate-500 tracking-wider">
                          <span>Gender Balance</span>
                        </div>
                        <div className="h-10 w-full flex rounded-2xl overflow-hidden border-2 border-slate-100 shadow-sm bg-slate-100">
                          <div 
                            className="bg-blue-500 h-full flex items-center justify-center text-[11px] text-white font-black transition-all duration-1000"
                            style={{ width: `${state.data.genderRatio.men}%` }}
                          >
                            {state.data.genderRatio.men}%
                          </div>
                          <div 
                            className="bg-pink-400 h-full flex items-center justify-center text-[11px] text-white font-black transition-all duration-1000"
                            style={{ width: `${state.data.genderRatio.women}%` }}
                          >
                            {state.data.genderRatio.women}%
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 flex flex-col items-center">
                            <span className="text-[10px] text-blue-600 uppercase font-black tracking-widest mb-1">Male Population</span>
                            <span className="text-lg font-black text-blue-900 leading-none">{state.data.genderRatio.men}%</span>
                         </div>
                         <div className="p-3 bg-pink-50 rounded-2xl border border-pink-100 flex flex-col items-center">
                            <span className="text-[10px] text-pink-600 uppercase font-black tracking-widest mb-1">Female Population</span>
                            <span className="text-lg font-black text-pink-900 leading-none">{state.data.genderRatio.women}%</span>
                         </div>
                      </div>
                    </div>
                  </InfoCard>

                  <InfoCard title="Economic Standing" icon={<TrendingUp className="w-6 h-6" />}>
                    <div className="space-y-6 py-2">
                      <StatBox 
                        label="GDP World Ranking" 
                        value={`#${state.data.economicRanking}`} 
                        subValue="Aggregate"
                        icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
                      />
                      <div className="p-5 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200">
                         <h4 className="text-[10px] uppercase font-black tracking-widest mb-2 opacity-80">Insight</h4>
                         <p className="text-xs font-medium leading-relaxed">
                           Economic ranking is calculated based on nominal Gross Domestic Product. Strategic resource management is a key driver for this position.
                         </p>
                      </div>
                    </div>
                  </InfoCard>
                </div>

                {/* Religions, Resources & News Column */}
                <div className="lg:col-span-8 flex flex-col gap-8">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Religious Landscape Card */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
                      <div className="p-8 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <Users className="w-6 h-6 text-blue-600" />
                          <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Religious Landscape</h3>
                        </div>
                      </div>
                      <div className="p-8 flex-1 flex flex-col gap-8">
                        <div className="w-full h-56 shrink-0">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={state.data.religions}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={85}
                                paddingAngle={5}
                                dataKey="percentage"
                                stroke="none"
                              >
                                {state.data.religions.map((_, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ fontSize: '12px', fontWeight: '800' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="space-y-2 overflow-y-auto max-h-[220px] pr-2 custom-scrollbar">
                          {state.data.religions.map((r, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-200 group">
                              <div className="flex items-center gap-4 overflow-hidden">
                                <div className="w-3.5 h-3.5 rounded-full shrink-0 group-hover:scale-125 transition-transform" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                <span className="text-sm font-bold text-slate-800 truncate">{r.name}</span>
                              </div>
                              <span className="text-sm font-black text-blue-600 shrink-0">{r.percentage}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Strategic Resources Card */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
                      <div className="p-8 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <Gem className="w-6 h-6 text-blue-600" />
                          <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Strategic Assets</h3>
                        </div>
                      </div>
                      <div className="p-8 flex-1 overflow-y-auto max-h-[600px] custom-scrollbar space-y-4">
                        {state.data.resources.length > 0 ? (
                          state.data.resources.map((res, i) => (
                            <div key={i} className="p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                              <div className="flex justify-between items-start gap-4 mb-3">
                                <h4 className="font-extrabold text-slate-900 text-base leading-tight group-hover:text-blue-600 transition-colors">{res.name}</h4>
                                <span className="shrink-0 px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-lg uppercase shadow-md shadow-blue-200">World Rank #{res.rank}</span>
                              </div>
                              <p className="text-xs text-slate-500 leading-relaxed font-medium">{res.description}</p>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-bold text-sm">No primary assets listed for this region.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Latest News Section */}
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Newspaper className="w-6 h-6 text-blue-600" />
                        <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Recent Developments</h3>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div> Live Updates
                      </span>
                    </div>
                    <div className="p-8">
                      <ul className="space-y-6">
                        {state.data.news.map((item, idx) => (
                          <li key={idx} className="flex gap-4 group">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs shrink-0 border border-blue-100">
                                {idx + 1}
                              </div>
                              {idx !== state.data!.news.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 my-1"></div>}
                            </div>
                            <div className="pb-2">
                              <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-1">{item.title}</h4>
                              <p className="text-sm text-slate-500 leading-relaxed">{item.summary}</p>
                              <div className="mt-2 text-[10px] text-slate-400 font-bold flex items-center gap-2">
                                <span className="uppercase tracking-widest">{item.source}</span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {state.data.sources && state.data.sources.length > 0 && (
                        <div className="mt-10 pt-8 border-t border-slate-100">
                          <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Verification Sources</h5>
                          <div className="flex flex-wrap gap-3">
                            {state.data.sources.map((src, i) => (
                              <a 
                                key={i} 
                                href={src.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
                              >
                                {src.title} <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-8 h-1 bg-blue-600 rounded-full"></div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500 font-black">
                Dossier Generation Protocol Alpha
              </p>
              <div className="w-8 h-1 bg-blue-600 rounded-full"></div>
            </div>
            <p className="text-[10px] text-slate-400 font-bold max-w-xl text-center leading-relaxed">
              Information synthesized by Gemini Intelligence Units with Grounding via Google Search. News items represent recent verified global events.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
