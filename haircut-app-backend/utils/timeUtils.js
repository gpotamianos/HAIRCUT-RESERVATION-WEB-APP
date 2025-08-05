function timesOverlap(startA, endA, startB, endB) {
  const [h1, m1] = startA.split(':').map(Number);
  const [h2, m2] = endA.split(':').map(Number);
  const [h3, m3] = startB.split(':').map(Number);
  const [h4, m4] = endB.split(':').map(Number);

  const aStart = h1 * 60 + m1;
  const aEnd = h2 * 60 + m2;
  const bStart = h3 * 60 + m3;
  const bEnd = h4 * 60 + m4;

  return aStart < bEnd && bStart < aEnd;
}

function addMinutesToTime(time, minutesToAdd) {
  const [h, m] = time.split(':').map(Number);
  const totalMinutes = h * 60 + m + minutesToAdd;
  const newH = Math.floor(totalMinutes / 60);
  const newM = totalMinutes % 60;
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}

module.exports = { timesOverlap, addMinutesToTime };