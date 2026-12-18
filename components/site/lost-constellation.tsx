// The Vela constellation from the landing page with one star missing: the art on the 404 and error pages.
export function LostConstellation() {
  return (
    <svg className="nf-art" viewBox="-140 -108 280 160" aria-hidden="true">
      <line x1="-120" y1="-10" x2="-60" y2="-70" />
      <line x1="-60" y1="-70" x2="10" y2="-95" />
      <line x1="10" y1="-95" x2="80" y2="-60" />
      <line x1="80" y1="-60" x2="125" y2="5" />
      <line x1="125" y1="5" x2="70" y2="40" />
      <line x1="70" y1="40" x2="0" y2="30" />
      <line x1="0" y1="30" x2="-70" y2="45" />
      <line x1="-70" y1="45" x2="-120" y2="-10" />
      <line x1="10" y1="-95" x2="20" y2="-30" className="nf-gone" />
      <line x1="20" y1="-30" x2="0" y2="30" className="nf-gone" />
      <circle className="nf-star" cx="-120" cy="-10" r="4.2" style={{animationDelay: '0.00s'}} />
      <circle className="nf-star" cx="-60" cy="-70" r="3.2" style={{animationDelay: '0.37s'}} />
      <circle className="nf-star" cx="10" cy="-95" r="3.2" style={{animationDelay: '0.74s'}} />
      <circle className="nf-star" cx="80" cy="-60" r="4.2" style={{animationDelay: '1.11s'}} />
      <circle className="nf-star" cx="125" cy="5" r="3.2" style={{animationDelay: '1.48s'}} />
      <circle className="nf-star" cx="70" cy="40" r="3.2" style={{animationDelay: '1.85s'}} />
      <circle className="nf-star" cx="0" cy="30" r="4.2" style={{animationDelay: '2.22s'}} />
      <circle className="nf-star" cx="-70" cy="45" r="3.2" style={{animationDelay: '2.59s'}} />
      <circle className="nf-missing" cx="20" cy="-30" r="9" />
    </svg>
  );
}
