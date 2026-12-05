function fitScene() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  scene.style.transform = `scale(${s})`;
  return s;
}
let scale = fitScene();
addEventListener("resize", () => (scale = fitScene()));

// avatar
let avatar = document.querySelector("#avatar");
let avatar_x = 800;
let avatar_y = 600;
let skip = 20;
const frames = {
  ArrowUp: ["back_walk_1.png", "back_walk_2.png"],
  ArrowDown: ["front_walk_1.png", "front_walk_2.png"],
  ArrowLeft: ["left_walk_1.png", "left_walk_2.png"],
  ArrowRight: ["right_walk_1.png", "right_walk_2.png"],
};
let step = 0;
let archive_button = document.querySelector("#archive-button");
let archived_objects = 0;

//name, dialog, archivingImage, transformedImage, completed
const objects = [
  {
    name: "monkey",
    dialog: "My favorite stuffed animal, reminiscent of Curious George",
    halfwayDialog:
      "He feels a bit matted and his tails hanging on by threads. Can’t believe how many places he’s traveled with me.",
    archivingImage: "./assets/monkey/monkey_1.png",
    transformedImage: "./assets/monkey/monkey_9.png",
    completed: false,
    progress: 0,
  },
  {
    name: "clock",
    dialog: "A flipclock I got as a gift from my brothers for graduation",
    halfwayDialog:
      "In a weird way, I’ve always loved the feeling of the smooth plastic. I’ve never noticed until now that the paint on the cards is raised.",
    archivingImage: "./assets/clock/clock_1.png",
    transformedImage: "./assets/clock/clock_9.png",
    completed: false,
    progress: 0,
  },
  {
    name: "jacket",
    dialog: "My brother gave me this. I've since outgrown it",
    halfwayDialog:
      "The sections which I dyed feel a bit weaker than the rest. Have the cuffs always been this malleable? ",
    archivingImage: "./assets/jacket/jacket_1.png",
    transformedImage: "./assets/jacket/jacket_9.png",
    completed: false,
    progress: 0,
  },
  {
    name: "pillow",
    dialog: "Sewn by my mother, I've had this for as long as I can remember",
    halfwayDialog:
      "The seams have been loose for years now, but they’ve still managed to hang on. I wish I had more of this fabric.",
    archivingImage: "./assets/pillow/pillow_1.png",
    transformedImage: "./assets/pillow/pillow_1.png",
    completed: false,
    progress: 0,
  },
  {
    name: "card",
    dialog: "A christmas present from my niece",
    halfwayDialog:
      "Wow she used the high quality paper too, and the high quality crayons I guess.",
    archivingImage: "./assets/card/card_1.png",
    transformedImage: "./assets/card/card_9.png",
    completed: false,
    progress: 0,
  },
  {
    name: "sandbox",
    dialog:
      "With this, I can try to revisit the items in my room. It’s all randomized though, so I won’t know what I get until I dig it up.",
    archivingImage: "./assets/sandbox.png",
    transformedImage: "./assets/sandbox.png",
    completed: false,
    progress: 0,
  },
];

// gloves and hand

const GLOVE = "./assets/glove.png";
const HAND = "./assets/hand.png";

// collissions
let curState = "start"; //options are walking, dialog, archiving, future, adced more... wiill be back
let phase = "start"; //either start or walking or future
let curObject = null;
let textbox = document.querySelector("#textbox");
let dialog = document.querySelector("#dialog");
let popup = document.querySelector("#archiving-popup");
let archiveImage = document.querySelector("#archiving-obj");
let gloves = document.querySelector("#gloves");
let remaining = document.querySelector("#remaining");

function setState(next) {
  curState = next;
}

function setFrame(key) {
  step = (step + 1) % 2;
  avatar.style.setProperty("--img", `url(./assets/walk/${frames[key][step]})`);
}

let event = "";

function open_dialog(object) {
  if (object.completed) return;
  curObject = object;
  setState("dialog");
  textbox.style.display = "block";
  dialog.textContent = object.dialog;
}

function close_dialog() {
  curObject = null;
  curState = phase;
  textbox.style.display = "none";
}

