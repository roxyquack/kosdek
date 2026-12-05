'use client';

import { useMemo, useRef, useState } from 'react';
import { ArrowDownUp, ArrowRight, Check, ChevronDown, GraduationCap, House, ListFilter, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { types } from '@/lib/listings';
import { FeatureIcon } from '@/app/ui/icons';
import { ListingCard } from '@/app/ui/cards';

const defaults = { radius: '', min: '', max: '', category: '', available: true, facilities: [], rules: [] };
const radii = [['', 'Any distance'], ['500', 'Under 500 m'], ['1000', 'Under 1 km'], ['2000', 'Under 2 km']];

function Filters({ filters, change, reset, campus, prefix }) {
  return (
    <div className="filters-content">
      <div className="filters-heading"><h2><SlidersHorizontal size={18} /> Filters</h2><button type="button" className="text-button" onClick={reset}>Reset all</button></div>
      <div className="filter-section">
        <label className="availability-filter" htmlFor={prefix + '-available'}>
          <span><strong>Available rooms only</strong><small>Hide fully booked kos</small></span>
          <input type="checkbox" id={prefix + '-available'} className="toggle" checked={filters.available} onChange={(event) => change('available', event.target.checked)} />
        </label>
      </div>
      <fieldset className="filter-section">
        <legend>Distance from campus</legend>
        <div className="distance-filters">{radii.map(([value, label]) =>
          <button type="button" className="filter-chip" key={value} aria-pressed={filters.radius === value} onClick={() => change('radius', value)}>{label}</button>
        )}</div>
      </fieldset>
      <fieldset className="filter-section">
        <legend>Monthly rent</legend>
        <div className="price-filters">
          <label><span>Min</span><div><span>Rp</span><input type="text" inputMode="numeric" aria-label="Minimum monthly rent" placeholder="0" value={filters.min} onChange={(event) => change('min', event.target.value.replace(/\D/g, '').slice(0, 10))} /></div></label>
          <label><span>Max</span><div><span>Rp</span><input type="text" inputMode="numeric" aria-label="Maximum monthly rent" placeholder="Any" value={filters.max} onChange={(event) => change('max', event.target.value.replace(/\D/g, '').slice(0, 10))} /></div></label>
        </div>
      </fieldset>
      <fieldset className="filter-section">
        <legend>Kos category</legend>
        <div className="category-filters">{Object.entries(types).map(([value, label]) =>
          <button type="button" className="filter-chip" key={value} aria-pressed={filters.category === value} onClick={() => change('category', filters.category === value ? '' : value)}>{label}</button>
        )}</div>
      </fieldset>
      {[['Facilities', 'facilities', campus.utilityTags], ['House rules', 'rules', campus.ruleTags]].map(([title, key, tags]) => tags.length > 0 && (
        <fieldset className="filter-section" key={key}>
          <legend>{title}</legend>
          <div className="check-filters">
            {tags.map((tag) => (
              <label key={tag}>
                <input type="checkbox" checked={filters[key].includes(tag)} onChange={(event) => change(key, event.target.checked ? [...filters[key], tag] : filters[key].filter((item) => item !== tag))} />
                <FeatureIcon tag={tag} size={15} /> {tag}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export default function Discovery({ listings, campus, loggedIn, savedIds }) {
  const [filters, setFilters] = useState(defaults);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('nearest');
  const results = useRef(null);
  const drawer = useRef(null);
  const { radius, min, max, category, available, facilities, rules } = filters;
  const filterCount = Number(Boolean(radius)) + Number(Boolean(min || max)) + Number(Boolean(category)) + Number(!available) + facilities.length + rules.length;
  const matches = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = listings.filter((listing) => {
      const text = [listing.name, listing.address, types[listing.genderType], ...listing.utilities, ...listing.rules].join(' ').toLowerCase();
      return terms.every((term) => text.includes(term)) &&
        (!available || listing.availableRooms > 0) &&
        (!radius || (listing.distance != null && listing.distance < Number(radius))) &&
        (!min || listing.priceMonthly >= Number(min)) &&
        (!max || listing.priceMonthly <= Number(max)) &&
        (!category || listing.genderType === category) &&
        facilities.every((tag) => listing.utilities.includes(tag)) && rules.every((tag) => listing.rules.includes(tag));
    });
    if (sort === 'price') return filtered.sort((a, b) => a.priceMonthly - b.priceMonthly);
    if (sort === 'verified') return filtered.sort((a, b) => (Date.parse(b.lastVerifiedAt) || 0) - (Date.parse(a.lastVerifiedAt) || 0));
    return filtered.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [listings, query, radius, min, max, category, available, facilities, rules, sort]);

  function reset() { setFilters(defaults); }
  function change(name, value) { setFilters((current) => ({ ...current, [name]: value })); }
  const filterProps = { filters, change, reset, campus };

  return (
    <main className="shell discovery">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-photo" />
        <div className="hero-content">
          <div className="hero-campus"><GraduationCap size={16} /> {campus.campusShortName} <i /> {campus.campusArea}</div>
          <h1 id="hero-title">Find your next<br /><span>kos near campus.</span></h1>
          <p>Explore boarding houses near {campus.campusName}.<br className="hero-break" /> Compare rent, facilities, and real resident reviews.</p>
          <form className="search-form" onSubmit={(event) => { event.preventDefault(); results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
            <Search size={21} aria-hidden />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search kos" placeholder="Search by kos name or area" />
            <button className="button lime" type="submit">Search <ArrowRight size={16} /></button>
          </form>
        </div>
      </section>
      <section className="discovery-layout" aria-label="Browse kos listings">
        <aside className="filter-sidebar"><Filters {...filterProps} prefix="desktop" /></aside>
        <div className="results" ref={results}>
          <div className="results-bar">
            <div className="results-heading"><h2>Explore kos</h2><p aria-live="polite">{matches.length} kos found near {campus.campusShortName}</p></div>
            <div className="results-controls">
              <button className="button outline mobile-filters" onClick={() => drawer.current?.showModal()}><ListFilter size={17} /> Filters{filterCount ? ' (' + filterCount + ')' : ''}</button>
              <label className="sort"><ArrowDownUp size={16} /><select aria-label="Sort listings" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="nearest">Nearest to campus</option><option value="price">Lowest price</option><option value="verified">Most recently verified</option>
              </select><ChevronDown size={15} /></label>
            </div>
          </div>
          {matches.length ? <div className="listing-grid">
            {matches.map((listing) => <ListingCard key={listing.id} listing={listing} threshold={campus.staleThresholdDays} loggedIn={loggedIn} saved={savedIds.includes(listing.id)} />)}
          </div> : <div className="empty-state">
            <span className="section-icon"><House size={23} /></span>
            <h3>No kos match your search</h3>
            <p>Try a different area or broaden your filters.</p>
            <button className="button dark" onClick={() => { reset(); setQuery(''); }}>Clear search and filters</button>
          </div>}
        </div>
      </section>
      <dialog ref={drawer} className="filter-drawer" aria-label="Listing filters">
        <div className="drawer-top"><span><MapPin size={16} /> Near {campus.campusShortName}</span><button className="icon-button" aria-label="Close filters" onClick={() => drawer.current?.close()}><X size={20} /></button></div>
        <div className="drawer-scroll"><Filters {...filterProps} prefix="mobile" /></div>
        <div className="drawer-bottom"><button className="button lime" onClick={() => drawer.current?.close()}><Check size={17} /> Show {matches.length} kos</button></div>
      </dialog>
    </main>
  );
}
