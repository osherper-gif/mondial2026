import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useApp } from '../app/AppContext';
import { MOCK_MATCHES, MOCK_LEADERBOARD, MOCK_GROUP } from '../mock/data';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useApp();
  if (!currentUser) return null;

  const userRank = MOCK_LEADERBOARD.findIndex(e => e.user.id === currentUser.id) + 1;
  const upcomingMatches = MOCK_MATCHES.filter(m => m.status === 'open' || m.status === 'upcoming').slice(0,3);
  const top3 = MOCK_LEADERBOARD.slice(0, 3);
  const rankMedals = ['🥇','🥈','🥉'];
  const rankColors = ['gold', 'silver', 'bronze'] as const;

  const stats = [
    { icon:'🏆', label:'ניקוד',      value: currentUser.score },
    { icon:'📊', label:'מקום',       value: `#${userRank}` },
    { icon:'🎯', label:'מדויקים',    value: currentUser.exactPredictions },
    { icon:'✅', label:'נכונים',     value: currentUser.correctWinner },
  ];

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('he-IL', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Welcome */}
      <div style={{ marginBottom:'var(--space-6)', display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
        {currentUser.photoURL && (
          <img src={currentUser.photoURL} alt="" style={{ width:52, height:52, borderRadius:'50%', border:'2px solid var(--color-green-primary)', flexShrink:0 }} />
        )}
        <div>
          <h1 style={{ fontWeight:800, fontSize:'var(--font-size-xl)', color:'var(--color-text-primary)', lineHeight:1.2 }}>
            שלום, {currentUser.firstName}! 👋
          </h1>
          <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', marginTop:4 }}>
            <span style={{ fontSize:14 }}>🏢</span>
            <span style={{ color:'var(--color-green-primary)', fontSize:'var(--font-size-sm)', fontWeight:600 }}>{MOCK_GROUP.name}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-3)', marginBottom:'var(--space-6)' }}>
        {stats.map(({ icon, label, value }) => (
          <Card key={label} variant="elevated" style={{ textAlign:'center', padding:'var(--space-4)' }}>
            <div style={{ fontSize:28, marginBottom:4 }}>{icon}</div>
            <div style={{ fontSize:'var(--font-size-2xl)', fontWeight:800,
              background:'var(--gradient-green)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
            }}>{value}</div>
            <div style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)', marginTop:2 }}>{label}</div>
          </Card>
        ))}
      </div>

      {/* Rank change */}
      {currentUser.rankChange !== 0 && (
        <Card style={{ marginBottom:'var(--space-6)', display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
          <span style={{ fontSize:28 }}>{currentUser.rankChange > 0 ? '📈' : '📉'}</span>
          <div>
            <p style={{ fontWeight:600, color:'var(--color-text-primary)' }}>
              {currentUser.rankChange > 0 ? 'עלית' : 'ירדת'}{' '}
              <span style={{ color: currentUser.rankChange > 0 ? 'var(--color-success)' : 'var(--color-error)', fontWeight:800 }}>
                {Math.abs(currentUser.rankChange)}
              </span>{' '}
              מקומות בדירוג!
            </p>
            <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)' }}>
              {currentUser.rankChange > 0 ? 'כל הכבוד! המשך כך 💪' : 'אל תתייאש, יש עוד משחקים! 🔥'}
            </p>
          </div>
        </Card>
      )}

      {/* Group leaderboard */}
      <div style={{ marginBottom:'var(--space-6)' }}>
        <h2 style={{ fontWeight:700, fontSize:'var(--font-size-lg)', color:'var(--color-text-primary)', marginBottom:'var(--space-4)' }}>
          🏆 דירוג סיגמאביט
        </h2>
        <Card>
          {top3.map((entry, i) => (
            <div key={entry.user.id} style={{
              display:'flex', alignItems:'center', gap:'var(--space-3)',
              padding:'var(--space-3) 0',
              borderBottom: i < top3.length - 1 ? '1px solid var(--color-border)' : 'none',
            }}>
              <span style={{ fontSize:22, width:28, textAlign:'center' }}>{rankMedals[i]}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, color:'var(--color-text-primary)' }}>
                  {entry.user.firstName} {entry.user.lastName}
                </div>
                <div style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-xs)', marginTop:2 }}>
                  מקום #{entry.rank}
                </div>
              </div>
              <Badge variant={rankColors[i]}>{entry.score} נק'</Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" fullWidth onClick={() => navigate('/leaderboard')} style={{ marginTop:'var(--space-3)' }}>
            הצג דירוג מלא
          </Button>
        </Card>
      </div>

      {/* Upcoming matches */}
      <div style={{ marginBottom:'var(--space-6)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--space-4)' }}>
          <h2 style={{ fontWeight:700, fontSize:'var(--font-size-lg)', color:'var(--color-text-primary)' }}>
            ⚽ משחקים לניחוש
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/predictions')}>הכל ←</Button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          {upcomingMatches.length === 0 ? (
            <Card style={{ textAlign:'center', padding:'var(--space-8)' }}>
              <p style={{ fontSize:40 }}>🕐</p>
              <p style={{ color:'var(--color-text-muted)', marginTop:'var(--space-3)' }}>אין משחקים פתוחים כרגע</p>
            </Card>
          ) : upcomingMatches.map(match => (
            <Card key={match.id} onClick={() => navigate('/predictions')} style={{ cursor:'pointer' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--space-2)' }}>
                <Badge variant={match.status === 'open' ? 'success' : 'warning'}>
                  {match.status === 'open' ? '🟢 פתוח לניחוש' : '⏳ בקרוב'}
                </Badge>
                <span style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                  {formatDate(match.dateTime)}
                </span>
              </div>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'var(--space-2) 0' }}>
                <div style={{ textAlign:'center', flex:1 }}>
                  <div style={{ fontSize:32 }}>{match.teamA.flag}</div>
                  <div style={{ fontWeight:700, fontSize:'var(--font-size-sm)', marginTop:4 }}>{match.teamA.name}</div>
                </div>
                <div style={{ padding:'0 var(--space-4)', color:'var(--color-text-muted)', fontWeight:700, fontSize:'var(--font-size-lg)' }}>
                  נגד
                </div>
                <div style={{ textAlign:'center', flex:1 }}>
                  <div style={{ fontSize:32 }}>{match.teamB.flag}</div>
                  <div style={{ fontWeight:700, fontSize:'var(--font-size-sm)', marginTop:4 }}>{match.teamB.name}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* CTAs */}
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
        <Button size="lg" fullWidth onClick={() => navigate('/predictions')} icon="⚽">
          עבור לניחושים
        </Button>
        <Button size="lg" variant="secondary" fullWidth onClick={() => navigate('/leaderboard')} icon="🏆">
          טבלת דירוג
        </Button>
      </div>
    </div>
  );
};
