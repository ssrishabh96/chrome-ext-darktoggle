// DarkToggle — Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const globalToggle = document.getElementById('globalToggle');
  const siteToggle = document.getElementById('siteToggle');
  const siteName = document.getElementById('siteName');
  const siteStatus = document.getElementById('siteStatus');
  const resetBtn = document.getElementById('resetBtn');
  const whitelistBtn = document.getElementById('whitelistBtn');
  const whitelistText = document.getElementById('whitelistText');

  const sliders = {
    intensity: { el: document.getElementById('intensity'), val: document.getElementById('intensityVal') },
    contrast: { el: document.getElementById('contrast'), val: document.getElementById('contrastVal') },
    brightness: { el: document.getElementById('brightness'), val: document.getElementById('brightnessVal') },
    sepia: { el: document.getElementById('sepia'), val: document.getElementById('sepiaVal') }
  };

  let currentHostname = '';
  let settings = null;

  // Get current tab hostname
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      currentHostname = new URL(tab.url).hostname;
      siteName.textContent = currentHostname;
    }
  } catch (e) {
    siteName.textContent = 'Unknown';
  }

  // Load settings
  settings = await new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'getSettings' }, resolve);
  });

  if (!settings) {
    settings = { globalEnabled: false, intensity: 90, contrast: 105, brightness: 100, sepia: 0, siteOverrides: {}, whitelist: [] };
  }

  // Set initial UI state
  globalToggle.checked = settings.globalEnabled;

  // Site override state
  const hasSiteOverride = settings.siteOverrides && settings.siteOverrides[currentHostname] !== undefined;
  const isWhitelisted = settings.whitelist && settings.whitelist.includes(currentHostname);

  if (isWhitelisted) {
    siteToggle.checked = false;
    siteStatus.textContent = 'Whitelisted';
    siteStatus.classList.remove('active');
    whitelistText.textContent = 'Un-whitelist';
  } else if (hasSiteOverride) {
    siteToggle.checked = settings.siteOverrides[currentHostname];
    siteStatus.textContent = 'Custom';
    siteStatus.classList.add('active');
    whitelistText.textContent = 'Whitelist';
  } else {
    siteToggle.checked = settings.globalEnabled;
    siteStatus.textContent = 'Default';
    siteStatus.classList.remove('active');
    whitelistText.textContent = 'Whitelist';
  }

  // Set slider values
  for (const [key, s] of Object.entries(sliders)) {
    s.el.value = settings[key] || s.el.value;
    s.val.textContent = s.el.value + '%';
  }

  // Event: Global toggle
  globalToggle.addEventListener('change', async () => {
    settings.globalEnabled = globalToggle.checked;
    await saveSettings();
    
    if (!hasSiteOverride && !isWhitelisted) {
      siteToggle.checked = globalToggle.checked;
    }
  });

  // Event: Site toggle
  siteToggle.addEventListener('change', async () => {
    if (!settings.siteOverrides) settings.siteOverrides = {};
    settings.siteOverrides[currentHostname] = siteToggle.checked;
    siteStatus.textContent = 'Custom';
    siteStatus.classList.add('active');
    await saveSettings();
  });

  // Event: Sliders
  for (const [key, s] of Object.entries(sliders)) {
    s.el.addEventListener('input', () => {
      s.val.textContent = s.el.value + '%';
      settings[key] = parseInt(s.el.value);
    });
    s.el.addEventListener('change', async () => {
      settings[key] = parseInt(s.el.value);
      await saveSettings();
    });
  }

  // Event: Reset
  resetBtn.addEventListener('click', async () => {
    settings.intensity = 90;
    settings.contrast = 105;
    settings.brightness = 100;
    settings.sepia = 0;

    for (const [key, s] of Object.entries(sliders)) {
      s.el.value = settings[key];
      s.val.textContent = settings[key] + '%';
    }

    await saveSettings();
  });

  // Event: Whitelist
  whitelistBtn.addEventListener('click', async () => {
    if (!settings.whitelist) settings.whitelist = [];
    const idx = settings.whitelist.indexOf(currentHostname);
    
    if (idx > -1) {
      settings.whitelist.splice(idx, 1);
      whitelistText.textContent = 'Whitelist';
      siteToggle.checked = settings.globalEnabled;
      siteStatus.textContent = 'Default';
      siteStatus.classList.remove('active');
    } else {
      settings.whitelist.push(currentHostname);
      whitelistText.textContent = 'Un-whitelist';
      siteToggle.checked = false;
      siteStatus.textContent = 'Whitelisted';
      siteStatus.classList.remove('active');
      
      // Remove site override if exists
      if (settings.siteOverrides && settings.siteOverrides[currentHostname] !== undefined) {
        delete settings.siteOverrides[currentHostname];
      }
    }

    await saveSettings();
  });

  async function saveSettings() {
    return new Promise(resolve => {
      chrome.runtime.sendMessage({ type: 'saveSettings', settings }, resolve);
    });
  }
});
