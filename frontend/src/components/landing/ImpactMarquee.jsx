import { m } from 'framer-motion';
import { useState } from 'react';

const partners = [
  { name: 'NAEB', domain: 'naeb.gov.rw' },
  { name: 'RAB', domain: 'rab.gov.rw' },
  { name: 'SOUK Farms', domain: 'souk-ig.com' },
  { name: 'Afri Foods', domain: 'afrifoodsltd.com' },
  { name: 'MERICAGRI', domain: 'mericagri.com' },
  { name: 'Kumwe Green Farms', domain: 'kumwegreenfarms.com' },
  { name: 'Virunga Biotech', domain: 'virungabio.com' },
  { name: 'Green Umbrella', domain: 'greenumbrellaltd.com' },
  { name: 'V&L Agro', domain: 'vlagrogroup.com' },
  { name: 'HORECO', domain: 'horeco.rw' },
  { name: 'ProDev', domain: 'prodevkayonza.com' },
  { name: 'SOO AGRO', domain: 'sooagro.co.rw' },
];

function PartnerLogo({ name, domain, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="group flex min-w-[170px] shrink-0 items-center justify-center gap-3 px-5 sm:min-w-[220px] sm:px-8"
      aria-label={name}
    >
      {!failed ? (
        <img
          src={`https://logo.clearbit.com/${domain}`}
          alt=""
          className="h-11 w-11 object-contain grayscale opacity-55 transition-opacity duration-300 group-hover:opacity-70 sm:h-12 sm:w-12"
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="h-10 w-10 shrink-0 fill-current text-foreground/40 transition-colors duration-300 group-hover:text-foreground/55 sm:h-11 sm:w-11"
        >
          {index % 3 === 0 && (
            <>
              <ellipse cx="24" cy="11" rx="6" ry="11" />
              <ellipse cx="24" cy="37" rx="6" ry="11" />
              <ellipse cx="11" cy="24" rx="11" ry="6" />
              <ellipse cx="37" cy="24" rx="11" ry="6" />
            </>
          )}
          {index % 3 === 1 && <path d="M24 3 30 17 45 18 33 28 37 44 24 35 11 44 15 28 3 18 18 17Z" />}
          {index % 3 === 2 && (
            <>
              <circle cx="24" cy="24" r="8" />
              <circle cx="24" cy="8" r="7" />
              <circle cx="24" cy="40" r="7" />
              <circle cx="8" cy="24" r="7" />
              <circle cx="40" cy="24" r="7" />
            </>
          )}
        </svg>
      )}

      <span className="whitespace-nowrap text-xl font-bold tracking-tight text-foreground/45 transition-colors duration-300 group-hover:text-foreground/60 sm:text-2xl">
        {name}
      </span>
    </div>
  );
}

export default function ImpactMarquee() {
  const doubled = [...partners, ...partners];

  return (
    <section className="relative overflow-hidden bg-background py-10 sm:py-14" aria-label="Companies we work with">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background via-background/90 to-transparent sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background via-background/90 to-transparent sm:w-32" />

      <m.div
        className="flex w-max items-center will-change-transform"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 55, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
      >
        {doubled.map((partner, index) => (
          <PartnerLogo
            key={`${partner.name}-${index}`}
            {...partner}
            index={index % partners.length}
          />
        ))}
      </m.div>
    </section>
  );
}
