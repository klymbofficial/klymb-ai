import { home } from "./course";

export function CourseVideo({ slug, title }: { slug: string; title: string }) {
  const source = `${home}/media/${slug}`;
  return (
    <video
      key={slug}
      aria-label={title}
      className="block aspect-video w-full bg-black"
      controls
      playsInline
      preload="metadata"
      poster={`${source}.jpg`}
      src={`${source}.mp4`}
    >
      <track kind="captions" srcLang="en" label="English" src={`${source}.vtt`} />
      <a href={`${source}.mp4`}>Open the video</a>
    </video>
  );
}
