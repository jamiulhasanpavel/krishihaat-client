"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import BatchCard from "@/components/batches/BatchCard";
import { apiFetch } from "@/lib/api";

const PAGE_SIZE = 9;

export default function BatchListing({
  initialSearch = "",
  initialCategory = "",
  initialDistrict = "",
  initialSort = "harvest-asc",
  initialPage = 1,
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [district, setDistrict] = useState(initialDistrict);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, totalItems: 0, totalPages: 1 });
  const [categories, setCategories] = useState(initialCategory ? [initialCategory] : []);
  const [districts, setDistricts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (district) params.set("district", district);
    if (sort !== "harvest-asc") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    router.replace(query ? `/batches?${query}` : "/batches", { scroll: false });
  }, [category, district, page, router, search, sort]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sort,
    });
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (district) params.set("district", district);

    apiFetch(`/api/batches?${params}`, { signal: controller.signal })
      .then((data) => {
        setError("");
        setBatches(data.items || []);
        setPagination(data.pagination || { page: 1, limit: PAGE_SIZE, totalItems: 0, totalPages: 1 });
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [category, district, page, search, sort]);

  useEffect(() => {
    apiFetch("/api/batches?limit=100&sort=harvest-asc")
      .then((data) => {
        const items = data?.items || [];
        setFilterError("");
        setCategories([...new Set([
          ...items.map((batch) => batch.category),
          initialCategory,
        ].filter(Boolean))].sort());
        setDistricts([...new Set(items.map((batch) => batch.district).filter(Boolean))].sort());
      })
      .catch((fetchError) => setFilterError(fetchError.message));
  }, [initialCategory]);

  const pageCount = pagination.totalPages || 1;
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const visibleBatches = batches;
  const filtersActive = Boolean(search.trim() || category || district);

  function resetFilters() {
    setSearch("");
    setCategory("");
    setDistrict("");
    setSort("harvest-asc");
    setPage(1);
  }

  return (
    <>
      <section className="bg-[#174f38] py-14 text-white sm:py-20">
        <div className="container-shell">
          <p className="eyebrow !text-[#f7cf78]">Find your next harvest</p>
          <h1 className="section-title mt-3 !text-white">Browse Harvest Batches</h1>
          <p className="mt-4 max-w-2xl leading-7 text-[#dce8df]">
            Explore seasonal produce from verified farmer groups and find the right harvest for your home.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-shell">
          <div className="rounded-[24px] border border-[#174f38]/10 bg-white p-5 shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-6">
            <div className="grid gap-4 lg:grid-cols-[minmax(240px,1.5fr)_repeat(3,minmax(150px,1fr))]">
              <label className="relative block">
                <span className="sr-only">Search harvests</span>
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#68766d]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setIsLoading(true);
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search crops, farms, or districts"
                  className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] pl-11 pr-4 text-sm outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                />
              </label>

              <label className="block">
                <span className="sr-only">Filter by crop category</span>
                <select
                  value={category}
                  onChange={(event) => {
                    setIsLoading(true);
                    setCategory(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 text-sm text-[#1b2820] outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                >
                  <option value="">All categories</option>
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="sr-only">Filter by district</span>
                <select
                  value={district}
                  onChange={(event) => {
                    setIsLoading(true);
                    setDistrict(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 text-sm text-[#1b2820] outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                >
                  <option value="">All districts</option>
                  {districts.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="sr-only">Sort harvests</span>
                <select
                  value={sort}
                  onChange={(event) => {
                    setIsLoading(true);
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 text-sm text-[#1b2820] outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                >
                  <option value="harvest-asc">Harvest date: soonest</option>
                  <option value="harvest-desc">Harvest date: latest</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </label>
            </div>

            {filterError && (
              <p role="status" className="mt-3 text-xs text-[#765b22]">
                Category and district options could not be loaded: {filterError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#174f38]/10 pt-4">
              <p className="text-sm text-[#68766d]" aria-live="polite">
                <strong className="text-[#174f38]">{pagination.totalItems}</strong>{" "}
                {pagination.totalItems === 1 ? "harvest" : "harvests"} found
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#174f38] hover:text-[#2f7d4f]"
                >
                  <X size={16} /> Clear filters
                </button>
              )}
            </div>
          </div>

          {error ? (
            <div className="mt-8 rounded-[24px] border border-[#b54a3a]/20 bg-white px-6 py-16 text-center">
              <h2 className="text-xl font-black text-[#174f38]">Harvests could not be loaded</h2>
              <p className="mt-2 text-sm leading-6 text-[#68766d]">{error}</p>
              <p className="mt-2 text-xs text-[#68766d]">Check that the KrishiHaat server is running and NEXT_PUBLIC_API_URL is configured.</p>
            </div>
          ) : isLoading ? (
            <div className="mt-8 rounded-[24px] border border-[#174f38]/10 bg-white px-6 py-16 text-center text-sm font-bold text-[#68766d]">
              Loading harvests...
            </div>
          ) : visibleBatches.length > 0 ? (
            <>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleBatches.map((batch, index) => (
                  <BatchCard key={batch.id} batch={batch} index={index} />
                ))}
              </div>

              {pageCount > 1 && (
                <nav aria-label="Harvest pages" className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      setPage(currentPage - 1);
                    }}
                    disabled={currentPage === 1}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#174f38]/15 px-4 text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9] disabled:pointer-events-none disabled:opacity-40"
                  >
                    <ChevronLeft size={17} /> Previous
                  </button>
                  <span className="min-w-20 text-center text-sm font-bold text-[#68766d]" aria-live="polite">
                    Page {currentPage} of {pageCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      setPage(currentPage + 1);
                    }}
                    disabled={currentPage === pageCount}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#174f38]/15 px-4 text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9] disabled:pointer-events-none disabled:opacity-40"
                  >
                    Next <ChevronRight size={17} />
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="mt-8 rounded-[24px] border border-dashed border-[#174f38]/20 bg-white px-6 py-16 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <SlidersHorizontal size={24} />
              </span>
              <h2 className="mt-5 text-xl font-black text-[#174f38]">No harvests match these filters</h2>
              <p className="mt-2 text-sm leading-6 text-[#68766d]">Try another search or clear the selected filters.</p>
              <button type="button" onClick={resetFilters} className="btn-primary mt-6">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
