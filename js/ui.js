function updateScore(value) {
  document.getElementById("scoreValue").textContent = value;
}

function updateLevel(value) {
  document.getElementById("levelValue").textContent = value;
}

function updateLives(lives) {
  for (let i = 1; i <= 3; i++) {
    const lifeEl = document.getElementById("life" + i);
    if (i <= lives) {
      lifeEl.classList.remove("lost");
    } else {
      lifeEl.classList.add("lost");
    }
  }
}

function updateBestScore(value) {
  document.getElementById("bestScoreValue").textContent = value;
}

function showOverlay() {
  document.getElementById("overlay").classList.add("visible");
}

function hideOverlay() {
  document.getElementById("overlay").classList.remove("visible");
}

function showTopBar() {
  document.getElementById("topBar").classList.add("visible");
}

function hideTopBar() {
  document.getElementById("topBar").classList.remove("visible");
}

function showControlsHint() {
  document.getElementById("controlsHint").classList.add("visible");
}

function hideControlsHint() {
  document.getElementById("controlsHint").classList.remove("visible");
}

function showPauseOverlay() {
  document.getElementById("pauseOverlay").classList.add("visible");
}

function hidePauseOverlay() {
  document.getElementById("pauseOverlay").classList.remove("visible");
}

function showFlashMessage(text) {
  const flash = document.getElementById("flashMessage");
  flash.textContent = text;
  flash.classList.add("visible");

  setTimeout(() => {
    flash.classList.remove("visible");
  }, 1000);
}

function showLevelIndicator(level) {
  const indicator = document.getElementById("levelIndicator");
  indicator.textContent = `LEVEL ${level}`;
  indicator.classList.add("visible");

  setTimeout(() => {
    indicator.classList.remove("visible");
  }, 1500);
}

function showPowerUpIndicator(text, color, seconds) {
  const indicator = document.getElementById("powerUpIndicator");
  const icon = document.getElementById("powerUpIcon");
  const textEl = document.getElementById("powerUpText");
  const timerEl = document.getElementById("powerUpTimer");

  icon.style.background = "#" + color.toString(16).padStart(6, "0");
  textEl.textContent = text;
  timerEl.textContent = seconds + "s";

  indicator.classList.add("visible");

  const interval = setInterval(() => {
    seconds--;
    timerEl.textContent = seconds + "s";
    if (seconds <= 0) {
      clearInterval(interval);
      indicator.classList.remove("visible");
    }
  }, 1000);

  return interval;
}

function hidePowerUpIndicator() {
  document.getElementById("powerUpIndicator").classList.remove("visible");
}

function setModalContent(html) {
  const overlay = document.getElementById("overlay");
  const modal = overlay.querySelector(".modal");
  modal.innerHTML = html;
}

/* Settings modal */
function showSettingsModal(audioEnabled, onAudioToggle, onResetBest, onPauseResume) {
  const overlay = document.getElementById("overlay");
  overlay.classList.add("visible");
  const modal = overlay.querySelector(".modal");
  modal.innerHTML = `
    <div class="modal-title">SETTINGS</div>
    <div class="modal-settings">
      <label class="setting-item">
        <span>Audio</span>
        <select id="audioSelect">
          <option value="on" ${audioEnabled ? "selected" : ""}>On</option>
          <option value="off" ${!audioEnabled ? "selected" : ""}>Off</option>
        </select>
      </label>
      <label class="setting-item">
        <span>Best Score</span>
        <button id="resetBestBtn" class="btn">Reset</button>
      </label>
      <label class="setting-item">
        <span>Game</span>
        <button id="pauseResumeBtn" class="btn">Pause</button>
      </label>
    </div>
  `;
  // Audio toggle
  const audioSelect = document.getElementById("audioSelect");
  audioSelect.addEventListener("change", (e) => {
    const enabled = e.target.value === "on";
    onAudioToggle(enabled);
  });
  // Reset best score
  document.getElementById("resetBestBtn").addEventListener("click", onResetBest);
  // Pause/resume
  const pauseResumeBtn = document.getElementById("pauseResumeBtn");
  pauseResumeBtn.addEventListener("click", onPauseResume);
}

function hideSettingsModal() {
  const overlay = document.getElementById("overlay");
  overlay.classList.remove("visible");
}