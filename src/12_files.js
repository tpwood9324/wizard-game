// ============================================================ FILES: the sculpted models, kept in the models folder
// They are apart from the page so that a new version of the game does not download them again.
// The number after the ? in a name changes with the file, so a browser never puts an old model with a new page.
// Next to the page first, then the live site: a copy of the page opened straight from a disk cannot read its own folder
const FILES_FROM = ['', 'https://tpwood9324.github.io/wizard-game/'];
const FILES = new Map();   // name: the download, so each is asked for once

async function getFile(name) {
  for (let go = 0; go < 2; go++) {
    for (const from of FILES_FROM) {
      try {
        const r = await fetch(from + name);
        if (r.ok) return await r.arrayBuffer();
      } catch (e) { }
    }
  }
  throw new Error('a model did not arrive (' + name.split('?')[0] + '). Reload the page to try again.');
}
function modelFile(name) {
  if (!FILES.has(name)) FILES.set(name, getFile(name));
  return FILES.get(name);
}
// asked for at once, so they arrive while the rest is being set up. If one fails, whoever needs it says so
function askForModels(names) {
  for (const name of names) modelFile(name).catch(() => { });
}
// the numbers of a model, unpacked
async function modelNumbers(name) {
  const zip = await modelFile(name);
  FILES.delete(name);
  return new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
async function modelPicture(name) {
  const url = URL.createObjectURL(new Blob([await modelFile(name)], { type: 'image/webp' })), im = new Image();
  FILES.delete(name);
  im.src = url;
  await im.decode();
  URL.revokeObjectURL(url);
  return im;
}
