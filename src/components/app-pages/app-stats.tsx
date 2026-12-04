import React from "react";
import DownloadIcon from "@material-symbols/svg-400/rounded/download.svg?react";
import StarIcon from "@material-symbols/svg-400/rounded/star.svg?react";
import ReviewsIcon from "@material-symbols/svg-400/rounded/reviews.svg?react";

export interface AppStatsProps extends React.HTMLAttributes<HTMLDivElement> {
  downloads: number;
  rating: number;
  reviews: number;
}

export const AppStats = React.forwardRef<HTMLDivElement, AppStatsProps>(
  ({ downloads, rating, reviews, ...props }, ref) => {
    return (
      <div
        className="flex flex-row flex-wrap gap-10 items-center sm:mx-0 mx-auto"
        ref={ref}
        {...props}
      >
        <div className="flex flex-row gap-2 items-center">
          <DownloadIcon className="h-6 w-6" />
          <div className="flex flex-col items-center">
            <h1 className="text-title-large font-bold">{downloads.toLocaleString()}</h1>
            <p className="text-body-small">Downloads</p>
          </div>
        </div>

        <div className="flex flex-row gap-2 items-center">
          <StarIcon className="h-6 w-6" />
          <div className="flex flex-col items-center">
            <h1 className="text-title-large font-bold">{rating.toFixed(2)}</h1>
            <p className="text-body-small">Rating</p>
          </div>
        </div>

        <div className="flex flex-row gap-2 items-center">
          <ReviewsIcon className="h-6 w-6" />
          <div className="flex flex-col items-center">
            <h1 className="text-title-large font-bold">{reviews.toLocaleString()}</h1>
            <p className="text-body-small">Reviews</p>
          </div>
        </div>
      </div>
    );
  }
);
