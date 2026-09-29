// Stable MV entry point. Keep film IDs compatible with saved edit decisions.
export const DEFAULT_FILM = 'worldme-v13-opening';
export const CURRENT_SCENES = Object.freeze([
  {id: 'worldme-v13-opening', label: '开机与并行沙盒'},
  {id: 'worldme-v13-geometry', label: '几何与约束'},
  {id: 'worldme-v13-training', label: '训练与逼近'},
  {id: 'worldme-v13-execution', label: '执行与增殖'},
  {id: 'worldme-v13-love', label: '爱与最终撞击'},
]);

export async function loadFilm(film = DEFAULT_FILM) {
  const version = film.replace(/^(worldme-v\d+)-.+$/, '$1');
  if (!/^worldme(?:-preview|-v(?:[2-9]|1[0-3]))?$/.test(version)) {
    throw new Error(`Unknown MV film: ${film}`);
  }
  const directory = `./versions/${version}`;
  return {
    tl: await import(`${directory}/timeline.js`),
    draw: (await import(`${directory}/anim.js`)).drawFrame,
    audio: version === 'worldme' ? async () => '' :
      () => import(`${directory}/music.js`).then(m => m.renderAudioWav()),
  };
}
