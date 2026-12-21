import { notFound } from "next/navigation";
import Viewer from "../components/Viewer";
import { FORMATS, getFormat } from "../lib/formats";

export const dynamicParams = false;

export function generateStaticParams() {
  return FORMATS.map((f) => ({ format: f.key }));
}

export function generateMetadata({ params }) {
  const f = getFormat(params.format);
  return { title: f ? `${f.label} viewer | RowByRow` : "Not found" };
}

export default function FormatPage({ params }) {
  if (!getFormat(params.format)) notFound();
  return <Viewer formatKey={params.format} />;
}
