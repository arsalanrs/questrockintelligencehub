export function UniversityQr({ url, caption }: { url: string; caption: string }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(url)}`;
  return (
    <figure className="m-0 flex flex-col items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={112}
        height={112}
        className="h-28 w-28 rounded-[12px] border border-[var(--border-card)] bg-white p-2"
      />
      <figcaption className="text-center text-[11px] font-medium text-text-muted">{caption}</figcaption>
    </figure>
  );
}
