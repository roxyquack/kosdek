'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { BedDouble, CircleAlert, Heart, House, MapPin, ShieldCheck, Star } from 'lucide-react';
import { setBookmark } from '@/app/actions/student';
import { distanceLabel, rupiah, types, verification } from '@/lib/listings';
import { FeatureIcon, features } from '@/app/ui/icons';

export function BookmarkButton({ id, loggedIn, initialSaved = false, labeled = false, onChange }) {
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const label = saved ? 'Remove from saved kos' : 'Save kos';
  const className = (labeled ? 'button outline' : 'icon-button card-save') + (saved ? ' is-saved' : '');
  if (!loggedIn) return <Link className={className} href={'/login?next=/kos/' + id} aria-label="Log in to save kos"><Heart size={19} />{labeled && 'Save kos'}</Link>;
  return <>
    <button type="button" className={className} aria-label={label} aria-pressed={saved} disabled={pending} onClick={() => {
      setError('');
      startTransition(async () => {
        try {
          const result = await setBookmark(id, !saved);
          if (result.error) setError(result.error);
          else {
            setSaved(!saved);
            onChange?.(id, !saved);
          }
        } catch {
          setError('Could not update saved kos.');
        }
      });
    }}>
      <Heart size={19} fill={saved ? 'currentColor' : 'none'} />{labeled && (saved ? 'Saved' : 'Save kos')}
    </button>
    {error && <span className="bookmark-error" role="alert">{error}</span>}
  </>;
}

export function VerificationBadge({ date, threshold }) {
  const status = verification(date, threshold);
  const Icon = status.tone === 'stale' ? CircleAlert : ShieldCheck;
  return <span className={'verification ' + status.tone}><Icon size={14} aria-hidden />{status.text}</span>;
}

export function Category({ value }) {
  return <span className={'category ' + value.toLowerCase()}>{types[value]}</span>;
}

export function Availability({ rooms }) {
  return <span className={'availability ' + (rooms ? 'open' : 'full')}><span />{rooms === 1 ? '1 room left' : rooms ? rooms + ' rooms left' : 'Full'}</span>;
}

export function ListingCard({ listing, threshold, loggedIn, saved, onSaved }) {
  const href = '/kos/' + listing.id;
  return (
    <article className="listing-card">
      <div className="card-media">
        <Link href={href} aria-label={'View ' + listing.name}>
          {listing.photo ? <img src={listing.photo} alt={'Room at ' + listing.name} loading="lazy" /> : <div className="photo-placeholder"><House size={37} /></div>}
        </Link>
        <Availability rooms={listing.availableRooms} />
        <BookmarkButton id={listing.id} loggedIn={loggedIn} initialSaved={saved} onChange={onSaved} />
      </div>
      <div className="card-body">
        <div className="card-meta">
          <Category value={listing.genderType} />
          <span className="distance"><MapPin size={14} />{distanceLabel(listing.distance)}{listing.distance != null && ' from campus'}</span>
        </div>
        <div className="card-title"><h3><Link href={href}>{listing.name}</Link></h3>
          {listing.rating && <span className="rating" aria-label={listing.rating + ' out of 5 stars'}><Star size={15} fill="currentColor" />{listing.rating}</span>}
        </div>
        <p className="card-address" title={listing.address}>{listing.address}</p>
        <p className="card-price"><strong>{rupiah(listing.priceMonthly)}</strong><span> / bulan</span></p>
        <div className="card-utilities" aria-label="Facilities">
          {listing.utilities.slice(0, 4).map((tag) => <span key={tag} title={tag}><FeatureIcon tag={tag} size={15} />{features[tag]?.short ?? tag}</span>)}
          {!listing.utilities.length && <span><BedDouble size={15} /> Room rental</span>}
        </div>
      </div>
      <div className="card-status"><VerificationBadge date={listing.lastVerifiedAt} threshold={threshold} /></div>
    </article>
  );
}
