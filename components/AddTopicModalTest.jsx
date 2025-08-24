'use client'

import { useState } from 'react';
import AddTopicModal from './AddTopicModal';

export default function AddTopicModalTest() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTopicAdded = () => {
    console.log('Topic added successfully!');
    // In a real implementation, this would refresh the topic list
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">AddTopicModal Test</h1>
      
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-3 bg-teal-500 text-white font-semibold rounded-lg hover:bg-teal-600 transition-colors duration-200"
      >
        Open Add Topic Modal
      </button>

      <AddTopicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTopicAdded={handleTopicAdded}
      />
    </div>
  );
}