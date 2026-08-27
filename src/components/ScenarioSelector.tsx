'use client';

import React, { useState } from 'react';
import { Database, Check, RefreshCw } from 'lucide-react';

interface ScenarioSelectorProps {
  onScenarioLoaded: () => void;
}

const scenarioList = [
  {
    key: 'fintech',
    icon: '💳',
    name: 'Fintech & Checkout Sprint',
    description: 'Stripe 3D Secure, fraud scoring & payment idempotency',
  },
  {
    key: 'cybersecurity',
    icon: '🛡️',
    name: 'Zero-Day Incident Response',
    description: 'CVE patching, session token rotation & WAF rules',
  },
  {
    key: 'mobile_saas',
    icon: '📱',
    name: 'SaaS Mobile App Launch',
    description: 'Biometric FaceID, offline SQLite sync & App Store QA',
  },
];

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ onScenarioLoaded }) => {
  const [activeScenario, setActiveScenario] = useState('fintech');
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectScenario = async (key: string) => {
    if (isLoading) return;
    try {
      setIsLoading(true);
      setActiveScenario(key);
      const res = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioKey: key }),
      });
      await res.json();
      onScenarioLoaded();
    } catch (err) {
      console.error('Failed to load scenario:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mr-1">
        <Database className="h-3.5 w-3.5 text-purple-400" />
        <span>Demo Scenario:</span>
      </div>

      {scenarioList.map((sc) => {
        const isActive = activeScenario === sc.key;
        return (
          <button
            key={sc.key}
            onClick={() => handleSelectScenario(sc.key)}
            disabled={isLoading}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              isActive
                ? 'border-purple-500/60 bg-purple-950/40 text-purple-200 shadow-sm shadow-purple-500/20'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            } disabled:opacity-50`}
            title={sc.description}
          >
            <span>{sc.icon}</span>
            <span className="font-semibold">{sc.name}</span>
            {isActive && <Check className="h-3 w-3 text-purple-400" />}
          </button>
        );
      })}

      {isLoading && (
        <RefreshCw className="h-3.5 w-3.5 animate-spin text-purple-400" />
      )}
    </div>
  );
};
