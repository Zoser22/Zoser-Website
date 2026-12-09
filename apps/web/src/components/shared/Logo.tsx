export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="logo">
      <img
        alt="ZOSER Pharma"
        src={light ? "/assets/brand/logos/zoser-logo-white.png" : "/assets/brand/logos/zoser-logo.png"}
        width="1080"
        height="1080"
      />
    </span>
  );
}
