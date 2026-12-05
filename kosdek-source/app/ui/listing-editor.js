import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, ImagePlus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { deleteListing, deleteReview, saveListing, saveReview, verifyListing } from '@/app/actions/admin';
import { ActionForm, ConfirmAction, SubmitButton } from '@/app/ui/form';
import { VerificationBadge } from '@/app/ui/cards';
import { FeatureIcon } from '@/app/ui/icons';
import { listingPhoto, types } from '@/lib/listings';

function Field({ name, value, type = 'text', required = false, ...rest }) {
  return <label>{name}<input name={name} type={type} defaultValue={value ?? ''} required={required} {...rest} /></label>;
}

function Tags({ title, name, available, selected }) {
  const tags = [...new Set([...available, ...selected])];
  return <fieldset className="editor-tags"><legend>{title}</legend>
    <div className="check-filters">{tags.map((tag) => <label key={tag}><input type="checkbox" name={name} value={tag} defaultChecked={selected.includes(tag)} /><FeatureIcon tag={tag} />{tag}</label>)}</div>
  </fieldset>;
}

function ReviewForm({ kosId, review }) {
  const [major = '', stay = ''] = review?.residentInfo.split(' • ') ?? [];
  return <ActionForm action={saveReview.bind(null, kosId, review?.id ?? null)} reset={!review}>
    <div className="form-columns"><Field name="Resident name" value={review?.residentName} required maxLength={80} /><Field name="Major and batch" value={major} required placeholder="Informatics ’24" maxLength={80} /></div>
    <div className="form-columns"><Field name="Stay duration" value={stay} required placeholder="8 months" maxLength={60} />
      <label>Rating<select name="Rating" defaultValue={review?.rating ?? 5}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select></label></div>
    <label>Quote<textarea name="Quote" defaultValue={review?.comment ?? ''} required maxLength={1200} /></label>
    <SubmitButton>{review ? 'Save review' : 'Add verified review'}</SubmitButton>
  </ActionForm>;
}

export default function ListingEditor({ listing, campus, saved }) {
  const id = listing?.id ?? null;
  return <>
    <Link className="back-link" href="/admin"><ArrowLeft size={17} /> All listings</Link>
    <div className="panel-heading editor-heading"><div><h2>{listing?.name ?? 'Add a kos listing'}</h2><p>{listing ? 'Update the public listing and curate resident reviews.' : 'Enter the details students need to compare this kos.'}</p></div>
      {id && <Link className="button outline" href={'/kos/' + id}>View listing <ArrowUpRight size={16} /></Link>}</div>
    {saved && <p className="form-notice" role="status">Listing saved.</p>}
    <div className="editor-layout">
      <section className="dashboard-panel padded">
        <h2>Listing details</h2>
        <ActionForm action={saveListing.bind(null, id)}>
          <Field name="Kos name" value={listing?.name} required maxLength={100} />
          <Field name="Address" value={listing?.address} required maxLength={250} />
          <label>Description<textarea name="Description" defaultValue={listing?.description ?? ''} required maxLength={3000} /></label>
          <div className="form-columns">
            <label>Category<select name="Category" defaultValue={listing?.genderType ?? 'CAMPUR'}>{Object.entries(types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <Field name="Available rooms" value={listing?.availableRooms ?? 0} required type="number" min="0" max="10000" />
          </div>
          <div className="form-columns"><Field name="Monthly rent" value={listing?.priceMonthly} required type="number" min="1" max="1000000000" placeholder="IDR" /><Field name="Yearly rent" value={listing?.priceYearly} type="number" min="1" max="1000000000" placeholder="IDR · optional" /></div>
          <Field name="Owner WhatsApp" value={listing?.ownerWhatsapp} required type="tel" placeholder="+62…" maxLength={30} />
          <div><h3>Campus distance</h3><p className="muted">Enter a distance in meters, or enter coordinates to calculate it from campus and place a pin on the map.</p></div>
          <Field name="Distance in meters" value={listing?.distanceMeters} type="number" min="0" max="1000000" />
          <div className="form-columns"><Field name="Latitude" value={listing?.latitude} type="number" min="-90" max="90" step="any" /><Field name="Longitude" value={listing?.longitude} type="number" min="-180" max="180" step="any" /></div>
          <Tags title="Facilities" name="utilities" available={campus.utilityTags} selected={listing?.utilities ?? []} />
          <Tags title="House rules" name="rules" available={campus.ruleTags} selected={listing?.rules ?? []} />
          <section className="photo-editor">
            <h3><ImagePlus size={18} /> Listing photos</h3>
            {listing?.images.length > 0 && <>
              <div className="photo-editor-grid">{listing.images.map((_, index) => <div key={index}><img src={listingPhoto(listing, index)} alt={'Listing photo ' + (index + 1)} /><label><input type="checkbox" name="removePhoto" value={index} /> Remove photo {index + 1}</label></div>)}</div>
              <label>Cover photo<select name="Cover photo" defaultValue="0">{listing.images.map((_, index) => <option value={index} key={index}>Photo {index + 1}</option>)}</select></label>
            </>}
            <label>Add photos<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple /></label>
            <p>JPEG, PNG, or WebP. Up to 8 photos, 2 MB each.</p>
          </section>
          <SubmitButton variant="lime"><Save size={17} /> Save listing</SubmitButton>
        </ActionForm>
      </section>
      {id && <aside className="editor-aside">
        <section className="dashboard-panel padded">
          <h2>Verification</h2>
          <VerificationBadge date={listing.lastVerifiedAt?.toISOString()} threshold={campus.staleThresholdDays} />
          <form action={verifyListing.bind(null, id)}><SubmitButton><ShieldCheck size={17} /> Mark as Verified Today</SubmitButton></form>
        </section>
        <section className="dashboard-panel padded">
          <h2>Verified resident reviews</h2>
          {listing.reviews.map((review) => <details key={review.id} className="review-editor">
            <summary>{review.residentName} · {review.rating}/5</summary>
            <ReviewForm kosId={id} review={review} />
            <ConfirmAction action={deleteReview.bind(null, id, review.id)} button={<><Trash2 size={16} /> Delete review</>} title="Delete this review?" description="The quote will be removed from the public listing." danger />
          </details>)}
          <details open={!listing.reviews.length} className="review-editor"><summary>Add a verified review</summary><ReviewForm kosId={id} /></details>
        </section>
        <section className="dashboard-panel padded">
          <h2>Delete listing</h2>
          <ConfirmAction action={deleteListing.bind(null, id)} button={<><Trash2 size={16} /> Delete kos</>} title={'Delete ' + listing.name + '?'} description="This permanently removes the listing, its reviews, bookmarks, and pending feedback." danger />
        </section>
      </aside>}
    </div>
  </>;
}
