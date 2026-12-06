'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { ListingCard } from '@/app/ui/cards';

export default function SavedList({ listings, threshold }) {
  const [removed, setRemoved] = useState([]);
  const visible = listings.filter((item) => !removed.includes(item.id));
  if (!visible.length) return <div className="empty-state">
    <span className="section-icon"><Heart size={24} /></span>
    <h2>Your saved list is empty</h2><p>Tap the heart on a listing to keep it here.</p><Link className="button dark" href="/">Explore kos <ArrowRight size={16} /></Link>
  </div>;
  return <div className="listing-grid saved-grid">
    {visible.map((listing) => <ListingCard key={listing.id} listing={listing} threshold={threshold} loggedIn saved onSaved={(id, saved) => { if (!saved) setRemoved((items) => [...items, id]); }} />)}
  </div>;
}
