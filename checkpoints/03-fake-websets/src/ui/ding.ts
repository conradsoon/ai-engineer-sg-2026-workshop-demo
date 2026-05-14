export function renderDingScript(runCompleted: boolean): string {
  if (!runCompleted) {
    return "";
  }
  return `<script>
    (() => {
      if (window.__researchDingPlayed) return;
      window.__researchDingPlayed = true;
      const audio = new AudioContext();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.035;
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.08);
    })();
  </script>`;
}
