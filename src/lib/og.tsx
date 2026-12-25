// 1200x630 social preview cards in the SIXXAB Money look, drawn at request time with next/og (no extra packages).
import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

export function ogCard(title: string, line: string, badge: string) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, background: 'linear-gradient(135deg, #071426 0%, #0f2747 60%, #13305a 100%)', color: '#F3EBD8', fontFamily: 'serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: 'linear-gradient(180deg, #F3D27A, #C8962F)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#071426', fontSize: 34, fontWeight: 800 }}>SX</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 30, letterSpacing: 8, color: '#E7C766', fontWeight: 700 }}>SIXXAB</div>
            <div style={{ fontSize: 16, letterSpacing: 10, color: '#E0B95A' }}>MONEY</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignSelf: 'flex-start', border: '2px solid #C9A227', color: '#E7C766', borderRadius: 999, padding: '6px 18px', fontSize: 22 }}>{badge}</div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: '#ffffff', maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 28, color: '#9fb0c8', maxWidth: 1000 }}>{line}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#8FA3BF' }}>
          <span>money.sixxab.com</span>
          <span>Education, not investment advice</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
