import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import DataTable from '../../components/Common/DataTable';
import tablesConfig from '../../config/tables.json';
import { getQuotes, deleteQuote, createQuote, setQuoteLocations } from '../../store/actions/quoteActions';
import LocationSelectionModal from '../../components/Common/LocationSelectionModal';

export default function Quotes() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { quotes, loading, currentQuote, quoteLocations } = useSelector((state) => state.quote);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingQuoteId, setPendingQuoteId] = useState(null);
  const [modalLocations, setModalLocations] = useState([]);

  useEffect(() => {
    dispatch(getQuotes());
  }, [dispatch]);

  // Handle quote creation and open modal
  useEffect(() => {
    if (currentQuote && currentQuote.id) {
      // Only open modal if we don't have a pending quote ID (new quote creation)
      // or if the quote ID matches the pending one
      if (!pendingQuoteId || pendingQuoteId === currentQuote.id) {
        setPendingQuoteId(currentQuote.id);
        setIsModalOpen(true);
        // Load existing locations from Redux state
        const savedLocations = quoteLocations[currentQuote.id];
        if (savedLocations && savedLocations.length > 0) {
          setModalLocations(savedLocations);
        } else {
          setModalLocations([]);
        }
      }
    }
  }, [currentQuote, pendingQuoteId, quoteLocations]);

  const transformedQuotes = useMemo(() => {
    if (!quotes || !Array.isArray(quotes)) return [];
    
    return quotes.map((quote) => ({
      id: quote.id,
      quoteNumber: quote.quoteNumber || `QUOTE-${quote.id}`,
      businessName: quote.businessInformation?.businessName || 'N/A',
      status: quote.status || 'draft',
      progress: quote.progress?.completedSections/quote.progress?.totalSections*100 || 0,
      createdAt: quote.createdAt,
      updatedAt: quote.updatedAt,
    }));
  }, [quotes]);

  const handleEdit = (quote) => {
    router.push(`/quotes/${quote.id}/locations`);
  };

  const handleDelete = (quote) => {
    if (window.confirm(`Are you sure you want to delete quote ${quote.quoteNumber}?`)) {
      dispatch(deleteQuote(quote.id));
      setTimeout(() => {
        dispatch(getQuotes());
      }, 500);
    }
  };

  const handleNewQuote = () => {
    // Create quote draft
    dispatch(createQuote({}));
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setPendingQuoteId(null);
    setModalLocations([]);
  };

  const handleModalSave = async (data) => {
    if (pendingQuoteId && data.businessName && data.selectedCoverages && data.selectedCoverages.length > 0) {
      const quoteIdStr = String(pendingQuoteId);
      
      // Determine coverage types
      const liabilityCoverages = ['General Liability', 'Warehouse Legal Liability'];
      const propertyCoverages = [
        'Building',
        'Business Personal Property',
        'Business Income with Extra Expense',
        'Business Income without Extra Expense',
        'Inland Marine',
      ];
      
      const hasLiability = data.selectedCoverages.some(c => liabilityCoverages.includes(c));
      const hasProperty = data.selectedCoverages.some(c => propertyCoverages.includes(c));
      
      // Store quote metadata in localStorage or pass via query params
      const quoteMetadata = {
        businessName: data.businessName,
        selectedCoverages: data.selectedCoverages,
        hasLiability,
        hasProperty,
      };
      
      // Store in sessionStorage for the quote form to access
      sessionStorage.setItem(`quote_${quoteIdStr}_metadata`, JSON.stringify(quoteMetadata));
      
      // Close modal
      setIsModalOpen(false);
      setPendingQuoteId(null);
      
      // Redirect based on coverage selection
      setTimeout(() => {
        if (hasLiability && !hasProperty) {
          // Only liability - go to liability tab
          router.push(`/quotes/${quoteIdStr}/liability_coverage_request`);
        } else if (hasProperty && !hasLiability) {
          // Only property - ask for number of locations first
          router.push(`/quotes/${quoteIdStr}/locations`);
        } else if (hasLiability && hasProperty) {
          // Both - ask for number of locations first
          router.push(`/quotes/${quoteIdStr}/locations`);
        }
      }, 100);
    }
  };

  return (
    <div>
      <DataTable
        config={tablesConfig.quotes}
        data={transformedQuotes}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        onCreate={handleNewQuote}
      />
      
      <LocationSelectionModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        locations={modalLocations}
        onSave={handleModalSave}
        quoteId={pendingQuoteId}
      />
    </div>
  );
}

Quotes.pagePermission = {
  module: 'quotes',
  permission: 'READ'
};

