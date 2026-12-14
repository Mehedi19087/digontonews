import { useState } from 'react';

function resizedCloudinaryUrl(src, width) {
  if (!width || typeof src !== 'string' || !src.startsWith('https://res.cloudinary.com/')) return src;
  try {
    const url = new URL(src);
    if (url.search || !/^\/[^/]+\/image\/upload\/v\d+\//.test(url.pathname)) return src;
    url.pathname = url.pathname.replace('/image/upload/', `/image/upload/c_limit,w_${width},f_auto,q_auto/`);
    return url.href;
  } catch {
    return src;
  }
}

export default function NewsImage({ src, maxWidth, ...props }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const resized = resizedCloudinaryUrl(src, maxWidth);
  return (
    <img
      {...props}
      src={failedUrl === resized ? src : resized}
      onError={resized === src ? undefined : () => setFailedUrl(resized)}
    />
  );
}
