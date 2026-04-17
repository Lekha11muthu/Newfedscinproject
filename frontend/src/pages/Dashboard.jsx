import React, { useState, useEffect } from 'react';
import { trainingApi, predictionApi } from '../api';
import { useNavigate } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { ForceGraph2D } from 'react-force-graph';
import { 
  Activity, Globe, Zap, Database, Brain, LogOut, 
  Play, RefreshCw, ChevronRight, ShieldCheck
} from 'lucide-react';

const Dashboard = () => {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [predictions, setPredictions] = useState([]);
  const [status, setStatus] = useState({ current_round: 0, clients_ready: [] });
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState([
    { round: 0, accuracy: 0.5, loss: 0.8 },
  ]);
  
  const navigate = useNavigate();
  const hospitalName = localStorage.getItem('hospital');

  useEffect(() => {
    fetchGraph();
    fetchStatus();
  }, []);

  const fetchGraph = async () => {
    try {
      const res = await predictionApi.getGraphData();
      setGraphData(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchStatus = async () => {
    try {
      const res = await trainingApi.getStatus();
      setStatus(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSimulateRound = async () => {
    setLoading(true);
    try {
      const res = await trainingApi.simulateRound();
      const avgAcc = res.data.results.reduce((acc, curr) => acc + curr.metrics.accuracy, 0) / 3;
      const avgLoss = res.data.results.reduce((acc, curr) => acc + curr.metrics.loss, 0) / 3;
      
      setMetrics([...metrics, { 
        round: res.data.round, 
        accuracy: avgAcc, 
        loss: avgLoss 
      }]);
      
      fetchStatus();
      fetchPredictions();
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchPredictions = async () => {
    try {
      const res = await predictionApi.getPredictions();
      setPredictions(res.data.predictions);
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#020617]">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-800 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-blue-500" size={32} />
          <h2 className="text-xl font-bold gradient-text">FedSCIN</h2>
        </div>
        
        <nav className="flex flex-col gap-2">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg flex items-center gap-3 cursor-pointer">
            <Activity size={20} /> Dashboard
          </div>
          <div className="p-3 text-slate-400 hover:bg-slate-800 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
            <Database size={20} /> My Data
          </div>
          <div className="p-3 text-slate-400 hover:bg-slate-800 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
            <Brain size={20} /> Models
          </div>
        </nav>

        <div className="mt-auto">
          <div className="p-4 bg-slate-900 rounded-xl mb-4 text-xs">
            <p className="text-slate-500 mb-1">LOGGED IN AT</p>
            <p className="font-semibold text-slate-300">{hospitalName}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full p-2 text-red-400 hover:bg-red-400/10 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold">Federated Intelligence Dashboard</h1>
            <p className="text-slate-400">Monitoring Privacy-Preserving GNN Training</p>
          </div>
          <button 
            onClick={handleSimulateRound}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl flex items-center gap-2 shadow-lg shadow-blue-900/40 transition-all font-semibold"
          >
            {loading ? <RefreshCw className="animate-spin" /> : <Play />}
            Run Federated Round
          </button>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                <Globe size={24} />
              </div>
              <span className="text-green-400 text-sm font-medium">+12%</span>
            </div>
            <p className="text-slate-400 text-sm">Global Round</p>
            <p className="text-3xl font-bold">#{status.current_round}</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                <Zap size={24} />
              </div>
              <span className="text-purple-400 text-sm font-medium">Stable</span>
            </div>
            <p className="text-slate-400 text-sm">Avg. Accuracy</p>
            <p className="text-3xl font-bold">{(metrics[metrics.length-1].accuracy * 100).toFixed(1)}%</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400">
                <Activity size={24} />
              </div>
              <span className="text-pink-400 text-sm font-medium">Live</span>
            </div>
            <p className="text-slate-400 text-sm">Active Nodes</p>
            <p className="text-3xl font-bold">3 Centers</p>
          </div>
        </div>

        {/* Charts & Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="glass-card p-6 h-[400px]">
            <h3 className="font-bold mb-6 flex items-center gap-2">
              <Activity className="text-blue-400" size={20} /> Model Training Progress
            </h3>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="round" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="accuracy" 
                  stroke="#3b82f6" 
                  fillOpacity={1} 
                  fill="url(#colorAcc)" 
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card p-0 h-[400px] overflow-hidden relative">
            <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur p-3 rounded-lg border border-slate-700">
              <h3 className="font-bold text-sm">Healthcare Graph Visualization</h3>
              <p className="text-[10px] text-slate-400">Patient interactions & similarity network</p>
            </div>
            <ForceGraph2D
              graphData={graphData}
              backgroundColor="#020617"
              nodeLabel="label"
              nodeColor={node => node.color}
              nodeRelSize={6}
              linkColor={() => "#1e293b"}
              height={400}
            />
          </div>
        </div>

        {/* Predictions Table */}
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Latest Disease Risk Predictions</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-slate-500 text-sm border-b border-slate-800">
                  <th className="pb-4">Patient ID</th>
                  <th className="pb-4">Risk Level</th>
                  <th className="pb-4">Status</th>
                  <th className="pb-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {predictions.length > 0 ? predictions.map((p, i) => (
                  <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                    <td className="py-4 font-mono text-sm">{p.patient_id}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        p.risk === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                      }`}>
                        {p.risk.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 text-slate-400 text-sm">Predicted by FedGNN</td>
                    <td className="py-4">
                      <button className="text-blue-400 hover:text-blue-300">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-500">
                      Run a federated round to see predictions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
