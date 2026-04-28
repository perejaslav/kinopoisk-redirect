// Service Worker: редирект только по нажатию кнопки расширения.
// Схема: kinopoisk.ru -> sspoisk.ru; если загрузка sspoisk падает на сетевой ошибке,
// fallback: sspoisk.ru -> ggpoisk.ru с тем же путём и query/hash.

const FALLBACK_TABS = new Map();

function parseUrl(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    return new URL(url);
  } catch (_) {
    return null;
  }
}

function isHost(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

function replaceDomain(url, fromDomain, toDomain) {
  const parsed = parseUrl(url);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  if (!isHost(host, fromDomain)) return null;

  parsed.hostname = host.replace(fromDomain, toDomain);
  return parsed.toString();
}

function toSspoiskUrl(url) {
  return replaceDomain(url, 'kinopoisk.ru', 'sspoisk.ru');
}

function toGgpoiskUrlFromSspoisk(url) {
  return replaceDomain(url, 'sspoisk.ru', 'ggpoisk.ru');
}

function toGgpoiskUrlFromKinopoisk(url) {
  return replaceDomain(url, 'kinopoisk.ru', 'ggpoisk.ru');
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !tab.url) return;

  const parsed = parseUrl(tab.url);
  if (!parsed) return;

  const host = parsed.hostname.toLowerCase();
  let targetUrl = null;

  if (isHost(host, 'kinopoisk.ru')) {
    // Первый вариант: SS. На случай сетевого падения сохраняем GG-fallback.
    targetUrl = toSspoiskUrl(tab.url);
    const fallbackUrl = toGgpoiskUrlFromKinopoisk(tab.url);
    if (targetUrl && fallbackUrl) {
      FALLBACK_TABS.set(tab.id, fallbackUrl);
    }
  } else if (isHost(host, 'sspoisk.ru')) {
    // Ручной fallback: если пользователь уже на SS и снова нажал кнопку — перейти на GG.
    targetUrl = toGgpoiskUrlFromSspoisk(tab.url);
  } else if (isHost(host, 'ggpoisk.ru')) {
    // Уже GG — ничего не делаем.
    return;
  } else {
    // На других сайтах расширение не активно.
    return;
  }

  if (targetUrl) {
    await chrome.tabs.update(tab.id, { url: targetUrl });
  }
});

// Автоматический fallback срабатывает при сетевой ошибке загрузки sspoisk.ru
// например DNS/SSL/connection error. HTTP 404 браузер не считает ошибкой навигации,
// поэтому для 404 остаётся ручной вариант: нажать кнопку ещё раз на sspoisk.ru.
chrome.webNavigation.onErrorOccurred.addListener(async (details) => {
  if (details.frameId !== 0) return;

  const fallbackUrl = FALLBACK_TABS.get(details.tabId);
  if (!fallbackUrl) return;

  const failed = parseUrl(details.url);
  if (!failed || !isHost(failed.hostname.toLowerCase(), 'sspoisk.ru')) return;

  FALLBACK_TABS.delete(details.tabId);
  await chrome.tabs.update(details.tabId, { url: fallbackUrl });
});

chrome.webNavigation.onCompleted.addListener((details) => {
  if (details.frameId === 0) {
    FALLBACK_TABS.delete(details.tabId);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  FALLBACK_TABS.delete(tabId);
});
