import photo from "../assets/author.webp";
import Icon, { type IconName } from "./Icon";

const AUTHOR = {
  name: "Carlos Fabián Melgarejo Agudelo",
  links: [
    { icon: "linkedin", label: "LinkedIn", handle: "cmelgarejobm", url: "https://www.linkedin.com/in/cmelgarejobm/" },
    { icon: "github", label: "GitHub", handle: "fabianbm15", url: "https://github.com/fabianbm15" },
    { icon: "code", label: "Código", handle: "Weather-App", url: "https://github.com/fabianbm15/Weather-App" },
  ] satisfies { icon: IconName; label: string; handle: string; url: string }[],
};

export default function Author() {
  return (
    <section className="glass card" aria-label="Acerca del autor" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
      <img
        src={photo}
        alt={"Foto de " + AUTHOR.name}
        width={76}
        height={76}
        style={{ flex: "none", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,.5)", background: "#fff" }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: "1 1 220px" }}>
        <span className="cap">Hecho por</span>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}>{AUTHOR.name}</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          {AUTHOR.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
              aria-label={`${l.label}: ${l.handle} (se abre en otra pestaña)`}
              style={{ textDecoration: "none", textShadow: "none" }}
            >
              <Icon name={l.icon} size={16} stroke={2} />
              {l.handle}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
