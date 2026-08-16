import React from 'react';
import { Target, AlertTriangle, ShieldCheck, FileText, ChevronRight } from 'lucide-react';

export default function DossierPanel({ data, incidentId }) {
  if (!data) return null;

  const confidenceColor = 
    data.confidence > 0.8 ? 'text-rose-400' :
    data.confidence > 0.5 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">AI Dossier</h2>
          <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded border border-slate-800">
            INC-{incidentId.toString().padStart(4, '0')}
          </span>
        </div>
        <p className="text-slate-400 text-sm leading-relaxed">
          {data.executive_summary}
        </p>
      </div>

      {/* Confidence Score */}
      <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-slate-300">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">Confidence Score</span>
          </div>
          <span className={`text-2xl font-bold ${confidenceColor}`}>
            {(data.confidence * 100).toFixed(0)}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
          <div 
            className={`h-full ${data.confidence > 0.8 ? 'bg-rose-500' : data.confidence > 0.5 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${data.confidence * 100}%` }}
          />
        </div>
      </div>

      {/* Root Cause */}
      <div>
        <div className="flex items-center space-x-2 mb-3 text-slate-200">
          <FileText className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg font-semibold">Root Cause Analysis</h3>
        </div>
        <div className="bg-slate-900/50 rounded-xl p-4 text-slate-300 text-sm leading-relaxed border border-slate-800/50">
          {data.root_cause}
        </div>
      </div>

      {/* Attack Vectors */}
      <div>
        <div className="flex items-center space-x-2 mb-3 text-slate-200">
          <Target className="w-5 h-5 text-rose-400" />
          <h3 className="text-lg font-semibold">MITRE ATT&CK Mapping</h3>
        </div>
        <div className="space-y-2">
          {data.attack_vector?.map((tactic, idx) => (
            <div key={idx} className="flex items-start space-x-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800/50">
              <ChevronRight className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              <span className="text-sm text-slate-300">{tactic}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Remediation */}
      <div>
        <div className="flex items-center space-x-2 mb-3 text-slate-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-semibold">Suggested Remediation</h3>
        </div>
        <div className="space-y-2">
          {data.remediation_commands?.map((cmd, idx) => (
            <div key={idx} className="flex items-center space-x-3 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 text-emerald-300">
              <div className="w-6 h-6 rounded bg-emerald-500/20 flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                {idx + 1}
              </div>
              <span className="text-sm font-medium">{cmd}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
