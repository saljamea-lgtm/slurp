export default function ArchivePortrait({ mood, alt, size = 96 }) {
  const src = mood === "happy" ? "/assets/prince-alex-happy.png" : "/assets/prince-alex-sad.png";
  return (
    <div className="archive-portrait" style={{ width: size, height: size }}>
      <img src={src} alt={alt} />
    </div>
  );
}
