import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { introScript } from "../components/intro/intro-script";
import { asset } from "../content/asset";
import "./styles/globals.css";
import "./styles/projects.css";
import "./styles/sky.css";
import "./styles/experience.css";
import "./styles/fall.css";
import "./styles/intro.css";

const title = "Danny | Full Stack Developer";
const description = "Portfolio of Tengku Ahmad Danial, a full stack developer and IT student from Kelantan, Malaysia.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#e4f2ff" };

const clouds = {
  "--cloud-bank": `url("${asset("/images/sky-cloud-bank.webp")}")`,
  "--cloud-wisp": `url("${asset("/images/sky-cloud-wisp.webp")}")`,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={clouds} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
