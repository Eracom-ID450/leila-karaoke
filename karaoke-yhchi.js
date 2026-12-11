/*!
 * karaoke-yhchi — one big monospaced line (or word) at a time, black on white.
 * Homage to YOUNG-HAE CHANG HEAVY INDUSTRIES.
 *
 *   k.use('yhchi', { oneWord: true, backgrounds: 'images/', ext: 'jpg' })
 *
 * Options:
 *   oneWord (true)  With word timing, show only the current word. Lines without word timing
 *                   always show whole. With oneWord: false, the whole line shows and words
 *                   not yet sung are faded.
 *   backgrounds ('images/')  Folder of the background images, one per word (pas.jpg, faute.jpg…).
 *                   Same word = same image. Name = word in lowercase, no accents, no punctuation.
 *   ext ('jpg')     Extension of those images.
 */
Karaoke.plugin(
  "yhchi",
  function (k, { oneWord = true, backgrounds = "images/", ext = "jpg" } = {}) {
    k.container.classList.toggle("karaoke-yhchi-lines", !oneWord);

    // calque d'image de fond, derrière les paroles
    const bg = document.createElement("div");
    bg.className = "karaoke-yhchi-bg";
    k.container.prepend(bg);

    // "DÉJÀ-VU" -> "dejavu", "J'T'EMMERDE" -> "jtemmerde"
    const slug = (text) =>
      text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    const url = (text) => {
      const s = slug(text);
      return s ? `${backgrounds}${s}.${ext}` : null;
    };
    const show = (u) => {
      bg.style.backgroundImage = u ? `url("${u}")` : "none";
    };

    // précharge toutes les images (pas de retard à l'apparition) et liste celles qui manquent
    const loaded = [];
    const preload = () => {
      loaded.length = 0;
      const urls = new Set();
      for (const line of k.timeline)
        for (const w of line.words || []) {
          const u = url(w.text);
          if (u) urls.add(u);
        }
      for (const u of urls) {
        const img = new Image();
        img.onerror = () => console.warn("karaoke-yhchi: image manquante →", u);
        img.src = u;
        loaded.push(img);
      }
      console.info(`karaoke-yhchi: ${urls.size} images attendues`, [...urls]);
    };
    k.on("render", preload);
    if (k.timeline.length) preload();

    // nouvelle ligne : on vide le fond (une ligne sans mots = fond blanc)…
    k.on("line", () => show(null));
    // …et chaque mot chanté pose son image (même instant, donc pas de clignotement)
    k.on("word", ({ word }) => show(url(word.text)));

    return () => {
      k.container.classList.remove("karaoke-yhchi-lines");
      bg.remove();
    };
  },
);
