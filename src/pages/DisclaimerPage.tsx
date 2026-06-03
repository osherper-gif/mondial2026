import React from 'react';
import { Card } from '../components/Card';

const disclaimerItems = [
  'האפליקציה מיועדת לניחושים חברתיים בלבד.',
  'אין שימוש בכסף, אין סליקה ואין פרסים כספיים.',
  'אין התחייבות לזכייה, לתמורה או לכל טובת הנאה אחרת.',
  'המידע באתר, לרבות לוחות משחקים, סטטיסטיקות, דירוגים, תוצאות ומידע רקע, עשוי להשתנות ואינו מהווה מקור רשמי.',
  'במקרה של סתירה, המקורות הרשמיים של FIFA או מארגני הטורניר הם הקובעים.',
  'מפעיל האתר אינו אחראי לשגיאות, עיכובים, שינויי מועדים, תקלות טכניות, אובדן נתונים, אי זמינות שירות או החלטות משתמשים על בסיס המידע באתר.',
  'השימוש באתר הוא באחריות המשתמש.',
  'פרטי יצירת קשר: אושר פרץ, 054-4232490.',
];

export const DisclaimerPage: React.FC = () => (
  <div className="page-wrapper animate-fade-in">
    <Card>
      <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-3)' }}>
        הבהרה ואחריות
      </h1>
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        {disclaimerItems.map((item) => (
          <p key={item} style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.7 }}>
            {item}
          </p>
        ))}
      </div>
    </Card>
  </div>
);
