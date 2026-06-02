import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { MOCK_LEADERBOARD, MOCK_GROUP } from '../mock/data';
import { useApp } from '../app/AppContext';

const RANK_CONFIG = [
  { bg:'linear-gradient(135deg,rgba(255,215,0,0.15),rgba(255,215,0,0.05))', border:'rgba(255,215,0,0.4)', emoji:'🥇', color:'var(--color-gold)' },
  { bg:'linear-gradient(135deg,rgba(192,192,192,0.15),rgba(192,192,192,0.05))', border:'rgba(192,192,192,0.4)', emoji:'🥈', color:'var(--color-silver)' },
  { bg:'linear-gradient(135deg,rgba(205,127,50,0.15),rgba(205,127,50,0.05))', border:'rgba(205,127,50,0.4)', emoji:'🥉', color:'var(--color-bronze)' },
];

export const LeaderboardPage: React.FC = () => {
  const { currentUser } = useApp();
  const [tab, setTab] = useState<'group'|'stats'>('group');

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight:800, fontSize:'var(--font-size-2xl)', marginBottom:4 }}>טבלת דירוג 🏆</h1>
      <p style={{ color:'var(--color-text-muted)', marginBottom:'var(--space-5)', fontSize:'var(--font-size-sm)' }}>
        קבוצת {MOCK_GROUP.name} • {MOCK_LEADERBOARD.length} משתתפים
      </p>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'var(--space-2)', marginBottom:'var(--space-5)',
        background:'var(--color-surface)', borderRadius:'var(--radius-lg)', padding:'var(--space-1)' }}>
        {[['group','דירוג קבוצה'],['stats','סטטיסטיקות']] .map(([val,label]) => (
          <button key={val} onClick={() => setTab(val as any)} style={{
            flex:1, padding:'10px', borderRadius:'var(--radius-md)',
            background: tab===val ? 'var(--gradient-button)' : 'transparent',
            color: tab===val ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
            fontWeight: tab===val ? 700 : 500, fontSize:'var(--font-size-sm)',
            border:'none', cursor:'pointer', transition:'all var(--transition-fast)',
          }}>{label}</button>
        ))}
      </div>

      {tab === 'group' ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          {MOCK_LEADERBOARD.map((entry, i) => {
            const rankCfg = i < 3 ? RANK_CONFIG[i] : null;
            const isMe = entry.user.id === currentUser?.id;
            return (
              <Card key={entry.user.id} style={{
                background: rankCfg ? rankCfg.bg : isMe ? 'rgba(0,200,81,0.08)' : 'var(--color-surface-card)',
                border: rankCfg ? `1px solid ${rankCfg.border}` : isMe ? '1.5px solid var(--color-green-primary)' : '1px solid var(--color-border)',
                transition:'all var(--transition-normal)',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                  {/* Rank */}
                  <div style={{ width:40, textAlign:'center', flexShrink:0 }}>
                    {rankCfg ? (
                      <span style={{ fontSize:28 }}>{rankCfg.emoji}</span>
                    ) : (
                      <span style={{ fontWeight:800, fontSize:'var(--font-size-lg)', color: isMe ? 'var(--color-green-primary)' : 'var(--color-text-muted)' }}>
                        #{i+1}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div style={{ width:44, height:44, borderRadius:'50%', overflow:'hidden', flexShrink:0,
                    border:`2px solid ${rankCfg ? rankCfg.color : isMe ? 'var(--color-green-primary)' : 'var(--color-border)'}` }}>
                    {entry.user.photoURL
                      ? <img src={entry.user.photoURL} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : <div style={{ width:'100%', height:'100%', background:'var(--gradient-green)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          color:'var(--color-text-inverse)', fontWeight:700 }}>
                          {entry.user.firstName[0]}
                        </div>
                    }
                  </div>

                  {/* Name + stats */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                      <span style={{ fontWeight:700, fontSize:'var(--font-size-md)', color:'var(--color-text-primary)',
                        overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {entry.user.firstName} {entry.user.lastName}
                      </span>
                      {isMe && <Badge variant="success">אני</Badge>}
                    </div>
                    <div style={{ display:'flex', gap:'var(--space-3)', marginTop:3 }}>
                      <span style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                        🎯 {entry.exactPredictions} מדויקים
                      </span>
                      <span style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                        ✅ {entry.correctWinner} נכונים
                      </span>
                    </div>
                  </div>

                  {/* Score + rank change */}
                  <div style={{ textAlign:'center', flexShrink:0 }}>
                    <div style={{ fontWeight:800, fontSize:'var(--font-size-xl)',
                      color: rankCfg ? rankCfg.color : 'var(--color-text-primary)' }}>
                      {entry.score}
                    </div>
                    <div style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>נק'</div>
                    {entry.rankChange !== 0 && (
                      <div style={{ fontSize:'var(--font-size-xs)', fontWeight:700,
                        color: entry.rankChange > 0 ? 'var(--color-success)' : 'var(--color-error)', marginTop:2 }}>
                        {entry.rankChange > 0 ? `▲${entry.rankChange}` : `▼${Math.abs(entry.rankChange)}`}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Stats tab */
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
          <Card>
            <h3 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)' }}>📊 סטטיסטיקות קבוצה</h3>
            {[
              { label:'ניחושים שהוגשו', value: 47, icon:'📝' },
              { label:'ממוצע ניחושים מדויקים', value: '5.1', icon:'🎯' },
              { label:'המנחש המוביל', value: MOCK_LEADERBOARD[0].user.firstName, icon:'🏆' },
              { label:'סה"כ נקודות קבוצה', value: MOCK_LEADERBOARD.reduce((s,e)=>s+e.score,0), icon:'⭐' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                padding:'var(--space-3) 0', borderBottom:'1px solid var(--color-border)' }}>
                <span style={{ color:'var(--color-text-secondary)', display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                  <span>{icon}</span>{label}
                </span>
                <span style={{ fontWeight:700, color:'var(--color-text-primary)' }}>{value}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};
