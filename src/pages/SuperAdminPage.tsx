import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { MOCK_USERS, MOCK_MATCHES, MOCK_GROUP } from '../mock/data';
import type { Match } from '../types';

const TABS = ['קבוצות','משתמשים','משחקים','תוצאות'] as const;
type Tab = typeof TABS[number];

export const SuperAdminPage: React.FC = () => {
  const [tab, setTab] = useState<Tab>('קבוצות');
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  const [scores, setScores] = useState<Record<string,{a:string,b:string}>>({});
  const [saving, setSaving] = useState<string|null>(null);
  const [saved, setSaved] = useState<string|null>(null);
  const [newGroupName, setNewGroupName] = useState('');

  const handleSaveScore = async (matchId: string) => {
    setSaving(matchId);
    await new Promise(r => setTimeout(r, 800));
    const sc = scores[matchId];
    if (sc) {
      setMatches(prev => prev.map(m => m.id===matchId
        ? { ...m, scoreA: parseInt(sc.a)||0, scoreB: parseInt(sc.b)||0, status:'finished' }
        : m
      ));
    }
    setSaving(null);
    setSaved(matchId);
    setTimeout(() => setSaved(null), 2000);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)', marginBottom:'var(--space-5)' }}>
        <span style={{ fontSize:32 }}>👑</span>
        <div>
          <h1 style={{ fontWeight:800, fontSize:'var(--font-size-xl)' }}>ניהול מערכת</h1>
          <Badge variant="warning">מנהל-על</Badge>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display:'flex', gap:'var(--space-1)', marginBottom:'var(--space-5)',
        overflowX:'auto', paddingBottom:4 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'8px 16px', borderRadius:'var(--radius-full)', flexShrink:0,
            background: tab===t ? 'var(--gradient-button)' : 'rgba(0,200,81,0.08)',
            color: tab===t ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
            fontWeight: tab===t ? 700 : 500, fontSize:'var(--font-size-sm)', border:'none', cursor:'pointer',
            boxShadow: tab===t ? 'var(--shadow-button)' : 'none',
          }}>{t}</button>
        ))}
      </div>

      {/* Groups */}
      {tab === 'קבוצות' && (
        <div>
          <Card style={{ marginBottom:'var(--space-4)' }}>
            <h3 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)' }}>
              ➕ יצירת קבוצה חדשה
            </h3>
            <div style={{ display:'flex', gap:'var(--space-3)' }}>
              <input
                placeholder="שם הקבוצה..."
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                style={{ flex:1, padding:'12px', background:'rgba(0,200,81,0.06)',
                  border:'1.5px solid var(--color-border)', borderRadius:'var(--radius-md)',
                  color:'var(--color-text-primary)', fontSize:'var(--font-size-md)', direction:'rtl', outline:'none' }}
              />
              <Button onClick={() => { alert(`קבוצה "${newGroupName}" נוצרה!`); setNewGroupName(''); }} disabled={!newGroupName.trim()}>
                צור
              </Button>
            </div>
          </Card>

          <Card>
            <h3 style={{ fontWeight:700, marginBottom:'var(--space-4)', color:'var(--color-text-primary)' }}>
              📋 קבוצות קיימות
            </h3>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'var(--space-3)', background:'rgba(0,200,81,0.06)', borderRadius:'var(--radius-md)',
              border:'1px solid var(--color-border)' }}>
              <div>
                <p style={{ fontWeight:700 }}>{MOCK_GROUP.name}</p>
                <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>
                  {MOCK_GROUP.memberIds.length} חברים • אדמין: יובל כהן
                </p>
              </div>
              <div style={{ display:'flex', gap:'var(--space-2)' }}>
                <Button size="sm" variant="ghost">ערוך</Button>
                <Button size="sm" variant="danger">מחק</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Users */}
      {tab === 'משתמשים' && (
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          {MOCK_USERS.map(user => (
            <Card key={user.id}>
              <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                <img src={user.photoURL} alt="" style={{ width:40, height:40, borderRadius:'50%',
                  border:'2px solid var(--color-border)', flexShrink:0 }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', flexWrap:'wrap' }}>
                    <span style={{ fontWeight:600 }}>{user.firstName} {user.lastName}</span>
                    {user.role === 'group_admin' && <Badge variant="warning">אדמין קבוצה</Badge>}
                    {user.role === 'super_admin' && <Badge variant="error">מנהל-על</Badge>}
                    {!user.approved && <Badge variant="muted">לא מאושר</Badge>}
                  </div>
                  <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)',
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.email}</p>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-1)' }}>
                  <Button size="sm" variant="ghost">
                    {user.role === 'group_admin' ? '↓ הסר אדמין' : '↑ מנה אדמין'}
                  </Button>
                  <Button size="sm" variant="danger">הסר</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Matches management */}
      {tab === 'משחקים' && (
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          <Card style={{ marginBottom:'var(--space-2)', padding:'var(--space-3)',
            background:'rgba(79,195,247,0.08)', border:'1px solid rgba(79,195,247,0.2)' }}>
            <p style={{ color:'var(--color-info)', fontSize:'var(--font-size-sm)' }}>
              💡 ניהול ומצב משחקים. שנה סטטוס ל"נעול" לפני ה-Kickoff.
            </p>
          </Card>
          {matches.map(match => (
            <Card key={match.id}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'var(--space-3)' }}>
                <div>
                  <span style={{ fontWeight:700 }}>{match.teamA.flag} {match.teamA.displayNameHe || match.teamA.name} נגד {match.teamB.flag} {match.teamB.displayNameHe || match.teamB.name}</span>
                  <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)', marginTop:2 }}>
                    {new Date(match.dateTime).toLocaleDateString('he-IL', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                  </p>
                </div>
                <Badge variant={match.status==='open'?'success':match.status==='locked'?'muted':match.status==='finished'?'info':'warning'}>
                  {match.status==='open'?'פתוח':match.status==='locked'?'נעול':match.status==='finished'?'תוצאה נשמרה':'בקרוב'}
                </Badge>
              </div>
              <div style={{ display:'flex', gap:'var(--space-2)', flexWrap:'wrap' }}>
                {['upcoming','open','locked'].map(s => (
                  <Button key={s} size="sm" variant={match.status===s?'primary':'ghost'}
                    onClick={() => setMatches(prev => prev.map(m => m.id===match.id ? { ...m, status: s as any } : m))}>
                    {s==='upcoming'?'בקרוב':s==='open'?'פתח':s==='locked'?'נעל':'תוצאה נשמרה'}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Results */}
      {tab === 'תוצאות' && (
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          <Card style={{ padding:'var(--space-3)', background:'rgba(255,170,0,0.08)', border:'1px solid rgba(255,170,0,0.2)' }}>
            <p style={{ color:'var(--color-warning)', fontSize:'var(--font-size-sm)' }}>
              ⚠️ הזנת תוצאות תפעיל חישוב ניקוד לכל המשתתפים
            </p>
          </Card>
          {matches.filter(m => m.status !== 'upcoming').map(match => (
            <Card key={match.id}>
              <p style={{ fontWeight:700, marginBottom:'var(--space-3)' }}>
                {match.teamA.flag} {match.teamA.name} נגד {match.teamB.flag} {match.teamB.name}
              </p>
              <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                <input
                  type="number" min={0} max={20} placeholder="0"
                  value={scores[match.id]?.a ?? (match.scoreA !== undefined ? String(match.scoreA) : '')}
                  onChange={e => setScores(s => ({ ...s, [match.id]: { ...s[match.id], a: e.target.value } }))}
                  style={{ width:52, height:48, textAlign:'center', fontWeight:700, fontSize:20,
                    background:'rgba(0,200,81,0.08)', border:'2px solid var(--color-green-muted)',
                    borderRadius:'var(--radius-md)', color:'var(--color-text-primary)', outline:'none', direction:'ltr' }}
                />
                <span style={{ fontWeight:700, color:'var(--color-text-muted)', fontSize:20 }}>:</span>
                <input
                  type="number" min={0} max={20} placeholder="0"
                  value={scores[match.id]?.b ?? (match.scoreB !== undefined ? String(match.scoreB) : '')}
                  onChange={e => setScores(s => ({ ...s, [match.id]: { ...s[match.id], b: e.target.value } }))}
                  style={{ width:52, height:48, textAlign:'center', fontWeight:700, fontSize:20,
                    background:'rgba(0,200,81,0.08)', border:'2px solid var(--color-green-muted)',
                    borderRadius:'var(--radius-md)', color:'var(--color-text-primary)', outline:'none', direction:'ltr' }}
                />
                <Button size="sm" onClick={() => handleSaveScore(match.id)}
                  loading={saving===match.id} variant={saved===match.id?'ghost':'primary'}>
                  {saved===match.id ? '✅ נשמר' : '💾 שמור'}
                </Button>
              </div>
            </Card>
          ))}
          <Button fullWidth size="lg" variant="secondary" icon="🧮" onClick={() => alert('חישוב ניקוד הופעל לכל המשחקים שהסתיימו!')}>
            חשב ניקוד לכל המשחקים
          </Button>
        </div>
      )}
    </div>
  );
};
