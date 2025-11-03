import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './popup.css';

/**
 * Main Popup Component - Enhanced with Create Listing Form
 */
function App() {
  const [currentTab, setCurrentTab] = useState(null);
  const [pageType, setPageType] = useState('unknown');
  const [activeView, setActiveView] = useState('main'); // main, create, repost
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Get current tab info on mount
  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setCurrentTab(tab);

      if (tab.url.includes('facebook.com/marketplace')) {
        const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TYPE' });
        setPageType(response.pageType);
      } else {
        setPageType('not_marketplace');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setError('Failed to initialize extension');
    }
  }

  function renderMainView() {
    return (
      <div className="view">
        <header className="header">
          <h1>FB Marketplace Automation</h1>
          <span className="page-type">{pageType}</span>
        </header>

        <div className="actions">
          <button
            onClick={() => setActiveView('create')}
            className="btn btn-primary btn-large"
          >
            📝 Create New Listing
          </button>

          {pageType === 'your_listings' && (
            <div className="info-box">
              <p>💡 Use "Repost" buttons directly on the listings page!</p>
            </div>
          )}

          {pageType === 'not_marketplace' && (
            <div className="warning">
              <p>⚠️ Please navigate to Facebook Marketplace to create listings.</p>
            </div>
          )}
        </div>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}
      </div>
    );
  }

  function renderCreateView() {
    return <CreateListingForm
      onBack={() => setActiveView('main')}
      currentTab={currentTab}
      onError={setError}
      onSuccess={setSuccess}
    />;
  }

  return (
    <div className="app">
      {activeView === 'main' && renderMainView()}
      {activeView === 'create' && renderCreateView()}
    </div>
  );
}

/**
 * Create Listing Form Component
 */
function CreateListingForm({ onBack, currentTab, onError, onSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    category: '',
    condition: 'Used - Good',
    description: '',
    location: '',
    deliveryOptions: {
      localPickup: true,
      shipping: false,
      meetInPerson: false
    },
    images: []
  });

  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const categories = [
    'Vehicles',
    'Property Rentals',
    'Apparel',
    'Classifieds',
    'Electronics',
    'Entertainment',
    'Family',
    'Free Stuff',
    'Garden & Outdoor',
    'Hobbies',
    'Home Goods',
    'Home Improvement Supplies',
    'Home Sales',
    'Musical Instruments',
    'Office Supplies',
    'Pet Supplies',
    'Sporting Goods',
    'Toys & Games',
    'Tools',
    'Furniture'
  ];

  const conditions = [
    'New',
    'Used - Like New',
    'Used - Good',
    'Used - Fair'
  ];

  function handleChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  function handleDeliveryChange(option) {
    setFormData(prev => ({
      ...prev,
      deliveryOptions: {
        ...prev.deliveryOptions,
        [option]: !prev.deliveryOptions[option]
      }
    }));
  }

  function handleImageSelect(event) {
    const files = Array.from(event.target.files);
    handleImages(files);
  }

  function handleImages(files) {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      onError('Please select valid image files');
      return;
    }

    if (formData.images.length + imageFiles.length > 10) {
      onError('Maximum 10 images allowed');
      return;
    }

    // Convert to base64 for preview and storage
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, {
            name: file.name,
            data: e.target.result,
            size: file.size
          }]
        }));
      };
      reader.readAsDataURL(file);
    });
  }

  function handleDragOver(e) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleImages(files);
  }

  function removeImage(index) {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  }

  function validateForm() {
    const errors = [];

    if (!formData.title.trim()) errors.push('Title is required');
    if (!formData.price || isNaN(formData.price) || formData.price <= 0) {
      errors.push('Valid price is required');
    }
    if (!formData.category) errors.push('Category is required');
    if (!formData.description.trim()) errors.push('Description is required');
    if (!formData.location.trim()) errors.push('Location is required');
    if (formData.images.length === 0) errors.push('At least one image is required');

    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errors = validateForm();
    if (errors.length > 0) {
      onError(errors.join(', '));
      return;
    }

    setLoading(true);
    onError(null);
    onSuccess(null);

    try {
      // Store listing data in chrome storage
      await chrome.storage.local.set({
        pendingListing: formData,
        createListingInProgress: true
      });

      // Navigate to Facebook Marketplace create page
      await chrome.tabs.update(currentTab.id, {
        url: 'https://www.facebook.com/marketplace/create'
      });

      onSuccess('Navigating to Facebook Marketplace... The form will auto-fill in a moment.');

      // Close popup after a delay
      setTimeout(() => {
        window.close();
      }, 2000);

    } catch (error) {
      console.error('Submit error:', error);
      onError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="view create-view">
      <header className="header">
        <button onClick={onBack} className="back-btn">← Back</button>
        <h1>Create New Listing</h1>
      </header>

      <form onSubmit={handleSubmit} className="create-form">

        {/* Title */}
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g., iPhone 13 Pro - Excellent Condition"
            maxLength={100}
            required
          />
          <small>{formData.title.length}/100</small>
        </div>

        {/* Price */}
        <div className="form-group">
          <label htmlFor="price">Price (USD) *</label>
          <input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => handleChange('price', e.target.value)}
            placeholder="0"
            min="0"
            step="0.01"
            required
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            required
          >
            <option value="">Select a category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Condition */}
        <div className="form-group">
          <label htmlFor="condition">Condition *</label>
          <select
            id="condition"
            value={formData.condition}
            onChange={(e) => handleChange('condition', e.target.value)}
            required
          >
            {conditions.map(cond => (
              <option key={cond} value={cond}>{cond}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe your item in detail..."
            rows={6}
            maxLength={5000}
            required
          />
          <small>{formData.description.length}/5000</small>
        </div>

        {/* Location */}
        <div className="form-group">
          <label htmlFor="location">Location *</label>
          <input
            id="location"
            type="text"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="e.g., Brampton, Ontario or L6T 1A1"
            required
          />
          <small>Enter city, postal code, or zip code</small>
        </div>

        {/* Delivery Options */}
        <div className="form-group">
          <label>Delivery Options</label>
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.deliveryOptions.localPickup}
                onChange={() => handleDeliveryChange('localPickup')}
              />
              Local Pickup
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.deliveryOptions.shipping}
                onChange={() => handleDeliveryChange('shipping')}
              />
              Shipping
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.deliveryOptions.meetInPerson}
                onChange={() => handleDeliveryChange('meetInPerson')}
              />
              Meet in Person
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="form-group">
          <label>Images * (Max 10)</label>

          <div
            className={`drop-zone ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('image-input').click()}
          >
            <div className="drop-zone-content">
              📷 Drag & drop images or click to browse
              <small>JPG, PNG - Max 10 images</small>
            </div>
          </div>

          <input
            id="image-input"
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />

          {formData.images.length > 0 && (
            <div className="image-preview-grid">
              {formData.images.map((img, index) => (
                <div key={index} className="image-preview">
                  <img src={img.data} alt={img.name} />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage(index)}
                  >
                    ✕
                  </button>
                  <small>{img.name}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="form-actions">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-large"
          >
            {loading ? 'Posting...' : '🚀 Post to Facebook Marketplace'}
          </button>
        </div>

        <div className="info-box">
          <small>
            ℹ️ The extension will automatically navigate to Facebook Marketplace
            and fill in all fields. You'll be able to review before publishing.
          </small>
        </div>
      </form>
    </div>
  );
}

// Initialize React app
const root = createRoot(document.getElementById('root'));
root.render(<App />);
