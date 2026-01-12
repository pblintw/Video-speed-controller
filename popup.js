// Video Speed Controller - Popup Script

const SPEED_STEP = 0.1;
const MIN_SPEED = 0.1;
const MAX_SPEED = 16;

let currentSpeed = 1;

// 更新速度顯示
function updateSpeedDisplay(speed) {
  currentSpeed = speed;
  document.getElementById('speedValue').textContent = speed.toFixed(2) + 'x';
  
  // 更新預設按鈕的 active 狀態
  document.querySelectorAll('.preset-btn').forEach(btn => {
    const presetSpeed = parseFloat(btn.dataset.speed);
    if (Math.abs(presetSpeed - speed) < 0.01) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// 設定影片速度
async function setSpeed(speed) {
  speed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
  speed = Math.round(speed * 100) / 100;
  
  // 儲存速度設定
  await chrome.storage.local.set({ lastSpeed: speed });
  
  // 向當前分頁發送訊息
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { action: 'setSpeed', speed: speed });
  } catch (e) {
    console.log('無法連接到分頁');
  }
  
  updateSpeedDisplay(speed);
}

// 取得當前速度
async function getCurrentSpeed() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getSpeed' });
    if (response && response.speed) {
      return response.speed;
    }
  } catch (e) {
    console.log('無法取得當前速度');
  }
  
  // 從儲存中讀取
  const result = await chrome.storage.local.get(['lastSpeed']);
  return result.lastSpeed || 1;
}

// 初始化
async function init() {
  // 取得當前速度
  const speed = await getCurrentSpeed();
  updateSpeedDisplay(speed);
  
  // 綁定按鈕事件
  document.getElementById('slower').addEventListener('click', () => {
    setSpeed(currentSpeed - SPEED_STEP);
  });
  
  document.getElementById('faster').addEventListener('click', () => {
    setSpeed(currentSpeed + SPEED_STEP);
  });
  
  document.getElementById('reset').addEventListener('click', () => {
    setSpeed(1);
  });
  
  // 預設速度按鈕
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const speed = parseFloat(btn.dataset.speed);
      setSpeed(speed);
    });
  });
}

document.addEventListener('DOMContentLoaded', init);
