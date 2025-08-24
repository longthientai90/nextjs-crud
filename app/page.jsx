'use client';

// Imports
import { useState, useEffect } from 'react';

// Component imports
import TopicListClient from '@/components/TopicListClient';
import ProtectedRoute from '@/components/ProtectedRoute';

// Utility imports
import apiClient from '@/utils/apiClient';

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await apiClient.get('/api/topics');

        if (!res.ok) {
          throw new Error('Failed to fetch topics');
        }

        const data = await res.json();
        setTopics(data.topics || []);
      } catch (error) {
        console.error('Error fetching topics:', error);
        setError(error.message);
        setTopics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  return (
    <ProtectedRoute>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg">Loading topics...</div>
        </div>
      ) : error ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg text-red-600">Error: {error}</div>
        </div>
      ) : (
        <TopicListClient initialTopics={topics} />
      )}
    </ProtectedRoute>
  );
}
