import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { createQuote, updateQuoteSection, autoSaveQuoteSection, submitQuote } from '../../store/actions/quoteActions';
import QuoteMultiStepForm from '../../components/Common/QuoteMultiStepForm';
import quoteSectionsConfig from '../../config/quoteSections.json';

export default function CreateQuote() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { currentQuote } = useSelector((state) => state.quote);
  const [quoteId, setQuoteId] = useState(null);
  const [currentSection, setCurrentSection] = useState('locations');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    // If quote is created, stay on this page (modal will be shown from index page)
    if (currentQuote && currentQuote.id && !quoteId) {
      setQuoteId(currentQuote.id);
      // Don't redirect - let the index page handle the modal
      // router.push(`/quotes/${currentQuote.id}/locations`);
    }
  }, [currentQuote, quoteId, router]);

  useEffect(() => {
    // Create initial quote with minimal data on mount
    if (!quoteId && !currentQuote) {
      dispatch(createQuote({}));
    }
  }, [quoteId, currentQuote, dispatch]);

  const handleSectionSubmit = (id, section, sectionData) => {
    if (id) {
      dispatch(updateQuoteSection(id, section, sectionData));
      // Navigation is handled by QuoteMultiStepForm component
    }
  };

  const handleSubmitQuote = () => {
    if (quoteId && window.confirm('Are you sure you want to submit this quote?')) {
      dispatch(submitQuote(quoteId));
      router.push('/quotes');
    }
  };

  const handleAutoSave = (id, section, sectionData) => {
    if (id && section && sectionData) {
      dispatch(autoSaveQuoteSection(id, section, sectionData));
    }
  };

  const handleSectionChange = (section) => {
    setCurrentSection(section);
  };

  // If no quote ID, show loading
  if (!quoteId) {
    return <div>Creating quote...</div>;
  }

  return (
    <QuoteMultiStepForm
      quoteId={quoteId}
      currentSection={currentSection}
      sectionsConfig={quoteSectionsConfig}
      formData={formData}
      onSubmit={handleSectionSubmit}
      onSectionChange={handleSectionChange}
      onAutoSave={handleAutoSave}
      onSubmitQuote={handleSubmitQuote}
      autoSaveInterval={30000}
    />
  );
}

CreateQuote.pagePermission = {
  module: 'quotes',
  permission: 'CREATE'
};

