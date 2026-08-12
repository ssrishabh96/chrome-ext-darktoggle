// DarkToggle — Content Script
// Listens for dark mode state and applies/removes the dark filter

(function() {
  'use strict';

  let currentHostname = '';
  try {
    currentHostname = window.location.hostname;
  } catch (e) {
    return;
  }

  // Check initial state
  function checkAndApply() {
    chrome.runtime.sendMessage({ type: 'getSiteState', hostname: currentHostname }, response => {
      if (chrome.runtime.lastError) return;
      if (response && response.enabled) {
        applyDarkMode(response.settings);
      } else {
        removeDarkMode();
      }
    });
  }

  function applyDarkMode(settings) {
    const html = document.documentElement;
    const intensity = (settings?.intensity || 90) / 100;
    const contrast = (settings?.contrast || 105) / 100;
    const brightness = (settings?.brightness || 100) / 100;
    const sepia = (settings?.sepia || 0) / 100;

    html.style.setProperty('--dt-intensity', `${intensity * 100}%`);
    html.style.setProperty('--dt-contrast', `${contrast * 100}%`);
    html.style.setProperty('--dt-brightness', `${brightness * 100}%`);
    html.style.setProperty('--dt-sepia', `${sepia * 100}%`);

    if (!html.classList.contains('darktoggle-active')) {
      html.classList.add('darktoggle-transition');
      requestAnimationFrame(() => {
        html.classList.add('darktoggle-active');
        setTimeout(() => {
          html.classList.remove('darktoggle-transition');
        }, 350);
      });
    }
  }

  function removeDarkMode() {
    const html = document.documentElement;
    html.classList.add('darktoggle-transition');
    html.classList.remove('darktoggle-active');
    setTimeout(() => {
      html.classList.remove('darktoggle-transition');
      html.style.removeProperty('--dt-intensity');
      html.style.removeProperty('--dt-contrast');
      html.style.removeProperty('--dt-brightness');
      html.style.removeProperty('--dt-sepia');
    }, 350);
  }

  // Listen for settings updates from background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'settingsUpdated') {
      const settings = message.settings;
      let enabled = settings.globalEnabled;
      
      if (settings.siteOverrides && settings.siteOverrides[currentHostname] !== undefined) {
        enabled = settings.siteOverrides[currentHostname];
      }
      if (settings.whitelist && settings.whitelist.includes(currentHostname)) {
        enabled = false;
      }

      if (enabled) {
        applyDarkMode(settings);
      } else {
        removeDarkMode();
      }
    }

    if (message.type === 'toggleNow') {
      const html = document.documentElement;
      if (html.classList.contains('darktoggle-active')) {
        removeDarkMode();
      } else {
        applyDarkMode(message.settings);
      }
    }
  });

  // Apply on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndApply);
  } else {
    checkAndApply();
  }
})();
