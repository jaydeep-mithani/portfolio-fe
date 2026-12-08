import { ImageResponse } from "next/og";

export const alt =
  'Jaydeep Mithani, Full Stack Software Engineer. A portfolio styled as a case file, stamped "Verify me".';
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The colours of the case file (src/case/case.css).
const DESK = "#15120f";
const PAPER = "#f3ead7";
const INK = "#1a1714";
const RED = "#c8102e";
const MARKER = "#ffde4d";

const background = (svg: string) => `url(data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")})`;

const DOTS = background(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="7" cy="7" r="1.6" fill="#fff" fill-opacity="0.06"/>
    </pattern>
    <rect width="1200" height="630" fill="url(#dots)"/>
  </svg>
`);

// Specks of bare paper over the stamp, so it looks pressed rather than printed.
const SPECKS = background(`
  <svg xmlns="http://www.w3.org/2000/svg" width="440" height="140">
    <filter id="specks" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="3" seed="3"/>
      <feColorMatrix values="0 0 0 0 0.953  0 0 0 0 0.918  0 0 0 0 0.843  0 0 0 9 -5.2"/>
    </filter>
    <rect width="440" height="140" filter="url(#specks)"/>
  </svg>
`);

// What people see when someone shares a link to the site. The name and the job come first: out of
// context, the words "case file" could pass for a court record.
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: DESK,
          backgroundImage: `${DOTS}, radial-gradient(ellipse 900px 520px at 50% 0%, #3a2f25 0%, ${DESK} 100%)`,
          color: INK,
        }}
      >
        {/* The folder, which runs off the bottom edge, with its tab and a sheet of paper. */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 60,
            top: 104,
            width: 1080,
            height: 620,
            padding: 22,
            borderRadius: "10px 26px 0 0",
            backgroundImage: "linear-gradient(160deg, #dfbf7e, #c89c52)",
            boxShadow: "0 30px 70px rgba(0, 0, 0, 0.7)",
            transform: "rotate(-1.2deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              position: "absolute",
              left: 44,
              top: -52,
              height: 54,
              padding: "0 34px",
              borderRadius: "18px 18px 0 0",
              backgroundColor: "#dfbf7e",
              color: "rgba(26, 23, 20, 0.8)",
              fontFamily: "Black Ops One",
              fontSize: 30,
              letterSpacing: 8,
            }}
          >
            PORTFOLIO
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flexGrow: 1,
              padding: "28px 52px",
              backgroundColor: PAPER,
              boxShadow: "0 3px 10px rgba(0, 0, 0, 0.25)",
              transform: "rotate(0.6deg)",
              fontFamily: "Courier Prime",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontFamily: "Bangers",
                fontSize: 172,
                lineHeight: 0.9,
                letterSpacing: 6,
              }}
            >
              <span>JAYDEEP</span>
              <span>MITHANI</span>
            </div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 54 }}>Full Stack Software Engineer</div>
            <div style={{ display: "flex", marginTop: 4, fontSize: 38, opacity: 0.7 }}>
              React · Next.js · Node.js · TypeScript
            </div>
          </div>
        </div>

        {/* The caption from the cover. */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 52,
            top: 34,
            padding: "12px 24px 8px",
            border: "5px solid #000",
            backgroundColor: MARKER,
            boxShadow: "8px 8px 0 #000",
            fontFamily: "Bangers",
            fontSize: 46,
            letterSpacing: 2,
            transform: "rotate(1.4deg)",
          }}
        >
          ONE CANDIDATE. A LOT OF CLAIMS.
        </div>

        {/* The stamp: a thin frame around a thick one. */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 682,
            top: 240,
            padding: 5,
            border: `4px solid ${RED}`,
            borderRadius: 22,
            transform: "rotate(-11deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "14px 22px 10px",
              border: `9px solid ${RED}`,
              borderRadius: 14,
              color: RED,
              fontFamily: "Black Ops One",
              fontSize: 54,
              letterSpacing: 4,
            }}
          >
            VERIFY ME
          </div>
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: -4,
              top: -4,
              right: -4,
              bottom: -4,
              backgroundImage: SPECKS,
            }}
          />
        </div>
      </div>
    ),
    { ...size, fonts: await loadFonts() }
  );
}

const FONTS = ["Bangers", "Black Ops One", "Courier Prime"];
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Bangers&family=Black+Ops+One&family=Courier+Prime:wght@700";

// next/font downloads the site's fonts as WOFF2, which the image renderer can't read, so this gets the
// same ones as TTF. It runs during the build, and like next/font it stops the build if a font is missing.
async function loadFonts() {
  const css = await (await fetch(FONTS_URL, { cache: "force-cache" })).text();
  return Promise.all(
    FONTS.map(async (name) => {
      const file = css.match(new RegExp(`font-family: '${name}'[^}]+url\\(([^)]+)\\) format\\('truetype'\\)`))?.[1];
      if (!file) throw new Error(`Google Fonts has no TTF for ${name}`);
      return { name, data: await (await fetch(file, { cache: "force-cache" })).arrayBuffer() };
    })
  );
}
