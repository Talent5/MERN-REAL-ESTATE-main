import PropTypes from 'prop-types';

export const ListingSkeleton = ({ viewMode = 'grid' }) => {
  const isListView = viewMode === 'list';

  if (isListView) {
    return (
      <div 
        role="status"
        aria-label="Loading listing"
        className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse border border-gray-100"
      >
        <div className="flex flex-col sm:flex-row h-full">
          {/* Image skeleton */}
          <div className="sm:w-80 h-48 sm:h-full min-h-[240px] bg-gray-200" />
          
          {/* Content skeleton */}
          <div className="flex-1 p-6 space-y-4 flex flex-col">
            {/* Title and rating skeleton */}
            <div className="flex justify-between items-start">
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-200 rounded w-12" />
            </div>
            
            {/* Location skeleton */}
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            
            {/* Description skeleton */}
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-4 bg-gray-200 rounded w-4/5" />
            </div>
            
            {/* Amenities skeleton */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="h-4 bg-gray-200 rounded w-16" />
              <div className="h-4 bg-gray-200 rounded w-16" />
              <div className="h-4 bg-gray-200 rounded w-16" />
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
            
            {/* Price and date skeleton */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <div className="h-8 bg-gray-200 rounded w-1/3" />
              <div className="h-3 bg-gray-200 rounded w-24" />
            </div>
          </div>
        </div>
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return (
    <div 
      role="status"
      aria-label="Loading listing"
      className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse h-full flex flex-col border border-gray-100"
    >
      {/* Image skeleton */}
      <div className="h-52 md:h-64 bg-gray-200" />
      
      {/* Content skeleton */}
      <div className="p-5 space-y-4 flex-1 flex flex-col">
        {/* Title skeleton */}
        <div className="h-6 bg-gray-200 rounded w-3/4" />
        
        {/* Location skeleton */}
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        
        {/* Description skeleton */}
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
          <div className="h-4 bg-gray-200 rounded w-4/5" />
        </div>
        
        {/* Price skeleton */}
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        
        {/* Amenities skeleton */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-4 bg-gray-200 rounded w-16" />
          <div className="h-4 bg-gray-200 rounded w-16" />
          <div className="h-4 bg-gray-200 rounded w-16" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>

        {/* Category badge skeleton */}
        <div className="mt-auto pt-3 border-t border-gray-100">
          <div className="h-4 bg-gray-200 rounded w-32" />
        </div>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
};

ListingSkeleton.propTypes = {
  viewMode: PropTypes.oneOf(['grid', 'list'])
}; 