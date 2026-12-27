import type { Viewport } from "next";
import { OfferPage, offerMetadata, type OfferParams } from "@/components/system-design-offer/OfferPage";

export const viewport: Viewport = { themeColor: "#1a1716" };

export const generateMetadata = ({ searchParams }: { searchParams: Promise<OfferParams> }) => offerMetadata(searchParams, true);

/** The offer in English only: its own link to share, for people who don't follow Hinglish. */
export default function SystemDesignEnglishPage({ searchParams }: { searchParams: Promise<OfferParams> }) {
  return <OfferPage searchParams={searchParams} english />;
}
