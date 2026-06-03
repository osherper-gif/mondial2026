import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Countdown } from '../components/Countdown';
import { Badge } from '../components/Badge';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';
import { useApp } from '../app/AppContext';
import { routePaths } from '../routes/routePaths';

const OPENING_MATCH_DATE = new Date(WORLD_CUP_2026_MATCHES[0].kickoffAt || WORLD_CUP_2026_MATCHES[0].dateTime);

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useApp();
  const [loading, setLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const didLogin = await login();
    if (didLogin) {
      navigate(routePaths.groups);
    }
    setLoading(false);
  };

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
          <span style={{ fontSize: 72, display: 'block', marginBottom: 'var(--space-2)' }}>ג½</span>
          <h1 style={{
            fontSize: 'var(--font-size-4xl)',
            fontWeight: 800,
            background: 'var(--gradient-green)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-1px',
            lineHeight: 1.1,
            marginBottom: 'var(--space-2)',
          }}>׳׳•׳ ׳“׳™׳׳ 2026</h1>
          <div style={{ display:'flex', gap:'var(--space-2)', justifyContent:'center', flexWrap:'wrap', marginBottom:'var(--space-4)' }}>
            <Badge variant="success">נ‡÷נ‡¸ ׳׳¨׳”"׳‘</Badge>
            <Badge variant="success">נ‡¨נ‡¦ ׳§׳ ׳“׳”</Badge>
            <Badge variant="success">נ‡²נ‡½ ׳׳§׳¡׳™׳§׳•</Badge>
          </div>
          <p style={{
            fontSize: 'var(--font-size-lg)',
            color: 'var(--color-text-secondary)',
            fontWeight: 500,
            lineHeight: 1.5,
          }}>׳ ׳™׳—׳•׳©׳™׳. ׳›׳™׳£ ׳§׳‘׳•׳¦׳×׳™. ׳׳׳ ׳›׳¡׳£.</p>
        </div>

        {/* CTA */}
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)', maxWidth:320, margin:'0 auto var(--space-8)' }}>
          <Button size="lg" fullWidth onClick={handleLogin} loading={loading} icon="נ”‘">
            ׳›׳ ׳™׳¡׳” ׳¢׳ Google
          </Button>
        </div>

        {/* How it works */}
        <Card style={{ maxWidth: 400, margin: '0 auto var(--space-6)', textAlign: 'right' }}>
          <h3 style={{ color:'var(--color-green-primary)', fontWeight:700, marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
            נ¯ ׳׳™׳ ׳׳©׳×׳×׳₪׳™׳?
          </h3>
          {[
            { icon:'1ן¸גƒ£', text:'׳ ׳›׳ ׳¡׳™׳ ׳¢׳ ׳—׳©׳‘׳•׳ Google' },
            { icon:'2ן¸גƒ£', text:'׳׳¦׳˜׳¨׳₪׳™׳ ׳׳§׳‘׳•׳¦׳× ׳¡׳™׳’׳׳׳‘׳™׳˜' },
            { icon:'3ן¸גƒ£', text:'׳׳ ׳—׳©׳™׳ ׳×׳•׳¦׳׳•׳× ׳׳₪׳ ׳™ ׳”׳׳©׳—׳§׳™׳' },
            { icon:'4ן¸גƒ£', text:'׳ ׳›׳ ׳¡׳™׳ ׳׳׳–׳•׳¨ ׳”׳§׳‘׳•׳¦׳” ׳׳—׳¨׳™ ׳”׳”׳¦׳˜׳¨׳₪׳•׳×' },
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
          ג± ׳¢׳“ ׳׳©׳—׳§ ׳”׳₪׳×׳™׳—׳”
        </h2>
        <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)', marginBottom:'var(--space-4)' }}>
          ׳׳§׳¡׳™׳§׳• נ‡²נ‡½ ׳ ׳’׳“ ׳׳¨׳”"׳‘ נ‡÷נ‡¸ ג€” 11 ׳‘׳™׳•׳ ׳™ 2026
        </p>
        <Countdown targetDate={OPENING_MATCH_DATE} />
      </section>

      {/* Public match teaser */}
      <section style={{ padding: '0 var(--space-6) var(--space-8)' }}>
        <h2 style={{ color:'var(--color-text-secondary)', fontWeight:600, marginBottom:'var(--space-4)', fontSize:'var(--font-size-md)', textTransform:'uppercase', letterSpacing:1, textAlign:'center' }}>
          נ”¥ ׳׳©׳—׳§׳™׳ ׳׳׳×׳’׳¨׳™׳ ׳׳ ׳™׳—׳•׳©
        </h2>
        <Card style={{ maxWidth:400, margin:'0 auto' }}>
          {[
            '׳׳©׳—׳§ ׳₪׳×׳™׳—׳”: ׳׳§׳¡׳™׳§׳• ׳ ׳’׳“ ׳“׳¨׳•׳ ׳§׳•׳¨׳™׳׳”',
            '׳׳©׳—׳§ ׳¢׳ ׳₪׳•׳˜׳ ׳¦׳™׳׳ ׳׳”׳₪׳×׳¢׳”',
            '׳ ׳™׳—׳•׳© ׳”׳©׳‘׳•׳¢ ׳™׳™׳₪׳×׳— ׳‘׳§׳¨׳•׳‘',
          ].map((text, i) => (
            <div key={text} style={{
              display:'flex', alignItems:'center', gap:'var(--space-3)',
              padding:'var(--space-3) 0',
              borderBottom: i < 2 ? '1px solid var(--color-border)' : 'none',
            }}>
              <span style={{ fontSize:22 }}>{i === 0 ? 'ג½' : i === 1 ? 'ג¨' : 'ג³'}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, color:'var(--color-text-primary)' }}>
                  {text}
                </div>
              </div>
            </div>
          ))}
          <p style={{ textAlign:'center', color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)', marginTop:'var(--space-3)' }}>
            ׳׳–׳•׳¨ ׳”׳§׳‘׳•׳¦׳” ׳™׳•׳¦׳’ ׳׳׳—׳¨ ׳”׳×׳—׳‘׳¨׳•׳× ׳•׳”׳¦׳˜׳¨׳₪׳•׳× ׳׳§׳‘׳•׳¦׳”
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
          נ“ ׳×׳§׳ ׳•׳ ׳•׳×׳ ׳׳™ ׳©׳™׳׳•׳© {termsOpen ? 'ג–²' : 'ג–¼'}
        </button>
        {termsOpen && (
          <Card style={{ maxWidth:400, margin:'var(--space-4) auto 0', textAlign:'right' }}>
            <h4 style={{ color:'var(--color-green-primary)', marginBottom:'var(--space-3)', fontWeight:700 }}>׳×׳§׳ ׳•׳ ׳§׳¦׳¨</h4>
            {[
              'ג… ׳”׳׳₪׳׳™׳§׳¦׳™׳” ׳”׳™׳ ׳׳©׳ ׳›׳™׳£ ׳—׳‘׳¨׳×׳™ ׳‘׳׳‘׳“',
              'נ« ׳׳™׳ ׳”׳™׳׳•׳¨׳™׳ ׳‘׳›׳¡׳£ ׳•׳׳™׳ ׳₪׳¨׳¡׳™׳ ׳›׳¡׳₪׳™׳™׳',
              'נ« ׳׳™׳ ׳¢׳¡׳§׳׳•׳× ׳₪׳™׳ ׳ ׳¡׳™׳•׳× ׳׳›׳ ׳¡׳•׳’',
              'ג… ׳ ׳™׳—׳•׳©׳™׳ ׳”׳ ׳—׳•׳₪׳©׳™׳™׳ ׳׳—׳׳•׳˜׳™׳',
              'ג… ׳”׳”׳©׳×׳×׳₪׳•׳× ׳”׳™׳ ׳—׳‘׳¨׳×׳™׳× ׳‘׳׳‘׳“ ׳•׳׳׳ ׳×׳׳•׳¨׳”',
              'ג… ׳”׳׳©׳×׳×׳₪׳™׳ ׳”׳¡׳›׳™׳׳• ׳׳×׳ ׳׳™ ׳”׳©׳™׳׳•׳©',
            ].map(t => (
              <p key={t} style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)', marginBottom:'var(--space-2)' }}>{t}</p>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
};

