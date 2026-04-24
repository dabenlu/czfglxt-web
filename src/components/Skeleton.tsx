import React from 'react';

const Skeleton = ({ className = '' }: { className?: string }) => (
  <div
    className={`animate-pulse bg-gray-200 rounded ${className}`}
  />
);

const CardSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <div className="flex items-center justify-between mb-4">
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-24" />
      </div>
      <Skeleton className="h-12 w-12 rounded-full" />
    </div>
    <div className="flex justify-between">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-16" />
    </div>
  </div>
);

const ChartSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <div className="flex items-center justify-between mb-4">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-5 w-5" />
    </div>
    <Skeleton className="h-64 w-full" />
    <div className="mt-4 flex justify-center">
      <Skeleton className="h-8 w-32" />
    </div>
  </div>
);

const TodoSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <Skeleton className="h-5 w-24 mb-4" />
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center justify-between p-3 border rounded-md">
          <div className="flex items-center space-x-3">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

const CircularProgressSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <Skeleton className="h-5 w-20 mb-4" />
    <div className="flex flex-col items-center justify-center h-64">
      <Skeleton className="h-40 w-40 rounded-full mb-4" />
      <div className="w-full space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export { Skeleton, CardSkeleton, ChartSkeleton, TodoSkeleton, CircularProgressSkeleton };
