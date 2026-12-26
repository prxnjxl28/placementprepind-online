import Link from "next/link";

const RING = [
  ["TCS", "NQT", "tcs"],
  ["Amazon", "SDE", "amazon"],
  ["Google", "STEP", "google"],
  ["Flipkart", "GRiD", "flipkart"],
  ["Infosys", "HackWithInfy", "infosys"],
  ["Microsoft", "IDC", "microsoft"],
  ["Zoho", "MTS", "zoho"],
  ["Deloitte", "Analyst", "deloitte"],
  ["Razorpay", "SDE", "razorpay"],
  ["Accenture", "ASE", "accenture"],
] as const;

/** Mono company wordmarks on a slow 3D ring — hero showpiece, no sample score over it. */
export default function CompanyRing() {
  return (
    <div className="ring-stage" aria-label="Company modes">
      <div className="ring-3d">
        {RING.map(([name, tag, slug], i) => (
          <Link
            key={slug}
            href={`/companies/${slug}/`}
            className="ring-card"
            style={{ transform: `rotateY(${i * 36}deg) translateZ(var(--ring-radius))` }}
          >
            <span className="ring-card-name">{name}</span>
            <span className="ring-card-tag">{tag}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
