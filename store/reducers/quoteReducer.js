import {
  SET_QUOTES,
  GET_QUOTES_FAILURE,
  SET_QUOTE,
  GET_QUOTE_FAILURE,
  CREATE_QUOTE_SUCCESS,
  CREATE_QUOTE_FAILURE,
  UPDATE_QUOTE_SECTION_SUCCESS,
  UPDATE_QUOTE_SECTION_FAILURE,
  AUTO_SAVE_QUOTE_SECTION_SUCCESS,
  AUTO_SAVE_QUOTE_SECTION_FAILURE,
  DELETE_QUOTE_SUCCESS,
  DELETE_QUOTE_FAILURE,
  SUBMIT_QUOTE_SUCCESS,
  SUBMIT_QUOTE_FAILURE,
  SET_QUOTE_LOCATIONS,
} from '../actions/quoteActions';

const initialState = {
  quotes: [],
  currentQuote: null,
  progress: null,
  loading: false,
  error: null,
  totalCount: 0,
  pagination: {
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  autoSaveStatus: {
    saving: false,
    lastSaved: null,
  },
  quoteLocations: {}, // Store locations by quoteId: { [quoteId]: [locations] }
};

const quoteReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_QUOTES:
      return {
        ...state,
        quotes: action.payload.quotes || action.payload,
        totalCount: action.payload.totalCount || action.payload.length,
        pagination: action.payload.pagination || state.pagination,
        loading: false,
        error: null,
      };

    case SET_QUOTE:
      return {
        ...state,
        currentQuote: action.payload.quote || action.payload,
        progress: action.payload.progress || null,
        loading: false,
        error: null,
      };

    case CREATE_QUOTE_SUCCESS:
      return {
        ...state,
        quotes: [...state.quotes, action.payload],
        currentQuote: action.payload,
        loading: false,
        error: null,
      };

    case UPDATE_QUOTE_SECTION_SUCCESS:
      const { id, section, data, quote: updatedQuote } = action.payload;
      
      // Update sections array if quote has sections
      let updatedCurrentQuote = state.currentQuote;
      if (state.currentQuote?.id === id) {
        const sections = updatedCurrentQuote.sections || [];
        const sectionIndex = sections.findIndex(s => s.sectionName === section);
        const sectionData = {
          sectionName: section,
          data: data.data || data,
          isCompleted: data.isCompleted !== undefined ? data.isCompleted : true,
          updatedAt: new Date().toISOString(),
        };
        
        if (sectionIndex >= 0) {
          sections[sectionIndex] = { ...sections[sectionIndex], ...sectionData };
        } else {
          sections.push(sectionData);
        }
        
        updatedCurrentQuote = {
          ...updatedCurrentQuote,
          sections,
          ...(updatedQuote || {}),
        };
      }
      
      return {
        ...state,
        quotes: state.quotes.map((quote) =>
          quote.id === id ? { ...quote, ...(updatedQuote || {}) } : quote
        ),
        currentQuote: updatedCurrentQuote,
        loading: false,
        error: null,
      };

    case AUTO_SAVE_QUOTE_SECTION_SUCCESS:
      const autoSaveData = action.payload;
      
      // Update sections array for auto-save
      let autoSaveCurrentQuote = state.currentQuote;
      if (state.currentQuote?.id === autoSaveData.id) {
        const sections = autoSaveCurrentQuote.sections || [];
        const sectionIndex = sections.findIndex(s => s.sectionName === autoSaveData.section);
        const sectionData = {
          sectionName: autoSaveData.section,
          data: autoSaveData.data.data || autoSaveData.data,
          isCompleted: autoSaveData.data.isCompleted || false,
          updatedAt: new Date().toISOString(),
        };
        
        if (sectionIndex >= 0) {
          sections[sectionIndex] = { ...sections[sectionIndex], ...sectionData };
        } else {
          sections.push(sectionData);
        }
        
        autoSaveCurrentQuote = {
          ...autoSaveCurrentQuote,
          sections,
        };
      }
      
      return {
        ...state,
        quotes: state.quotes.map((quote) =>
          quote.id === autoSaveData.id 
            ? { ...quote }
            : quote
        ),
        currentQuote: autoSaveCurrentQuote,
        autoSaveStatus: {
          saving: false,
          lastSaved: new Date().toISOString(),
        },
      };

    case DELETE_QUOTE_SUCCESS:
      return {
        ...state,
        quotes: state.quotes.filter((quote) => quote.id !== action.payload),
        currentQuote: state.currentQuote?.id === action.payload ? null : state.currentQuote,
        loading: false,
        error: null,
      };

    case SUBMIT_QUOTE_SUCCESS:
      return {
        ...state,
        currentQuote: state.currentQuote?.id === action.payload.id
          ? { ...state.currentQuote, ...action.payload }
          : state.currentQuote,
        quotes: state.quotes.map((quote) =>
          quote.id === action.payload.id ? { ...quote, ...action.payload } : quote
        ),
        loading: false,
        error: null,
      };

    case SET_QUOTE_LOCATIONS:
      return {
        ...state,
        quoteLocations: {
          ...state.quoteLocations,
          [action.payload.quoteId]: action.payload.locations,
        },
      };

    case GET_QUOTES_FAILURE:
    case GET_QUOTE_FAILURE:
    case CREATE_QUOTE_FAILURE:
    case UPDATE_QUOTE_SECTION_FAILURE:
    case AUTO_SAVE_QUOTE_SECTION_FAILURE:
    case DELETE_QUOTE_FAILURE:
    case SUBMIT_QUOTE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
        autoSaveStatus: {
          ...state.autoSaveStatus,
          saving: false,
        },
      };

    default:
      return state;
  }
};

export default quoteReducer;

