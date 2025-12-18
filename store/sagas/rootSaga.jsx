import { all, takeLatest } from 'redux-saga/effects';

// Auth
import {
  handleUserLogin,
  handleLogoutUser,
  handleUserLoginDetails,
} from '../handlers/authHandler';
import {
  USER_LOGIN,
  LOGOUT_USER,
  USER_LOGIN_DETAILS,
} from '../actions/authActions';

// Users
import {
  handleGetUsers,
  handleGetUser,
  handleCreateUser,
  handleUpdateUser,
  handleDeleteUser,
  handleUpdateUserStatus,
} from '../handlers/userHandler';
import {
  GET_USERS,
  GET_USER,
  CREATE_USER,
  UPDATE_USER,
  DELETE_USER,
  UPDATE_USER_STATUS,
} from '../actions/userActions';

// Roles
import {
  handleGetRoles,
  handleGetRole,
  handleCreateRole,
  handleUpdateRole,
  handleDeleteRole,
} from '../handlers/roleHandler';
import {
  GET_ROLES,
  GET_ROLE,
  CREATE_ROLE,
  UPDATE_ROLE,
  DELETE_ROLE,
} from '../actions/roleActions';

// Quotes
import {
  handleGetQuotes,
  handleGetQuote,
  handleCreateQuote,
  handleUpdateQuoteSection,
  handleAutoSaveQuoteSection,
  handleDeleteQuote,
  handleSubmitQuote,
} from '../handlers/quoteHandler';
import {
  GET_QUOTES,
  GET_QUOTE,
  CREATE_QUOTE,
  UPDATE_QUOTE_SECTION,
  AUTO_SAVE_QUOTE_SECTION,
  DELETE_QUOTE,
  SUBMIT_QUOTE,
} from '../actions/quoteActions';

export function* watcherSaga() {
  yield all([
    // Auth
    takeLatest(USER_LOGIN, handleUserLogin),
    takeLatest(LOGOUT_USER, handleLogoutUser),
    takeLatest(USER_LOGIN_DETAILS, handleUserLoginDetails),

    // Users
    takeLatest(GET_USERS, handleGetUsers),
    takeLatest(GET_USER, handleGetUser),
    takeLatest(CREATE_USER, handleCreateUser),
    takeLatest(UPDATE_USER, handleUpdateUser),
    takeLatest(DELETE_USER, handleDeleteUser),
    takeLatest(UPDATE_USER_STATUS, handleUpdateUserStatus),

    // Roles
    takeLatest(GET_ROLES, handleGetRoles),
    takeLatest(GET_ROLE, handleGetRole),
    takeLatest(CREATE_ROLE, handleCreateRole),
    takeLatest(UPDATE_ROLE, handleUpdateRole),
    takeLatest(DELETE_ROLE, handleDeleteRole),

    // Quotes
    takeLatest(GET_QUOTES, handleGetQuotes),
    takeLatest(GET_QUOTE, handleGetQuote),
    takeLatest(CREATE_QUOTE, handleCreateQuote),
    takeLatest(UPDATE_QUOTE_SECTION, handleUpdateQuoteSection),
    takeLatest(AUTO_SAVE_QUOTE_SECTION, handleAutoSaveQuoteSection),
    takeLatest(DELETE_QUOTE, handleDeleteQuote),
    takeLatest(SUBMIT_QUOTE, handleSubmitQuote),
  ]);
}

