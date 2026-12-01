interface Props {
  videoKey?: string;
  image?: string;
  title: string;
}

const TrailerBackground = ({ videoKey, image, title }: Props) => (
  <div className="absolute inset-0 overflow-hidden bg-black" aria-hidden="true">
    {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
    {videoKey && (
      <iframe
        key={videoKey}
        src={`https://piped.video/embed/${encodeURIComponent(videoKey)}?autoplay=1&muted=1&controls=0&loop=1`}
        title={`${title} trailer`}
        tabIndex={-1}
        allow="autoplay; encrypted-media; picture-in-picture"
        className="pointer-events-none absolute left-1/2 top-1/2 h-full min-h-[56.25vw] w-full min-w-[177.78vh] -translate-x-1/2 -translate-y-1/2 border-0"
      />
    )}
  </div>
);

export default TrailerBackground;