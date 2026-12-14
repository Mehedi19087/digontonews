import { useState } from "react";

const formatNumber = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 ** 2) return `${formatNumber.format(bytes / 1024 ** 2)} MB`;
  if (bytes >= 1024) return `${formatNumber.format(bytes / 1024)} KB`;
  return `${formatNumber.format(bytes)} বাইট`;
}

type UploadImagePreviewProps = {
  src: string;
  file?: File | null;
  className?: string;
};

export default function UploadImagePreview({ src, file, className }: UploadImagePreviewProps) {
  const [dimensions, setDimensions] = useState("");

  return (
    <>
      <img
        src={src}
        alt="নির্বাচিত ছবির প্রিভিউ"
        className={className}
        onLoad={({ currentTarget }) => {
          const { naturalWidth, naturalHeight } = currentTarget;
          if (naturalWidth && naturalHeight) {
            setDimensions(
              `${formatNumber.format(naturalWidth)} × ${formatNumber.format(naturalHeight)} পিক্সেল`,
            );
          }
        }}
      />
      <div className="border-t bg-white px-3 py-2 text-xs text-neutral-600" role="status">
        {[dimensions, file && formatFileSize(file.size), file?.name].filter(Boolean).join(" · ")}
      </div>
    </>
  );
}
