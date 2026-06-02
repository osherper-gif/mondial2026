import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../app/AppContext';
import { isSuperAdminEmail } from '../config/superAdmin';
import { MOCK_CURRENT_USER } from '../mock/data';
import type { GroupMembership } from '../domain/group';
import type { UserProfile } from '../domain/user';
import { DEFAULT_SIGMABIT_GROUP, groupService } from '../services/groupService';
import { userService } from '../services/userService';

export const ProfileSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useApp();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    terms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const displayUser = currentUser ?? MOCK_CURRENT_USER;

  const validate = () => {
    const e: Record<string,string> = {};
    if (!form.firstName.trim()) e.firstName = 'שם פרטי הוא שדה חובה';
    if (!form.lastName.trim())  e.lastName  = 'שם משפחה הוא שדה חובה';
    if (!form.phone.trim())     e.phone     = 'מספר טלפון הוא שדה חובה';
    if (!form.terms)            e.terms     = 'יש לאשר את התקנון';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);

    const userForProfile = currentUser ?? MOCK_CURRENT_USER;
    const uid = userForProfile.uid ?? userForProfile.id;

    if (!uid) {
      setErrors({ form: 'Cannot save profile without an authenticated user.' });
      setLoading(false);
      return;
    }

    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid,
      googleEmail: userForProfile.email,
      googleDisplayName: `${userForProfile.firstName} ${userForProfile.lastName}`.trim(),
      googlePhotoUrl: userForProfile.photoURL ?? '',
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: String(form.phone).trim(),
      role: isSuperAdminEmail(userForProfile.email) ? 'SUPER_ADMIN' : 'USER',
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
      termsAcceptedAt: now,
    };

    const membership: GroupMembership = {
      id: `${DEFAULT_SIGMABIT_GROUP.id}_${uid}`,
      groupId: DEFAULT_SIGMABIT_GROUP.id,
      userId: uid,
      role: 'USER',
      status: 'ACTIVE',
      joinedAt: now,
      approvedBy: 'system',
    };

    try {
      await groupService.ensureDefaultSigmabitGroup();
      await userService.createOrUpdateUserProfile(profile);
      await groupService.createOrUpdateMembership(membership);
      setCurrentUser({
        ...userForProfile,
        id: uid,
        uid,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        email: profile.googleEmail,
        photoURL: profile.googlePhotoUrl || undefined,
        role: isSuperAdminEmail(profile.googleEmail) ? 'super_admin' : 'user',
        groupId: DEFAULT_SIGMABIT_GROUP.id,
        approved: true,
      });
      setSuccess(true);
      await new Promise(r => setTimeout(r, 800));
      navigate('/home');
    } catch {
      setErrors({ form: 'Profile save failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type='text', placeholder='') => (
    <div style={{ marginBottom: 'var(--space-4)' }}>
      <label style={{ display:'block', marginBottom:'var(--space-2)', fontWeight:600, fontSize:'var(--font-size-sm)', color:'var(--color-text-secondary)' }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={form[key] as string}
        onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: '' })); }}
        style={{
          width:'100%',
          padding:'12px 16px',
          background: errors[key] ? 'rgba(255,68,68,0.08)' : 'rgba(0,200,81,0.06)',
          border: `1.5px solid ${errors[key] ? 'var(--color-error)' : 'var(--color-border)'}`,
          borderRadius:'var(--radius-md)',
          color:'var(--color-text-primary)',
          fontSize:'var(--font-size-md)',
          outline:'none',
          transition:'border-color var(--transition-fast)',
          direction:'rtl',
        }}
        onFocus={e => { if (!errors[key]) e.target.style.borderColor='var(--color-green-primary)'; }}
        onBlur={e => { if (!errors[key]) e.target.style.borderColor='var(--color-border)'; }}
      />
      {errors[key] && <p style={{ color:'var(--color-error)', fontSize:'var(--font-size-xs)', marginTop:4 }}>⚠ {errors[key]}</p>}
    </div>
  );

  return (
    <div style={{
      minHeight:'100vh',
      background:'var(--gradient-hero)',
      direction:'rtl',
      padding:'var(--space-6)',
      display:'flex',
      flexDirection:'column',
      alignItems:'center',
      justifyContent:'center',
    }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:'var(--space-6)' }}>
          <span style={{ fontSize:48, display:'block', marginBottom:'var(--space-2)' }}>👤</span>
          <h1 style={{ fontWeight:800, fontSize:'var(--font-size-2xl)', marginBottom:'var(--space-2)', color:'var(--color-text-primary)' }}>
            השלם את הפרופיל
          </h1>
          <p style={{ color:'var(--color-text-muted)', fontSize:'var(--font-size-sm)' }}>נדרש פעם אחת בלבד</p>
        </div>

        {/* Read-only Google fields */}
        <Card style={{ marginBottom:'var(--space-4)' }}>
          <p style={{ fontSize:'var(--font-size-xs)', color:'var(--color-text-muted)', marginBottom:'var(--space-3)', textTransform:'uppercase', letterSpacing:1 }}>
            מידע מגוגל (קריאה בלבד)
          </p>
          <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
            <img
              src={displayUser.photoURL}
              alt=""
              style={{ width:48, height:48, borderRadius:'50%', border:'2px solid var(--color-green-primary)' }}
            />
            <div>
              <p style={{ fontWeight:600, color:'var(--color-text-primary)' }}>{displayUser.email}</p>
              <Badge>✓ מאומת</Badge>
            </div>
          </div>
        </Card>

        {success ? (
          <Card glow style={{ textAlign:'center', padding:'var(--space-8)' }}>
            <span style={{ fontSize:64 }}>✅</span>
            <h2 style={{ color:'var(--color-green-primary)', marginTop:'var(--space-4)' }}>הפרופיל נשמר!</h2>
            <p style={{ color:'var(--color-text-muted)' }}>מעבר לעמוד הבית...</p>
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleSubmit}>
              {errors.form && <p style={{ color:'var(--color-error)', fontSize:'var(--font-size-xs)', marginBottom:'var(--space-3)' }}>⚠ {errors.form}</p>}
              {field('firstName', 'שם פרטי *', 'text', 'ישראל')}
              {field('lastName',  'שם משפחה *', 'text', 'ישראלי')}
              {field('phone',     'מספר פלאפון *', 'tel', '05X-XXXXXXX')}

              {/* Terms */}
              <div style={{ marginBottom:'var(--space-6)' }}>
                <label style={{ display:'flex', alignItems:'flex-start', gap:'var(--space-3)', cursor:'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.terms}
                    onChange={e => { setForm(f => ({ ...f, terms: e.target.checked })); setErrors(er => ({ ...er, terms: '' })); }}
                    style={{ width:20, height:20, marginTop:2, accentColor:'var(--color-green-primary)', flexShrink:0 }}
                  />
                  <span style={{ fontSize:'var(--font-size-sm)', color:'var(--color-text-secondary)', lineHeight:1.5 }}>
                    קראתי ואני מאשר/ת את{' '}
                    <span style={{ color:'var(--color-green-primary)', textDecoration:'underline' }}>תנאי השימוש</span>
                    {' '}ומאשר/ת כי זו אפליקציית ניחושים ללא הימורים כספיים
                  </span>
                </label>
                {errors.terms && <p style={{ color:'var(--color-error)', fontSize:'var(--font-size-xs)', marginTop:4 }}>⚠ {errors.terms}</p>}
              </div>

              <Button type="submit" fullWidth size="lg" loading={loading}>
                שמור והמשך ⚽
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
};

function Badge({ children }: { children: React.ReactNode }) {
  return <span style={{ display:'inline-flex', alignItems:'center', padding:'2px 8px', borderRadius:999, fontSize:11, fontWeight:600, background:'rgba(0,200,81,0.15)', color:'var(--color-success)' }}>{children}</span>;
}
