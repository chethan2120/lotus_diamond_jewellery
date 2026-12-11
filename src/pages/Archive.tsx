import { archiveImages } from "../archive-images";

function folderOf(src: string) {
  const file = src.replace(/^\/archive\//, "");
  const slash = file.lastIndexOf("/");
  return slash === -1 ? file : file.slice(0, slash);
}

export function ArchivePage() {
  const groups = new Map<string, string[]>();
  for (const src of archiveImages) {
    const folder = folderOf(src);
    const items = groups.get(folder) ?? [];
    items.push(src);
    groups.set(folder, items);
  }

  return (
    <section className="page">
      <header className="page-head">
        <p className="kicker">Source files</p>
        <h1>All {archiveImages.length} images</h1>
        <p>Every image from the Lotus file set. The path under each picture is the file to use.</p>
      </header>
      {[...groups.entries()].map(([folder, items]) => (
        <section key={folder}>
          <h2 className="archive-folder">{folder}</h2>
          <ul className="catalog archive-grid">
            {items.map((src) => (
              <li key={src}>
                <a href={src} target="_blank" rel="noopener noreferrer">
                  <span className="card-img">
                    <img src={src} alt="" />
                  </span>
                  <span className="card-t">{src.replace("/archive/", "")}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
