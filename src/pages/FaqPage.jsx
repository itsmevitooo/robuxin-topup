import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FAQ_ITEMS } from '../data/mockData';

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="section-header">
          <h1>Pertanyaan Umum (FAQ)</h1>
          <p>
            Jawaban atas pertanyaan yang paling sering ditanyakan seputar pembelian, pending Robux,
            dan kendala transaksi.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="card-flat" style={{ overflow: 'hidden' }}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '18px 22px',
                    background: isOpen ? 'var(--bg-accent-softer)' : 'var(--bg-surface)',
                    border: 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: 'var(--navy-900)',
                  }}
                >
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: '0 22px 20px',
                      color: 'var(--text-secondary)',
                      fontSize: '0.94rem',
                      lineHeight: 1.7,
                      background: 'var(--bg-accent-softer)',
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
