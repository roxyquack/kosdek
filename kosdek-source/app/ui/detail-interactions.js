'use client';

import { useRef, useState, useTransition } from 'react';
import { ArrowLeft, ArrowRight, Flag, House, Images, ShieldCheck, X } from 'lucide-react';
import { submitListingFeedback } from '@/app/actions/student';

export function Gallery({ photos, name }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(0);
  if (!photos.length) return <div className="empty-gallery photo-placeholder"><House size={70} /></div>;
  function open(index) {
    setSelected(index);
    dialog.current?.showModal();
  }
  function move(direction) { setSelected((current) => (current + direction + photos.length) % photos.length); }
  return <>
    <div className={'gallery ' + (photos.length === 1 ? 'gallery-single' : '') + ' ' + (photos.length === 2 ? 'gallery-two' : '')}>
      {photos.slice(0, 3).map((photo, index) => <button type="button" key={photo + index} className={'gallery-photo gallery-photo-' + index} onClick={() => open(index)} aria-label={'Enlarge photo ' + (index + 1)}>
        <img src={photo} alt={name + ' photo ' + (index + 1)} />
      </button>)}
      {photos.length > 1 && <button className="button gallery-open" onClick={() => open(0)}><Images size={17} /> View {photos.length} photos</button>}
    </div>
    <dialog className="gallery-dialog" ref={dialog} aria-label={'Photos of ' + name} onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
    }}>
      <div className="gallery-dialog-top"><span>{name} · {selected + 1}/{photos.length}</span><button className="icon-button" aria-label="Close gallery" onClick={() => dialog.current?.close()}><X size={22} /></button></div>
      <img src={photos[selected]} alt={name + ' photo ' + (selected + 1)} />
      {photos.length > 1 && <div className="gallery-arrows"><button className="icon-button" onClick={() => move(-1)} aria-label="Previous photo"><ArrowLeft size={21} /></button><button className="icon-button" onClick={() => move(1)} aria-label="Next photo"><ArrowRight size={21} /></button></div>}
    </dialog>
  </>;
}

export function ListingFeedback({ id }) {
  const dialog = useRef(null);
  const [reason, setReason] = useState('Rooms are full');
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [reported, setReported] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(type) {
    setError('');
    startTransition(async () => {
      try {
        const report = type === 'REPORT_OUTDATED';
        const result = await submitListingFeedback(id, type, report ? reason + (details.trim() ? ' — ' + details.trim() : '') : null);
        if (result.error) return setError(result.error);
        if (report) {
          setReported(true);
          dialog.current?.close();
        } else setConfirmed(true);
        setMessage(report ? 'Report sent to the listing team.' : 'Confirmation sent to the listing team.');
      } catch { setError('Your feedback could not be sent. Try again.'); }
    });
  }

  return <section className="detail-section community">
    <span className="section-icon"><ShieldCheck size={21} /></span>
    <div>
      <h2>Is this listing up to date?</h2>
      <p>Tell the listing team what you found so they can check the details.</p>
      <div className="button-row">
        <button type="button" className="button outline" disabled={pending || confirmed} onClick={() => submit('CONFIRM_ACCURATE')}><ShieldCheck size={17} />{confirmed ? 'Confirmation sent' : 'Confirm Info is Accurate'}</button>
        <button type="button" className="button outline" disabled={pending || reported} onClick={() => { setError(''); dialog.current?.showModal(); }}><Flag size={16} />{reported ? 'Report sent' : 'Report Full / Outdated Info'}</button>
      </div>
      {message && <p role="status" className="form-notice">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
    <dialog ref={dialog} className="modal" aria-labelledby="report-title">
      <div className="modal-heading"><h2 id="report-title">Report outdated info</h2><button className="icon-button" onClick={() => { dialog.current?.close(); setError(''); }} aria-label="Close report"><X size={20} /></button></div>
      <form className="form-stack" onSubmit={(event) => { event.preventDefault(); submit('REPORT_OUTDATED'); }}>
        <label>Reason<select value={reason} onChange={(event) => setReason(event.target.value)}><option>Rooms are full</option><option>Price changed</option><option>Contact details changed</option><option>Other outdated information</option></select></label>
        <label>Details (optional)<textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={250} placeholder="What changed?" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button dark" disabled={pending}>{pending ? 'Sending…' : 'Send report'}</button>
      </form>
    </dialog>
  </section>;
}
