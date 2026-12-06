import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Invitation from "../components/Invitation";
import { coupleNames } from "../data";
import { nameFromSegment } from "../guest";

type Props = { params: Promise<{ guest: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guest = nameFromSegment((await params).guest);
  return guest ? { title: `${guest} — you're invited to ${coupleNames}'s wedding` } : {};
}

export default async function GuestPage({ params }: Props) {
  const guest = nameFromSegment((await params).guest);
  if (!guest) notFound();
  return (
    <>
      <h1 className="sr-only">{coupleNames} wedding invitation for {guest}</h1>
      <Invitation guest={guest} />
    </>
  );
}
