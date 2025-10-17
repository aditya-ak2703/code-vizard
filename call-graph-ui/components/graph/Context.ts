import { createContext } from 'react';
import { IProcessedData } from './data-processor-pipeline';

// Define the context type
interface LayoutGroupContextType {
  layoutData: IProcessedData;
  updateGroupPosition?: (x: number, y: number, groupId: string) => void;
}

// Create the context
const LayoutGroupContext = createContext<LayoutGroupContextType>({} as LayoutGroupContextType);

// Export the context for advanced usage
export { LayoutGroupContext };
