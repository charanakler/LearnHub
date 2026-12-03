'use client';

import { useEffect, useState } from 'react';

export default function DemoVideoModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleDemoClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a');
      if (link?.textContent?.toLowerCase().includes('watch demo')) {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('click', handleDemoClick);
    return () => document.removeEventListener('click', handleDemoClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = document.querySelector('.demo-video-frame iframe');
    if (!frame) return;
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.title = 'LearnHub demo video';
    video.src = 'https://cdn.pixabay.com/video/2024/06/06/215475_large.mp4';
    frame.replaceWith(video);
  }, [open]);

  if (!open) return null;
  return <div className="demo-modal" role="dialog" aria-modal="true" aria-label="LearnHub demo video"><button className="demo-modal-backdrop" aria-label="Close demo video" onClick={() => setOpen(false)} /><div className="demo-modal-card"><div className="demo-modal-heading"><div><p className="eyebrow">LEARNHUB DEMO</p><h2>See how learning feels here.</h2></div><button className="demo-modal-close" aria-label="Close demo video" onClick={() => setOpen(false)}>×</button></div><div className="demo-video-frame"><iframe src="https://www.youtube.com/embed/ysz5S6PUM-U?autoplay=1" title="LearnHub demo video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div></div></div>;
}
