import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { getQuote, updateQuoteSection, autoSaveQuoteSection, submitQuote } from '../../../store/actions/quoteActions';
import QuoteMultiStepForm from '../../../components/Common/QuoteMultiStepForm';
import quoteSectionsConfig from '../../../config/quoteSections.json';

// Legacy flat-flow sections used only for submit navigation logic
const VALID_SECTIONS = ['coverage_request', 'underwriting_info', 'locations'];
// All sections that are considered valid for routing (includes new flow)
const ALLOWED_SECTIONS = [...VALID_SECTIONS, 'liability_coverage_request'];

export default function QuoteSection() {
  const router = useRouter();
  const { id, section } = router.query;
  const dispatch = useDispatch();
  const { currentQuote, progress, loading, quoteLocations } = useSelector((state) => state.quote);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (id) {
      dispatch(getQuote(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    // Validate section - allow locations, liability, location-based sections, or old format
    if (
      section &&
      section !== 'locations' &&
      !section.match(/^location_\d+_(coverage_request|underwriting_info)$/) &&
      !ALLOWED_SECTIONS.includes(section)
    ) {
      // Redirect to locations if no section or invalid section
      router.push(`/quotes/${id}/locations`);
    }
  }, [section, id, router]);

  useEffect(() => {
    // Initialize form data from current quote sections array
    if (currentQuote && currentQuote.sections && String(currentQuote.id) === String(id)) {
      const allData = {};
      
      // Get locations from Redux state (stored by quoteId)
      // Try both string and number versions of the ID
      const quoteIdStr = String(id);
      const savedLocations = quoteLocations[quoteIdStr] || quoteLocations[id] || quoteLocations[Number(id)];
      if (savedLocations && Array.isArray(savedLocations) && savedLocations.length > 0) {
        allData.locations = JSON.parse(JSON.stringify(savedLocations));
      }
      
      // Get location-based sections
      currentQuote.sections.forEach(sec => {
        if (sec.sectionName && sec.sectionName.match(/^location_\d+_(coverage_request|underwriting_info)$/) && sec.data) {
          allData[sec.sectionName] = JSON.parse(JSON.stringify(sec.data));
        } else if (VALID_SECTIONS.includes(sec.sectionName) && sec.data) {
          // Legacy format support
          allData[sec.sectionName] = JSON.parse(JSON.stringify(sec.data));
        }
      });
      
      // Always update form data, even if only locations are present
      setFormData(allData);
    }
  }, [currentQuote, id, quoteLocations]);

  const handleSectionSubmit = (quoteId, sectionName, sectionData) => {
    dispatch(updateQuoteSection(quoteId, sectionName, sectionData));
    
    // Move to next section if not last
    const currentIndex = VALID_SECTIONS.indexOf(sectionName);
    if (currentIndex < VALID_SECTIONS.length - 1) {
      const nextSection = VALID_SECTIONS[currentIndex + 1];
      router.push(`/quotes/${quoteId}/${nextSection}`);
    }
    // Last section - let form handle submission via onSubmitQuote
  };

  const handleSubmitQuote = () => {
    if (window.confirm('Are you sure you want to submit this quote?')) {
      dispatch(submitQuote(id));
      router.push('/quotes');
    }
  };

  const handleAutoSave = (quoteId, sectionName, sectionData) => {
    dispatch(autoSaveQuoteSection(quoteId, sectionName, sectionData));
  };

  const handleSectionChange = (newSection) => {
    router.push(`/quotes/${id}/${newSection}`);
  };

  if (loading || !currentQuote) {
    return <div>Loading...</div>;
  }

  return (
    <QuoteMultiStepForm
      quoteId={id}
      currentSection={section || 'locations'}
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

QuoteSection.pagePermission = {
  module: 'quotes',
  permission: 'UPDATE'
};

