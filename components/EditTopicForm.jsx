'use client';

// Imports

// Next.js imports
import { useRouter } from 'next/navigation';

// React imports
import { useState } from 'react';

// Component imports
import Button from './Button';

// Utility imports
import apiClient from '@/utils/apiClient';

export default function EditTopicForm({ id, title, description }) {
  const [newTitle, setNewTitle] = useState(title);
  const [newDescription, setNewDescription] = useState(description);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await apiClient.put(`/api/topics/${id}`, {
        newTitle,
        newDescription
      });

      if (!res.ok) {
        throw new Error('Failed to update the topic');
      }

      router.refresh();
      router.push('/');
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        onChange={(e) => setNewTitle(e.target.value)}
        value={newTitle}
        type="text"
        className="border border-[#efefef] px-8 py-2 rounded"
        placeholder="Topic Title"
      />
      <input
        onChange={(e) => setNewDescription(e.target.value)}
        value={newDescription}
        type="text"
        className="border border-[#efefef] px-8 py-2 rounded"
        placeholder="Topic Description"
      />
      <Button
        type="submit"
        loading={loading}
        variant="primary"
        size="lg"
        className="w-fit"
      >
        {loading ? 'Updating...' : 'Update Topic'}
      </Button>
    </form>
  );
}
