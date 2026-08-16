import React, { useState } from 'react';
import axios from 'axios';
import { ShieldAlert, Activity, Play } from 'lucide-react';
import AttackGraph from './components/AttackGraph';
import DossierPanel from './components/DossierPanel';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [incidentData, setIncidentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const simulateAttack = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Ingest
      await axios.post(`${API_BASE_URL}/ingest`);
      
      // 2. Analyze
      const response = await axios.post(`${API_BASE_URL}/analyze`);
      setIncidentData(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900 shadow-sm z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/20 rounded-lg">
            <ShieldAlert className="w-6 h-6 text-indigo-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">CYBERTRACE <span className="text-indigo-400">AI</span></h1>
        </div>
        <button 
          onClick={simulateAttack}
          disabled={loading}
          className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/25"
        >
          {loading ? (
            <Activity className="w-4 h-4 animate-pulse" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          <span>{loading ? 'Analyzing Telemetry...' : 'Simulate Multi-Stage Attack'}</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative">
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg backdrop-blur-sm">
            Error: {error}
          </div>
        )}

        {/* Graph Area */}
        <div className="flex-1 relative bg-slate-900/50">
          {incidentData ? (
            <AttackGraph graphData={incidentData.graph_data} />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <Activity className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg">Awaiting telemetry ingestion...</p>
              <p className="text-sm mt-2 max-w-md text-center opacity-70">Click the simulate button above to generate synthetic events and run the analysis pipeline.</p>
            </div>
          )}
        </div>

        {/* Dossier Side Panel */}
        {incidentData && (
          <div className="w-[450px] border-l border-slate-800 bg-slate-900/80 backdrop-blur-xl shadow-2xl flex flex-col z-20">
            <DossierPanel data={incidentData.agent_analysis} incidentId={incidentData.id} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
