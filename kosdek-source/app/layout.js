import './globals.css';
import Link from 'next/link';
import { currentUser, demoEnabled } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import Header from '@/app/ui/header';
import { BrandMark } from '@/app/ui/icons';
import FeedbackPrompt from '@/app/ui/feedback-prompt';

export const metadata = {
  title: { default: 'Kosdek — Find your next kos', template: '%s | Kosdek' },
  description: 'Find and compare student boarding houses near campus, with resident reviews and up-to-date room information.',
};

export default async function RootLayout({ children }) {
  const [user, campus] = await Promise.all([currentUser(), getCampus()]);
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <Header user={user} />
        <div className="site-body" id="main">{children}</div>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <Link className="brand" href="/"><BrandMark /><span>kosdek<span>.</span></span></Link>
            <span>Student housing near {campus.campusShortName}, {campus.campusArea}</span>
            {demoEnabled && <span className="demo-note">Demo listings and resident quotes</span>}
            <Link href="/saved">Saved kos</Link>
          </div>
        </footer>
        <FeedbackPrompt />
      </body>
    </html>
  );
}
