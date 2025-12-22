import {
  ImageKitAbortError,
  ImageKitInvalidRequestError,
  ImageKitServerError,
  ImageKitUploadNetworkError,
  upload,
} from '@imagekit/react';

// interface AuthParams {
//   signature: string;
//   expire: number;
//   token: string;
//   publicKey: string;
// }

// interface ApiResponse<T> {
//   success: boolean;
//   data: T; // The actual data will be nested here
//   message?: string; // Optional message
// }

type CallApiFunction = <T>(url: string, options?: RequestInit) => Promise<T>;

/**
 * Authenticates and retrieves the necessary upload credentials from the server.
 *
 * This function calls the authentication API endpoint to receive upload parameters like signature,
 * expire time, token, and publicKey.
 *
 * @returns {Promise<{signature: string, expire: string, token: string, publicKey: string}>} The authentication parameters.
 * @throws {Error} Throws an error if the authentication request fails.
 */
const authenticator = async (callApi: Function) => {
  try {
    // const { callApi } = useApiService();
    // Perform the request to the upload authentication endpoint.
    const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/imagekit/auth`;
    const response = await callApi(url);

    console.log('ImageKit Authentication response:', response);
    if (!response.success) {
      return null;

      // If the server response is not successful, extract the error text for debugging.
      // const errorText = await response.text();
      // throw new Error(
      //   `Request failed with status ${response.status}: ${errorText}`
      // );
    }

    // Parse and destructure the response JSON for upload credentials.
    const { signature, expire, token, publicKey } =
      response.authenticationParams;
    return { signature, expire, token, publicKey };
  } catch (error) {
    console.error('ImageKit Authentication error:', error);
    return null;
    // throw new Error('Authentication request failed');
  }
};

/**
 * Handles the file upload process.
 *
 * This function:
 * - Validates file selection.
 * - Retrieves upload authentication credentials.
 * - Initiates the file upload via the ImageKit SDK.
 * - Updates the upload progress.
 * - Catches and processes errors accordingly.
 */
const handleImageKitUpload = async (file: File, callApi: CallApiFunction) => {
  if (!file) {
    return null;
  }

  let authParams;
  try {
    authParams = await authenticator(callApi);
  } catch (authError) {
    console.error('Failed to authenticate for upload:', authError);
    return null;
  }

  if (!authParams) {
    return null;
  }
  const { signature, expire, token, publicKey } = authParams;
  try {
    const uploadResponse = await upload({
      // Authentication parameters
      expire,
      token,
      signature,
      publicKey,
      file,
      fileName: file.name,
      folder: 'jomobit-logos',
    });
    return uploadResponse.url;
  } catch (error) {
    // Handle specific error types provided by the ImageKit SDK.
    if (error instanceof ImageKitAbortError) {
      console.error('Upload aborted:', error.reason);
    } else if (error instanceof ImageKitInvalidRequestError) {
      console.error('Invalid request:', error.message);
    } else if (error instanceof ImageKitUploadNetworkError) {
      console.error('Network error:', error.message);
    } else if (error instanceof ImageKitServerError) {
      console.error('Server error:', error.message);
    } else {
      // Handle any other errors that may occur.
      console.error('Upload error:', error);
    }
    return null;
  }
};

export default handleImageKitUpload;
