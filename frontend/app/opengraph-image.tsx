import { ImageResponse } from 'next/og';

export const alt = 'Celebrity Closet: authentic branded fashion, shipped from the UK';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: '#f7f5f0',
          color: '#141414',
        }}
      >
        <div style={{ display: 'flex', fontSize: 104, fontFamily: 'serif' }}>Celebrity Closet</div>
        <div style={{ display: 'flex', marginTop: 28, fontSize: 38, color: '#6b6b6b' }}>
          Authentic branded fashion, shipped from the UK
        </div>
        <div style={{ display: 'flex', marginTop: 56, width: 120, height: 4, background: '#2f3a2f' }} />
      </div>
    ),
    size
  );
}