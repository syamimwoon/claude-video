// Render index.html frame by frame (30 fps) + its generated audio into lantern-jellyfish.mp4
// Usage: node render.cjs
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = __dirname, FPS = 30, DUR = 15;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  await p.goto('file://' + path.join(dir, 'index.html') + '#render');
  const wav = path.join(dir, 'audio.wav');
  fs.writeFileSync(wav, Buffer.from(await p.evaluate(() => __wav()), 'base64'));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', path.join(dir, 'lantern-jellyfish.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < FPS * DUR; f++) {
    const d = await p.evaluate(t => { __renderAt(t); return __frame(); }, f / FPS);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  fs.unlinkSync(wav);
  await b.close();
  console.log('done');
})();
