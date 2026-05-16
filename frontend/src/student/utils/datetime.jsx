// input : datetime.date(2024-07-01 23:59:59)
// output : 01-01-2024
export const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`; // Return formatted date as "DD-MM-YYYY"
};

// input : datetime.date(2024-07-01 23:59:59)
// output : 23:59
export const formatTime = (dateString) => {
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`; // Return formatted time as "HH:MM:SS"
};

// Input: dateString (e.g., '2024-07-01T23:59:59')
// Output: '01-07-2024 23:59'
export const formatDateTime = (dateString) => {
    const date = new Date(dateString);
  
    // Format date components
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
  
    // Format time components
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
  
    // Combine date and time
    return `${day}-${month}-${year} ${hours}:${minutes}`; // Returns 'DD-MM-YYYY HH:MM'
};

// input : submission date,  datetime.date(2024-07-01 23:59:59)
// output : x minutes / hours / days early 
export const timeTillSubmission = (dateString) => {
    const SubmissionDate = new Date(dateString);
    const currentDate = new Date();

    const diffInMs = SubmissionDate - currentDate;

    // Convert milliseconds into days, hours, minutes, and seconds
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const days = Math.floor(diffInSeconds / (60 * 60 * 24));
    const hours = Math.floor((diffInSeconds % (60 * 60 * 24)) / (60 * 60));
    const minutes = Math.floor((diffInSeconds % (60 * 60)) / 60);
    const seconds = Math.floor(diffInSeconds % 60);

    if (days !== 0) {
        return days > 0 ? `${days} days early` : `${Math.abs(days)} days late`;
    } else if (hours !== 0) {
        return hours > 0 ? `${hours} hours early` : `${Math.abs(hours)} hours late`;
    } else if (minutes !== 0) {
        return minutes > 0 ? `${minutes} minutes early` : `${Math.abs(minutes)} minutes late`;
    } else {
        return seconds > 0 ? `${seconds} seconds early` : `${Math.abs(seconds)} seconds late`;
    }
};