// startup logic

let start_button = document.querySelector("#start-button");
let title = document.querySelector("#title");
let name = document.querySelector("#name");
function start() {
  title.style.display = "none";
  name.style.display = "none";
  textbox.style.display = "block";
  dialog.textContent =
    "Leaving this room feels like leaving a part of myself behind. Getting a job always felt like an abstract idea. Since when did it come so fast?";
}

archive_button.textContent = "-->";
archive_button.style.left = "730px";
archive_button.style.top = "150px";
start_button.addEventListener("click", () => {
  start_button.style.display = "none";
  start();
});

function start2() {
  dialog.textContent =
    "I wish I could bring everything but I know I don’t have the room. Getting them into my archive is my next best choice. Where did I put my gloves?";
  curState = "findGloves";
}

function start3() {
  dialog.textContent =
    "I still find the tech behind these crazy. Nanobots to capture what my fingers feel sounds insane, but it’ll let me reexperience it in the future. ";
  dialog.style.fontSize = "1.85rem";
  archive_button.textContent = "--> Put on Gloves";
  archive_button.style.top = "150px";
  curState = "glovesOn";
}

function archive_item() {
  if (curState === "arrived") {
    startFuture();
    return;
  }

  if (curState === "futureIntro") {
    textbox.style.display = "none";
    phase = "future";
    setState("future");
    return;
  }

  if (curState === "digDone") {
    textbox.style.display = "none";
    startTouch();
    return;
  }

  if (curState === "transitioning") {
    objIndex++;
    textbox.style.display = "none";
    if (objIndex < sandboxObjects.length) startDig();
    else startEnding();
    return;
  }

  if (curState === "start") {
    start2();
    return;
  }

  if (curState === "findGloves") {
    dialog.innerHTML =
      "Let's look for these gloves <br> <br> hint: use arrow keys";
    archive_button.style.display = "none";

    return;
  }

  if (curState === "glovesOn") {
    gloves.style.display = "none";
    dialog.style.fontSize = "2rem";
    dialog.textContent = "Now what should we start with?";
    archive_button.style.display = "none";
    remaining.style.display = "block";
    curState = "walking";
    phase = "walking";
    return;
  }
  popup.style.display = "block";
  textbox.style.display = "none";
  if (phase === "future") {
    hands.src = HAND;
    startDig();
    return;
  }

  hands.src = GLOVE;
  stage = "dig";
  stageProgress = 0;
  lastShownFrame = 0;
  preloadObject(curObject);
  archiveImage.src = curObject.archivingImage;
  progressFill.style.width = "0%";
  setState("archiving");
  resetHands();
  startRubLoop();
}

function check_for_event() {
  if (phase == "walking") {
    archive_button.textContent = "--> add to archive";
    archive_button.style.display = "block";
    // monkey
    if (
      avatar_x >= 180 &&
      avatar_x <= 320 &&
      avatar_y >= 380 &&
      avatar_y <= 520
    ) {
      open_dialog(objects[0]);
      // clock
    } else if (
      avatar_x >= 200 &&
      avatar_x <= 460 &&
      avatar_y >= 100 &&
      avatar_y <= 240
    ) {
      open_dialog(objects[1]);
      // jacket
    } else if (
      avatar_x >= 860 &&
      avatar_x <= 1060 &&
      avatar_y >= 20 &&
      avatar_y <= 200
    ) {
      open_dialog(objects[2]);
      //pillow
    } else if (
      avatar_x >= 1020 &&
      avatar_x <= 1280 &&
      avatar_y >= 360 &&
      avatar_y <= 500
    ) {
      open_dialog(objects[3]);
      //card
    } else if (
      avatar_x >= 1480 &&
      avatar_x <= 1640 &&
      avatar_y >= 80 &&
      avatar_y <= 240
    ) {
      open_dialog(objects[4]);
    } else {
      close_dialog();
    }
  }
  if (phase == "future") {
    archive_button.textContent = "--> pick up sandbox";
    if (
      avatar_x >= 580 &&
      avatar_x <= 800 &&
      avatar_y >= 200 &&
      avatar_y <= 360
    ) {
      open_dialog(objects[5]);
    } else {
      close_dialog();
    }
  }
  if (phase == "start") {
    textbox.style.display = "block";

    archive_button.textContent = "--> pick up gloves";
    archive_button.style.display = "block";
    if (
      avatar_x >= 1120 &&
      avatar_x <= 1380 &&
      avatar_y >= 140 &&
      avatar_y <= 300
    ) {
      start3();
    } else {
      textbox.style.display = "none";
    }
  }
}

