import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { routePaths } from '../routes/routePaths';

const SCORING = [
  { icon:'🏆', points:5,  bonus:false, title:'מנצחת נכונה',         desc:'ניחשת נכון מי ינצח (כולל תיקו)', example:'ניחשת 2:0 ויצא 3:1 — צרפת ניצחה בשניהם' },
  { icon:'🤝', points:5,  bonus:false, title:'תיקו נכון',           desc:'ניחשת תיקו וכן יצא תיקו', example:'ניחשת 1:1, יצא 0:0 — שניהם תיקו' },
  { icon:'📏', points:5,  bonus:true,  title:'הפרש שערים נכון',     desc:'בנוסף לניצחון — ניחשת את הפרש השערים הנכון', example:'ניחשת 2:0, יצא 3:1 — שניהם פרש 2' },
  { icon:'🎯', points:10, bonus:true,  title:'תוצאה מדויקת',        desc:'ניחשת את הסקור המדויק לחלוטין', example:'ניחשת 2:1 ויצא 2:1 — בום!' },
  { icon:'📈', points:10, bonus:true,  title:'קידום שלב נכון',       desc:'ניחשת נכון מי עובר שלב (שמינית גמר ומעלה)', example:'ניחשת שברזיל עוברת — ועברה' },
];

const STAGE_BONUS = [
  { stage:'שמינית גמר', multiplier: 'x1', note:'ניקוד רגיל' },
  { stage:'רבע גמר',    multiplier: 'x1.5', note:'בונוס 50%' },
  { stage:'חצי גמר',   multiplier: 'x2',   note:'בונוס כפול' },
  { stage:'גמר',        multiplier: 'x3',   note:'בונוס שלישי' },
];

const FAQ = [
  { q:'אפשר לשנות ניחוש?',          a:'כן — כל עוד המשחק לא ננעל. לאחר נעילה לא ניתן לשנות.' },
  { q:'מתי המשחקים ננעלים?',        a:'ב-kickoff — שעת תחילת המשחק. ודא שהגשת לפני.' },
  { q:'מה קורה בהארכות?',           a:'ניחושים מתייחסים לתוצאת 90 דקות בלבד (לא כולל הארכות).' },
  { q:'האם יש פרסים כספיים?',       a:'לא. זו אפליקציה חברתית לכיף בלבד, ללא שום הימור בכסף.' },
  { q:'איך מצטרפים לקבוצה חדשה?',  a:'פנו לאדמין הקבוצה לקבלת הזמנה.' },
];

