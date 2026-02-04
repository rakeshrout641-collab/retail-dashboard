/**
 * Utility helpers shared across the project.
 */
function getActiveUserEmail_() {
  const user = Session.getActiveUser();
  return user ? user.getEmail() : '';
}

function getTimestamp_() {
  return new Date();
}

function getAppProperties_() {
  return PropertiesService.getScriptProperties();
}

function getSessionProperties_() {
  return PropertiesService.getUserProperties();
}

function setSessionValue_(key, value) {
  getSessionProperties_().setProperty(key, String(value));
}

function getSessionValue_(key) {
  return getSessionProperties_().getProperty(key);
}

function clearSession_() {
  getSessionProperties_().deleteAllProperties();
}

function logError_(context, error) {
  const sheet = getSheet_('ErrorLogs');
  const message = error && error.message ? error.message : String(error);
  const stack = error && error.stack ? error.stack : '';
  sheet.appendRow([getTimestamp_(), context, message, stack]);
}

function withErrorLogging_(context, fn) {
  try {
    return fn();
  } catch (error) {
    logError_(context, error);
    throw error;
  }
}
