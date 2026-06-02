import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Countdown } from '../components/Countdown';
import { Badge } from '../components/Badge';
import { MOCK_LEADERBOARD, OPENING_MATCH_DATE } from '../mock/data';
import { useApp } from '../app/AppContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useApp();
  const [loading, setLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const didLogin = await login();
    if (didLogin) {
      navigate('/profile-setup');
    }
    setLoading(false);
  };

  const top3 = MOCK_LEADERBOARD.slice(0, 3);
  const rankColors = ['gold', 'silver', 'bronze'] as const;
  const rankEmojis = ['🥇','🥈','🥉'];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--gradient-hero)',
      direction: 'rtl',
      overflowX: 'hidden',
    }}>
      {/* Hero */}
      <section style={{
        padding: 'var(--space-12) var(--space-6) var(--space-8)',
        textAlign: 'center',
        position: 'relative',
      }}>
        {/* BG orbs */}
        <div style={{ position:'absolute', top:40, right:'10%', width:200, height:200,
          borderRadius:'50%', background:'radial-gradient(circle, rgba(57,255,20,0.08) 0%, transparent 70%)',
          pointerEvents:'none' }} />
        <div style={{ position:'absolute', top:80, left:'5%', width:160, height:160,
          borderRadius:'50%', background:'radial-gradient(circle, rgba(0,200,81,0.06) 0%, transparent 70%)',
          pointerEvents:'none' }} />

        <div style={{ marginBottom: 'var(--space-4)', animation: 'fadeIn 0.5s ease' }}>
          <span style={{ fontSize: 72, display: 'block', marginBottom: 'var(--space-2)' }}>⚽</span>
          <h1 style={{
            fontSize: 'var(--font-size-4xl)',
            fontWeight: 800,
            background: 'var(--gradient-green)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-1px',
            lineHeight: 1.1,
            marginBottom: 'var(--space-2)',
          }}>מונדיאל 2026</h1>
          <div style={{ display:'flex', gap:'var(--space-2)', justifyContent:'center', flexWrap:'wrap', marginBottom:'var(--space-4)' }}>
            <Badge variant="success">🇺🇸 ארה"ב</Badge>
            <Badge variant="success">🇨🇦 קנדה</Badge>
            <Badge variant="success">🇲🇽 מקסיקו</Badge>
          </div>
          <p style={{
            fontSize: 'var(--font-size-lg)',
            color: 'var(--color-text-secondary)',
            fontWeight: 500,
            lineHeight: 1.5,
          }}>ניחושים. דירוג. כיף קבוצתי. ללא כסף.</p>
        </div>

        {/* CTA */}
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)', maxWidth:320, margin:'0 auto var(--space-8)' }}>
          <Button size="lg" fullWidth onClick={handleLogin} loading={loading} icon="🔑">
            כניסה עם Google
          </Button>
          <Button size="md" variant="secondary" fullWidth onClick={handleLogin} loading={loading} icon="🏢">
            כניסה לקבוצת סיגמאביט
          </Button>
        </div>

        {/* How it works */}
        <Card style={{ maxWidth: 400, margin: '0 auto var(--space-6)', textAlign: 'right' }}>
          <h3 style={{ color:'var(--color-green-primary)', fontWeight:700, marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
            🎯 איך משתתפים?
          </h3>
          {[
            { icon:'1️⃣', text:'נכנסים עם חשבון Google' },
            { icon:'2️⃣', text:'מצטרפים לקבוצת סיגמאביט' },
            { icon:'3️⃣', text:'מנחשים תוצאות לפני המשחקים' },
            { icon:'4️⃣', text:'צוברים נקודות ומתחרים על הדירוג' },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display:'flex', gap:'var(--space-3)', alignItems:'center', marginBottom:'var(--space-3)' }}>
              <span style={{ fontSize:20 }}>{icon}</span>
              <span style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-md)' }}>{text}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* Countdown */}
      <section style={{ padding: '0 var(--space-6) var(--space-8)', textAlign:'center' }}>
        <h2 style={{ color:'var(--color-text-secondary)', fontWeight:600, marginBottom:'var(--space-4)', fontSize:'var(--font-size-md)', textTransform:'uppercase', letterSpacing:1 }}>
          ⏱ עד משחק הפתיחה
        </h2>
        <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)', marginBottom:'var(--space-4)' }}>
          מקסיקו 🇲🇽 נגד ארה"ב 🇺🇸 — 11 ביוני 2026
        </p>
        <Countdown targetDate={OPENING_MATCH_DATE} />
      </section>

      {/* Leaderboard preview */}
      <section style={{ padding: '0 var(--space-6) var(--space-8)' }}>
        <h2 style={{ color:'var(--color-text-secondary)', fontWeight:600, marginBottom:'var(--space-4)', fontSize:'var(--font-size-md)', textTransform:'uppercase', letterSpacing:1, textAlign:'center' }}>
          🏆 דירוג סיגמאביט
        </h2>
        <Card style={{ maxWidth:400, margin:'0 auto' }}>
          {top3.map((entry, i) => (
            <div key={entry.user.id} style={{
              display:'flex', alignItems:'center', gap:'var(--space-3)',
              padding:'var(--space-3) 0',
              borderBottom: i < 2 ? '1px solid var(--color-border)' : 'none',
            }}>
              <span style={{ fontSize:22 }}>{rankEmojis[i]}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, color:'var(--color-text-primary)' }}>
                  {entry.user.firstName} {entry.user.lastName}
                </div>
              </div>
              <Badge variant={rankColors[i]}>{entry.score} נק'</Badge>
            </div>
          ))}
          <p style={{ textAlign:'center', color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)', marginTop:'var(--space-3)' }}>
            היכנס לראות את הדירוג המלא
          </p>
        </Card>
      </section>

      {/* Terms */}
      <section style={{ padding: '0 var(--space-6) var(--space-10)', textAlign:'center' }}>
        <button
          onClick={() => setTermsOpen(!termsOpen)}
          style={{
            background:'none', color:'var(--color-text-muted)',
            fontSize:'var(--font-size-sm)', textDecoration:'underline', cursor:'pointer',
          }}>
          📜 תקנון ותנאי שימוש {termsOpen ? '▲' : '▼'}
        </button>
        {termsOpen && (
          <Card style={{ maxWidth:400, margin:'var(--space-4) auto 0', textAlign:'right' }}>
            <h4 style={{ color:'var(--color-green-primary)', marginBottom:'var(--space-3)', fontWeight:700 }}>תקנון קצר</h4>
            {[
              '✅ האפליקציה היא לשם כיף חברתי בלבד',
              '🚫 אין הימורים בכסף ואין פרסים כספיים',
              '🚫 אין עסקאות פיננסיות מכל סוג',
              '✅ ניחושים הם חופשיים לחלוטין',
              '✅ הדירוג הוא לכבוד ולא לרווח',
              '✅ המשתתפים הסכימו לתנאי השימוש',
            ].map(t => (
              <p key={t} style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)', marginBottom:'var(--space-2)' }}>{t}</p>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
};
