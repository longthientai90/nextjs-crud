'use client';

// Imports
// React imports
import { useState } from 'react';

// Next.js imports
import { useRouter } from 'next/navigation';

// Component imports
import IconButton from './IconButton';

// Utility imports
import apiClient from '@/utils/apiClient';

// Dependency imports
import { HiOutlineTrash } from 'react-icons/hi';

export default function RemoveButton({ id }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const removeTopic = async () => {
    const confirmed = confirm('Are you sure you want to remove this topic?');

    if (confirmed) {
      setLoading(true);
      try {
        const res = await apiClient.delete(`/api/topics?id=${id}`);

        if (res.ok) {
          router.refresh();
        }
      } catch (error) {
        console.error('Error removing topic:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <IconButton
      onClick={removeTopic}
      variant="ghost"
      size="md"
      loading={loading}
      ariaLabel={`Delete topic ${id}`}
      className="text-red-500 hover:text-red-600 hover:bg-red-50"
    >
      <HiOutlineTrash size={20} />
    </IconButton>
  );
}
