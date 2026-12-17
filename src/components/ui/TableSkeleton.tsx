import { DataTable } from './DataTable';
import { Skeleton } from './Skeleton';

interface TableSkeletonProps {
  headers: string[];
  rows?: number;
  /** Relative widths per column (e.g. `['30%', '50%']`) */
  cellWidths?: string[];
}

const DEFAULT_WIDTH = '55%';

export function TableSkeleton({ headers, rows = 6, cellWidths }: TableSkeletonProps) {
  return (
    <DataTable>
      <thead>
        <tr>
          {headers.map((label, i) => (
            <th key={`${label}-${i}`}>{label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex} className="table-skeleton__row">
            {headers.map((_, colIndex) => (
              <td key={colIndex}>
                <Skeleton
                  className="table-skeleton__cell"
                  width={cellWidths?.[colIndex] ?? DEFAULT_WIDTH}
                  height={colIndex === 1 ? 28 : 14}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}