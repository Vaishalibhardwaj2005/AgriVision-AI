import { Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo">
      <div className="logo-mark"><Leaf size={20} /></div>
      <span>AgriVision AI</span>
    </Link>
  );
}
