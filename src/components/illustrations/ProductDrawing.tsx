import type { ReactNode } from 'react';

/**
 * Drawn products. Laboratories know these caps by color, so each test family
 * keeps one. The color is decoration: the product name always stands beside it.
 */
interface Shade {
  main: string;
  dark: string;
}

const GOLD: Shade = { main: '#e3a008', dark: '#a87400' };
const LAVENDER: Shade = { main: '#9a7fd1', dark: '#6c51a8' };
const LIGHT_BLUE: Shade = { main: '#5aa9dd', dark: '#2b78ac' };
const TEAL: Shade = { main: '#149a90', dark: '#0b6b64' };
const ROSE: Shade = { main: '#c8324a', dark: '#8f1c31' };
const GREEN: Shade = { main: '#5f9e3f', dark: '#3d6e25' };
const NAVY: Shade = { main: '#6f7fc0', dark: '#2f4199' };

const LINE = '#1b2a6b';
const BLOOD = '#b3202a';
const PALE = '#dfe6fb';

interface Drawing {
  width: number;
  height: number;
  art: ReactNode;
}

const box = ({ main, dark }: Shade, label?: ReactNode): Drawing => ({
  width: 106,
  height: 96,
  art: (
    <>
      <path d="M0 12 14 0h92L92 12Z" fill={main} opacity="0.45" />
      <path d="M92 12 106 0v84L92 96Z" fill={dark} />
      <path d="M0 12h92v84H0z" fill="#fff" />
      <path d="M0 12h92v26H0z" fill={main} />
      <path d="M10 48h46v5H10z" fill={LINE} />
      <path d="M10 58h32v4H10z" fill="#b9c2dd" />
      {label}
      <path d="M0 12h92v84H0z" fill="none" stroke={LINE} strokeWidth="1.5" />
    </>
  ),
});

const cassetteBox = (shade: Shade): Drawing =>
  box(
    shade,
    <g transform="translate(58 44)">
      <rect width="22" height="46" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.4" />
      <rect x="7" y="8" width="8" height="18" rx="2" fill="#eef1fa" />
      <path d="M7 13h8M7 19h8" stroke={BLOOD} strokeWidth="2" />
      <circle cx="11" cy="35" r="4" fill={PALE} />
    </g>,
  );

const vialBox = (shade: Shade): Drawing =>
  box(
    shade,
    [42, 58, 74].map((x) => (
      <g key={x} transform={`translate(${x} 60)`}>
        <path d="M2 0h9v6H2z" fill={shade.dark} />
        <rect y="6" width="13" height="24" rx="2" fill={shade.main} fillOpacity="0.35" stroke={LINE} />
      </g>
    )),
  );

const bottle = ({ main, dark }: Shade): Drawing => ({
  width: 62,
  height: 104,
  art: (
    <>
      <rect x="20" width="22" height="16" rx="3" fill={dark} />
      <path d="M22 16h18v8q20 5 20 20v54a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V44q0-15 20-20z" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <path d="M2.8 52h56.4v34H2.8z" fill={main} />
      <path d="M11 60h28v5H11z" fill="#fff" />
      <path d="M11 70h18v4H11z" fill="#fff" opacity="0.7" />
    </>
  ),
});

const tubes = ({ main, dark }: Shade): Drawing => ({
  width: 104,
  height: 96,
  art: (
    <>
      {[8, 32, 56, 80].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect width="16" height="22" rx="3" fill={main} />
          <path d="M0 15h16v7H0z" fill={dark} />
          <path d="M2 22h12v62a6 6 0 0 1-12 0z" fill="#fff" stroke={LINE} strokeWidth="1.3" />
          <path d="M2.8 46h10.4v37a5.2 5.2 0 0 1-10.4 0z" fill={BLOOD} />
        </g>
      ))}
      <path d="M0 58h104v38H0z" fill={PALE} stroke={LINE} strokeWidth="1.5" />
      <path d="M0 68h104" stroke={LINE} opacity="0.3" />
    </>
  ),
});

