'use client';

// Imports
import { useState, useEffect } from 'react';

// Component imports
import EditTopicForm from '@/components/EditTopicForm';
import ProtectedRoute from '@/components/ProtectedRoute';

// Utility imports
import apiClient from '@/utils/apiClient';

export default function EditTopic({ params }) {
  const { id } = params;
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getTopicById = async () => {
      try {
        const res = await apiClient.get(`/api/topics/${id}`);

        if (!res.ok) {
          throw new Error('Failed to get the topic');
        }

        const data = await res.json();
        setTopic(data.topic);
      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    getTopicById();
  }, [id]);

  return (
    <ProtectedRoute>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg">Loading topic...</div>
        </div>
      ) : error ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg text-red-600">Error: {error}</div>
        </div>
      ) : !topic ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg">Topic not found</div>
        </div>
      ) : (
        <EditTopicForm id={id} title={topic.title} description={topic.description} />
      )}
    </ProtectedRoute>
  );
}
