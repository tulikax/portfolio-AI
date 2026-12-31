import { useEffect } from 'react'
import type { CaseVideo } from '../data'
import { usePlaying } from './usePlaying'

/** A silent product clip that plays while its scene is showing it. */
export default function StageVideo({ video }: { video: CaseVideo }) {
  const { ref, playing, stopped, setStopped } = usePlaying<HTMLVideoElement>()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // play() rejects if the browser declines autoplay; the poster stays up
    if (playing) void el.play().catch(() => {})
    else el.pause()
  }, [playing, ref])

  return (
    <div className="scene-video" style={{ ['--ratio' as string]: video.width / video.height }}>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        aria-label={video.alt}
        muted
        loop
        playsInline
        preload="none"
      />
      <button type="button" onClick={() => setStopped(!stopped)}>
        {stopped ? 'Play' : 'Pause'}
        <span className="sr-only"> video: {video.alt}</span>
      </button>
    </div>
  )
}
