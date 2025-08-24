'use client'

import { useState, useCallback, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import apiClient from '@/utils/apiClient';

export default function EditTopicModal({ isOpen, onClose, topic, onTopicUpdated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Initialize form data when topic changes or modal opens
  useEffect(() => {
    if (topic && isOpen) {
      setFormData({
        title: topic.title || '',
        description: topic.description || ''
      });
      setErrors({});
      setSubmitError('');
    }
  }, [topic, isOpen]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle title input change
  const handleTitleChange = useCallback((e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      title: value
    }));

    // Clear title error when user starts typing
    setErrors(prev => {
      if (prev.title) {
        return {
          ...prev,
          title: ''
        };
      }
      return prev;
    });

    // Clear submit error when user makes changes
    setSubmitError(prev => prev ? '' : prev);
  }, []);

  // Handle description input change
  const handleDescriptionChange = useCallback((e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      description: value
    }));

    // Clear description error when user starts typing
    setErrors(prev => {
      if (prev.description) {
        return {
          ...prev,
          description: ''
        };
      }
      return prev;
    });

    // Clear submit error when user makes changes
    setSubmitError(prev => prev ? '' : prev);
  }, []);

  // Reset form to initial state
  const resetForm = () => {
    if (topic) {
      setFormData({
        title: topic.title || '',
        description: topic.description || ''
      });
    }
    setErrors({});
    setSubmitError('');
    setIsLoading(false);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!topic || !topic._id) {
      setSubmitError('Topic information is missing');
      return;
    }

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setSubmitError('');

    try {
      const response = await apiClient.put(`/api/topics/${topic._id}`, {
        newTitle: formData.title.trim(),
        newDescription: formData.description.trim()
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update topic');
      }

      // Success - close modal
      onClose();

      // Notify parent component that a topic was updated
      if (onTopicUpdated) {
        onTopicUpdated();
      }

    } catch (error) {
      console.error('Error updating topic:', error);
      setSubmitError(error.message || 'An error occurred while updating the topic');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    if (!isLoading) {
      resetForm();
      onClose();
    }
  };

  // Handle cancel button
  const handleCancel = () => {
    if (!isLoading) {
      resetForm();
      onClose();
    }
  };

  // Don't render if no topic is provided
  if (!topic) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Topic"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Field */}
        <div>
          <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="edit-title"
            type="text"
            value={formData.title}
            onChange={handleTitleChange}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors duration-200 ${errors.title
              ? 'border-red-300 bg-red-50'
              : 'border-gray-300 hover:border-gray-400'
              }`}
            placeholder="Enter topic title"
            disabled={isLoading}
            maxLength={100}
            autoFocus
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.title}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {formData.title.length}/100 characters
          </p>
        </div>

        {/* Description Field */}
        <div>
          <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="edit-description"
            value={formData.description}
            onChange={handleDescriptionChange}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors duration-200 resize-vertical ${errors.description
              ? 'border-red-300 bg-red-50'
              : 'border-gray-300 hover:border-gray-400'
              }`}
            placeholder="Enter topic description"
            disabled={isLoading}
            maxLength={500}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.description}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {formData.description.length}/500 characters
          </p>
        </div>

        {/* Submit Error */}
        {submitError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600" role="alert">
              {submitError}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            onClick={handleCancel}
            disabled={isLoading}
            variant="outline"
            size="md"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isLoading}
            variant="primary"
            size="md"
          >
            {isLoading ? 'Updating...' : 'Update Topic'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}