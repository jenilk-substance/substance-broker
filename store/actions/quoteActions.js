// Quote Action Types
export const GET_QUOTES = 'GET_QUOTES';
export const SET_QUOTES = 'SET_QUOTES';
export const GET_QUOTES_FAILURE = 'GET_QUOTES_FAILURE';

export const GET_QUOTE = 'GET_QUOTE';
export const SET_QUOTE = 'SET_QUOTE';
export const GET_QUOTE_FAILURE = 'GET_QUOTE_FAILURE';

export const CREATE_QUOTE = 'CREATE_QUOTE';
export const CREATE_QUOTE_SUCCESS = 'CREATE_QUOTE_SUCCESS';
export const CREATE_QUOTE_FAILURE = 'CREATE_QUOTE_FAILURE';

export const UPDATE_QUOTE_SECTION = 'UPDATE_QUOTE_SECTION';
export const UPDATE_QUOTE_SECTION_SUCCESS = 'UPDATE_QUOTE_SECTION_SUCCESS';
export const UPDATE_QUOTE_SECTION_FAILURE = 'UPDATE_QUOTE_SECTION_FAILURE';

export const AUTO_SAVE_QUOTE_SECTION = 'AUTO_SAVE_QUOTE_SECTION';
export const AUTO_SAVE_QUOTE_SECTION_SUCCESS = 'AUTO_SAVE_QUOTE_SECTION_SUCCESS';
export const AUTO_SAVE_QUOTE_SECTION_FAILURE = 'AUTO_SAVE_QUOTE_SECTION_FAILURE';

export const DELETE_QUOTE = 'DELETE_QUOTE';
export const DELETE_QUOTE_SUCCESS = 'DELETE_QUOTE_SUCCESS';
export const DELETE_QUOTE_FAILURE = 'DELETE_QUOTE_FAILURE';

export const SUBMIT_QUOTE = 'SUBMIT_QUOTE';
export const SUBMIT_QUOTE_SUCCESS = 'SUBMIT_QUOTE_SUCCESS';
export const SUBMIT_QUOTE_FAILURE = 'SUBMIT_QUOTE_FAILURE';

export const SET_QUOTE_LOCATIONS = 'SET_QUOTE_LOCATIONS';

// Quote Actions
export const getQuotes = (params = {}) => ({
  type: GET_QUOTES,
  payload: params,
});

export const getQuote = (id) => ({
  type: GET_QUOTE,
  payload: id,
});

export const createQuote = (quoteData) => ({
  type: CREATE_QUOTE,
  payload: quoteData,
});

export const updateQuoteSection = (id, section, sectionData) => ({
  type: UPDATE_QUOTE_SECTION,
  payload: { id, section, sectionData },
});

export const autoSaveQuoteSection = (id, section, sectionData) => ({
  type: AUTO_SAVE_QUOTE_SECTION,
  payload: { id, section, sectionData },
});

export const deleteQuote = (id) => ({
  type: DELETE_QUOTE,
  payload: id,
});

export const submitQuote = (id) => ({
  type: SUBMIT_QUOTE,
  payload: id,
});

export const setQuoteLocations = (quoteId, locations) => ({
  type: SET_QUOTE_LOCATIONS,
  payload: { quoteId, locations },
});