export const RulesPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number|null>(null);

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight:800, fontSize:'var(--font-size-2xl)', marginBottom:4 }}>חוקים ושיטת ניקוד 📋</h1>
      <p style={{ color:'var(--color-text-muted)', marginBottom:'var(--space-6)', fontSize:'var(--font-size-sm)' }}>
        ניחושים חברתיים ללא כסף — כיף טהור
      </p>

      {/* Scoring */}
      <Card style={{ marginBottom:'var(--space-6)' }}>
        <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
          💰 שיטת הניקוד
        </h2>
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
          {SCORING.map(({ icon, points, bonus, title, desc, example }) => (
            <div key={title} style={{ display:'flex', gap:'var(--space-3)', padding:'var(--space-3)',
              background:'rgba(0,200,81,0.05)', borderRadius:'var(--radius-md)',
              border:'1px solid var(--color-border)' }}>
              <span style={{ fontSize:28, flexShrink:0 }}>{icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', flexWrap:'wrap', marginBottom:4 }}>
                  <span style={{ fontWeight:700, color:'var(--color-text-primary)' }}>{title}</span>
                  <Badge variant={bonus ? 'warning' : 'success'}>
                    {bonus ? `+${points} בונוס` : `${points} נקודות`}
                  </Badge>
                </div>
                <p style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)', marginBottom:4 }}>{desc}</p>
                <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-xs)' }}>
                  💡 {example}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Stage multipliers */}
      <Card style={{ marginBottom:'var(--space-6)' }}>
        <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
          📈 מכפילי שלב
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-3)' }}>
          {STAGE_BONUS.map(({ stage, multiplier, note }) => (
            <div key={stage} style={{ textAlign:'center', padding:'var(--space-3)',
              background:'rgba(0,200,81,0.06)', borderRadius:'var(--radius-md)', border:'1px solid var(--color-border)' }}>
              <div style={{ fontWeight:800, fontSize:'var(--font-size-2xl)',
                background:'var(--gradient-green)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                {multiplier}
              </div>
              <div style={{ fontWeight:600, color:'var(--color-text-primary)', marginTop:2 }}>{stage}</div>
              <div style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)' }}>{note}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Example calc */}
      <Card style={{ marginBottom:'var(--space-6)' }}>
        <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
          🧮 דוגמה לחישוב
        </h2>
        <p style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)', marginBottom:'var(--space-3)' }}>
          ניחשת ספרד 2:1 גרמניה בגמר, ויצא 2:1 ספרד:
        </p>
        {[
          { label:'מנצחת נכונה (ספרד)',   pts:5  },
          { label:'הפרש שערים נכון (+1)', pts:5  },
          { label:'תוצאה מדויקת (2:1)',   pts:10 },
          { label:'מכפיל גמר (x3)',       pts:null, multiplier:true },
        ].map(({ label, pts, multiplier }) => (
          <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'var(--space-2) 0',
            borderBottom:'1px solid var(--color-border)' }}>
            <span style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)' }}>{label}</span>
            <span style={{ fontWeight:700, color: multiplier ? 'var(--color-warning)' : 'var(--color-green-primary)' }}>
              {multiplier ? 'x3' : `+${pts}`}
            </span>
          </div>
        ))}
        <div style={{ display:'flex', justifyContent:'space-between', padding:'var(--space-3) 0 0',
          borderTop:'2px solid var(--color-green-primary)', marginTop:'var(--space-2)' }}>
          <span style={{ fontWeight:700, color:'var(--color-text-primary)' }}>סה"כ</span>
          <span style={{ fontWeight:800, fontSize:'var(--font-size-xl)',
            background:'var(--gradient-green)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            60 נקודות!
          </span>
        </div>
      </Card>

      {/* FAQ */}
      <Card>
        <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-4)', fontSize:'var(--font-size-lg)' }}>
          ❓ שאלות נפוצות
        </h2>
        {FAQ.map(({ q, a }, i) => (
          <div key={i} style={{ borderBottom: i < FAQ.length-1 ? '1px solid var(--color-border)' : 'none' }}>
            <button onClick={() => setOpenFaq(openFaq===i ? null : i)} style={{
              width:'100%', display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'var(--space-3) 0', background:'none', color:'var(--color-text-primary)',
              fontWeight:600, fontSize:'var(--font-size-sm)', cursor:'pointer', textAlign:'right',
            }}>
              <span>{q}</span>
              <span style={{ color:'var(--color-green-primary)', flexShrink:0, marginRight:'var(--space-2)' }}>
                {openFaq===i ? '▲' : '▼'}
              </span>
            </button>
            {openFaq===i && (
              <p style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)',
                paddingBottom:'var(--space-3)', lineHeight:1.6 }}>{a}</p>
            )}
          </div>
        ))}
      </Card>

      <Card style={{ marginTop:'var(--space-6)' }}>
        <h2 style={{ fontWeight:700, color:'var(--color-green-primary)', marginBottom:'var(--space-3)', fontSize:'var(--font-size-lg)' }}>
          הבהרה ואחריות
        </h2>
        <p style={{ color:'var(--color-text-secondary)', fontSize:'var(--font-size-sm)', lineHeight:1.7, marginBottom:'var(--space-3)' }}>
          האפליקציה מיועדת לניחושים חברתיים בלבד, ללא כסף, ללא סליקה וללא פרסים כספיים. מידע המשחקים והדירוגים עשוי להשתנות ואינו מהווה מקור רשמי.
        </p>
        <Link to={routePaths.disclaimer} style={{ fontWeight:700 }}>
          לקריאת ההבהרה המלאה
        </Link>
      </Card>

      {/* No gambling disclaimer */}
      <div style={{ marginTop:'var(--space-6)', padding:'var(--space-4)',
        background:'rgba(255,68,68,0.08)', borderRadius:'var(--radius-lg)', border:'1px solid rgba(255,68,68,0.2)',
        textAlign:'center' }}>
        <p style={{ fontSize:'var(--font-size-xl)', marginBottom:'var(--space-2)' }}>🚫💰</p>
        <p style={{ fontWeight:700, color:'var(--color-error)', marginBottom:'var(--space-2)' }}>ללא הימורים בכסף</p>
        <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)' }}>
          האפליקציה לשימוש חברתי ולכיף בלבד. אין פרסים כספיים, אין עסקאות, אין סליקה.
        </p>
      </div>
    </div>
  );
};
