import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CircleCheck, MapPin, MessageCircle, Quote, Star } from 'lucide-react';
import { BookmarkButton, Availability, Category, VerificationBadge } from '@/app/ui/cards';
import { Gallery, ListingFeedback } from '@/app/ui/detail-interactions';
import { FeatureIcon } from '@/app/ui/icons';
import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import { distanceFromCampus, distanceLabel, listingPhoto, ratingLabel, rupiah, whatsappLink } from '@/lib/listings';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const kos = await db.kosListing.findUnique({ where: { id }, select: { name: true } });
  return { title: kos?.name ?? 'Kos listing' };
}

function Map({ kos, campus }) {
  const exact = kos.latitude != null && kos.longitude != null;
  const lat = exact ? kos.latitude : campus.campusLat;
  const lng = exact ? kos.longitude : campus.campusLng;
  const offset = 0.004;
  const bbox = [lng - offset, lat - offset, lng + offset, lat + offset].join(',');
  const map = 'https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=' + bbox + '&marker=' + lat + ',' + lng;
  const link = exact ? 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lng + '#map=17/' + lat + '/' + lng
    : 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(kos.address + ', ' + campus.campusArea);
  return <section className="detail-section">
    <div className="detail-section-heading"><div><h2>Location</h2><p>{kos.address}</p></div><a href={link} target="_blank" rel="noreferrer">Open map <ArrowUpRight size={16} /></a></div>
    <iframe className="location-map" src={map} title={exact ? 'Map of ' + kos.name : 'Campus reference map'} loading="lazy" referrerPolicy="no-referrer" />
    {!exact && <p className="map-caption">Campus reference pin · Ask the owner for the exact location.</p>}
  </section>;
}

export default async function KosPage({ params }) {
  const { id } = await params;
  const [kos, campus, user] = await Promise.all([
    db.kosListing.findUnique({ where: { id }, include: { reviews: { orderBy: { createdAt: 'desc' } } } }),
    getCampus(), currentUser(),
  ]);
  if (!kos) notFound();
  const saved = user && await db.bookmark.findUnique({ where: { userId_kosId: { userId: user.id, kosId: id } } });
  const distance = distanceFromCampus(kos, campus);
  const photos = kos.images.map((_, index) => listingPhoto(kos, index));
  const rating = ratingLabel(kos.reviews);
  const whatsapp = whatsappLink(kos);
  return <main className="shell detail-page">
    <Link className="back-link" href="/"><ArrowLeft size={17} /> Explore kos</Link>
    <div className="detail-heading">
      <div><div className="detail-badges"><Category value={kos.genderType} /><Availability rooms={kos.availableRooms} /></div>
        <h1>{kos.name}</h1>
        <div className="detail-meta"><span><MapPin size={17} />{kos.address}</span>
          {distance != null && <span>{distanceLabel(distance)} from {campus.campusShortName}</span>}
          {rating && <a className="rating" href="#reviews"><Star size={16} fill="currentColor" />{rating} ({kos.reviews.length})</a>}
        </div>
      </div>
      <BookmarkButton id={id} loggedIn={Boolean(user)} initialSaved={Boolean(saved)} labeled />
    </div>
    <Gallery photos={photos} name={kos.name} />
    <div className="detail-columns">
      <div className="detail-main">
        <section className="detail-section"><h2>About this kos</h2><p className="description">{kos.description}</p></section>
        <section className="detail-section">
          <h2>Facilities & house rules</h2>
          <div className="feature-columns">
            {[['Facilities', kos.utilities], ['House rules', kos.rules]].map(([title, tags]) => <div key={title}>
              <h3>{title}</h3>
              {tags.length ? <ul className="full-features">{tags.map((tag) => <li key={tag}><span><FeatureIcon tag={tag} size={18} /></span>{tag}<CircleCheck size={16} /></li>)}</ul>
                : <p className="muted">Ask the owner for details.</p>}
            </div>)}
          </div>
        </section>
        <section className="detail-section" id="reviews">
          <div className="detail-section-heading"><div><h2>Verified Resident Reviews</h2>{rating && <p><span className="rating"><Star size={15} fill="currentColor" />{rating}</span> from {kos.reviews.length} {kos.reviews.length === 1 ? 'resident' : 'residents'}</p>}</div></div>
          {kos.reviews.length ? <div className="reviews-grid">
            {kos.reviews.map((review) => <article className="resident-review" key={review.id}>
              <div className="resident-top"><span className="section-icon"><Quote size={19} /></span><span className="resident-verification"><CircleCheck size={14} /> Verified Resident Quote</span></div>
              <blockquote>{review.comment}</blockquote>
              <div className="review-stars" aria-label={review.rating + ' out of 5 stars'}>{Array.from({ length: 5 }, (_, index) => <Star size={14} key={index} fill={index < review.rating ? 'currentColor' : 'none'} />)}</div>
              <strong>{review.residentName}</strong><span>{review.residentInfo}</span>
            </article>)}
          </div> : <p>No verified reviews yet.</p>}
        </section>
        <Map kos={kos} campus={campus} />
        <ListingFeedback id={id} />
      </div>
      <aside className="contact-column">
        <div className="contact-card">
          <span className="muted">Monthly rent</span>
          <p className="contact-price"><strong>{rupiah(kos.priceMonthly)}</strong> / bulan</p>
          {kos.priceYearly && <p>{rupiah(kos.priceYearly)} / tahun</p>}
          <VerificationBadge date={kos.lastVerifiedAt} threshold={campus.staleThresholdDays} />
          <a className="button lime desktop-chat" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} /> Chat Owner via WhatsApp <ArrowUpRight size={16} /></a>
        </div>
      </aside>
    </div>
    <div className="mobile-chat">
      <div><strong>{rupiah(kos.priceMonthly)}</strong><small> / bulan</small></div>
      <a className="button lime" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} /> <span>Chat Owner via WhatsApp</span></a>
    </div>
  </main>;
}
