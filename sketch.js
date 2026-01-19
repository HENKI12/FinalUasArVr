let capture;
let duckModel, fishModel;
let duckTex, fishTex;
let duckSound, fishSound, tapSound;
let bgMusic; // Variabel untuk backsound
let activeModel = null;
let activeTex = null;
let activeSound = null;
let objects = [];
let cameraStarted = false;
let startBtn;
let placementEnabled = false;




function preload() {
  duckModel = loadModel('duck.obj', true);
  fishModel = loadModel('fish.obj', true);
  duckTex = loadImage('duck.jpg');
  fishTex = loadImage('fish.jpg');
  duckSound = loadSound('bebek.mp3');
  fishSound = loadSound('ikan.mp3');
  tapSound = loadSound('tap.mp3');
  // === MUAT BACKSOUND ===
  bgMusic = loadSound('nature.mp3');
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight, WEBGL);
  
  startBtn = createButton('Mulai Kamera AR');
  startBtn.position(width / 2 - 100, height / 2 + 120);
  startBtn.size(200, 50);
  startBtn.style('font-size', '18px');
  startBtn.style('background', '#4caf50');
  startBtn.style('color', '#fff');
  startBtn.style('border', 'none');
  startBtn.style('border-radius', '10px');
  startBtn.mousePressed(startCamera);
  
  duckSound.setVolume(0.7);
  fishSound.setVolume(0.7);
  tapSound.setVolume(0.6);
  
  // === PENGATURAN BACKSOUND ===
  bgMusic.setVolume(0.4); // Volume agar tidak terlalu keras
  bgMusic.loop();         // Setel agar terus berulang
}

function startCamera() {
  userStartAudio(); // Memastikan audio diizinkan oleh browser
  
  // === PLAY BACKSOUND SAAT MULAI ===
  if (!bgMusic.isPlaying()) {
    bgMusic.play();
  }

  if (cameraStarted) return;
  capture = createCapture({
    video: { facingMode: { ideal: "environment" } },
    audio: false
  });
  capture.size(width, height);
  capture.hide();
  cameraStarted = true;
  startBtn.remove();
}

function draw() {
  background(0);
  // === CAMERA BACKGROUND ===
  if (cameraStarted && capture) {
    push();
    translate(-width / 2, -height / 2);
    image(capture, 0, 0, width, height);
    pop();
    drawingContext.clear(drawingContext.DEPTH_BUFFER_BIT);
  }

  // === LIGHTING ===
  // === BASE LIGHT (soft global light)
ambientLight(90);

// === MAIN SUN LIGHT (arah cahaya utama)
directionalLight(
  255, 255, 255,
  -0.3, -0.5, -1
);

// === FILL LIGHT (isi bayangan)
directionalLight(
  120, 120, 120,
  0.5, 0.2, -0.3
);

// === HIGHLIGHT / SHINE
pointLight(
  255, 255, 255,
  0, -200, 300
);

  drawReticle();

  // === DRAW OBJECT ===
  for (let o of objects) {
  push();

  let floatY = sin(frameCount * 0.05 + o.seed) * 10;
  translate(o.pos.x, o.pos.y + floatY, o.pos.z);

  // === ROTATION (stabil & natural)
  rotateY(frameCount * 0.02);
rotateX(-HALF_PI);
rotateX(PI);



  // === MATERIAL POLISH
  ambientMaterial(255);
  specularMaterial(255);
  shininess(90);
  texture(o.tex);

  scale(1.5);
  model(o.model);

  pop();
 }
}

function drawReticle() {
  push();
  translate(0, 0, -600);
  noFill();
  stroke(0, 255, 120);
  strokeWeight(3);
  circle(0, 0, 60);
  line(-30, 0, 30, 0);
  line(0, -30, 0, 30);
  pop();
}

function mousePressed() {
  // BLOK TAP PADA AREA UI
  if (
    mouseY > height - 120 || // area tombol bawah
    !cameraStarted ||
    !activeModel ||
    !placementEnabled
  ) {
    return false;
  }

  let x = mouseX - width / 2;
  let y = mouseY - height / 2;

  objects.push({
    model: activeModel,
    tex: activeTex,
    pos: createVector(x, y, -600),
    seed: random(1000)
  });

  if (activeSound) activeSound.play();

  return false; // JANGAN disable placement
}


function selectAsset(name) {
  if (name === 'duck') {
    activeModel = duckModel;
    activeTex = duckTex;
    activeSound = duckSound;
  }

  if (name === 'fish') {
    activeModel = fishModel;
    activeTex = fishTex;
    activeSound = fishSound;
  }

  placementEnabled = true; // AKTIF TERUS
  tapSound.play();

  document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
  document
    .querySelector(`button[onclick="selectAsset('${name}')"]`)
    .classList.add('active');
}


function resetAR() {
  objects = [];
  activeModel = null;
  activeTex = null;
  activeSound = null;
  tapSound.play();
  document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (capture) capture.size(width, height);
}