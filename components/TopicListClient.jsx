'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import SearchBar from './SearchBar';
import TopicCard from './TopicCard';
import AddTopicModal from './AddTopicModal';
import EditTopicModal from './EditTopicModal';

export default function TopicListClient({ initialTopics }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const router = useRouter();

  // Filter topics based on search query
  const filteredTopics = searchQuery.trim() 
    ? initialTopics.filter(topic => {
        const query = searchQuery.toLowerCase();
        return (
          topic.title.toLowerCase().includes(query) ||
          topic.description.toLowerCase().includes(query)
        );
      })
    : initialTopics;

  // Debounced search handler
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  // Modal state management
  const openAddModal = () => {
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
  };

  const openEditModal = (topic) => {
    setEditingTopic(topic);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingTopic(null);
  };

  // Handle topic added - refresh the page to get updated data
  const handleTopicAdded = () => {
    router.refresh();
  };

  // Handle topic updated - refresh the page to get updated data
  const handleTopicUpdated = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header with Search Bar and Add Topic Button */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full sm:w-auto flex justify-center sm:justify-start">
          <SearchBar 
            onSearch={handleSearch}
            placeholder="Search topics by title or description..."
          />
        </div>
        
        <button
          onClick={openAddModal}
          className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Topic
        </button>
      </div>

      {/* Topics List */}
      <div className="space-y-6">
        {filteredTopics.length > 0 ? (
          filteredTopics.map((topic) => (
            <TopicCard 
              key={topic._id} 
              topic={topic} 
              onEditClick={openEditModal}
            />
          ))
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-500 text-lg">
              {searchQuery.trim() ? 'No topics found' : 'No topics available'}
            </div>
            {searchQuery.trim() && (
              <div className="text-gray-400 text-sm mt-2">
                Try adjusting your search terms
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Topic Modal */}
      <AddTopicModal
        isOpen={isAddModalOpen}
        onClose={closeAddModal}
        onTopicAdded={handleTopicAdded}
      />

      {/* Edit Topic Modal */}
      <EditTopicModal
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        topic={editingTopic}
        onTopicUpdated={handleTopicUpdated}
      />
    </div>
  );
}