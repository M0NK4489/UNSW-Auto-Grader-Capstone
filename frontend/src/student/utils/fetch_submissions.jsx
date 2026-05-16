import axios from "axios";

export const fetchSubmissions = async (assignmentID, zid) => {
    try {
      const response = await axios.get('http://localhost:8000/student/get_submission', {
        params: {
          assignment_id: assignmentID,
          zid,
        },
      });
      return response.data.submissions || []; // Make sure you're returning the submissions array, or an empty array if it doesn't exist
    } catch (err) {
      throw new Error('Error fetching submissions');
    }
  };
  