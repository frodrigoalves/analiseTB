import React, { useEffect, useState } from 'react';
import { Upload, Send, History, Activity, ShieldCheck, Sun, Moon } from 'lucide-react';
import { analisarSinistro, listarSinistros, checkHealth } from './services/api';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [resultado, setResultado] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [saude, setSaude] = useState(null);

  const [formData, setFormData] = useState({
    dataHora: '',
    local: '',
    onibus: '',
    motorista: '',
    terceiro: '',
    testemunhas: '',
    descricao: ''
  });

  useEffect(() => {
    // Initialize theme from localStorage or system preference
    const stored = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');
    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');

    (async () => {
      try {
        const s = await checkHealth();
        setSaude(s);
      } catch {}
      try {
        const lista = await listarSinistros();
        setHistorico(lista.sinistros || []);
      } catch {}
    })();
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setLoading(true);
    setResultado(null);
    try {
      const r = await analisarSinistro(formData);
      setResultado(r);
    } catch (err) {
      setErro(err.message || 'Falha ao analisar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-50 relative overflow-hidden">
      {/* Backgrounds - light and dark */}
      <div className="absolute inset-0 -z-10 hidden dark:block bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute inset-0 -z-10 hidden dark:block opacity-25 bg-[radial-gradient(60%_60%_at_20%_20%,#60a5fa_0%,transparent_60%),_radial-gradient(50%_50%_at_80%_30%,#22d3ee_0%,transparent_60%),_radial-gradient(40%_40%_at_40%_80%,#a78bfa_0%,transparent_60%)]" />
      <div className="absolute inset-0 -z-10 dark:hidden bg-gradient-to-br from-white via-slate-50 to-slate-100" />
      <div className="absolute inset-0 -z-10 dark:hidden opacity-25 bg-[radial-gradient(60%_60%_at_20%_20%,#93c5fd_0%,transparent_60%),_radial-gradient(50%_50%_at_80%_30%,#67e8f9_0%,transparent_60%),_radial-gradient(40%_40%_at_40%_80%,#c4b5fd_0%,transparent_60%)]" />

      <header className="backdrop-blur-xl bg-white/25 dark:bg-white/10 border-b border-slate-900/10 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="font-semibold tracking-wide">TOPBUS • Análise de Sinistros</div>
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-lg bg-white/40 dark:bg-white/10 border border-slate-900/10 dark:border-white/10">
              {theme === 'dark' ? <Sun className="w-4 h-4"/> : <Moon className="w-4 h-4"/>}
              {theme === 'dark' ? 'Claro' : 'Escuro'}
            </button>
            <div className="text-xs text-slate-700 dark:text-white/70">{saude?.status === 'OK' ? 'API online' : 'Verificando API...'}</div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 grid gap-6 lg:grid-cols-3">
        {/* Sessão: Dados do Sinistro */}
        <section className="lg:col-span-2 rounded-2xl p-6 backdrop-blur-xl bg-white/25 border border-slate-900/10 dark:border-white/20 shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-cyan-200"/>
            <h2 className="text-xl font-semibold">Dados do Sinistro</h2>
          </div>
          <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-4">
            <label className="text-sm">Data/Hora
              <input name="dataHora" type="datetime-local" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm">Local
              <input name="local" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm">Ônibus
              <input name="onibus" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm">Motorista
              <input name="motorista" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm md:col-span-2">Terceiro envolvido
              <input name="terceiro" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm md:col-span-2">Testemunhas
              <input name="testemunhas" onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>
            <label className="text-sm md:col-span-2">Descrição
              <textarea name="descricao" rows={5} onChange={handleChange} className="mt-1 w-full rounded-lg bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300" />
            </label>

            <div className="md:col-span-2 flex items-center justify-between gap-3 pt-2">
              <div className="text-sm text-slate-700 dark:text-white/70 flex items-center gap-2"><Upload className="w-4 h-4"/> Anexos poderão ser adicionados depois</div>
              <button disabled={loading} type="submit" className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-900 font-medium px-5 py-2 rounded-lg transition">
                <Send className="w-4 h-4"/> {loading ? 'Analisando...' : 'Analisar' }
              </button>
            </div>
            {erro && <p className="md:col-span-2 text-rose-600 dark:text-rose-200 text-sm">{erro}</p>}
          </form>
        </section>

        {/* Sessão: Saúde do sistema */}
        <section className="rounded-2xl p-6 backdrop-blur-xl bg-white/25 border border-slate-900/10 dark:border-white/20 shadow-2xl">
          <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-5 h-5 text-emerald-200"/><h2 className="font-semibold">Status</h2></div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>API</span><span className="text-slate-800 dark:text-white/80">{saude?.status || '...'}</span></div>
            <div className="flex justify-between"><span>DB</span><span className="text-slate-800 dark:text-white/80">{saude?.database || '...'}</span></div>
            <div className="flex justify-between"><span>Hora</span><span className="text-slate-800 dark:text-white/80">{new Date().toLocaleString()}</span></div>
          </div>
        </section>

        {/* Sessão: Resultado da análise */}
        <section className="lg:col-span-2 rounded-2xl p-6 backdrop-blur-xl bg-white/25 border border-slate-900/10 dark:border-white/20 shadow-2xl">
          <div className="flex items-center gap-2 mb-3"><Activity className="w-5 h-5 text-indigo-200"/><h2 className="font-semibold">Resultado</h2></div>
          {!resultado && <p className="text-slate-700 dark:text-white/70 text-sm">Preencha os dados e clique em Analisar.</p>}
          {resultado && (
            <pre className="text-xs whitespace-pre-wrap bg-black/20 rounded-lg p-4 border border-white/10 overflow-auto max-h-96">{JSON.stringify(resultado, null, 2)}</pre>
          )}
        </section>

        {/* Sessão: Histórico */}
        <section className="rounded-2xl p-6 backdrop-blur-xl bg-white/25 border border-slate-900/10 dark:border-white/20 shadow-2xl">
          <div className="flex items-center gap-2 mb-3"><History className="w-5 h-5 text-amber-200"/><h2 className="font-semibold">Histórico</h2></div>
          <div className="space-y-2 max-h-96 overflow-auto">
            {(historico || []).map((s) => (
              <div key={s.id} className="text-sm p-3 rounded-lg bg-white/60 dark:bg-white/10 border border-slate-900/10 dark:border-white/10">
                <div className="flex justify-between"><span className="font-medium">SIN-{s.id}</span><span className="text-white/70">{s.status}</span></div>
                <div className="text-slate-700 dark:text-white/70">{s.local} • {new Date(s.dataHora).toLocaleString()}</div>
              </div>
            ))}
            {(!historico || historico.length === 0) && <p className="text-slate-700 dark:text-white/70 text-sm">Sem registros ainda.</p>}
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-xs text-white/60">© {new Date().getFullYear()} TOPBUS • Glass UI</footer>
    </div>
  );
}
