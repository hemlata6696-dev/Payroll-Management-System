export const inp = 'border rounded px-2 py-1 w-full bg-white';
export const btn = 'bg-indigo-600 text-white rounded px-3 py-1 text-sm hover:bg-indigo-700';
export const btn2 = 'border rounded px-2 py-1 text-xs hover:bg-gray-100';
export const Card = ({ title, children }) => <div className="bg-white rounded shadow p-4 mb-4">{title && <h2 className="font-semibold mb-3">{title}</h2>}{children}</div>;
export const Table = ({ heads, children }) => (
  <div className="overflow-x-auto"><table className="w-full text-sm text-left">
    <thead className="bg-gray-50"><tr>{heads.map(h => <th key={h} className="p-2 whitespace-nowrap">{h}</th>)}</tr></thead>
    <tbody className="divide-y">{children}</tbody></table></div>
);
export const Err = ({ text }) => text ? <p className="text-red-600 text-sm mb-2">{text}</p> : null;
