// Client-side implementation for data transfer operations

export async function requestPersonalData(): Promise<{ message: { name: string } }> {
  // Call the new API endpoint
  const response = await fetch('/api/method/platform_core.api.privacy.request_personal_data', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}) // Empty body as required
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}
