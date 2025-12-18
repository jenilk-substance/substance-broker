import { put, call, takeLatest } from 'redux-saga/effects';
import {
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
} from '../../services/api';
import {
  GET_QUOTES,
  GET_QUOTE,
  CREATE_QUOTE,
  UPDATE_QUOTE_SECTION,
  AUTO_SAVE_QUOTE_SECTION,
  DELETE_QUOTE,
  SUBMIT_QUOTE,
} from '../actions/quoteActions';
import { SHOW_LOADER, HIDE_LOADER, SHOW_SUCCESS_TOAST, SHOW_ERROR_TOAST } from '../actions/uiActions';

// API Functions
export function* getQuotesApi(params) {
  return yield call(apiGet, '/quotes/', params);
}

export function* getQuoteApi(id) {
  return yield call(apiGet, `/quotes/${id}`);
}

export function* createQuoteApi(quoteData) {
  return yield call(apiPost, '/quotes/', quoteData);
}

export function* updateQuoteSectionApi(id, sectionName, data, isCompleted) {
  return yield call(apiPut, `/quotes/${id}`, {
    sectionName,
    data,
    isCompleted,
  });
}

export function* autoSaveQuoteSectionApi(id, sectionName, data, isCompleted = false) {
  return yield call(apiPut, `/quotes/${id}`, {
    sectionName,
    data,
    isCompleted,
  });
}

export function* submitQuoteApi(id) {
  return yield call(apiPost, `/quotes/${id}/submit`);
}

export function* deleteQuoteApi(id) {
  return yield call(apiDelete, `/quotes/${id}`);
}

// Handler Functions
export function* handleGetQuotes(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Loading quotes...' });

    const response = yield call(getQuotesApi, action?.payload ?? {});

    let quotesData = null;
    if (response && response.success && response.data) {
      quotesData = response.data.quotes || response.data;
    } else if (response && response.quotes) {
      quotesData = response.quotes;
    } else if (Array.isArray(response)) {
      quotesData = response;
    } else {
      quotesData = response;
    }

    if (quotesData) {
      yield put({ type: 'SET_QUOTES', payload: quotesData });
    }

    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    yield put({ type: 'GET_QUOTES_FAILURE', payload: err.message || 'Failed to fetch quotes' });
    yield put({ type: SHOW_ERROR_TOAST, payload: err.message || 'Failed to fetch quotes' });
    yield put({ type: HIDE_LOADER });
  }
}

export function* handleGetQuote(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Loading quote...' });

    const response = yield call(getQuoteApi, action?.payload ?? "");

    let quoteData = null;
    let progressData = null;
    
    if (response && response.success && response.data) {
      quoteData = response.data.quote || response.data;
      progressData = response.data.progress || null;
    } else if (response && response.quote) {
      quoteData = response.quote;
      progressData = response.progress || null;
    } else {
      quoteData = response;
    }

    if (quoteData) {
      yield put({ type: 'SET_QUOTE', payload: { quote: quoteData, progress: progressData } });
    }

    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    yield put({ type: 'GET_QUOTE_FAILURE', payload: err.message || 'Failed to fetch quote' });
    yield put({ type: HIDE_LOADER });
  }
}

export function* handleCreateQuote(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Creating quote...' });

    const payload = action?.payload ?? {};
    const quoteData = payload.companyName ? { companyName: payload.companyName } : {};

    const response = yield call(createQuoteApi, quoteData);

    let quote = null;
    if (response && response.success && response.data) {
      quote = response.data.quote || response.data;
    } else if (response && response.quote) {
      quote = response.quote;
    } else {
      quote = response;
    }

    if (quote) {
      yield put({ type: 'CREATE_QUOTE_SUCCESS', payload: quote });
      yield put({ type: SHOW_SUCCESS_TOAST, payload: 'Quote created successfully' });
    }

    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    yield put({ type: 'CREATE_QUOTE_FAILURE', payload: err.message || 'Failed to create quote' });
    yield put({ type: SHOW_ERROR_TOAST, payload: err.message || 'Failed to create quote' });
    yield put({ type: HIDE_LOADER });
  }
}

