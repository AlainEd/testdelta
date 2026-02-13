import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface PaginateProps {
  currentPage: number;
  pageCount: number;
  pageSize: number;
  totalCount: number;
  onPaginationChange: (_page: number) => void;
  onPageSizeChange: (_pageSize: number) => void;
  isLoading?: boolean;
  pageSizeOptions?: number[];
  showPageSizeSelector?: boolean;
  showInfo?: boolean;
  className?: string;
}

export function Paginate({
  currentPage,
  pageCount,
  pageSize,
  totalCount,
  onPaginationChange,
  onPageSizeChange,
  isLoading = false,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSizeSelector = true,
  showInfo = true,
  className = "",
}: PaginateProps) {
  const startRow = totalCount > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endRow = Math.min(currentPage * pageSize, totalCount);

  return (
    <div
      className={`flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 py-4 ${className}`}
    >
      {showInfo && (
        <div className="flex-1 text-sm text-muted-foreground order-2 lg:order-1">
          Showing {startRow} to {endRow} of {totalCount} records.
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto order-1 lg:order-2">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
          {showPageSizeSelector && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                Rows per page:
              </span>
              <Select
                value={pageSize.toString()}
                onValueChange={(value) => onPageSizeChange(Number(value))}
                disabled={isLoading}
              >
                <SelectTrigger className="h-8 w-[70px] disabled:opacity-30 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((option) => (
                    <SelectItem key={option} value={option.toString()}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <span className="text-sm text-muted-foreground whitespace-nowrap">
            Page {currentPage} of {pageCount}
          </span>
        </div>
        <div className="flex items-center justify-center sm:justify-start space-x-2">
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 sm:w-10 sm:h-10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:border-input disabled:text-gray-400"
            onClick={() => onPaginationChange(1)}
            disabled={currentPage <= 1 || isLoading}
          >
            <div className="flex -space-x-2">
              <ChevronLeftIcon className="w-3 h-3 sm:w-4 sm:h-4" />
              <ChevronLeftIcon className="w-3 h-3 sm:w-4 sm:h-4" />
            </div>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 sm:w-10 sm:h-10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:border-input disabled:text-gray-400"
            onClick={() => onPaginationChange(currentPage - 1)}
            disabled={currentPage <= 1 || isLoading}
          >
            <ChevronLeftIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 sm:w-10 sm:h-10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:border-input disabled:text-gray-400"
            onClick={() => onPaginationChange(currentPage + 1)}
            disabled={currentPage >= pageCount || isLoading}
          >
            <ChevronRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 sm:w-10 sm:h-10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:border-input disabled:text-gray-400"
            onClick={() => onPaginationChange(pageCount)}
            disabled={currentPage >= pageCount || isLoading}
          >
            <div className="flex -space-x-2">
              <ChevronRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
              <ChevronRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
}
