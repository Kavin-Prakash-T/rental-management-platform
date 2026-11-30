export const extractErrorMessage = (error, defaultMessage = "An unexpected error occurred. Please try again.") => {
  if (!error) return defaultMessage;

  if (typeof error === "string") return error;

  if (error.response?.data) {
    const data = error.response.data;

    if (data.message && typeof data.message === "string") {
      return data.message;
    }

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const firstError = data.errors[0];
      if (typeof firstError === "string") return firstError;
      if (firstError.message) return firstError.message;
    }

    if (data.error && typeof data.error === "string") {
      return data.error;
    }
  }

  if (error.request && !error.response) {
    return "Network error. Please check your internet connection or if the backend server is running.";
  }

  if (error.message) {
    return error.message;
  }

  return defaultMessage;
};

export const extractValidationErrors = (error) => {
  if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
    return error.response.data.errors;
  }
  return [];
};

export default extractErrorMessage;