window.addEventListener("keydown", (e) => {
  if (
    curState == "walking" ||
    curState == "dialog" ||
    curState == "future" ||
    curState == "ending" ||
    curState == "findGloves"
  ) {
    switch (e.key) {
      case "ArrowUp":
        avatar_y -= skip;
        avatar.style.top = avatar_y + "px";
        break;
      case "ArrowDown":
        avatar_y += skip;
        avatar.style.top = avatar_y + "px";
        break;
      case "ArrowLeft":
        avatar_x -= skip;
        avatar.style.left = avatar_x + "px";
        break;
      case "ArrowRight":
        avatar_x += skip;
        avatar.style.left = avatar_x + "px";
        break;
    }
    setFrame(e.key);
    check_for_event();
  }
});

const archiveButton = document.getElementById("archive-button");
archiveButton.addEventListener("click", archive_item);

function exitArchive() {
  popup.style.display = "none";
  stopRubLoop();
  endArchiveButton.style.display = "none";
  archived_objects += 1;
  remaining.textContent = `${archived_objects} of 5`;

  if (archived_objects === 5) {
    arrived();
    return;
  }
  curState = phase;
}

const endArchiveButton = document.getElementById("archive-over");
endArchiveButton.addEventListener("click", exitArchive);

// archive
let hands = document.querySelector("#glove");
let rubTarget = archiveImage;
const progressFill = document.querySelector("#progress");
const RUB_SECONDS = 5;

let dragging = false;
let handsX = 0,
  handsY = 0;
let grabOffsetX = 0,
  grabOffsetY = 0;
let lastFrameTime = null;
let rafId = null;

function toSceneCoords(e) {
  const rec = scene.getBoundingClientRect();
  return {
    x: (e.clientX - rec.left) / scale - popup.offsetLeft,
    y: (e.clientY - rec.top) / scale - popup.offsetTop,
  };
}

hands.addEventListener("pointerdown", (e) => {
  if (curState !== "archiving" && curState !== "transitioning") return;
  e.preventDefault();
  dragging = true;
  hands.setPointerCapture(e.pointerId);

  handsX = hands.offsetLeft + hands.offsetWidth / 2;
  handsY = hands.offsetTop + hands.offsetHeight / 2;

  const p = toSceneCoords(e);
  grabOffsetX = p.x - handsX;
  grabOffsetY = p.y - handsY;
});

hands.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const p = toSceneCoords(e);
  handsX = p.x - grabOffsetX;
  handsY = p.y - grabOffsetY;
  hands.style.left = handsX - hands.offsetWidth / 2 + "px";
  hands.style.top = handsY - hands.offsetHeight / 2 + "px";
});

hands.addEventListener("pointerup", endDrag);
hands.addEventListener("pointercancel", endDrag);

function endDrag() {
  dragging = false;
}

function handsOverObject() {
  const r = rubTarget;
  const box = {
    x: r.offsetLeft,
    y: r.offsetTop,
    w: r.offsetWidth,
    h: r.offsetHeight,
  };
  return (
    handsX > box.x &&
    handsX < box.x + box.w &&
    handsY > box.y &&
    handsY < box.y + box.h
  );
}

function startRubLoop() {
  lastFrameTime = null;
  rafId = requestAnimationFrame(rubLoop);
}

function finishRubbing() {
  curObject.completed = true;
  archiveImage.src = curObject.transformedImage;
}

