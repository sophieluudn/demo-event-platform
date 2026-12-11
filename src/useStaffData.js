import { useEffect } from 'react';
import { useDemoState } from './demo-store.js';
import { initialStaff, mockStaffActivities } from './staff-data.js';

export function useStaffData(events) {
  const [savedRows,setRows] = useDemoState('admin/staff',initialStaff);
  const [savedDetails,setDetails] = useDemoState('staff-details',{});
  const {rows,details} = mockStaffActivities(savedRows,savedDetails,events);
  const rowsJSON = JSON.stringify(rows), detailsJSON = JSON.stringify(details);
  useEffect(() => {
    if (JSON.stringify(savedRows) !== rowsJSON) setRows(rows);
    if (JSON.stringify(savedDetails) !== detailsJSON) setDetails(details);
  }, [rowsJSON, detailsJSON, savedRows, savedDetails, setRows, setDetails]);
  return {rows,setRows,details,setDetails};
}
