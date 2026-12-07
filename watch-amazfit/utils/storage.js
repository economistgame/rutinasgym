// Mismo patrón de almacenamiento que las plantillas oficiales de Zepp OS 1.0 (hmFS + UTF-16).
function str2ab(str) {
  const buf = new ArrayBuffer(str.length * 2);
  const view = new Uint16Array(buf);
  for (let i = 0; i < str.length; i++) view[i] = str.charCodeAt(i);
  return buf;
}

const FILE = "entrenos.json";
const MAX_WORKOUTS = 20;

export function loadData() {
  const empty = { weights: {}, workouts: [] };
  try {
    const [stat, err] = hmFS.stat(FILE);
    if (err !== 0 || !stat || !stat.size) return empty;
    const units = new Uint16Array(new ArrayBuffer(stat.size));
    const file = hmFS.open(FILE, hmFS.O_RDONLY);
    hmFS.seek(file, 0, hmFS.SEEK_SET);
    hmFS.read(file, units.buffer, 0, stat.size);
    hmFS.close(file);
    const data = JSON.parse(String.fromCharCode.apply(null, units));
    return { weights: data.weights || {}, workouts: data.workouts || [] };
  } catch (e) {
    return empty;
  }
}

export function saveData(data) {
  try {
    const trimmed = {
      weights: data.weights,
      workouts: data.workouts.slice(-MAX_WORKOUTS),
    };
    const buf = str2ab(JSON.stringify(trimmed));
    const file = hmFS.open(FILE, hmFS.O_RDWR | hmFS.O_CREAT | hmFS.O_TRUNC);
    hmFS.write(file, buf, 0, buf.byteLength);
    hmFS.close(file);
  } catch (e) {
    // Si falla el guardado no interrumpimos el entreno.
  }
}