function rubLoop(time) {
  if (lastFrameTime === null) lastFrameTime = time;
  const dt = (time - lastFrameTime) / 1000;
  lastFrameTime = time;

  if (dragging && handsOverObject()) {
    const seconds = stage === "touch" ? TOUCH_SECONDS : RUB_SECONDS;
    stageProgress = Math.min(1, stageProgress + dt / seconds);
    progressFill.style.width = stageProgress * 100 + "%";
  }

  if (
    phase === "walking" &&
    stageProgress >= 0.5 &&
    stageProgress <= 0.75 &&
    curState === "archiving"
  ) {
    textbox.style.display = "block";
    dialog.textContent = curObject.halfwayDialog;
    archive_button.style.display = "none";
  }

  if (
    phase === "walking" &&
    stageProgress >= 0.75 &&
    curState === "archiving"
  ) {
    textbox.style.display = "none";

    archive_button.style.display = "block";
  }
  if (stage === "dig") updateFrame();

  if (stageProgress >= 1) {
    stopRubLoop();
    if (phase === "future") {
      finishStage();
    } else {
      finishRubbing();
      endArchiveButton.style.display = "block";
    }
    return;
  }
  rafId = requestAnimationFrame(rubLoop);
}

function stopRubLoop() {
  cancelAnimationFrame(rafId);
  dragging = false;
}

function resetHands() {
  handsX = 960;
  handsY = 900;
  hands.style.left = handsX - hands.offsetWidth / 2 + "px";
  hands.style.top = handsY - hands.offsetHeight / 2 + "px";
}

// new scene

let background = document.querySelector("#background");

function arrived() {
  remaining.style.display = "none";
  background.style.display = "block";
  textbox.style.display = "block";
  dialog.style.fontSize = "2rem";
  dialog.textContent = "Two years later....";
  archive_button.textContent = "-->";
  archive_button.style.top = "150px";
  archive_button.style.display = "block";
  phase = "arrived";
  setState("arrived");

  // reset avatar position

  avatar_x = 800;
  avatar_y = 600;
  avatar.style.top = "600px";
  avatar.style.left = "800px";
}
let room = document.querySelector("#room");

function startFuture() {
  background.style.display = "none";
  room.style.setProperty("--img", `url(./assets/desk.png)`);
  avatar.style.height = "600px";

  for (const id of ["clock", "card", "monkey", "jacket", "pillow"]) {
    document.querySelector("#" + id).style.display = "none";
  }
  document.querySelector("#sandbox").style.display = "block";

  dialog.textContent =
    "I still haven’t been home in over two years, and the guilt eats me alive. I know it’s impossible to go back though. Where is my sandbox?";
  archive_button.textContent = "-->";
  setState("futureIntro");
}

// function startFuture() {
//   let room = document.querySelector("#room");
//   room.style.setProperty("--img", `url(./assets/desk.png)`);
//   avatar.style.height = "600px";

//   let clock = document.querySelector("#clock");
//   let card = document.querySelector("#card");
//   let monkey = document.querySelector("#monkey");
//   let jacket = document.querySelector("#jacket");
//   let pillow = document.querySelector("#pillow");
//   let sandbox = document.querySelector("#sandbox");
//   clock.style.display = "none";
//   card.style.display = "none";
//   monkey.style.display = "none";
//   jacket.style.display = "none";
//   pillow.style.display = "none";
//   sandbox.style.display = "block";
// }

// sandbox

const TOUCH_SECONDS = 5;

const sandboxObjects = [
  {
    name: "card",
    digDialog:
      "My niece’s card! I wonder how big she’s gotten. If I follow the raised points on the paper, will I be tracing her path of creation?",
    touchDialog:
      "From the grooves of the paper to the small tears at the corners, I treasure it all.",
  },

  {
    name: "monkey",
    digDialog:
      "My monkey! So much regret in not bringing you with me. Are you as soft as I remember? ",
    touchDialog:
      "On every trip, I'd bring him in my backpack, and without fail, we'd always be stopped by TSA...",
  },
  {
    name: "pillow",
    digDialog:
      "Sewn by my mom, my pillow. I’ve had you for as long as I can remember. The holes on the popped seams are big enough to see the stuffing inside. ",
    touchDialog:
      "The fabric is slowly deteriorating, but I don't think I'll ever have the heart to replace it",
  },
];

let objIndex = 0;
let stage = "dig"; //either dig or touch

