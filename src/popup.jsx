import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './popup.css';

/**
 * Main Popup Component
 */
function App() {
  const [currentTab, setCurrentTab] = useState(null);
  const [pageType, setPageType] = useState('unknown');
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState('main'); // main, repost, crosspost

  // Get current tab info on mount
  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setCurrentTab(tab);

      // Check if we're on Facebook Marketplace
      if (tab.url.includes('facebook.com/marketplace')) {
        // Get page type
        const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TYPE' });
        setPageType(response.pageType);

        // Check if we have extracted data stored
        const dataResponse = await chrome.runtime.sendMessage({
          type: 'GET_EXTRACTED_DATA',
          tabId: tab.id
        });

        if (dataResponse.success) {
          setExtractedData(dataResponse.data);
        }
      } else {
        setPageType('not_marketplace');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setError('Failed to initialize extension');
    }
  }

  async function handleExtractData() {
    setLoading(true);
    setError(null);

    try {
      const response = await chrome.tabs.sendMessage(currentTab.id, {
        type: 'EXTRACT_LISTING_DATA'
      });

      if (response.success) {
        setExtractedData(response.data);

        // Save to background
        await chrome.runtime.sendMessage({
          type: 'SAVE_EXTRACTED_DATA',
          data: response.data
        });

        alert('Data extracted successfully!');
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Extract error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRepostAd() {
    if (!extractedData) {
      setError('No data extracted. Please extract data from a listing first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Navigate to create page
      await chrome.tabs.update(currentTab.id, {
        url: 'https://www.facebook.com/marketplace/create'
      });

      // Wait for page to load
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Fill form with extracted data
      const response = await chrome.tabs.sendMessage(currentTab.id, {
        type: 'FILL_FORM',
        data: extractedData
      });

      if (response.success) {
        alert('Form filled! Review and click submit.');
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Repost error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function renderMainView() {
    return (
      <div className="view">
        <header className="header">
          <h1>FB Marketplace POC</h1>
          <span className="page-type">{pageType}</span>
        </header>

        {pageType === 'not_marketplace' && (
          <div className="warning">
            <p>Please navigate to Facebook Marketplace to use this extension.</p>
          </div>
        )}

        {pageType === 'listing_view' && (
          <div className="actions">
            <h2>Viewing Listing</h2>
            <button
              onClick={handleExtractData}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Extracting...' : 'Extract Data'}
            </button>

            {extractedData && (
              <>
                <div className="data-preview">
                  <h3>Extracted Data:</h3>
                  <div className="data-item">
                    <strong>Title:</strong> {extractedData.title}
                  </div>
                  <div className="data-item">
                    <strong>Price:</strong> ${extractedData.price}
                  </div>
                  <div className="data-item">
                    <strong>Images:</strong> {extractedData.images?.length || 0}
                  </div>
                </div>

                <button
                  onClick={handleRepostAd}
                  disabled={loading}
                  className="btn btn-success"
                >
                  Repost This Ad
                </button>
              </>
            )}
          </div>
        )}

        {pageType === 'create_listing' && (
          <div className="actions">
            <h2>Create Listing Page</h2>
            <p>Form automation is ready. Click "Fill Form" to populate with extracted data.</p>

            {extractedData ? (
              <button
                onClick={async () => {
                  setLoading(true);
                  try {
                    const response = await chrome.tabs.sendMessage(currentTab.id, {
                      type: 'FILL_FORM',
                      data: extractedData
                    });

                    if (response.success) {
                      alert('Form filled successfully!');
                    } else {
                      setError(response.error);
                    }
                  } catch (error) {
                    setError(error.message);
                  }
                  setLoading(false);
                }}
                disabled={loading}
                className="btn btn-primary"
              >
                Fill Form
              </button>
            ) : (
              <p className="warning">No data available. Extract from a listing first.</p>
            )}
          </div>
        )}

        {pageType === 'marketplace_browse' && (
          <div className="actions">
            <h2>Marketplace</h2>
            <p>Navigate to a specific listing to extract data, or create a new listing.</p>

            <button
              onClick={() => setActiveView('crosspost')}
              className="btn btn-secondary"
            >
              Cross-post from Kijiji
            </button>
          </div>
        )}

        {error && (
          <div className="error-box">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>
    );
  }

  function renderCrosspostView() {
    return (
      <div className="view">
        <header className="header">
          <button onClick={() => setActiveView('main')} className="back-btn">
            ← Back
          </button>
          <h1>Cross-post from Kijiji</h1>
        </header>

        <div className="crosspost-form">
          <p>Cross-posting functionality coming soon...</p>
          <p>This will allow you to post Kijiji ads to Facebook Marketplace.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {activeView === 'main' && renderMainView()}
      {activeView === 'crosspost' && renderCrosspostView()}
    </div>
  );
}

// Initialize React app
const root = createRoot(document.getElementById('root'));
root.render(<App />);
