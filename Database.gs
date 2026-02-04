/**
 * Database layer using Google Sheets.
 */
const SHEET_SCHEMAS = {
  Users: ['Requested At', 'Name', 'Email', 'Role', 'Approved'],
  Sales: [
    'Date', 'Store ID', 'Store Name', 'Target', 'RTS', 'MTO', 'Total Sale',
    'R_NOB', 'M_NOB', 'Total NOB', 'Footfall', 'Conversion %', 'Sold Qty',
    'Plan', 'Calling', 'Google Reviews', 'Achievement %', 'Created By'
  ],
  Stores: ['Store ID', 'Store Name', 'Location', 'Manager Name', 'Phone', 'Status'],
  Announcements: ['Date', 'Title', 'Message', 'Priority', 'Expiry', 'Created By'],
  Schemes: ['Date', 'Title', 'Store', 'Plan Amount', 'Description', 'Created By'],
  ErrorLogs: ['Timestamp', 'Context', 'Message', 'Stack'],
  FeatureToggles: ['Feature', 'Enabled'],
};

function ensureSheets_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    let sheet = spreadsheet.getSheetByName(name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(name);
      sheet.appendRow(SHEET_SCHEMAS[name]);
    }
  });
  seedFeatureToggles_();
}

function getSheet_(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) {
    throw new Error('Missing sheet: ' + name);
  }
  return sheet;
}

function seedFeatureToggles_() {
  const sheet = getSheet_('FeatureToggles');
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    sheet.appendRow(['AI_ASSISTANT', true]);
    sheet.appendRow(['EXTENSIONS', true]);
  }
}

function getFeatureToggles_() {
  return withErrorLogging_('getFeatureToggles', function () {
    const sheet = getSheet_('FeatureToggles');
    const data = sheet.getDataRange().getValues();
    const toggles = {};
    data.slice(1).forEach(function (row) {
      toggles[String(row[0])] = row[1] === true;
    });
    return toggles;
  });
}

function listSales(filters) {
  return withErrorLogging_('listSales', function () {
    const sheet = getSheet_('Sales');
    const data = sheet.getDataRange().getValues();
    return data.slice(1).filter(function (row) {
      if (!filters) {
        return true;
      }
      const storeMatch = !filters.store || row[1] === filters.store;
      const date = row[0];
      const start = filters.start ? new Date(filters.start) : null;
      const end = filters.end ? new Date(filters.end) : null;
      const dateMatch = (!start || date >= start) && (!end || date <= end);
      return storeMatch && dateMatch;
    });
  });
}

function addSale(record) {
  return withErrorLogging_('addSale', function () {
    const sheet = getSheet_('Sales');
    const achievement = record.target ? (record.totalSale / record.target) * 100 : 0;
    const conversion = record.footfall ? (record.totalNob / record.footfall) * 100 : 0;
    sheet.appendRow([
      record.date,
      record.storeId,
      record.storeName,
      record.target,
      record.rts,
      record.mto,
      record.totalSale,
      record.rNob,
      record.mNob,
      record.totalNob,
      record.footfall,
      conversion,
      record.soldQty,
      record.plan,
      record.calling,
      record.googleReviews,
      achievement,
      getActiveUserEmail_(),
    ]);
    return { status: 'created' };
  });
}

function listStores() {
  return withErrorLogging_('listStores', function () {
    const sheet = getSheet_('Stores');
    const data = sheet.getDataRange().getValues();
    return data.slice(1).map(function (row) {
      return {
        storeId: row[0],
        storeName: row[1],
        location: row[2],
        managerName: row[3],
        phone: row[4],
        status: row[5],
      };
    });
  });
}

function saveStore(store) {
  return withErrorLogging_('saveStore', function () {
    const sheet = getSheet_('Stores');
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(store.storeId)) {
        sheet.getRange(i + 1, 1, 1, 6).setValues([[
          store.storeId,
          store.storeName,
          store.location,
          store.managerName,
          store.phone,
          store.status || 'Active',
        ]]);
        return { status: 'updated' };
      }
    }
    sheet.appendRow([
      store.storeId,
      store.storeName,
      store.location,
      store.managerName,
      store.phone,
      store.status || 'Active',
    ]);
    return { status: 'created' };
  });
}

function listAnnouncements() {
  return withErrorLogging_('listAnnouncements', function () {
    const sheet = getSheet_('Announcements');
    const data = sheet.getDataRange().getValues();
    return data.slice(1).map(function (row) {
      return {
        date: row[0],
        title: row[1],
        message: row[2],
        priority: row[3],
        expiry: row[4],
        createdBy: row[5],
      };
    });
  });
}

function addAnnouncement(announcement) {
  return withErrorLogging_('addAnnouncement', function () {
    const sheet = getSheet_('Announcements');
    sheet.appendRow([
      getTimestamp_(),
      announcement.title,
      announcement.message,
      announcement.priority,
      announcement.expiry,
      getActiveUserEmail_(),
    ]);
    return { status: 'created' };
  });
}

function deleteAnnouncement(title) {
  return withErrorLogging_('deleteAnnouncement', function () {
    assertAdmin_();
    const sheet = getSheet_('Announcements');
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][1]) === String(title)) {
        sheet.deleteRow(i + 1);
        return { status: 'deleted' };
      }
    }
    return { status: 'not_found' };
  });
}

function listSchemes() {
  return withErrorLogging_('listSchemes', function () {
    const sheet = getSheet_('Schemes');
    const data = sheet.getDataRange().getValues();
    return data.slice(1).map(function (row) {
      return {
        date: row[0],
        title: row[1],
        store: row[2],
        planAmount: row[3],
        description: row[4],
        createdBy: row[5],
      };
    });
  });
}

function addScheme(scheme) {
  return withErrorLogging_('addScheme', function () {
    const sheet = getSheet_('Schemes');
    sheet.appendRow([
      scheme.date,
      scheme.title,
      scheme.store,
      scheme.planAmount,
      scheme.description,
      getActiveUserEmail_(),
    ]);
    return { status: 'created' };
  });
}

function deleteScheme(title) {
  return withErrorLogging_('deleteScheme', function () {
    assertAdmin_();
    const sheet = getSheet_('Schemes');
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][1]) === String(title)) {
        sheet.deleteRow(i + 1);
        return { status: 'deleted' };
      }
    }
    return { status: 'not_found' };
  });
}
