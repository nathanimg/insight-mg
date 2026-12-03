import type { ServiceIconName } from "@/lib/services";

const PATHS: Record<ServiceIconName, React.ReactNode> = {
  // Storefront — Sales Management
  sales: <path d="M3 7.5h18M4.8 7.5v12.7h14.4V7.5M3 7.5l2-4h14l2 4M9.6 20.2v-5.6h4.8v5.6" />,
  // Bar chart — Data Analytics
  analytics: <path d="M3 20.3h18M6.6 20.3v-5.2M11.4 20.3V8.4M16.2 20.3v-8M21 20.3V4.2" />,
  // Circular arrow with $ — Deduction Recovery
  deductions: (
    <path d="M20.6 12.2a8.6 8.6 0 1 1-2.7-6.2M20.6 3.4v5.2h-5.2M12 8.2v7.8M14 9.8h-2.8a1.7 1.7 0 0 0 0 3.4h1.6a1.7 1.7 0 0 1 0 3.4h-2.8" />
  ),
  // Shopping cart — eCommerce
  ecommerce: (
    <>
      <path d="M2.4 3.6h2.7l2.5 11.4a1.8 1.8 0 0 0 1.8 1.4h7.7a1.8 1.8 0 0 0 1.8-1.4L20.9 7.2H5.6" />
      <circle cx="9.6" cy="20.4" r="1.3" />
      <circle cx="17" cy="20.4" r="1.3" />
    </>
  ),
};

type Props = {
  name: ServiceIconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
};

/** Line icon on a 24×24 viewBox: stroke #3d7bff, 1.5, round caps/joins, no fill. */
export default function ServiceIcon({ name, size = 24, className, style }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3d7bff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      {PATHS[name]}
    </svg>
  );
}
