const CHEMINS_ICONES = {
  accueil: <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
  courbe: <path d="M3 3v18h18M7 15l4-4 3 3 6-7" />,
  cloche: <path d="M6 9a6 6 0 1112 0c0 6 3 8 3 8H3s3-2 3-8M10 21h4" />,
  reglages: (
    <>
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
      <circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" /><path d="M12 16v-5M12 8h.01" />
    </>
  ),
};

export default function Icone({ nom, className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" className={className} aria-hidden="true">
      {CHEMINS_ICONES[nom]}
    </svg>
  );
}
