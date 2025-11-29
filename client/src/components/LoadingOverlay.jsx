import React from 'react';

const LoadingOverlay = ({ text = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full shadow-xl">
        <div className="flex flex-col items-center">
          <div className="spinner-border animate-spin inline-block w-12 h-12 border-4 border-t-transparent border-primary rounded-full mb-4" role="status"></div>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white">{text}</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-center">
            This may take a few moments. Please don't close this window.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;