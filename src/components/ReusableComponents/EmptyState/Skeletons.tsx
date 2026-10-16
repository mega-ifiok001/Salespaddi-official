import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export const PageTitleSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="h-4 w-72" />
  </div>
);

export const CardGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="w-full grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex flex-col gap-3">
        <Skeleton className="h-[180px] w-full rounded-xl" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    ))}
  </div>
);

export const WebinarsSkeleton = () => (
  <div className="w-full flex flex-col gap-8">
    <PageTitleSkeleton />
    <Skeleton className="h-10 w-80 rounded-lg" />
    <CardGridSkeleton />
  </div>
);

export const ProductsSkeleton = () => (
  <div className="w-full flex flex-col gap-8">
    <PageTitleSkeleton />
    <CardGridSkeleton count={6} />
  </div>
);

export const AiAgentsSkeleton = () => (
  <div className="w-full flex flex-col md:flex-row h-auto md:h-[80vh] border border-border">
    <div className="md:w-[300px] p-4 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-border">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
    <div className="flex-1 p-6 flex flex-col gap-4">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  </div>
);

export const HomeSkeleton = () => (
  <div className="w-full flex flex-col gap-8">
    <PageTitleSkeleton />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-28 w-full rounded-xl" />
      ))}
    </div>
    <Skeleton className="h-64 w-full rounded-xl" />
    <Skeleton className="h-64 w-full rounded-xl" />
  </div>
);

export const PipelineSkeleton = () => (
  <div className="w-full flex flex-col gap-6">
    <PageTitleSkeleton />
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-[200px] lg:w-[350px] flex flex-col gap-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </div>
);
