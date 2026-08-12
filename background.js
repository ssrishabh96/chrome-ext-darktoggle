// DarkToggle — Background Service Worker
// Manages per-site dark mode state and global settings

const DEFAULT_SETTINGS = {
  globalEnabled: false,
  intensity: 90,
  contrast: 105,
  brightness: 100,
  sepia: 0,
  siteOverrides: {},
  whitelist: []
};

// Initialize settings on install
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get('settings');
  if (!existing.settings) {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'getSettings') {
    chrome.storage.local.get('settings').then(data => {
      sendResponse(data.settings || DEFAULT_SETTINGS);
    });
    return true;
  }

  if (message.type === 'saveSettings') {
    chrome.storage.local.set({ settings: message.settings }).then(() => {
      // Notify all tabs of settings change
      chrome.tabs.query({}, tabs => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, {
            type: 'settingsUpdated',
            settings: message.settings
          }).catch(() => {});
        });
      });
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === 'toggleSite') {
    chrome.storage.local.get('settings').then(data => {
      const settings = data.settings || DEFAULT_SETTINGS;
      const hostname = message.hostname;
      if (!settings.siteOverrides) settings.siteOverrides = {};
      
      if (settings.siteOverrides[hostname] === undefined) {
        settings.siteOverrides[hostname] = !settings.globalEnabled;
      } else {
        delete settings.siteOverrides[hostname];
      }
      
      chrome.storage.local.set({ settings }).then(() => {
        sendResponse({ settings });
      });
    });
    return true;
  }

  if (message.type === 'getSiteState') {
    chrome.storage.local.get('settings').then(data => {
      const settings = data.settings || DEFAULT_SETTINGS;
      const hostname = message.hostname;
      let enabled = settings.globalEnabled;
      
      if (settings.siteOverrides && settings.siteOverrides[hostname] !== undefined) {
        enabled = settings.siteOverrides[hostname];
      }
      
      if (settings.whitelist && settings.whitelist.includes(hostname)) {
        enabled = false;
      }
      
      sendResponse({ enabled, settings });
    });
    return true;
  }
});

// Update badge based on state
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url) {
      updateBadge(tab.url, activeInfo.tabId);
    }
  } catch (e) {}
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === 'complete') {
    if (tab.url) {
      updateBadge(tab.url, tabId);
    }
  }
});

async function updateBadge(url, tabId) {
  try {
    const hostname = new URL(url).hostname;
    const data = await chrome.storage.local.get('settings');
    const settings = data.settings || DEFAULT_SETTINGS;
    let enabled = settings.globalEnabled;
    
    if (settings.siteOverrides && settings.siteOverrides[hostname] !== undefined) {
      enabled = settings.siteOverrides[hostname];
    }
    if (settings.whitelist && settings.whitelist.includes(hostname)) {
      enabled = false;
    }
    
    chrome.action.setBadgeText({ text: enabled ? 'ON' : '', tabId });
    chrome.action.setBadgeBackgroundColor({ color: enabled ? '#6366f1' : '#9ca3af', tabId });
  } catch (e) {}
}
