export default function LoadingSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="bg-[#e0e3de] rounded"></div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-[#e0e3de] rounded w-3/4"></div>
        <div className="h-8 bg-[#e0e3de] rounded w-1/2"></div>
        <div className="h-4 bg-[#e0e3de] rounded w-full"></div>
        <div className="h-4 bg-[#e0e3de] rounded w-5/6"></div>
      </div>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="border-2 border-[#191d19] bg-[#f7faf5] p-4 flex items-center gap-4">
          <div className="animate-pulse w-8 h-8 bg-[#e0e3de] rounded"></div>
          <div className="animate-pulse flex-1 space-y-2">
            <div className="h-4 bg-[#e0e3de] rounded w-1/3"></div>
            <div className="h-3 bg-[#e0e3de] rounded w-1/4"></div>
          </div>
          <div className="animate-pulse w-16 h-4 bg-[#e0e3de] rounded"></div>
        </div>
      ))}
    </div>
  );
}

export function TournamentCardSkeleton() {
  return (
    <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-[#e0e3de] rounded"></div>
        <div className="h-6 bg-[#e0e3de] rounded w-3/4"></div>
        <div className="h-4 bg-[#e0e3de] rounded w-1/2"></div>
        <div className="flex gap-2">
          <div className="h-8 bg-[#e0e3de] rounded w-1/3"></div>
          <div className="h-8 bg-[#e0e3de] rounded w-1/4"></div>
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6">
        <div className="animate-pulse space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-[#e0e3de] rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-8 bg-[#e0e3de] rounded w-1/2"></div>
              <div className="h-4 bg-[#e0e3de] rounded w-1/3"></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="text-center">
                <div className="h-8 bg-[#e0e3de] rounded w-16 mx-auto mb-2"></div>
                <div className="h-4 bg-[#e0e3de] rounded w-20 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-[#e0e3de] rounded w-1/4 mb-4"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 bg-[#e0e3de] rounded w-full"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
