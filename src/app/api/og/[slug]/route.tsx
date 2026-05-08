import { ImageResponse } from "next/og";
import { getAudit } from "@/lib/storage";

export const runtime = "nodejs";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const audit = await getAudit(slug);
  const title = audit ? `Credex audit ${slug}` : "Credex AI Spend Audit";
  const savings = audit ? formatMoney(audit.monthlySavings) : "$0";
  const summary = audit?.heroSummary ?? "Audit AI tool spend, find overspend, and capture savings.";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #09111f 0%, #0f1b31 52%, #08101c 100%)",
          color: "#f4f7fb",
          padding: 56,
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div>
            <div style={{ fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#8be3c1" }}>Credex AI Spend Audit</div>
            <div style={{ marginTop: 18, fontSize: 64, fontWeight: 700, lineHeight: 1.04, maxWidth: 900 }}>{title}</div>
            <div style={{ marginTop: 18, fontSize: 30, lineHeight: 1.35, maxWidth: 980, color: "#d1d9e6" }}>{summary}</div>
          </div>
          <div style={{ minWidth: 240, borderRadius: 28, padding: 26, background: "rgba(126, 227, 192, 0.12)", border: "1px solid rgba(126, 227, 192, 0.26)", textAlign: "right" }}>
            <div style={{ fontSize: 18, letterSpacing: 2, textTransform: "uppercase", color: "#b8f5de" }}>Monthly savings</div>
            <div style={{ marginTop: 10, fontSize: 56, fontWeight: 700 }}>{savings}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center", color: "#9aa8bf", fontSize: 22 }}>
          <span>Cursor</span>
          <span>Claude</span>
          <span>ChatGPT</span>
          <span>Copilot</span>
          <span>Windsurf</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}