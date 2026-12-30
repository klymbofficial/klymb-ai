import { ImageResponse } from "next/og";
import { shareFonts } from "@/components/hackathon/share-images";
import { POST_CONTEST } from "@/data/hackathon/post-contest";

/** The card shown when the contest's page is shared on WhatsApp or LinkedIn. */
export const alt = "Post your hackathon project on LinkedIn and win goodies";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "70px 80px", backgroundColor: "#141312", backgroundImage: "radial-gradient(circle at 100% 0%, #83050b 0%, #141312 62%)", color: "#fff", fontFamily: "Archivo" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 900, letterSpacing: -1 }}>KLYMB.AI × XPECTRUM</div>
          <div style={{ display: "flex", padding: "10px 24px", border: "2px solid #f0868b", borderRadius: 40, fontSize: 22, fontWeight: 900, letterSpacing: 3, color: "#f0868b" }}>LINKEDIN CHALLENGE</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 108, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <span>Post your project.</span>
          <span style={{ color: "#f0868b" }}>Win goodies.</span>
        </div>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 500 }}>Submit your LinkedIn post by {POST_CONTEST.closesLabel}</div>
      </div>
    ),
    { ...size, fonts: await shareFonts() },
  );
}
