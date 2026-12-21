import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/content";

export const dynamic = "force-static";

/** Social preview made from the profile. Used when no image is set in Keystatic. */
export async function GET() {
  const [profile, font] = await Promise.all([
    getProfile(),
    readFile(path.join(process.cwd(), "assets/InstrumentSans-SemiBold.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#070C16",
          fontFamily: "Instrument Sans",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 104,
            letterSpacing: -3,
            color: "#E6ECF5",
          }}
        >
          {profile.name}
        </div>
        {profile.titles.map((title) => (
          <div key={title} style={{ display: "flex", fontSize: 40, marginTop: 16, color: "#92BCFF" }}>
            {title}
          </div>
        ))}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Instrument Sans", data: font, weight: 600 }],
    },
  );
}
