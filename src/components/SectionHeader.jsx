export default function SectionHeader({ id, label, title, description }) {
  return (
    <div className="section-head reveal">
      <div>
        <p className="kicker">{label}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {description && <p>{description}</p>}
    </div>
  );
}
