import { profile } from '../data/profile.js';

export default function Footer() {
  return (
    <footer className="wrap footer">
      <span>
        {profile.domain} <span className="footer-sep">/</span> {profile.location}
      </span>
      <a href="#top">Back to top</a>
    </footer>
  );
}
