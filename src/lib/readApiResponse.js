export async function readApiResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error(response.ok
      ? 'Server returned an unexpected response. Please refresh and try again.'
      : `Server error (${response.status}). Please restart the development server or check server logs.`);
  }
  try { return await response.json(); }
  catch { throw new Error('Server returned invalid data. Please try again.'); }
}
