const preference = 'ai_device_location_enabled';
const refused = 'ai_device_location_refused';

export const locationSupported = () => Boolean(globalThis.isSecureContext && navigator.geolocation);
export const locationEnabled = () => localStorage.getItem(preference) !== 'false';
export const locationPermission = async () => {
  if (!locationSupported()) return 'unsupported';
  try { return (await navigator.permissions.query({name:'geolocation'})).state; }
  catch { return 'unknown'; }
};

export async function locateDevice(precision, {signal, current, onStatus}) {
  if (!locationSupported()) return {status:'unsupported'};
  if (!locationEnabled()) return {status:'disabled'};
  const active = () => !signal.aborted && current() && !document.hidden && locationEnabled();
  if (!active()) return {status:'cancelled'};
  const permission = await locationPermission();
  if (permission === 'denied' || (permission !== 'granted' && localStorage.getItem(refused))) return {status:'denied'};
  if (permission === 'granted') localStorage.removeItem(refused);
  if (!active()) return {status:'cancelled'};
  try {
    if (permission !== 'granted') {
      onStatus('permission');
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      if (!active()) return {status:'cancelled'};
    } else onStatus('locating');
    const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 12000, maximumAge: 0, enableHighAccuracy: ['nearby','address','distance'].includes(precision),
    }));
    if (!active()) return {status:'cancelled'};
    onStatus('locating');
    const {latitude, longitude, accuracy} = position.coords;
    const base = {status:'success', timestamp:position.timestamp, source:'browser', accuracy};
    if (precision === 'distance') {
      if (await locationPermission() === 'denied' || !active()) return {status:'cancelled'};
      return {...base, latitude, longitude, datum:'WGS84'};
    }
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    const decimals = precision === 'city' ? 2 : 3;
    url.search = new URLSearchParams({latitude:latitude.toFixed(decimals), longitude:longitude.toFixed(decimals), localityLanguage:'zh'});
    const response = await fetch(url, {credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer',
      signal});
    if (!response.ok) return {status:'unavailable'};
    const place = await response.json();
    if (!active() || await locationPermission() === 'denied' || !active()) return {status:'cancelled'};
    return {...base, country:place.countryName, region:place.principalSubdivision, city:place.city,
      ...(precision !== 'city' && accuracy <= 1000 ? {district:place.locality} : {})};
  } catch (error) {
    if (!active()) return {status:'cancelled'};
    if (error?.code === 1) {
      localStorage.setItem(refused, 'true');
      return {status:'denied'};
    }
    return {status:error?.code === 3 || error?.name === 'TimeoutError' ? 'timeout' : 'unavailable'};
  }
}

const settings = document.getElementById('deviceLocationSetting');
if (settings) {
  settings.checked = locationEnabled();
  settings.disabled = !locationSupported();
  settings.addEventListener('change', () => {
    localStorage.setItem(preference, String(settings.checked));
    if (settings.checked) localStorage.removeItem(refused);
  });
  const refresh = async () => {
    const state = await locationPermission();
    const message = {granted:'已授权 · 由浏览器管理精度', denied:'系统未授权', prompt:'尚未授权',
      unknown:'无法读取权限状态', unsupported:'此设备不支持'}[state];
    const status = document.getElementById('deviceLocationPermission');
    status.dataset.permission = state;
    status.textContent = window.SiteI18n?.translate(message) ?? message;
    document.getElementById('deviceLocationHelp').hidden = state === 'unsupported';
  };
  window.addEventListener('focus', refresh);
  window.addEventListener('site-language-change', refresh);
  if (locationSupported()) {
    void navigator.permissions?.query({name:'geolocation'}).then(permission => {
      permission.addEventListener('change', refresh);
    }).catch(() => {});
  }
  void refresh();
}
