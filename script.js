document.addEventListener("DOMContentLoaded", () => {
  const stage1 = document.getElementById("stage1");
  const stage2 = document.getElementById("stage2");
  const stageFog = document.getElementById("stageFog");
  const stage3 = document.getElementById("stage3");
  const stage4 = document.getElementById("stage4");

  const heartWreath = document.getElementById("heartWreath");
  const silkCloth = document.getElementById("silkCloth");
  const stage2Photo = document.getElementById("stage2Photo");
  const openCurtainBtn = document.getElementById("openCurtainBtn");

  // Elemen Kaca Berembun
  const fogCanvas = document.getElementById("fogCanvas");
  const fogCtx = fogCanvas.getContext("2d", { willReadFrequently: true });
  const fogFrameInner = document.getElementById("fogFrameInner");
  const fogBubble = document.getElementById("fogBubble");
  const fogTextPrompt = document.getElementById("fogTextPrompt");
  const fogClearedState = document.getElementById("fogClearedState");
  const nextFromFogBtn = document.getElementById("nextFromFogBtn");

  const nextToLetterBtn = document.getElementById("nextToLetterBtn");
  const replayBtn = document.getElementById("replayBtn");

  const bgm = document.getElementById("bgm");
  const musicToggle = document.getElementById("musicToggle");

  let isMusicPlaying = false;
  let petalsActive = false;
  let isWiping = false;
  let fogCleared = false;
  let strokeCount = 0;

  // 1. Generate Rangkaian Bunga Hati di Halaman 1
  function buildHeartWreath() {
    const colors = [
      "#e89cab",
      "#f2b6c1",
      "#d97c8e",
      "#6e2d39",
      "#f5cad2",
      "#8c3b4a",
    ];
    const totalFlowers = 54;
    const centerX = 180;
    const centerY = 165;
    const scale = 9.0;

    for (let i = 0; i < totalFlowers; i++) {
      const t = (Math.PI * 2 * i) / totalFlowers;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );

      const jitterX = (Math.random() - 0.5) * 7;
      const jitterY = (Math.random() - 0.5) * 7;
      const size = 20 + Math.random() * 13;

      const flower = document.createElement("div");
      flower.className = "flower-dot";
      flower.style.width = `${size}px`;
      flower.style.height = `${size}px`;
      flower.style.left = `${centerX + x * scale + jitterX}px`;
      flower.style.top = `${centerY + y * scale + jitterY}px`;
      flower.style.backgroundColor =
        colors[Math.floor(Math.random() * colors.length)];

      heartWreath.appendChild(flower);
    }
  }

  buildHeartWreath();

  // 2. Transisi Halaman Crossfade Mulus (Tanpa Kedipan Gelap)
  function goToStage(fromStage, toStage) {
    if (toStage === stageFog) {
      initFogCanvas();
    }

    fromStage.classList.add("leaving");
    fromStage.classList.remove("active");
    toStage.classList.add("active");

    setTimeout(() => {
      fromStage.classList.remove("leaving");
    }, 800);
  }

  // 3. Kontrol BGM Musik
  function startMusic() {
    if (!isMusicPlaying) {
      bgm
        .play()
        .then(() => {
          isMusicPlaying = true;
          musicToggle.classList.remove("music-hidden");
          musicToggle.classList.add("playing");
        })
        .catch(() => {
          musicToggle.classList.remove("music-hidden");
        });
    }
  }

  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (bgm.paused) {
      bgm.play();
      isMusicPlaying = true;
      musicToggle.classList.add("playing");
    } else {
      bgm.pause();
      isMusicPlaying = false;
      musicToggle.classList.remove("playing");
    }
  });

  // Tahap 1 -> Tahap 2
  stage1.addEventListener("click", () => {
    startMusic();
    goToStage(stage1, stage2);
  });

  // Tahap 2 (Buka Kain) -> Tahap 3 (Kaca Berembun)
  openCurtainBtn.addEventListener("click", () => {
    openCurtainBtn.disabled = true;
    silkCloth.classList.add("opened");
    stage2Photo.classList.add("revealed");

    setTimeout(() => {
      goToStage(stage2, stageFog);
    }, 1350);
  });

  // 4. Inisialisasi & Interaksi Kaca Berembun
  function initFogCanvas() {
    const width = fogFrameInner.clientWidth || 210;
    const height = fogFrameInner.clientHeight || 260;
    fogCanvas.width = width;
    fogCanvas.height = height;

    fogCtx.save();
    fogCtx.globalCompositeOperation = "source-over";
    fogCtx.clearRect(0, 0, width, height);

    // Lapisan dasar embun kaca hangat
    const fogGrad = fogCtx.createLinearGradient(0, 0, width, height);
    fogGrad.addColorStop(0, "rgba(236, 231, 222, 0.96)");
    fogGrad.addColorStop(0.5, "rgba(224, 217, 206, 0.95)");
    fogGrad.addColorStop(1, "rgba(232, 226, 216, 0.97)");
    fogCtx.fillStyle = fogGrad;
    fogCtx.fillRect(0, 0, width, height);

    // Butiran embun air halus di permukaan kaca
    for (let i = 0; i < 320; i++) {
      const dx = Math.random() * width;
      const dy = Math.random() * height;
      const radius = 0.8 + Math.random() * 2.4;
      fogCtx.beginPath();
      fogCtx.arc(dx, dy, radius, 0, Math.PI * 2);
      fogCtx.fillStyle =
        i % 2 === 0 ? "rgba(255, 255, 255, 0.28)" : "rgba(185, 174, 158, 0.16)";
      fogCtx.fill();
    }
    fogCtx.restore();
  }

  function getPointerPos(e) {
    const rect = fogCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * fogCanvas.width,
      y: ((clientY - rect.top) / rect.height) * fogCanvas.height,
    };
  }

  function wipeAt(x, y) {
    if (fogCleared) return;

    fogCtx.save();
    fogCtx.globalCompositeOperation = "destination-out";

    const brushRadius = 28;
    const brushGrad = fogCtx.createRadialGradient(x, y, 4, x, y, brushRadius);
    brushGrad.addColorStop(0, "rgba(0, 0, 0, 1)");
    brushGrad.addColorStop(0.65, "rgba(0, 0, 0, 0.85)");
    brushGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

    fogCtx.fillStyle = brushGrad;
    fogCtx.beginPath();
    fogCtx.arc(x, y, brushRadius, 0, Math.PI * 2);
    fogCtx.fill();
    fogCtx.restore();

    strokeCount++;

    // Munculkan 1 bubble teks di bagian bawah setelah mulai diusap
    if (strokeCount > 14 && !fogBubble.classList.contains("revealed")) {
      fogBubble.classList.add("revealed");
    }

    // Cek progress setiap beberapa usapan agar responsif
    if (strokeCount % 12 === 0) {
      checkFogCleared();
    }
  }

  function checkFogCleared() {
    if (fogCleared) return;
    const { width, height } = fogCanvas;
    if (!width || !height) return;

    const pixels = fogCtx.getImageData(0, 0, width, height).data;
    let remainingFog = 0;
    const totalPixels = pixels.length / 4;

    // Hitung piksel yang masih tertutup embun pekat (alpha > 130)
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 130) {
        remainingFog++;
      }
    }

    const remainingRatio = remainingFog / totalPixels;

    // Jika lebih dari ~50% area embun sudah diusap, selesaikan tahap ini
    if (remainingRatio < 0.5) {
      fogCleared = true;
      fogCanvas.classList.add("cleared");
      fogBubble.classList.add("revealed");

      fogTextPrompt.style.display = "none";
      fogClearedState.classList.add("visible");
    }
  }

  // Pasang listener usap layar sekali saja saat load
  fogCanvas.addEventListener("mousedown", (e) => {
    isWiping = true;
    const pos = getPointerPos(e);
    wipeAt(pos.x, pos.y);
  });

  fogCanvas.addEventListener("mousemove", (e) => {
    if (!isWiping) return;
    const pos = getPointerPos(e);
    wipeAt(pos.x, pos.y);
  });

  window.addEventListener("mouseup", () => {
    if (isWiping) {
      isWiping = false;
      checkFogCleared();
    }
  });

  fogCanvas.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      isWiping = true;
      const pos = getPointerPos(e);
      wipeAt(pos.x, pos.y);
    },
    { passive: false },
  );

  fogCanvas.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      if (!isWiping) return;
      const pos = getPointerPos(e);
      wipeAt(pos.x, pos.y);
    },
    { passive: false },
  );

  window.addEventListener("touchend", () => {
    if (isWiping) {
      isWiping = false;
      checkFogCleared();
    }
  });

  // Tahap 3 ("terus?") -> Tahap 4 (Dua Cermin)
  nextFromFogBtn.addEventListener("click", () => {
    goToStage(stageFog, stage3);
  });

  // Tahap 4 ("lanjut") -> Tahap 5 (Surat + Kelopak Bunga)
  nextToLetterBtn.addEventListener("click", () => {
    goToStage(stage3, stage4);
    petalsActive = true;

    const paragraphs = document.querySelectorAll("#letterBody p");
    paragraphs.forEach((p, index) => {
      setTimeout(
        () => {
          p.classList.add("visible");
        },
        650 + index * 650,
      );
    });
  });

  // Putar Ulang dari Awal
  replayBtn.addEventListener("click", () => {
    petalsActive = false;

    // Reset Tahap 2
    silkCloth.classList.remove("opened");
    stage2Photo.classList.remove("revealed");
    openCurtainBtn.disabled = false;

    // Reset Tahap 3 (Kaca Berembun)
    fogCleared = false;
    strokeCount = 0;
    fogCanvas.classList.remove("cleared");
    fogBubble.classList.remove("revealed");
    fogTextPrompt.style.display = "block";
    fogClearedState.classList.remove("visible");

    // Reset Tahap 5 (Surat)
    document.querySelectorAll("#letterBody p").forEach((p) => {
      p.classList.remove("visible");
    });

    goToStage(stage4, stage1);
  });

  // 5. Efek Kelopak Bunga Berjatuhan (HTML5 Canvas)
  const canvas = document.getElementById("petalCanvas");
  const ctx = canvas.getContext("2d");
  let petals = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function createPetal() {
    const petalColors = [
      "rgba(238, 174, 186, 0.78)",
      "rgba(247, 206, 214, 0.82)",
      "rgba(222, 145, 160, 0.72)",
      "rgba(255, 232, 236, 0.85)",
    ];
    return {
      x: Math.random() * canvas.width,
      y: -20,
      size: 7 + Math.random() * 8,
      speedY: 1.1 + Math.random() * 1.4,
      speedX: (Math.random() - 0.5) * 1.1,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      swayOffset: Math.random() * 100,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
    };
  }

  function animatePetals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (petalsActive && petals.length < 42 && Math.random() < 0.25) {
      petals.push(createPetal());
    }

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.y * 0.015 + p.swayOffset) * 0.55;
      p.angle += p.spin;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.8,
        -p.size * 0.5,
        p.size * 0.8,
        p.size * 0.6,
        0,
        p.size,
      );
      ctx.bezierCurveTo(
        -p.size * 0.8,
        p.size * 0.6,
        -p.size * 0.8,
        -p.size * 0.5,
        0,
        -p.size,
      );
      ctx.fill();
      ctx.restore();

      if (p.y > canvas.height + 25) {
        petals.splice(i, 1);
      }
    }

    requestAnimationFrame(animatePetals);
  }

  animatePetals();
});
