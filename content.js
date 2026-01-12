// Video Speed Controller - Content Script

(function() {
  'use strict';

  // 設定
  const CONFIG = {
    speedStep: 0.1,        // 每次調整的速度增量
    minSpeed: 0.1,         // 最小速度
    maxSpeed: 16,          // 最大速度
    showIndicator: true,   // 是否顯示速度指示器
    indicatorTimeout: 1000 // 指示器顯示時間（毫秒）
  };

  // 快捷鍵設定
  const SHORTCUTS = {
    speedUp: 'd',          // 加速
    speedDown: 's',        // 減速
    reset: 'r',            // 重設為 1x
    rewind: 'z',           // 倒退 10 秒
    forward: 'x'           // 快進 10 秒
  };

  let indicatorTimeout = null;

  // 建立速度指示器
  function createIndicator(video) {
    let indicator = video.parentElement.querySelector('.vsc-indicator');
    
    if (!indicator) {
      indicator = document.createElement('div');
      indicator.className = 'vsc-indicator';
      
      // 確保父元素有定位
      const parent = video.parentElement;
      const parentPosition = window.getComputedStyle(parent).position;
      if (parentPosition === 'static') {
        parent.style.position = 'relative';
      }
      
      parent.appendChild(indicator);
    }
    
    return indicator;
  }

  // 顯示速度指示器
  function showSpeedIndicator(video, speed) {
    if (!CONFIG.showIndicator) return;

    const indicator = createIndicator(video);
    indicator.textContent = speed.toFixed(2) + 'x';
    indicator.classList.add('vsc-visible');

    // 清除之前的計時器
    if (indicatorTimeout) {
      clearTimeout(indicatorTimeout);
    }

    // 設定自動隱藏
    indicatorTimeout = setTimeout(() => {
      indicator.classList.remove('vsc-visible');
    }, CONFIG.indicatorTimeout);
  }

  // 調整影片速度
  function setPlaybackRate(video, speed) {
    speed = Math.max(CONFIG.minSpeed, Math.min(CONFIG.maxSpeed, speed));
    speed = Math.round(speed * 100) / 100; // 四捨五入到小數點後兩位
    
    video.playbackRate = speed;
    showSpeedIndicator(video, speed);
    
    // 儲存速度設定
    chrome.storage.local.set({ lastSpeed: speed });
    
    return speed;
  }

  // 取得目前焦點的影片元素
  function getActiveVideo() {
    const videos = document.querySelectorAll('video');
    
    if (videos.length === 0) return null;
    if (videos.length === 1) return videos[0];

    // 如果有多個影片，找正在播放的
    for (const video of videos) {
      if (!video.paused) return video;
    }

    // 找可見的影片
    for (const video of videos) {
      const rect = video.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && 
          rect.top < window.innerHeight && rect.bottom > 0) {
        return video;
      }
    }

    return videos[0];
  }

  // 鍵盤事件處理
  function handleKeyDown(e) {
    // 如果正在輸入文字，不處理快捷鍵
    const activeElement = document.activeElement;
    if (activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' || 
        activeElement.isContentEditable) {
      return;
    }

    const video = getActiveVideo();
    if (!video) return;

    const key = e.key.toLowerCase();
    let handled = false;

    switch (key) {
      case SHORTCUTS.speedUp:
        setPlaybackRate(video, video.playbackRate + CONFIG.speedStep);
        handled = true;
        break;
        
      case SHORTCUTS.speedDown:
        setPlaybackRate(video, video.playbackRate - CONFIG.speedStep);
        handled = true;
        break;
        
      case SHORTCUTS.reset:
        setPlaybackRate(video, 1);
        handled = true;
        break;
        
      case SHORTCUTS.rewind:
        video.currentTime = Math.max(0, video.currentTime - 10);
        handled = true;
        break;
        
      case SHORTCUTS.forward:
        video.currentTime = Math.min(video.duration, video.currentTime + 10);
        handled = true;
        break;
    }

    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  // 為影片添加控制面板
  function addControlPanel(video) {
    if (video.dataset.vscInitialized) return;
    video.dataset.vscInitialized = 'true';

    // 載入上次的速度設定
    chrome.storage.local.get(['lastSpeed'], (result) => {
      if (result.lastSpeed) {
        video.playbackRate = result.lastSpeed;
      }
    });

    // 建立控制面板
    const panel = document.createElement('div');
    panel.className = 'vsc-panel';
    panel.innerHTML = `
      <button class="vsc-btn" data-action="slower">−</button>
      <span class="vsc-speed">1.00x</span>
      <button class="vsc-btn" data-action="faster">+</button>
      <button class="vsc-btn vsc-reset" data-action="reset">↺</button>
    `;

    // 確保父元素有定位
    const parent = video.parentElement;
    const parentPosition = window.getComputedStyle(parent).position;
    if (parentPosition === 'static') {
      parent.style.position = 'relative';
    }

    parent.appendChild(panel);

    // 更新速度顯示
    const speedDisplay = panel.querySelector('.vsc-speed');
    const updateSpeedDisplay = () => {
      speedDisplay.textContent = video.playbackRate.toFixed(2) + 'x';
    };

    video.addEventListener('ratechange', updateSpeedDisplay);
    updateSpeedDisplay();

    // 按鈕點擊事件
    panel.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      if (!action) return;

      e.preventDefault();
      e.stopPropagation();

      switch (action) {
        case 'slower':
          setPlaybackRate(video, video.playbackRate - CONFIG.speedStep);
          break;
        case 'faster':
          setPlaybackRate(video, video.playbackRate + CONFIG.speedStep);
          break;
        case 'reset':
          setPlaybackRate(video, 1);
          break;
      }
    });

    // 滑鼠滾輪調整速度
    panel.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (e.deltaY < 0) {
        setPlaybackRate(video, video.playbackRate + CONFIG.speedStep);
      } else {
        setPlaybackRate(video, video.playbackRate - CONFIG.speedStep);
      }
    });
  }

  // 監聽新增的影片元素
  function observeVideos() {
    // 處理現有影片
    document.querySelectorAll('video').forEach(addControlPanel);

    // 監聽 DOM 變化
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeName === 'VIDEO') {
            addControlPanel(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll('video').forEach(addControlPanel);
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // 初始化
  function init() {
    document.addEventListener('keydown', handleKeyDown, true);
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', observeVideos);
    } else {
      observeVideos();
    }
  }

  // 監聽來自 popup 的訊息
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const video = getActiveVideo();
    
    if (message.action === 'setSpeed' && video) {
      setPlaybackRate(video, message.speed);
      sendResponse({ success: true, speed: video.playbackRate });
    } else if (message.action === 'getSpeed' && video) {
      sendResponse({ speed: video.playbackRate });
    } else {
      sendResponse({ success: false });
    }
    
    return true;
  });

  init();
})();
