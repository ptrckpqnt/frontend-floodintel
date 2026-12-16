const samplePhotos = import.meta.glob('./sample-photos/*.jpg', { eager: true, query: '?url', import: 'default' });

export function sampleFloodPhotoUrl(reportId) {
  return samplePhotos[`./sample-photos/${reportId}.jpg`];
}