export function* handleUpdateQuoteSection(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Saving section...' });

    const { id, section, sectionData } = action?.payload ?? {};
    const isCompleted = sectionData?.isCompleted !== undefined ? sectionData.isCompleted : true;
    const data = sectionData?.data || sectionData;

    const response = yield call(updateQuoteSectionApi, id, section, data, isCompleted);

    let sectionResult = null;
    let quoteResult = null;
    
    if (response && response.success && response.data) {
      sectionResult = response.data.section || response.data;
      quoteResult = response.data.quote || null;
    } else if (response && response.section) {
      sectionResult = response.section;
      quoteResult = response.quote || null;
    } else {
      sectionResult = response;
    }

    if (sectionResult) {
      yield put({ 
        type: 'UPDATE_QUOTE_SECTION_SUCCESS', 
        payload: { id, section, data: sectionResult, quote: quoteResult } 
      });
      yield put({ type: SHOW_SUCCESS_TOAST, payload: 'Section saved successfully' });
    }

    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    yield put({ type: 'UPDATE_QUOTE_SECTION_FAILURE', payload: err.message || 'Failed to save section' });
    yield put({ type: SHOW_ERROR_TOAST, payload: err.message || 'Failed to save section' });
    yield put({ type: HIDE_LOADER });
  }
}

export function* handleAutoSaveQuoteSection(action) {
  try {
    const { id, section, sectionData } = action?.payload ?? {};
    const data = sectionData?.data || sectionData;
    const isCompleted = sectionData?.isCompleted !== undefined ? sectionData.isCompleted : false;

    const response = yield call(autoSaveQuoteSectionApi, id, section, data, isCompleted);

    let sectionResult = null;
    if (response && response.success && response.data) {
      sectionResult = response.data.section || response.data;
    } else if (response && response.section) {
      sectionResult = response.section;
    } else {
      sectionResult = response;
    }

    if (sectionResult) {
      yield put({ type: 'AUTO_SAVE_QUOTE_SECTION_SUCCESS', payload: { id, section, data: sectionResult } });
    }
  } catch (err) {
    console.log(err);
    yield put({ type: 'AUTO_SAVE_QUOTE_SECTION_FAILURE', payload: err.message || 'Auto-save failed' });
  }
}

export function* handleDeleteQuote(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Deleting quote...' });

    yield call(deleteQuoteApi, action?.payload ?? "");

    yield put({ type: 'DELETE_QUOTE_SUCCESS', payload: action?.payload });
    yield put({ type: SHOW_SUCCESS_TOAST, payload: 'Quote deleted successfully' });
    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    yield put({ type: 'DELETE_QUOTE_FAILURE', payload: err.message || 'Failed to delete quote' });
    yield put({ type: SHOW_ERROR_TOAST, payload: err.message || 'Failed to delete quote' });
    yield put({ type: HIDE_LOADER });
  }
}

export function* handleSubmitQuote(action) {
  try {
    yield put({ type: SHOW_LOADER, payload: 'Submitting quote...' });

    const response = yield call(submitQuoteApi, action?.payload ?? "");

    let quote = null;
    if (response && response.success && response.data) {
      quote = response.data.quote || response.data;
    } else if (response && response.quote) {
      quote = response.quote;
    } else {
      quote = response;
    }

    if (quote) {
      yield put({ type: 'SUBMIT_QUOTE_SUCCESS', payload: quote });
      yield put({ type: SHOW_SUCCESS_TOAST, payload: 'Quote submitted successfully' });
    }

    yield put({ type: HIDE_LOADER });
  } catch (err) {
    console.log(err);
    const errorMessage = err.message || err.data?.message || 'Failed to submit quote';
    yield put({ type: 'SUBMIT_QUOTE_FAILURE', payload: errorMessage });
    
    // Handle incomplete sections error
    if (err.data?.code === 'INCOMPLETE_SECTIONS_ERROR') {
      const { completedSections, totalSections } = err.data.data || {};
      yield put({ 
        type: SHOW_ERROR_TOAST, 
        payload: `Please complete all sections before submitting. Completed: ${completedSections} / ${totalSections}` 
      });
    } else {
      yield put({ type: SHOW_ERROR_TOAST, payload: errorMessage });
    }
    
    yield put({ type: HIDE_LOADER });
  }
}

