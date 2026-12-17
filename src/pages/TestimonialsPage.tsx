import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { Skeleton } from '../components/ui/skeleton';
import { useTestimonials } from '../hooks/use-data';

export default function TestimonialsPage() {
  const { data: testimonials, isLoading } = useTestimonials(true);

  return (
    <>
      <SeoHead
        title="Client Testimonials | Olat Realtors and Construction"
        description="Read verified stories from homeowners, corporate tenants, landlords, and diaspora investors who closed safely with Olat Realtors."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Verified Client Reviews
          </p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px]">
            What Our Clients Say
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5E6B64]">
            Real feedback from buyers, tenants, corporate executives, and diaspora investors across
            Lagos and Abuja.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-52 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {(testimonials || []).map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[12px] border border-[#E2DACC] bg-white p-7"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#B8925A]"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="mt-4 text-base leading-relaxed text-[#1C2420]">
                      “{item.quote}”
                    </blockquote>
                  </div>
                  <div className="mt-6 border-t border-[#E2DACC] pt-4">
                    <p className="font-semibold text-[#1C2420]">{item.client_name}</p>
                    <p className="text-sm text-[#5E6B64]">{item.client_role}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-12 rounded-[12px] border border-[#E2DACC] bg-[#0F3D2E] p-8 text-[#FAF7F2] sm:flex sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Ready to start your property search?</h2>
              <p className="mt-1 text-sm text-[#EDE3D1]">
                Speak with an advisor for verified properties matched to your criteria.
              </p>
            </div>
            <Link
              to="/book-consultation"
              className="mt-4 inline-flex h-11 items-center rounded-[10px] bg-[#FAF7F2] px-5 text-sm font-semibold text-[#0F3D2E] hover:bg-[#EDE3D1] sm:mt-0"
            >
              Book a Consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
