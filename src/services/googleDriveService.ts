export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

/**
 * Upload any content (JSON, text, or markdown) to Google Drive via multipart upload
 */
export async function uploadToGoogleDrive(
  accessToken: string,
  filename: string,
  content: string,
  mimeType: string = 'application/json',
  description: string = 'Saved from Company Account Book app'
): Promise<GoogleDriveFile> {
  const metadata = {
    name: filename,
    mimeType,
    description,
  };

  const boundary = '---------AccountBookBoundary314159';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    content +
    closeDelimiter;

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    let parsedMsg = errorText;
    try {
      const errJson = JSON.parse(errorText);
      parsedMsg = errJson?.error?.message || errorText;
    } catch {
      // ignore
    }
    throw new Error(`Google Drive upload failed (${response.status}): ${parsedMsg}`);
  }

  return response.json();
}

/**
 * List files saved in Google Drive created/accessible by this app
 */
export async function listDriveBackups(accessToken: string): Promise<GoogleDriveFile[]> {
  const query = encodeURIComponent("trashed = false and (mimeType = 'application/json' or mimeType = 'text/plain')");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,size,createdTime,modifiedTime,webViewLink)&orderBy=modifiedTime desc&pageSize=30`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    let parsedMsg = errorText;
    try {
      const errJson = JSON.parse(errorText);
      parsedMsg = errJson?.error?.message || errorText;
    } catch {
      // ignore
    }
    throw new Error(`Failed to list Google Drive files (${response.status}): ${parsedMsg}`);
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Download a file content from Google Drive by its file ID
 */
export async function downloadDriveFile(accessToken: string, fileId: string): Promise<string> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to download file from Google Drive: ${errorText}`);
  }

  return response.text();
}

/**
 * Permanently delete a file from Google Drive
 */
export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;

  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok && response.status !== 204) {
    const errorText = await response.text();
    throw new Error(`Failed to delete file from Google Drive: ${errorText}`);
  }
}
