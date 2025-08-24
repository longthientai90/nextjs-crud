'use client'

import { useModal } from './useModal';
import Modal from './Modal';

export default function ModalTest() {
  const { isOpen, openModal, closeModal } = useModal();

  return (
    <div className="p-4">
      <button
        onClick={openModal}
        className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200"
      >
        Test Modal
      </button>

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title="Test Modal"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            This is a test modal to verify the modal infrastructure is working correctly.
          </p>
          <p className="text-sm text-gray-500">
            Try pressing Escape to close, clicking the backdrop, or using the close button.
          </p>
          <div className="flex gap-2">
            <button
              onClick={closeModal}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-md transition-colors duration-200"
            >
              Close
            </button>
            <button className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md transition-colors duration-200">
              Test Focus
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}