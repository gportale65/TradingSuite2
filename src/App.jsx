import React, { useState, useMemo, useEffect } from 'react';

// --- CONFIGURAZIONE ---
const START_YEAR = 2025;
const END_YEAR = 2026;

// Helper per generare l'array dei mesi
const generateMonths = () => {
  const months = [];
  const monthNames = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];
  
  for (let year = START_YEAR; year <= END_YEAR; year++) {
    monthNames.forEach((name, index) => {
      months.push({ year, monthIndex: index, name: `${name} ${year}` });
    });
  }
  return months;
};

const ALL_MONTHS = generateMonths();

export default function App() {
  const [view, setView] = useState('calculator'); // Default: Calcolatore

  return (
    <div className="min-h-screen w-full bg-[#0b1120] flex justify-center overflow-hidden font-sans text-slate-300 selection:bg-indigo-500 selection:text-white">
      
      {/* APP CONTAINER */}
      <div className="w-full max-w-[1800px] h-screen flex flex-col bg-[#0f172a] shadow-2xl border-x border-slate-800/50">
        
        {/* NAVBAR */}
        <nav className="shrink-0 w-full border-b border-slate-800 bg-[#1e293b]/50 backdrop-blur-md z-30">
          <div className="w-full px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
                📊
              </div>
              <div>
                <h1 className="text-white font-bold leading-none text-lg">Trading Suite</h1>
                <p className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">Professional Tools</p>
              </div>
            </div>
            
            {/* NAVIGAZIONE TRA LE PAGINE */}
            <div className="flex bg-[#0f172a] p-1 rounded-xl border border-slate-700">
                <NavButton active={view === 'calculator'} onClick={() => setView('calculator')} icon="🧮" label="Calcolatore" />
                <NavButton active={view === 'journal'} onClick={() => setView('journal')} icon="📖" label="Diario Operativo" />
            </div>
          </div>
        </nav>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 w-full overflow-hidden relative p-6">
            {view === 'calculator' ? <CalculatorView /> : <JournalView />}
        </main>
      </div>
    </div>
  );
}

