'use client';

import RemoveButton from './RemoveButton';
import EditButton from './EditButton';

export default function TopicCard({ topic, onEditClick }) {
  return (
    <div className="group bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 p-6 hover:-translate-y-1">
      <div className="flex justify-between gap-5 items-start">
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-2xl text-gray-900 mb-3 leading-tight">
            {topic.title}
          </h2>
          <p className="text-gray-600 leading-relaxed break-words">
            {topic.description}
          </p>
        </div>
        
        <div className="flex gap-2 flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity duration-200">
          <RemoveButton id={topic._id} />
          <EditButton topic={topic} onEditClick={onEditClick} />
        </div>
      </div>
    </div>
  );
}