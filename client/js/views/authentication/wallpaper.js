const DOODLE_ICONS = [
  { file: 'banknote.svg', width: 78, height: 52 },
  { file: 'coin-plant.svg', width: 54, height: 78 },
  { file: 'percentage.svg', width: 60, height: 60 },
  { file: 'wallet.svg', width: 72, height: 61 },
  { file: 'diamond.svg', width: 70, height: 58 },
  { file: 'piggy-bank.svg', width: 82, height: 60 },
  { file: 'credit-card.svg', width: 76, height: 50 },
  { file: 'euro-coin.svg', width: 64, height: 64 },
  { file: 'saving-jar.svg', width: 56, height: 67 },
  { file: 'rising-chart.svg', width: 70, height: 67 },
  { file: 'sparkles.svg', width: 64, height: 62 },
  { file: 'coin-stack.svg', width: 72, height: 50 },
  { file: 'money-flow.svg', width: 62, height: 59 },
];

const ROTATION_ANGLES = [-16, 12, -8, 19, -14, 9, -21, 17, -9, 14, -8, 12, -19, 23, -12, 11];

export function renderDoodleWallpaper() {
  const wallpaperContainer = document.getElementById('authentication-doodle-wallpaper');
  if (!wallpaperContainer) {
    return;
  }

  const totalColumns = 11;
  const totalRows = 6;
  const iconHtmlList = [];

  for (let row = 0; row < totalRows; row += 1) {
    for (let column = 0; column < totalColumns; column += 1) {
      const cellIndex = row * totalColumns + column;
      const icon = DOODLE_ICONS[(cellIndex + row * 3) % DOODLE_ICONS.length];
      const rotationDegrees = ROTATION_ANGLES[cellIndex % ROTATION_ANGLES.length];

      const leftPercent = (column / totalColumns) * 98 + 1;
      const staggerOffset = column % 2 === 1 ? 3.5 : 0;
      const topPercent = (row / totalRows) * 96 + staggerOffset + 1;

      iconHtmlList.push(
        `<div class="doodle-motif" style="left:${leftPercent.toFixed(2)}%;top:${topPercent.toFixed(2)}%;transform:rotate(${rotationDegrees}deg);">
          <img src="assets/doodles/${icon.file}" alt="" width="${icon.width}" height="${icon.height}" aria-hidden="true">
        </div>`
      );
    }
  }

  wallpaperContainer.innerHTML = iconHtmlList.join('');
}
