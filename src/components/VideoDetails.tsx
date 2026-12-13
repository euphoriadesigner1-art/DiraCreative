import type { Video } from "@/lib/types";
import { formatDuration } from "@/lib/media";

/** Title, facts and notes for one video. Shared by the pop-up player and the /work page. */
export default function VideoDetails({ video, categoryName }: { video: Video; categoryName: string }) {
  const facts = [
    ["Client", video.client],
    ["Category", categoryName],
    ["Made with", video.tools],
    ["Year", video.year],
    ["Length", formatDuration(video.duration)],
  ].filter(([, v]) => v);
  return (
    <>
      <span className="eyebrow">{categoryName}</span>
      <h2 className="player__title">{video.title}</h2>
      {facts.length > 0 && (
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {video.notes && <p className="player__notes">{video.notes}</p>}
    </>
  );
}
