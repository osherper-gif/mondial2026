import React from 'react';
import { Link } from 'react-router-dom';
import { routePaths } from '../routes/routePaths';

export const AppFooter: React.FC = () => (
  <footer className="app-footer" aria-label="קרדיט וקישורים משפטיים">
    <div className="app-footer__inner">
      <span>פותח על ידי אושר פרץ · 054-4232490</span>
      <Link to={routePaths.disclaimer}>הבהרה ואחריות</Link>
    </div>
  </footer>
);
