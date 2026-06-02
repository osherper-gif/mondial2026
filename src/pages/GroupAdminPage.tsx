import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { MOCK_USERS, MOCK_GROUP, MOCK_LEADERBOARD } from '../mock/data';

export const GroupAdminPage: React.FC = () => {
  const [users, setUsers] = useState(MOCK_USERS);
  const [removing, setRemoving] = useState<string|null>(null);
  const [approving, setApproving] = useState<string|null>(null);
  const [tab, setTab] = useState<'members'|'leaderboard'>('members');

  const pendingUsers = users.filter(u => !u.approved);
  const approvedUsers = users.filter(u => u.approved);

  const handleApprove = async (id: string) => {
    setApproving(id);
    await new Promise(r => setTimeout(r, 700));
    setUsers(prev => prev.map(u => u.id===id ? { ...u, approved:true } : u));
    setApproving(null);
  };

  const handleRemove = async (id: string) => {
    setRemoving(id);
    await new Promise(r => setTimeout(r, 700));
    setUsers(prev => prev.filter(u => u.id !== id));
    setRemoving(null);
  };

  const exportCSV = () => {
    const rows = [
      ['מקום','שם','ניקוד','מדויקים','נכונים'],
      ...MOCK_LEADERBOARD.map((e,i) => [i+1, `${e.user.firstName} ${e.user.lastName}`, e.score, e.exactPredictions, e.correctWinner]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob(['﻿'+csv], { type:'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sigmabit-leaderboard.csv'; a.click();
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)', marginBottom:'var(--space-2)' }}>
        <span style={{ fontSize:32 }}>⚙️</span>
        <div>
          <h1 style={{ fontWeight:800, fontSize:'var(--font-size-xl)' }}>ניהול קבוצת {MOCK_GROUP.name}</h1>
          <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)' }}>גישת אדמין קבוצה בלבד</p>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--space-3)', margin:'var(--space-5) 0' }}>
        {[
          { icon:'👥', val: approvedUsers.length, label:'חברים' },
          { icon:'⏳', val: pendingUsers.length, label:'ממתינים', alert: pendingUsers.length > 0 },
          { icon:'🏆', val: MOCK_LEADERBOARD[0]?.score || 0, label:'ניקוד מוביל' },
        ].map(({ icon, val, label, alert }) => (
          <Card key={label} style={{ textAlign:'center', padding:'var(--space-3)' }}>
            <span style={{ fontSize:22 }}>{icon}</span>
            <div style={{ fontWeight:800, fontSize:'var(--font-size-xl)',
              color: alert ? 'var(--color-warning)' : 'var(--color-text-primary)', marginTop:4 }}>{val}</div>
            <div style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>{label}</div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'var(--space-2)', marginBottom:'var(--space-5)',
        background:'var(--color-surface)', borderRadius:'var(--radius-lg)', padding:'var(--space-1)' }}>
        {[['members','חברים'],['leaderboard','דירוג']].map(([val,label]) => (
          <button key={val} onClick={() => setTab(val as any)} style={{
            flex:1, padding:'10px', borderRadius:'var(--radius-md)',
            background: tab===val ? 'var(--gradient-button)' : 'transparent',
            color: tab===val ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
            fontWeight: tab===val ? 700 : 500, fontSize:'var(--font-size-sm)', border:'none', cursor:'pointer',
          }}>{label}</button>
        ))}
      </div>

      {tab === 'members' ? (
        <>
          {/* Pending */}
          {pendingUsers.length > 0 && (
            <div style={{ marginBottom:'var(--space-5)' }}>
              <h2 style={{ fontWeight:700, color:'var(--color-warning)', marginBottom:'var(--space-3)', fontSize:'var(--font-size-md)' }}>
                ⏳ ממתינים לאישור ({pendingUsers.length})
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
                {pendingUsers.map(user => (
                  <Card key={user.id} style={{ border:'1px solid rgba(255,170,0,0.3)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                      <div style={{ width:44, height:44, borderRadius:'50%', overflow:'hidden',
                        border:'2px solid var(--color-warning)', flexShrink:0,
                        background:'var(--gradient-green)', display:'flex', alignItems:'center', justifyContent:'center',
                        color:'var(--color-text-inverse)', fontWeight:700 }}>
                        {user.firstName[0]}
                      </div>
                      <div style={{ flex:1 }}>
                        <p style={{ fontWeight:700 }}>{user.firstName} {user.lastName}</p>
                        <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>{user.email}</p>
                        <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>📱 {user.phone}</p>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-2)' }}>
                        <Button size="sm" onClick={() => handleApprove(user.id)} loading={approving===user.id}>
                          ✓ אשר
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleRemove(user.id)} loading={removing===user.id}>
                          ✕ דחה
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Approved */}
          <div>
            <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-3)', fontSize:'var(--font-size-md)' }}>
              ✅ חברים מאושרים ({approvedUsers.length})
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
              {approvedUsers.map(user => (
                <Card key={user.id}>
                  <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                    <img src={user.photoURL} alt="" style={{ width:40, height:40, borderRadius:'50%',
                      border:'2px solid var(--color-border)', flexShrink:0 }} />
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontWeight:600 }}>{user.firstName} {user.lastName}</p>
                      <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)',
                        overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.email}</p>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                      {user.role === 'group_admin' && <Badge variant="warning">אדמין</Badge>}
                      <Badge variant="success">{user.score} נק'</Badge>
                      <button onClick={() => handleRemove(user.id)} style={{
                        background:'rgba(255,68,68,0.1)', color:'var(--color-error)',
                        border:'none', borderRadius:'var(--radius-sm)', padding:'6px 8px', cursor:'pointer', fontSize:14 }}>
                        🗑
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--space-4)' }}>
            <h2 style={{ fontWeight:700, color:'var(--color-text-primary)', fontSize:'var(--font-size-md)' }}>דירוג קבוצה</h2>
            <Button size="sm" variant="secondary" onClick={exportCSV} icon="📥">ייצא CSV</Button>
          </div>
          <Card style={{ overflow:'hidden', padding:0 }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--font-size-sm)', direction:'rtl' }}>
              <thead>
                <tr style={{ background:'var(--color-surface)', borderBottom:'1px solid var(--color-border)' }}>
                  {['מקום','שם','ניקוד','מדויקים','נכונים'].map(h => (
                    <th key={h} style={{ padding:'12px 8px', textAlign:'center', fontWeight:700,
                      color:'var(--color-text-muted)', fontSize:'var(--font-size-xs)', textTransform:'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_LEADERBOARD.map((entry, i) => (
                  <tr key={entry.user.id} style={{ borderBottom:'1px solid var(--color-border)',
                    background: i%2===0 ? 'transparent' : 'rgba(0,200,81,0.02)' }}>
                    <td style={{ padding:'12px 8px', textAlign:'center', fontWeight:700,
                      color: i===0?'var(--color-gold)':i===1?'var(--color-silver)':i===2?'var(--color-bronze)':'var(--color-text-secondary)' }}>
                      {i<3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                    </td>
                    <td style={{ padding:'12px 8px', textAlign:'center', color:'var(--color-text-primary)', fontWeight:600 }}>
                      {entry.user.firstName} {entry.user.lastName}
                    </td>
                    <td style={{ padding:'12px 8px', textAlign:'center', fontWeight:800, color:'var(--color-green-primary)' }}>
                      {entry.score}
                    </td>
                    <td style={{ padding:'12px 8px', textAlign:'center', color:'var(--color-text-secondary)' }}>
                      {entry.exactPredictions}
                    </td>
                    <td style={{ padding:'12px 8px', textAlign:'center', color:'var(--color-text-secondary)' }}>
                      {entry.correctWinner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
};
