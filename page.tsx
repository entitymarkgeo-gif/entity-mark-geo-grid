// app/scans/[id]/page.tsx  (Next.js 15: params is a Promise)
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import ScanMap from "@/components/ScanMap";

export default async function ScanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: scan } = await supabase
    .from("scans")
    .select("id, status, avg_rank, visibility_score, businesses(name, lat, lng), keywords(term)")
    .eq("id", id)
    .single();
  if (!scan) notFound();

  const { data: points } = await supabase
    .from("scan_points")
    .select("idx, lat, lng, rank")
    .eq("scan_id", id)
    .order("idx");

  const business = scan.businesses as unknown as { name: string; lat: number; lng: number };
  const keyword = scan.keywords as unknown as { term: string };

  return (
    <main dir="rtl" style={{ maxWidth: 720, margin: "0 auto", padding: 16 }}>
      <h1>{business.name}</h1>
      <p>الكلمة المفتاحية: {keyword.term}</p>
      <p>
        درجة الظهور: {scan.visibility_score ?? "—"}٪ · متوسط الترتيب: {scan.avg_rank ?? "—"}
      </p>
      <ScanMap center={{ lat: business.lat, lng: business.lng }} points={points ?? []} />
    </main>
  );
}
