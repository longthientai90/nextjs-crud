'use client';

// Imports
// Component imports
import IconButton from './IconButton';

// Dependency imports
import { HiPencilAlt } from 'react-icons/hi';

export default function EditButton({ topic, onEditClick }) {
  const handleClick = () => {
    if (onEditClick && topic) {
      onEditClick(topic);
    }
  };

  return (
    <IconButton
      variant="ghost"
      size="md"
      ariaLabel={`Edit topic ${topic?.title || 'topic'}`}
      onClick={handleClick}
    >
      <HiPencilAlt size={20} />
    </IconButton>
  );
}
