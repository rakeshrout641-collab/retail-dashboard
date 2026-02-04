/**
 * Authentication and user management operations.
 */
function getCurrentUser() {
  return withErrorLogging_('getCurrentUser', function () {
    const email = getActiveUserEmail_();
    const user = getUserByEmail_(email);
    return {
      email: email,
      name: user ? user.name : '',
      role: user ? user.role : 'Staff',
      approved: user ? user.approved === true : false,
    };
  });
}

function requestAccess(name) {
  return withErrorLogging_('requestAccess', function () {
    const email = getActiveUserEmail_();
    if (!email) {
      throw new Error('Unable to determine your Google account.');
    }
    const existing = getUserByEmail_(email);
    if (existing) {
      return { status: 'pending', message: 'Request already submitted.' };
    }
    const sheet = getSheet_('Users');
    sheet.appendRow([getTimestamp_(), name || '', email, 'Staff', false]);
    return { status: 'submitted', message: 'Access request submitted for approval.' };
  });
}

function approveUser(email, role) {
  return withErrorLogging_('approveUser', function () {
    assertAdmin_();
    return updateUserApproval_(email, true, role || 'Staff');
  });
}

function rejectUser(email) {
  return withErrorLogging_('rejectUser', function () {
    assertAdmin_();
    return updateUserApproval_(email, false, 'Staff');
  });
}

function deleteUser(email) {
  return withErrorLogging_('deleteUser', function () {
    assertAdmin_();
    const sheet = getSheet_('Users');
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][2]).toLowerCase() === String(email).toLowerCase()) {
        sheet.deleteRow(i + 1);
        return { status: 'deleted' };
      }
    }
    return { status: 'not_found' };
  });
}

function listUsers() {
  return withErrorLogging_('listUsers', function () {
    assertAdmin_();
    const sheet = getSheet_('Users');
    const data = sheet.getDataRange().getValues();
    return data.slice(1).map(function (row) {
      return {
        requestedAt: row[0],
        name: row[1],
        email: row[2],
        role: row[3],
        approved: row[4] === true,
      };
    });
  });
}

function login() {
  return withErrorLogging_('login', function () {
    const email = getActiveUserEmail_();
    if (!email) {
      throw new Error('No Google account detected.');
    }
    const user = getUserByEmail_(email);
    if (!user || user.approved !== true) {
      return { status: 'pending', message: 'Awaiting admin approval.' };
    }
    setSessionValue_('role', user.role);
    setSessionValue_('email', email);
    return { status: 'ok', role: user.role, name: user.name };
  });
}

function logout() {
  return withErrorLogging_('logout', function () {
    clearSession_();
    return { status: 'logged_out' };
  });
}

function getSession() {
  return withErrorLogging_('getSession', function () {
    return {
      email: getSessionValue_('email'),
      role: getSessionValue_('role'),
    };
  });
}

function assertAdmin_() {
  const email = getActiveUserEmail_();
  const user = getUserByEmail_(email);
  if (!user || user.role !== 'Admin' || user.approved !== true) {
    throw new Error('Admin access required.');
  }
}

function getUserByEmail_(email) {
  if (!email) {
    return null;
  }
  const sheet = getSheet_('Users');
  const data = sheet.getDataRange().getValues();
  const lower = String(email).toLowerCase();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][2]).toLowerCase() === lower) {
      return {
        requestedAt: data[i][0],
        name: data[i][1],
        email: data[i][2],
        role: data[i][3],
        approved: data[i][4] === true,
      };
    }
  }
  return null;
}

function updateUserApproval_(email, approved, role) {
  const sheet = getSheet_('Users');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][2]).toLowerCase() === String(email).toLowerCase()) {
      sheet.getRange(i + 1, 4, 1, 2).setValues([[role, approved === true]]);
      return { status: 'updated' };
    }
  }
  throw new Error('User not found.');
}
