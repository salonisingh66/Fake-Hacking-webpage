/* Full project: matrix (visual) + simulation + success flash with sounds */

(function matrixStreams(){
  const canvas = document.getElementById('matrix');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });

  let W = canvas.width = innerWidth;
  let H = canvas.height = innerHeight;
  window.addEventListener('resize', () => {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
    initStreams();
    initRows();
  });

  const zoneCols = 6;
  const zoneRows = 4;
  let zones = [];
  function buildZones() {
    zones = [];
    const zW = Math.ceil(W / zoneCols);
    const zH = Math.ceil(H / zoneRows);
    for (let r=0;r<zoneRows;r++){
      for (let c=0;c<zoneCols;c++){
        const isHigh = Math.random() > 0.7;
        const density = isHigh ? (0.9 + Math.random()*0.5) : (0.15 + Math.random()*0.5);
        const speedMul = isHigh ? (1.2 + Math.random()*1.6) : (0.4 + Math.random()*1.0);
        zones.push({ x: c*zW, y: r*zH, w: zW, h: zH, density, speedMul, high: isHigh });
      }
    }
  }

  const fontSize = 14;
  let columns = [];
  function initStreams() {
    buildZones();
    columns = [];
    const colCount = Math.floor(W / fontSize);
    for (let i=0;i<colCount;i++){
      const midX = i * fontSize + fontSize/2;
      const zoneIndex = Math.floor((midX / W) * zones.length);
      const zone = zones[zoneIndex] || zones[0];
      columns.push({
        x: i * fontSize,
        y: Math.random() * H,
        speed: (1 + Math.random()*3) * (zone ? zone.speedMul : 1),
        density: zone ? zone.density : 0.5
      });
    }
  }

  let rows = [];
  function initRows() {
    rows = [];
    const rowCount = Math.floor(H / (fontSize + 6));
    for (let r=0;r<rowCount;r++){
      const midY = r * (fontSize + 6) + fontSize/2;
      const zoneIndex = Math.floor((midY / H) * zones.length);
      const zone = zones[zoneIndex] || zones[0];
      rows.push({
        y: r * (fontSize + 6),
        x: Math.random() * W,
        speed: (0.6 + Math.random()*2.8) * (zone ? zone.speedMul : 1),
        density: zone ? zone.density : 0.5
      });
    }
  }

  initStreams();
  initRows();

  function draw(speedMultiplier = 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 0, W, H);

    ctx.font = `${fontSize}px monospace`;

    for (let col of columns) {
      const zoneIndex = Math.floor((col.x / W) * zones.length);
      const zone = zones[zoneIndex] || zones[0];
      const toDraw = Math.round( (1 + zone.density*6) );
      for (let k=0;k<toDraw;k++){
        const yy = col.y - k * fontSize * 0.8;
        if (yy < 0 || yy > H) continue;
        const opacity = zone.high ? (0.7 - k*0.06) : (0.25 - k*0.03);
        ctx.fillStyle = `rgba(0,255,102,${Math.max(0,opacity)})`;
        const bit = Math.random() > 0.5 ? '1' : '0';
        ctx.fillText(bit, col.x, yy);
      }
      col.y += col.speed * 0.6 * speedMultiplier;
      if (col.y > H + 100) col.y = -Math.random()*200;
      if (Math.random() > 0.995) col.speed *= (0.8 + Math.random()*1.6);
    }

    for (let row of rows) {
      const zoneIndex = Math.floor((row.y / H) * zones.length);
      const zone = zones[zoneIndex] || zones[0];
      const toDraw = Math.round( (1 + zone.density*10) );
      for (let k=0;k<toDraw;k++){
        const xx = row.x + k * fontSize * 0.9;
        if (xx < 0 || xx > W) continue;
        const opacity = zone.high ? (0.55 - k*0.04) : (0.15 - k*0.02);
        ctx.fillStyle = `rgba(0,255,102,${Math.max(0,opacity)})`;
        const bit = Math.random() > 0.5 ? '1' : '0';
        ctx.fillText(bit, xx, row.y);
      }
      row.x += row.speed * 0.6 * speedMultiplier;
      if (row.x > W + 200) row.x = -Math.random()*300;
      if (Math.random() > 0.995) row.speed *= (0.7 + Math.random()*1.5);
    }

    for (let z of zones) {
      if (z.high && Math.random() > 0.6) {
        ctx.strokeStyle = `rgba(0,255,102,0.02)`;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      }
    }
  }

  let running = true;
  let globalSpeed = 1;
  function loop(){
    if (!running) return;
    draw(globalSpeed);
    requestAnimationFrame(loop);
  }
  loop();

  window._HackerMatrix = {
    setSpeed: s => { globalSpeed = s; },
    pause: () => { running = false; },
    resume: () => { if (!running) { running = true; loop(); } },
    rebuild: () => { initStreams(); initRows(); }
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  const consoleEl = document.getElementById('console');
  const beginBtn = document.getElementById('beginBtn');
  const stopBtn = document.getElementById('stopBtn');
  const clearBtn = document.getElementById('clearBtn');
  const targetInput = document.getElementById('targetInput');
  const speedRange = document.getElementById('speedRange');
  const fakeDataEl = document.getElementById('fakeData');
  const credsEl = document.getElementById('creds');
  const logsEl = document.getElementById('logs');
  const progressBar = document.getElementById('progressBar');

  const fictionalProfiles = [
    {name:"Ava North", email:"ava.north@demo.com", phone:"+91-70000-00001", note:"Demo user"},
    {name:"Rhea Lane", email:"rhea.lane@demo.org", phone:"+44-7700-900900", note:"Fictional"},
    {name:"Zoe March", email:"zoe.march@sample.net", phone:"+1-555-0172", note:"Test account"},
    {name:"Mira Vale", email:"mira.vale@demo.io", phone:"+61-412-345678", note:"Test profile"}
  ];

  function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

  async function typeLine(text){
    const line = document.createElement('div');
    line.className = 'line';
    consoleEl.appendChild(line);
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    consoleEl.appendChild(cursor);
    consoleEl.scrollTop = consoleEl.scrollHeight;
    const base = Math.max(1, parseInt(speedRange.value, 10));
    for (let i=0;i<text.length;i++){
      line.textContent += text[i];
      consoleEl.scrollTop = consoleEl.scrollHeight;
      window._HackerMatrix.setSpeed( Math.max(0.2, base / 40) );
      await sleep(20 + Math.floor(Math.random()*base));
    }
    await sleep(60);
    cursor.remove();
    const br = document.createElement('div');
    br.style.height = '2px';
    consoleEl.appendChild(br);
    consoleEl.scrollTop = consoleEl.scrollHeight;
  }

  function setProgress(pct){ if (progressBar) progressBar.style.width = pct + '%'; }

  function buildSequence(target) {
    return [
      `> operator: Unknown Girl...`,
      `> target: ${target}`,
      `> host init:[ OK ] Loading module:...`,
      `> scaning local endpoints....192.168.1.12:22 OPEN ssh
      192.168.1.15:80 OPEN http...`,
      `> probing (simulated) services...`,
      `> enumerating demo endpoints...`,
      `> launching mock payload...`,
      `> capturing fictional memory dump...`,
      `> decrypting demo archive...`,
      `> packaging demo payload...`,
      `> transferring to demo drop...`,
      `> clearing simulation traces...`,
      `> simulation complete — all displayed data is fictional ✅`
    ];
  }

  function showSuccessFlash(message = '🎯 TARGET SUCCESSFUL!') {
    const flash = document.createElement('div');
    flash.className = 'target-flash';
    flash.textContent = message;
    document.body.appendChild(flash);

    // SOUND EFFECTS
    const beep = new Audio('https://cdn.pixabay.com/download/audio/2021/08/04/audio_64b9fb5829.mp3?filename=beep-7090.mp3');
    const click = new Audio('https://cdn.pixabay.com/download/audio/2022/03/15/audio_2b1f8cc97b.mp3?filename=click-124467.mp3');
    beep.volume = 0.8;
    click.volume = 0.4;
    // try to play (catch silence if autoplay blocked)
    beep.play().catch(()=>{});
    setTimeout(() => click.play().catch(()=>{}), 220);

    setTimeout(() => {
      flash.classList.add('fade-out');
      setTimeout(() => flash.remove(), 900);
    }, 3000);
  }

  let runningSimulation = false;
  async function runSimulation(){
    if (runningSimulation) return;
    runningSimulation = true;
    beginBtn.disabled = true;
    stopBtn.disabled = false;
    clearBtn.disabled = true;
    targetInput.disabled = true;
    consoleEl.innerHTML = '';
    if (fakeDataEl) fakeDataEl.textContent = '-- extracting --';
    if (credsEl) credsEl.textContent = '-- extracting --';
    if (logsEl) logsEl.textContent = '-- generating --';
    setProgress(0);

    const target = (targetInput.value || 'demo-target').trim();
    const seq = buildSequence(target);

    const ascii = ["  .-''''''-."," /  _    _  \\","|  (o)  (o)  |","|     __     |","|  .-'.'-.   |"," \\  `---'  /","  '-.___.-'" ].join('\n');
    for (const l of ascii.split('\n')) {
      await typeLine(l);
    }
    await sleep(200);

    for (let i=0;i<seq.length;i++){
      if (!runningSimulation) break;
      await typeLine(seq[i]);
      const pct = Math.round(((i+1)/seq.length)*100);
      setProgress(pct);

      if (i === 4) {
        const p = fictionalProfiles[Math.floor(Math.random()*fictionalProfiles.length)];
        if (fakeDataEl) fakeDataEl.textContent = `Name: ${p.name}\nEmail: ${p.email}\nPhone: ${p.phone}\nNote: ${p.note}`;
      }
      if (i === 6 && credsEl) {
        credsEl.textContent = `admin_demo : s@l0n1_demo`;
      }
      if (i === 8 && logsEl) {
        logsEl.textContent = `2025-11-09 10:55 simulated-session started\n2025-11-09 10:56 simulated-session closed`;
      }

      if (Math.random() > 0.85) window._HackerMatrix.rebuild();

      await sleep(200 + Math.random()*900);
    }

    if (runningSimulation) {
      await typeLine('> session terminated. ALL DATA IS FICTIONAL.');
      setProgress(100);
      setTimeout(() => showSuccessFlash(`🎯TARGET SUCCESSFUL — ${target.toUpperCase()}`), 300);
    } else {
      await typeLine('> session stopped by user (simulation paused).');
    }

    beginBtn.disabled = false;
    stopBtn.disabled = true;
    clearBtn.disabled = false;
    targetInput.disabled = false;
    runningSimulation = false;
    const base = Math.max(1, parseInt(speedRange.value || '24', 10));
    window._HackerMatrix.setSpeed(Math.max(0.2, base/40));
  }

  stopBtn.addEventListener('click', () => {
    runningSimulation = false;
    stopBtn.disabled = true;
  });

  beginBtn.addEventListener('click', runSimulation);
  targetInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runSimulation(); });

  clearBtn.addEventListener('click', () => {
    consoleEl.innerHTML = '';
    if (fakeDataEl) fakeDataEl.textContent = '-- nothing yet --';
    if (credsEl) credsEl.textContent = 'demo_user : demo_pass';
    if (logsEl) logsEl.textContent = 'no logs';
    setProgress(0);
  });

  speedRange.addEventListener('input', () => {
    const base = Math.max(1, parseInt(speedRange.value || '24', 10));
    window._HackerMatrix.setSpeed(Math.max(0.2, base / 40));
  });

  speedRange.dispatchEvent(new Event('input'));
});
