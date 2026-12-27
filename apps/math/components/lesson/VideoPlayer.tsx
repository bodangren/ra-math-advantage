interface VideoPlayerProps {
  videoUrl: string;
  duration: number;
  transcript?: string;
  thumbnailUrl?: string;
}

// A plain link keeps remote media and thumbnails out of the lesson.
export function VideoPlayer({ videoUrl, duration, transcript }: VideoPlayerProps) {
  const canOpen =
    /^\/(?![\\/])/.test(videoUrl) || (/^https:\/\//i.test(videoUrl) && URL.canParse(videoUrl));
  if (!canOpen && !transcript) return null;
  return (
    <div className="my-4 space-y-3 rounded-lg border p-4">
      {canOpen && (
        <p>
          <a className="underline" href={videoUrl} target="_blank" rel="noopener noreferrer">
            Open optional video in a new tab
          </a>{" "}
          ({duration} {duration === 1 ? "minute" : "minutes"})
        </p>
      )}
      {transcript && (
        <details>
          <summary className="cursor-pointer py-2 font-medium">Video transcript</summary>
          <p className="whitespace-pre-wrap leading-relaxed">{transcript}</p>
        </details>
      )}
    </div>
  );
}
