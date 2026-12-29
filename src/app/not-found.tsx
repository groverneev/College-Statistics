import NotFoundContent from "@/components/NotFoundContent";

// School URLs are lowercase. Sending /MIT to /mit here keeps a proxy from running on every request.
const LOWERCASE_REDIRECT =
  "var p=location.pathname,l=p.toLowerCase();if(p!==l)location.replace(l+location.search+location.hash)";

export default function NotFound() {
  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant inline script */}
      <script dangerouslySetInnerHTML={{ __html: LOWERCASE_REDIRECT }} />
      <NotFoundContent />
    </div>
  );
}
