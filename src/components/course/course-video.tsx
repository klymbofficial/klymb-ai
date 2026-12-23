/** A narrated video lesson. The file plays through the course's video route, which asks for a sign-in and signs an R2 link. */
export function CourseVideo({ course, title, file, minutes, captions, poster, credit }: { course: string; title: string; file: string; minutes: number; captions?: string; poster?: string; credit?: string }) {
  return (
    <figure className="crs-frame" style={{ margin: "20px 0", padding: 0, overflow: "hidden" }}>
      <video
        controls
        preload="metadata"
        playsInline
        poster={poster}
        src={`/api/courses/${course}/video/${file}`}
        style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#050913" }}
        aria-label={title}
      >
        {captions ? <track kind="subtitles" src={captions} srcLang="en" label="English" default /> : null}
      </video>
      <figcaption style={{ padding: "10px 14px", fontSize: "0.85rem", color: "var(--c-mu)" }}>
        <b style={{ color: "var(--c-fg)" }}>{title}</b> · ~{minutes} min{credit ? <> · {credit}</> : null}
      </figcaption>
    </figure>
  );
}
