import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { ScoreInput } from '../components/ScoreInput';
import { MOCK_MATCHES, MOCK_PREDICTIONS } from '../mock/data';
import type { Prediction } from '../types';

const STAGE_LABELS: Record<string, string> = {
  group: 'שלב הבתים', round16: 'שמינית גמר',
  quarter: 'רבע גמר', semi: 'חצי גמר', final: 'גמר',
};

const STATUS_CONFIG = {
  upcoming: { label:'⏳ בקרוב',        variant:'warning' as const, disabled: true },
  open:     { label:'🟢 פתוח לניחוש', variant:'success' as const, disabled: false },
  locked:   { label:'🔒 נעול',         variant:'muted'   as const, disabled: true },
  finished: { label:'✅ הסתיים',       variant:'info'    as const, disabled: true },
};

export const PredictionsPage: React.FC = () => {
  const [predictions, setPredictions] = useState<Prediction[]>(MOCK_PREDICTIONS);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<'all' | 'open' | 'finished'>('all');

  const getPrediction = (matchId: string) =>
    predictions.find(p => p.matchId === matchId) || { matchId, userId:'u1', scoreA:null, scoreB:null };

  const updatePrediction = (matchId: string, field: 'scoreA'|'scoreB', val: number|null) => {
    setPredictions(prev => {
      const existing = prev.find(p => p.matchId === matchId);
      if (existing) return prev.map(p => p.matchId === matchId ? { ...p, [field]: val } : p);
      return [...prev, { matchId, userId:'u1', scoreA: null, scoreB: null, [field]: val }];
    });
    setSaved(s => ({ ...s, [matchId]: false }));
  };

  const savePrediction = async (matchId: string) => {
    setSaving(s => ({ ...s, [matchId]: true }));
    await new Promise(r => setTimeout(r, 700));
    setSaving(s => ({ ...s, [matchId]: false }));
    setSaved(s => ({ ...s, [matchId]: true }));
    setTimeout(() => setSaved(s => ({ ...s, [matchId]: false })), 2500);
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', {
    weekday:'short', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'
  });

  const stages = [...new Set(MOCK_MATCHES.map(m => m.stage))];
  const filtered = filter === 'all' ? MOCK_MATCHES
    : filter === 'open' ? MOCK_MATCHES.filter(m => m.status === 'open')
    : MOCK_MATCHES.filter(m => m.status === 'finished');

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight:800, fontSize:'var(--font-size-2xl)', marginBottom:'var(--space-2)' }}>ניחושים ⚽</h1>
      <p style={{ color:'var(--color-text-muted)', marginBottom:'var(--space-5)', fontSize:'var(--font-size-sm)' }}>
        ניחש לפני שהמשחק נעול — ניחושים לאחר נעילה לא יתקבלו
      </p>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:'var(--space-2)', marginBottom:'var(--space-5)', overflowX:'auto', paddingBottom:4 }}>
        {([['all','הכל'],['open','פתוחים'],['finished','הסתיימו']] as const).map(([val,label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            padding:'8px 16px', borderRadius:'var(--radius-full)',
            background: filter===val ? 'var(--gradient-button)' : 'rgba(0,200,81,0.08)',
            color: filter===val ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
            fontWeight: filter===val ? 700 : 500,
            fontSize:'var(--font-size-sm)', border:'none', cursor:'pointer', whiteSpace:'nowrap',
            boxShadow: filter===val ? 'var(--shadow-button)' : 'none',
            flexShrink: 0,
          }}>{label}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card style={{ textAlign:'center', padding:'var(--space-10)' }}>
          <p style={{ fontSize:48 }}>🔍</p>
          <p style={{ color:'var(--color-text-muted)', marginTop:'var(--space-4)' }}>אין משחקים להצגה</p>
        </Card>
      ) : (
        stages.map(stage => {
          const stageMatches = filtered.filter(m => m.stage === stage);
          if (!stageMatches.length) return null;
          return (
            <div key={stage} style={{ marginBottom:'var(--space-6)' }}>
              <h2 style={{ fontSize:'var(--font-size-md)', fontWeight:700, color:'var(--color-green-primary)',
                marginBottom:'var(--space-3)', display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                <span style={{ width:3, height:20, background:'var(--gradient-green)', borderRadius:2, display:'inline-block' }} />
                {STAGE_LABELS[stage]}
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
                {stageMatches.map(match => {
                  const cfg = STATUS_CONFIG[match.status];
                  const pred = getPrediction(match.id);
                  const isSaved = saved[match.id];
                  const isSaving = saving[match.id];
                  const canSave = !cfg.disabled && (pred.scoreA !== null && pred.scoreB !== null);

                  return (
                    <Card key={match.id} variant={match.status === 'open' ? 'elevated' : 'default'}>
                      {/* Header */}
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--space-3)' }}>
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                        <span style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                          {formatDate(match.dateTime)}
                        </span>
                      </div>

                      {/* Teams + inputs */}
                      <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                        {/* Team A */}
                        <div style={{ flex:1, textAlign:'center' }}>
                          <div style={{ fontSize:36, marginBottom:4 }}>{match.teamA.flag}</div>
                          <div style={{ fontWeight:700, fontSize:'var(--font-size-sm)', color:'var(--color-text-primary)' }}>
                            {match.teamA.name}
                          </div>
                        </div>

                        {/* Score area */}
                        <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', flexShrink:0 }}>
                          {match.status === 'finished' ? (
                            // Final result
                            <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                              <span style={{ fontSize:'var(--font-size-2xl)', fontWeight:800, color:'var(--color-green-primary)' }}>
                                {match.scoreA}
                              </span>
                              <span style={{ color:'var(--color-text-muted)', fontWeight:700 }}>:</span>
                              <span style={{ fontSize:'var(--font-size-2xl)', fontWeight:800, color:'var(--color-green-primary)' }}>
                                {match.scoreB}
                              </span>
                            </div>
                          ) : (
                            <>
                              <ScoreInput value={pred.scoreA} onChange={v => updatePrediction(match.id, 'scoreA', v)} disabled={cfg.disabled} />
                              <span style={{ color:'var(--color-text-muted)', fontWeight:700, fontSize:'var(--font-size-lg)' }}>:</span>
                              <ScoreInput value={pred.scoreB} onChange={v => updatePrediction(match.id, 'scoreB', v)} disabled={cfg.disabled} />
                            </>
                          )}
                        </div>

                        {/* Team B */}
                        <div style={{ flex:1, textAlign:'center' }}>
                          <div style={{ fontSize:36, marginBottom:4 }}>{match.teamB.flag}</div>
                          <div style={{ fontWeight:700, fontSize:'var(--font-size-sm)', color:'var(--color-text-primary)' }}>
                            {match.teamB.name}
                          </div>
                        </div>
                      </div>

                      {/* Venue */}
                      <p style={{ textAlign:'center', color:'var(--color-text-muted)', fontSize:'var(--font-size-xs)', marginTop:'var(--space-2)' }}>
                        📍 {match.venue}
                      </p>

                      {/* My prediction (if finished) */}
                      {match.status === 'finished' && pred.scoreA !== null && (
                        <div style={{ marginTop:'var(--space-3)', padding:'var(--space-2) var(--space-3)',
                          background:'rgba(0,200,81,0.08)', borderRadius:'var(--radius-sm)', textAlign:'center' }}>
                          <span style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                            הניחוש שלי: </span>
                          <span style={{ fontWeight:700, color:'var(--color-text-secondary)' }}>
                            {pred.scoreA} : {pred.scoreB}
                          </span>
                        </div>
                      )}

                      {/* Save button */}
                      {!cfg.disabled && (
                        <div style={{ marginTop:'var(--space-4)' }}>
                          <Button
                            fullWidth
                            size="sm"
                            variant={isSaved ? 'ghost' : 'primary'}
                            onClick={() => savePrediction(match.id)}
                            loading={isSaving}
                            disabled={!canSave}
                          >
                            {isSaved ? '✅ נשמר!' : '💾 שמור ניחוש'}
                          </Button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
