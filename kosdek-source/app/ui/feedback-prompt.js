'use client';

import { useEffect, useState, useTransition } from 'react';
import { MessageSquareHeart, ThumbsUp, X } from 'lucide-react';
import { submitSiteFeedback } from '@/app/actions/student';

let trackedVisit;

export default function FeedbackPrompt() {
  const [visit, setVisit] = useState(null);
  const [choice, setChoice] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    try {
      if (localStorage.getItem('kosdek-feedback-done')) return;
      if (trackedVisit == null) {
        trackedVisit = (Number(localStorage.getItem('kosdek-visits')) || 0) + 1;
        localStorage.setItem('kosdek-visits', String(trackedVisit));
      }
      if (trackedVisit !== 2 && trackedVisit !== 3) return;
      const timer = setTimeout(() => setVisit(trackedVisit), 1800);
      return () => clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, []);

  function close() {
    setVisit(null);
    try {
      localStorage.setItem('kosdek-feedback-done', '1');
    } catch {}
  }

  function send() {
    startTransition(async () => {
      try {
        const result = await submitSiteFeedback(choice, comment, visit);
        if (result.error) setError(result.error);
        else close();
      } catch {
        setError('Your response could not be saved. Try again.');
      }
    });
  }

  if (!visit) return null;

  return (
    <aside className="feedback-prompt" aria-label="Website feedback">
      <button className="icon-button dismiss" onClick={close} aria-label="Dismiss website feedback"><X size={19} /></button>
      <span className="section-icon"><MessageSquareHeart size={21} /></span>
      <h2>Did this website ever help you?</h2>
      <p>Let us know what you think!</p>
      <div className="feedback-options">
        <button className="button outline" aria-pressed={choice === true} onClick={() => setChoice(true)}><ThumbsUp size={16} /> Yes</button>
        <button className="button outline" aria-pressed={choice === false} onClick={() => setChoice(false)}>Not yet</button>
      </div>
      {choice !== null && <>
        <textarea aria-label="Optional comment" maxLength={280} placeholder="Tell us more (optional)" value={comment} onChange={(event) => setComment(event.target.value)} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button dark" onClick={send} disabled={pending}>{pending ? 'Sending…' : 'Send feedback'}</button>
      </>}
    </aside>
  );
}
