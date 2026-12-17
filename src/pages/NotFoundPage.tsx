import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/fields';

export default function NotFoundPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/properties?q=${encodeURIComponent(trimmed)}` : '/properties');
  };

  return (
    <>
      <SeoHead
        title="Page Not Found | Olat Realtors and Construction"
        description="The page you requested could not be found. Search verified properties or return to the Olat Realtors homepage."
        noIndex
      />

      <section className="bg-[#FAF7F2] py-20 sm:py-28">
        <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8925A]">
            404 · Route Not Found
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#1C2420] sm:text-4xl">
            We couldn’t find that page
          </h1>
          <p className="mt-3 text-base text-[#5E6B64]">
            The link may have moved or the property slug may have changed. Search our verified
            listings below or head back to a key section.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Lekki, Ikoyi, C of O, OLT-0001..."
              aria-label="Search verified properties"
            />
            <Button type="submit">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search</span>
            </Button>
          </form>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-[10px] bg-[#0F3D2E] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
            >
              Go to Home
            </Link>
            <Link
              to="/properties"
              className="inline-flex h-10 items-center rounded-[10px] border border-[#E2DACC] bg-white px-4 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
            >
              Browse Properties
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-10 items-center rounded-[10px] border border-[#E2DACC] bg-white px-4 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
            >
              Contact Office
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
