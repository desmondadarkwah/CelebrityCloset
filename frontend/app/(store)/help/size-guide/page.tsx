import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';

export const metadata: Metadata = {
  title: 'Size guide',
  description: 'Clothing and shoe size charts in UK, EU and US sizes, and how to measure yourself.',
};

function SizeTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="mt-6 overflow-x-auto border border-line">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="bg-surface">
          <tr>
            {head.map((h) => (
              <th key={h} className="border-b border-line px-4 py-3 text-left font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((cell, j) => (
                <td key={j} className={`px-4 py-2.5 ${j === 0 ? 'font-medium' : 'text-ink/80'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SizeGuidePage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Size guide"
      intro="Find your fit. Sizes can vary between brands and styles, so check the product description too, and contact us if you're unsure."
    >
      <h2>Men's clothing</h2>
      <p>Tops, jackets, hoodies and tracksuit tops. Measurements are body measurements in centimetres.</p>
      <SizeTable
        head={['Size', 'Chest (cm)', 'Waist (cm)', 'UK / US', 'EU']}
        rows={[
          ['XS', '86–91', '71–76', '34–36', '44'],
          ['S', '91–96', '76–81', '36–38', '46'],
          ['M', '96–101', '81–86', '38–40', '48'],
          ['L', '101–106', '86–91', '40–42', '50'],
          ['XL', '106–111', '91–96', '42–44', '52'],
          ['XXL', '111–116', '96–101', '44–46', '54'],
        ]}
      />

      <h2>Women's clothing</h2>
      <SizeTable
        head={['Size', 'UK', 'EU', 'US', 'Bust (cm)', 'Waist (cm)']}
        rows={[
          ['XS', '6', '34', '2', '78–81', '60–63'],
          ['S', '8–10', '36–38', '4–6', '82–87', '64–69'],
          ['M', '12', '40', '8', '88–92', '70–74'],
          ['L', '14', '42', '10', '93–97', '75–79'],
          ['XL', '16', '44', '12', '98–103', '80–85'],
          ['XXL', '18', '46', '14', '104–109', '86–91'],
        ]}
      />

      <h2>Men's shoes</h2>
      <p>On product pages, you can switch sizes between UK, EU and US with the toggle above the size buttons.</p>
      <SizeTable
        head={['UK', 'EU', 'US', 'Foot length (cm)']}
        rows={[
          ['6', '40', '7', '25'],
          ['6.5', '40.5', '7.5', '25.5'],
          ['7', '41', '8', '26'],
          ['7.5', '42', '8.5', '26.5'],
          ['8', '42.5', '9', '27'],
          ['8.5', '43', '9.5', '27.5'],
          ['9', '44', '10', '28'],
          ['9.5', '44.5', '10.5', '28.5'],
          ['10', '45', '11', '29'],
          ['11', '46', '12', '30'],
          ['12', '47.5', '13', '31'],
        ]}
      />

      <h2>Women's shoes</h2>
      <SizeTable
        head={['UK', 'EU', 'US', 'Foot length (cm)']}
        rows={[
          ['3', '36', '5.5', '22'],
          ['3.5', '36.5', '6', '22.5'],
          ['4', '37.5', '6.5', '23'],
          ['4.5', '38', '7', '23.5'],
          ['5', '38.5', '7.5', '24'],
          ['5.5', '39', '8', '24.5'],
          ['6', '40', '8.5', '25'],
          ['6.5', '40.5', '9', '25.5'],
          ['7', '41', '9.5', '26'],
        ]}
      />

      <h2>How to measure</h2>
      <ul>
        <li>
          <strong>Chest / bust:</strong> around the fullest part, under your arms, keeping the tape level.
        </li>
        <li>
          <strong>Waist:</strong> around your natural waistline, the narrowest part of your body.
        </li>
        <li>
          <strong>Foot length:</strong> stand on paper with your heel against a wall, mark the tip of your longest toe,
          and measure from the wall to the mark. Do this in the evening, when feet are largest.
        </li>
      </ul>

      <h2>Between sizes?</h2>
      <p>
        For a relaxed fit, or for puffer jackets worn over layers, go up a size. Still unsure?{' '}
        <Link href="/contact">Ask us</Link> and we'll check the exact item for you.
      </p>
    </ContentPage>
  );
}