// --- VISTA CALCOLATORE (FULL PAGE) ---
function CalculatorView() {
  const [inputs, setInputs] = useState({
    capital: 10000,
    riskPercent: 1.0,
    rrRatio: 4.0,
    tradesPerMonth: 20,
    winRate1: 30,
    winRate2: 50,
    isCompound: false
  });

  const riskAmount = (inputs.capital * inputs.riskPercent) / 100;
  const stopLoss = -riskAmount;
  const takeProfit = riskAmount * inputs.rrRatio;

  const calculateScenario = (winRate) => {
    const wins = Math.round(inputs.tradesPerMonth * (winRate / 100));
    const losses = inputs.tradesPerMonth - wins;
    const totalR = (wins * inputs.rrRatio) - (losses * 1);
    const monthlyProfit = totalR * riskAmount;
    
    let yearlyProfit = 0;
    if (inputs.isCompound) {
      const monthlyGrowthRate = monthlyProfit / inputs.capital;
      if (inputs.capital > 0) {
         const futureValue = inputs.capital * Math.pow(1 + monthlyGrowthRate, 12);
         yearlyProfit = futureValue - inputs.capital;
      }
    } else {
      yearlyProfit = monthlyProfit * 12;
    }

    return { wins, losses, totalR, monthlyProfit, yearlyProfit };
  };

  const scenario1 = calculateScenario(inputs.winRate1);
  const scenario2 = calculateScenario(inputs.winRate2);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : parseFloat(value) || 0
    }));
  };

  return (
    <div className="h-full w-full overflow-y-auto custom-scrollbar animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full w-full">
            
            {/* Colonna Sinistra: Input */}
            <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#1e293b] p-5 rounded-2xl border border-slate-700 shadow-lg">
                    <SectionTitle title="Parametri Setup" color="indigo" />
                    <div className="space-y-5 mt-4">
                        <InputGroup label="Capitale (€)" value={inputs.capital} name="capital" onChange={handleChange} step="100" />
                        <div className="grid grid-cols-2 gap-4">
                            <InputGroup label="Rischio %" value={inputs.riskPercent} name="riskPercent" onChange={handleChange} suffix="%" step="0.1" />
                            <InputGroup label="R:R Ratio" value={inputs.rrRatio} name="rrRatio" onChange={handleChange} prefix="1:" step="0.1" />
                        </div>
                        <InputGroup label="Trades / Mese" value={inputs.tradesPerMonth} name="tradesPerMonth" onChange={handleChange} />
                        <div className="grid grid-cols-2 gap-4">
                            <InputGroup label="Win Rate 1" value={inputs.winRate1} name="winRate1" onChange={handleChange} suffix="%" />
                            <InputGroup label="Win Rate 2" value={inputs.winRate2} name="winRate2" onChange={handleChange} suffix="%" />
                        </div>
                        <div className="bg-[#0f172a] p-4 rounded-xl border border-slate-700 flex items-center justify-between hover:border-slate-600 transition-colors">
                            <span className="text-sm font-medium text-slate-300">Interesse Composto</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" name="isCompound" checked={inputs.isCompound} onChange={handleChange} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Colonna Destra: Analisi */}
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-[#1e293b]/50 p-6 rounded-2xl border border-slate-700/50">
                    <SectionTitle title="Analisi Rischio" color="rose" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                        <StatCard label="Valore R (Rischio)" value={`${formatCurrency(riskAmount)}`} subtext={`${inputs.riskPercent}% del capitale`} icon="🎯" borderColor="border-indigo-500/50" textColor="text-white" />
                        <StatCard label="Stop Loss (-1R)" value={`${formatCurrency(stopLoss)}`} subtext="Perdita massima" icon="🛡️" borderColor="border-rose-500/50" textColor="text-rose-400" />
                        <StatCard label={`Take Profit (+${inputs.rrRatio}R)`} value={`${formatCurrency(takeProfit)}`} subtext="Target profitto" icon="🚀" borderColor="border-emerald-500/50" textColor="text-emerald-400" />
                    </div>
                </div>

                <div className="bg-[#1e293b]/50 p-6 rounded-2xl border border-slate-700/50">
                    <SectionTitle title="Scenari di Proiezione" color="emerald" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <ScenarioCard title="Scenario Conservativo" winRate={inputs.winRate1} data={scenario1} isCompound={inputs.isCompound} accentColor="indigo" />
                        <ScenarioCard title="Scenario Target" winRate={inputs.winRate2} data={scenario2} isCompound={inputs.isCompound} accentColor="emerald" />
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}

// --- VISTA DIARIO (FULL PAGE) ---
function JournalView() {
  const [config, setConfig] = useState({ capital: 10000, riskPercent: 1.0 });
  const [trades, setTrades] = useState({}); 
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null); 
  const [editValue, setEditValue] = useState('');
  const [notification, setNotification] = useState(null); 

  const handleDayClick = (year, monthIndex, day) => {
    const key = `${year}-${monthIndex}-${day}`;
    const currentValue = trades[key];
    setSelectedDate({ year, monthIndex, day, key });
    setEditValue(currentValue !== undefined ? currentValue : '');
    setModalOpen(true);
  };

  const saveTrade = (e) => {
    e.preventDefault();
    if (!selectedDate) return;
    const val = parseFloat(editValue);
    setTrades(prev => {
      const newTrades = { ...prev };
      if (isNaN(val)) delete newTrades[selectedDate.key];
      else newTrades[selectedDate.key] = val;
      return newTrades;
    });
    setModalOpen(false);
  };

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const exportData = () => {
    try {
        const dataToSave = { config, trades, version: '1.0', exportDate: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(dataToSave, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `trading_journal_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showNotification('Dati esportati correttamente!');
    } catch (e) {
        showNotification('Errore esportazione', 'error');
    }
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.config && data.trades) {
          setConfig(data.config);
          setTrades(data.trades);
          showNotification('Dati importati!');
        } else {
          showNotification('File non valido.', 'error');
        }
      } catch (error) {
        showNotification('Errore lettura file.', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; 
  };

  const monthlyStats = useMemo(() => {
    const riskAmount = (config.capital * config.riskPercent) / 100;
    return ALL_MONTHS.map(m => {
      let monthR = 0;
      Object.keys(trades).forEach(key => {
        const [y, mIdx, d] = key.split('-').map(Number);
        if (y === m.year && mIdx === m.monthIndex) monthR += trades[key];
      });
      return { ...m, totalR: monthR, profit: monthR * riskAmount };
    });
  }, [trades, config]);

  const totalPortfolioProfit = monthlyStats.reduce((acc, curr) => acc + curr.profit, 0);
  const totalR = monthlyStats.reduce((acc, curr) => acc + curr.totalR, 0);

  return (
    // FIX: Aggiunto w-full qui per forzare la larghezza
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full w-full animate-fade-in relative">
      
      {notification && (
          <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-2xl border flex items-center gap-3 animate-slide-down ${notification.type === 'error' ? 'bg-rose-900/90 border-rose-500 text-white' : 'bg-emerald-900/90 border-emerald-500 text-white'}`}>
             <span>{notification.type === 'error' ? '⚠️' : '✅'}</span><span className="font-medium">{notification.msg}</span>
          </div>
      )}

      {/* --- COLONNA SINISTRA: CALENDARIO (66%) --- */}
      <div className="lg:col-span-8 h-full overflow-y-auto custom-scrollbar pb-10 w-full">
        <div className="flex items-center justify-between mb-6 bg-[#1e293b] p-4 rounded-xl border border-slate-700 sticky top-0 z-10 shadow-xl backdrop-blur-md bg-opacity-90 w-full">
          <div className="flex gap-4 items-center">
            <h2 className="text-xl font-bold text-white">Calendario</h2>
            <div className="hidden md:flex gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-slate-300">Profit</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span><span className="text-slate-300">Loss</span></div>
            </div>
          </div>
          <div className="flex gap-2">
            <label className="cursor-pointer bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg text-xs text-white transition-colors border border-slate-600 flex items-center gap-2"><span>📥</span> Importa<input type="file" accept=".json" onChange={importData} className="hidden" /></label>
            <button onClick={exportData} className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg text-xs text-white transition-colors border border-indigo-500 flex items-center gap-2 shadow-lg shadow-indigo-500/20"><span>📤</span> Esporta</button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
          {ALL_MONTHS.map((monthData) => (
            <MonthGrid key={`${monthData.year}-${monthData.monthIndex}`} data={monthData} trades={trades} onDayClick={handleDayClick} />
          ))}
        </div>
      </div>

      {/* --- COLONNA DESTRA: SETTINGS & STATS (33%) --- */}
      <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-hidden pb-4 w-full">
        
        {/* Settings */}
        <div className="bg-[#1e293b] p-5 rounded-2xl border border-slate-700 shadow-lg w-full">
            <h3 className="text-white font-bold text-sm uppercase tracking-wide mb-4 flex items-center gap-2">⚙️ Parametri Conto</h3>
            <div className="space-y-4">
                <div className="flex flex-col gap-1">
                   <label className="text-xs text-slate-500 font-bold uppercase">Capitale</label>
                   <input type="number" value={config.capital} onChange={(e) => setConfig({...config, capital: parseFloat(e.target.value) || 0})} className="w-full bg-[#0f172a] border border-slate-600 rounded-lg p-2 text-white font-mono font-bold focus:border-indigo-500 outline-none" />
                </div>
                <div className="flex flex-col gap-1">
                   <label className="text-xs text-slate-500 font-bold uppercase">Rischio %</label>
                   <input type="number" step="0.1" value={config.riskPercent} onChange={(e) => setConfig({...config, riskPercent: parseFloat(e.target.value) || 0})} className="w-full bg-[#0f172a] border border-slate-600 rounded-lg p-2 text-white font-mono font-bold focus:border-indigo-500 outline-none" />
                </div>
            </div>
        </div>

        {/* Totale Scoreboard */}
        <div className="bg-gradient-to-br from-indigo-900 to-[#0f172a] p-6 rounded-2xl border border-indigo-500/30 text-center shadow-lg relative overflow-hidden group w-full">
            <p className="text-xs text-indigo-300 font-bold uppercase mb-2">Profitto Totale</p>
            <p className={`text-4xl font-bold font-mono ${totalPortfolioProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatCurrency(totalPortfolioProfit)}</p>
            <p className={`text-sm font-bold mt-1 opacity-80 ${totalR >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{totalR > 0 ? '+' : ''}{totalR.toFixed(1)} R</p>
            <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl group-hover:scale-110 transition-transform">💰</div>
        </div>

        {/* Tabella Performance */}
        <div className="flex-1 bg-[#1e293b] rounded-2xl border border-slate-700 overflow-hidden flex flex-col shadow-xl w-full">
          <div className="p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">📈 Performance</h3>
          </div>
          <div className="overflow-y-auto flex-1 custom-scrollbar p-2">
            <table className="w-full text-sm border-separate border-spacing-y-1">
              <thead className="text-slate-500 text-xs uppercase sticky top-0 bg-[#1e293b] z-10">
                <tr><th className="px-3 py-2 text-left">Mese</th><th className="px-3 py-2 text-right">R</th><th className="px-3 py-2 text-right">P&L</th></tr>
              </thead>
              <tbody>
                {monthlyStats.map((stat, idx) => (
                  <tr key={idx} className="group hover:bg-slate-700/30 transition-colors">
                    <td className="px-3 py-3 font-medium text-slate-300 bg-[#0f172a]/50 rounded-l-lg border-y border-l border-slate-800/50">{stat.name}</td>
                    <td className={`px-3 py-3 text-right font-bold bg-[#0f172a]/50 border-y border-slate-800/50 ${getScoreColor(stat.totalR)}`}>{stat.totalR !== 0 ? stat.totalR.toFixed(1) : '-'}</td>
                    <td className={`px-3 py-3 text-right font-mono bg-[#0f172a]/50 rounded-r-lg border-y border-r border-slate-800/50 ${stat.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{stat.profit !== 0 ? formatCurrency(stat.profit) : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e293b] w-full max-w-sm rounded-2xl border border-slate-600 shadow-2xl p-6 animate-scale-up">
            <h3 className="text-xl font-bold text-white mb-1">Registra Trade</h3>
            <p className="text-slate-400 text-sm mb-6">{selectedDate && `${selectedDate.day} ${ALL_MONTHS.find(m => m.year === selectedDate.year && m.monthIndex === selectedDate.monthIndex)?.name}`}</p>
            <form onSubmit={saveTrade}>
              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Risultato (R)</label>
                <div className="relative">
                    <input autoFocus type="number" step="0.1" placeholder="Es: -1, 2.5..." value={editValue} onChange={e => setEditValue(e.target.value)} className="w-full bg-[#0f172a] border border-slate-600 rounded-xl px-4 py-3 text-2xl font-bold text-white focus:border-indigo-500 outline-none transition-colors" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">R</span>
                </div>
                <p className="text-xs text-slate-500 mt-2">Usa numeri negativi per perdite (es. -1)</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl bg-slate-700 text-white font-medium hover:bg-slate-600 transition-colors">Annulla</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20">Salva</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- COMPONENTI UI CONDIVISI ---

function NavButton({ active, onClick, icon, label }) {
    return (
      <button onClick={onClick} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${active ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
        <span>{icon}</span>
        <span className="hidden sm:inline">{label}</span>
      </button>
    );
}

function MonthGrid({ data, trades, onDayClick }) {
  const daysInMonth = new Date(data.year, data.monthIndex + 1, 0).getDate();
  const firstDayOfWeek = new Date(data.year, data.monthIndex, 1).getDay();
  const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  return (
    <div className="bg-[#1e293b]/50 rounded-xl border border-slate-700/50 p-4 hover:border-slate-600 transition-colors w-full">
      <h3 className="text-sm font-bold text-slate-200 mb-3 capitalize">{data.name}</h3>
      <div className="grid grid-cols-7 gap-1">
        {/* FIX DEFINITIVO: Prefisso univoco per ogni elemento del grid per evitare conflitti di chiavi */}
        {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => (
          <div key={`header-${i}`} className="text-center text-[10px] text-slate-500 font-bold uppercase py-1">{d}</div>
        ))}
        {Array.from({ length: startOffset }).map((_, i) => <div key={`empty-${i}`} className="aspect-square"></div>)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const key = `${data.year}-${data.monthIndex}-${day}`;
          const val = trades[key];
          let colorClass = "bg-[#0f172a] border-slate-700/50 text-slate-400 hover:border-slate-500";
          if (val !== undefined) {
             if (val > 0) colorClass = "bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]";
             else if (val < 0) colorClass = "bg-rose-500/10 border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]";
             else colorClass = "bg-slate-700 border-slate-500 text-white";
          }
          return (
            <button key={`day-${day}`} onClick={() => onDayClick(data.year, data.monthIndex, day)} className={`aspect-square rounded-lg border flex flex-col items-center justify-center relative transition-all duration-200 ${colorClass} group`}>
              <span className={`text-[10px] absolute top-0.5 left-1 opacity-50 font-medium`}>{day}</span>
              {val !== undefined && <span className="font-bold text-sm tracking-tight">{val > 0 ? '+' : ''}{val}</span>}
              {val === undefined && <span className="opacity-0 group-hover:opacity-100 text-xl text-slate-600">+</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SectionTitle({ title, color = "indigo" }) {
  const borderColors = { indigo: "border-indigo-500", rose: "border-rose-500", emerald: "border-emerald-500" };
  return (
    <div className={`flex items-center gap-2 mb-2 border-l-4 ${borderColors[color]} pl-3 w-full`}>
      <h3 className="text-white font-bold uppercase tracking-wider text-xs">{title}</h3>
    </div>
  );
}

function InputGroup({ label, value, name, onChange, suffix, prefix, step = "1" }) {
  return (
    <div className="bg-[#1e293b] p-3 rounded-xl border border-slate-700 focus-within:border-indigo-500 transition-colors w-full group">
      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 group-hover:text-slate-400 transition-colors">{label}</label>
      <div className="flex items-center w-full">
        {prefix && <span className="text-slate-400 mr-2 font-mono text-sm">{prefix}</span>}
        <input type="number" step={step} name={name} value={value} onChange={onChange} className="bg-transparent w-full text-white text-lg font-bold outline-none placeholder-slate-600 font-mono" />
        {suffix && <span className="text-slate-400 ml-2 font-mono text-sm">{suffix}</span>}
      </div>
    </div>
  );
}

function StatCard({ label, value, subtext, icon, borderColor, textColor }) {
  return (
    <div className={`bg-[#1e293b] p-4 rounded-xl border ${borderColor} relative overflow-hidden group w-full hover:bg-[#253248] transition-colors`}>
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase">{label}</span>
          <span className="text-sm opacity-50 group-hover:opacity-100 transition-opacity">{icon}</span>
        </div>
        <div className={`text-xl font-bold ${textColor} tracking-tight`}>{value}</div>
        <div className="text-[10px] text-slate-500 mt-1">{subtext}</div>
      </div>
    </div>
  );
}

function ScenarioCard({ title, winRate, data, isCompound, accentColor }) {
  const colors = { indigo: 'text-indigo-400', emerald: 'text-emerald-400' };
  const txtColor = colors[accentColor];
  return (
    <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden w-full hover:border-slate-600 transition-colors shadow-sm">
      <div className="p-3 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded bg-slate-700 ${txtColor}`}>WR: {winRate}%</span>
          <span className="font-bold text-white text-xs">{title}</span>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="bg-[#0f172a] p-2 rounded-lg border border-emerald-900/50"><p className="text-[10px] text-slate-500 mb-0.5">Profit</p><p className="text-sm font-bold text-emerald-400">{data.wins}</p></div>
          <div className="bg-[#0f172a] p-2 rounded-lg border border-rose-900/50"><p className="text-[10px] text-slate-500 mb-0.5">Stop</p><p className="text-sm font-bold text-rose-400">{data.losses}</p></div>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-slate-700 border-dashed">
          <span className="text-slate-400 text-xs">Target R</span>
          <span className={`text-base font-bold ${txtColor}`}>{data.totalR.toFixed(1)} R</span>
        </div>
        <div className="space-y-2">
          <div><p className="text-[10px] text-slate-500 font-bold uppercase">Mese</p><p className={`text-lg font-bold ${txtColor}`}>{formatCurrency(data.monthlyProfit)}</p></div>
          <div><p className="text-[10px] text-slate-500 font-bold uppercase">Anno ({isCompound ? 'Comp.' : 'Semp.'})</p><p className={`text-xl font-bold ${txtColor}`}>{formatCurrency(data.yearlyProfit)}</p></div>
        </div>
      </div>
    </div>
  );
}

const formatCurrency = (value) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);
const getScoreColor = (val) => val > 0 ? 'text-emerald-400' : val < 0 ? 'text-rose-400' : 'text-slate-500';