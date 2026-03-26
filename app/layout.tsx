import "./globals.css";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/react"

const inter = Inter({ subsets: ["latin"] });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THE PLOTIFY™ Official Site | Buy/Sell/Rent Properties",
  description: "Leading real estate platform in Kanpur offering a wide range of residential and commercial properties. Whether you're buying, renting, or investing, explore property listings, market trends, and price predictions. Trusted by Kanpur home buyers, real estate investors, and those seeking flats, plots, or commercial spaces.",
  keywords: "buy plots in Kanpur, sell property, rent house Kanpur, commercial real estate, residential land, flat for sale Kanpur, Plotify real estate",
  authors: [{ name: "Plotify Team" }],
  robots: "index, follow",
  openGraph: {
    title: "Plotify™ – Buy, Sell, or Rent Plots in Kanpur",
    description: "Find plots, houses, and commercial spaces in Kanpur. Explore trending properties and price predictions.",
    url: "https://plotify.in",
    siteName: "Plotify",
    images: [
      {
        url: "/og-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Plotify Real Estate Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Plotify™ – Real Estate Platform in Kanpur",
    description: "Discover and invest in top properties in Kanpur. Affordable and luxury listings available.",
    images: ["/og-banner.jpg"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={`${inter.className} ${playfair.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
