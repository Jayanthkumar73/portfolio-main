import React from 'react';
import { person } from '../data/profile';
import './footer.css';

export const Footer: React.FC = () => (
  <footer className="footer-bar">
    <div className="wrap footer-row">
      <p>© {new Date().getFullYear()} {person.fullName}</p>
      <a href="#top">Back to top</a>
    </div>
  </footer>
);
