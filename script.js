const imageInput = document.getElementById("imageInput");
const originalCanvas = document.getElementById("originalCanvas");
const simCanvas = document.getElementById("simCanvas");
const statusText = document.getElementById("status");
const simTitle = document.getElementById("simTitle");
const modeButtons = document.querySelectorAll(".mode-btn");

let uploadedImage = null;
let currentMode = "original";

imageInput.addEventListener("change", handleImageUpload);

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentMode = button.dataset.mode;
    updateButtons();
    drawPreview();
  });
});

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      uploadedImage = img;
      drawPreview();
      statusText.textContent = `Loaded: ${file.name}`;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function drawPreview() {
  if (!uploadedImage) return;

  const { width, height } = getDisplaySize(uploadedImage);

  originalCanvas.width = width;
  originalCanvas.height = height;
  simCanvas.width = width;
  simCanvas.height = height;

  const originalCtx = originalCanvas.getContext("2d");
  originalCtx.clearRect(0, 0, width, height);
  originalCtx.drawImage(uploadedImage, 0, 0, width, height);

  const simCtx = simCanvas.getContext("2d");

  if (currentMode === "original") {
    simCtx.clearRect(0, 0, width, height);
    simCtx.drawImage(uploadedImage, 0, 0, width, height);
  } else {
    const imageData = originalCtx.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const result = simulateColorBlindness(r, g, b, currentMode);

      data[i] = result.r;
      data[i + 1] = result.g;
      data[i + 2] = result.b;
    }

    simCtx.putImageData(imageData, 0, 0);
  }

  updateTitle();
}

function simulateColorBlindness(r, g, b, mode) {
  if (mode === "protanopia") {
    return {
      r: clamp(r * 0.567 + g * 0.433 + b * 0.0),
      g: clamp(r * 0.558 + g * 0.442 + b * 0.0),
      b: clamp(r * 0.0 + g * 0.242 + b * 0.758)
    };
  }

  if (mode === "deuteranopia") {
    return {
      r: clamp(r * 0.625 + g * 0.375 + b * 0.0),
      g: clamp(r * 0.7 + g * 0.3 + b * 0.0),
      b: clamp(r * 0.0 + g * 0.3 + b * 0.7)
    };
  }

  if (mode === "tritanopia") {
    return {
      r: clamp(r * 0.95 + g * 0.05 + b * 0.0),
      g: clamp(r * 0.0 + g * 0.433 + b * 0.567),
      b: clamp(r * 0.0 + g * 0.475 + b * 0.525)
    };
  }

  if (mode === "achromatopsia") {
    const gray = clamp(r * 0.299 + g * 0.587 + b * 0.114);
    return { r: gray, g: gray, b: gray };
  }

  return { r, g, b };
}

function getDisplaySize(image) {
  const maxWidth = 500;
  const maxHeight = 400;
  const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);

  return {
    width: Math.round(image.width * scale),
    height: Math.round(image.height * scale)
  };
}

function updateButtons() {
  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === currentMode;
    button.classList.toggle("active", isActive);
  });
}

function updateTitle() {
  const titles = {
    original: "Simulated: Original",
    protanopia: "Simulated: Protanopia",
    deuteranopia: "Simulated: Deuteranopia",
    tritanopia: "Simulated: Tritanopia",
    achromatopsia: "Simulated: Achromatopsia"
  };

  simTitle.textContent = titles[currentMode];
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

updateButtons();
updateTitle();