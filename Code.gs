/**
 * Entry point for the Retail Analytics & Store Performance Dashboard.
 * Uses HTML Service to render the UI.
 */
function doGet() {
  ensureSheets_();
  const template = HtmlService.createTemplateFromFile('index');
  template.appConfig = getAppConfig_();
  return template.evaluate()
    .setTitle('Retail Analytics Dashboard')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Include HTML partials in templates.
 * @param {string} filename
 * @return {string}
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Returns configuration for client-side rendering.
 */
function getAppConfig_() {
  return {
    featureToggles: getFeatureToggles_(),
  };
}