let stageProgress = 0;
let lastShwonFrame = 0;
const nextButton = document.querySelector("#next-button");
const FRAME_COUNT = 8;
// dig frames: ./assets/sandbox_card/1.png ... 8.png
function framePath(o, n) {
  return phase === "future"
    ? `./assets/sandbox_${o.name}/${n}.png`
    : `./assets/${o.name}/${o.name}_${n}.png`;
}

// final image you touch: ./assets/card/card_9.png
function finalImage(o) {
  return `./assets/${o.name}/${o.name}_9.png`;
}

function preloadObject(o) {
  for (let i = 1; i <= 8; i++) new Image().src = framePath(o, i);
  new Image().src = finalImage(o); // the touch-stage image
}

function activeObject() {
  return phase === "future" ? sandboxObjects[objIndex] : curObject;
}

function updateFrame() {
  const o = activeObject();
  const frame = Math.min(8, Math.floor(stageProgress * 8) + 1);
  if (frame === lastShownFrame) return;
  lastShownFrame = frame;
  archiveImage.src = framePath(o, frame);
}

function startDig() {
  const o = sandboxObjects[objIndex];
  stage = "dig";
  stageProgress = 0;
  lastShownFrame = 0;
  preloadObject(o);
  archiveImage.src = framePath(o, 1);
  progressFill.style.width = "0%";
  setState("archiving");
  resetHands();
  startRubLoop();
}

function startTouch() {
  stage = "touch";
  stageProgress = 0;
  archiveImage.src = finalImage(sandboxObjects[objIndex]);
  progressFill.style.width = "0%";
  setState("archiving");
  resetHands();
  startRubLoop();
}

function finishStage() {
  const o = sandboxObjects[objIndex];
  if (stage === "dig") {
    archiveImage.src = finalImage(o);
    dialog.style.fontSize = "2rem";
    dialog.textContent = o.digDialog;
    archive_button.textContent = "--> touch item";
    archive_button.style.display = "block";
    textbox.style.display = "block";
    setState("digDone");
  } else {
    setState("transitioning");
    dialog.textContent = o.touchDialog;
    archive_button.textContent = "--> next";
    archive_button.style.display = "block";
    textbox.style.display = "block";
    // nextButton.textContent = "--> next";
    // nextButton.style.display = "block";
  }
}

nextButton.addEventListener("click", () => {
  nextButton.style.display = "none";
  objIndex++;
  if (objIndex < sandboxObjects.length) startDig();
  else startEnding();
});
let restart = document.querySelector("#restart");

let endText = document.querySelector("#ending-text");
let theEnd = document.querySelector("#end");
function startEnding() {
  setState("ending");
  popup.style.display = "none";
  curObject.completed = true;
  endText.style.display = "block";
  theEnd.style.display = "block";
  restart.style.display = "block";
}

//preloading all images

const imageCache = [];

function preload(src) {
  const img = new Image();
  img.src = src;
  imageCache.push(img); // keep a reference so it isn't garbage collected
  return img.decode().catch(() => {}); // decode now, ignore missing files
}

function preloadAll() {
  const paths = [];

  // walk frames
  for (const key in frames)
    frames[key].forEach((f) => paths.push(`./assets/walk/${f}`));

  // room, desk, glove, hand, sandbox
  paths.push(
    "./assets/room.png",
    "./assets/desk.png",
    GLOVE,
    HAND,
    "./assets/sandbox.png",
  );

  for (const o of ["monkey", "card", "pillow", "clock", "jacket"])
    paths.push(`./assets/${o}.png`);

  // object frames 1-9
  for (const o of ["monkey", "clock", "jacket", "pillow", "card"]) {
    for (let i = 1; i <= 9; i++) paths.push(`./assets/${o}/${o}_${i}.png`);
  }

  // sandbox frames
  for (const o of ["card", "monkey", "pillow"]) {
    for (let i = 1; i <= 8; i++) paths.push(`./assets/sandbox_${o}/${i}.png`);
  }

  return Promise.all(paths.map(preload));
}

preloadAll();

restart.addEventListener("click", () => location.reload());