const canister = ({ main, dark }: Shade): Drawing => ({
  width: 58,
  height: 84,
  art: (
    <>
      <rect x="2" width="54" height="18" rx="4" fill={dark} />
      <rect x="5" y="18" width="48" height="65" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <path d="M5.7 30h46.6v36H5.7z" fill={main} />
      {['#fff', '#ffe08a', '#bfe3c0', '#f7b6b0'].map((pad, index) => (
        <path key={pad} d={`M${12 + index * 9} 42h6v12h-6z`} fill={pad} />
      ))}
    </>
  ),
});

const plates = ({ main }: Shade): Drawing => ({
  width: 104,
  height: 62,
  art: [40, 20, 0].map((y) => (
    <g key={y} transform={`translate(0 ${y})`}>
      <path d="M4 6h96v10a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill={main} />
      <rect width="104" height="8" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.4" />
    </g>
  )),
});

const column = ({ main, dark }: Shade): Drawing => ({
  width: 44,
  height: 104,
  art: (
    <>
      <path d="M18 0h8v10h-8zM18 94h8v10h-8z" fill={LINE} />
      <rect x="6" y="9" width="32" height="14" rx="3" fill={dark} />
      <rect x="6" y="81" width="32" height="14" rx="3" fill={dark} />
      <path d="M10 23h24v58H10z" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <path d="M10.8 36h22.4v30H10.8z" fill={main} />
      <path d="M15 43h14v4H15z" fill="#fff" />
      <path d="M15 52h9v3h-9z" fill="#fff" opacity="0.7" />
    </>
  ),
});

const DRAWINGS: Record<string, Drawing> = {
  'ACC-CULT-101': box(ROSE),
  'ACC-CHEM-204': vialBox(GOLD),
  'ACC-CHEM-218': vialBox(GOLD),
  'ACC-HEMA-309': bottle(LAVENDER),
  'ACC-HEMA-315': vialBox(LAVENDER),
  'ACC-URIN-412': canister(GREEN),
  'ACC-IMMU-520': cassetteBox(TEAL),
  'ACC-IMMU-533': box(TEAL),
  'ACC-COAG-610': vialBox(LIGHT_BLUE),
  'ACC-VACU-701': tubes(LAVENDER),
  'ACC-MICR-830': plates(ROSE),
  'ACC-CHRO-905': column(GOLD),
  'ACC-IMMU-546': cassetteBox(TEAL),
  'ACC-IMMU-558': cassetteBox(TEAL),
};
const PLAIN_BOX = box(NAVY);

const BILL: Drawing = {
  width: 72,
  height: 90,
  art: (
    <>
      <path d="M2 0h68v90l-8.5-6-8.5 6-8.5-6-8.5 6-8.5-6-8.5 6-8.5-6L2 90Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 12h30v6H12z" fill={NAVY.dark} />
      <path d="M12 28h48M12 38h48M12 48h30" stroke="#b9c2dd" strokeWidth="4" />
      <path d="M38 60h22v9H38z" fill={NAVY.main} />
    </>
  ),
};

/** A document that buys no product, such as a payment request. */
export const BillDrawing = () => <Svg drawing={BILL} />;

export const ProductDrawing = ({ sku }: { sku: unknown }) => <Svg drawing={DRAWINGS[String(sku)] ?? PLAIN_BOX} />;

/** The place on the shelf where nothing stands. */
export const EmptyShelf = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 168 72" width="168" height="72" className={className} aria-hidden="true" focusable="false">
    <path d="M12 10h52v50H12zM82 26h26v34H82z" fill="none" stroke="#7c86a5" strokeWidth="1.5" strokeDasharray="5 4" />
    <rect y="60" width="168" height="8" rx="2" fill={LINE} />
  </svg>
);

function Svg({ drawing }: { drawing: Drawing }) {
  const width = drawing.width + 2;
  const height = drawing.height + 1;
  return (
    <svg viewBox={`-1 -1 ${width} ${height}`} width={width} height={height} aria-hidden="true" focusable="false">
      {drawing.art}
    </svg>
  );
}
