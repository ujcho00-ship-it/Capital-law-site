import Link from "next/link";
import { laws } from "@/data/laws";
import { getRecentRevisions } from "@/lib/law-api";

export default async function HomePage() {
  const revisionResult = await getRecentRevisions();

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Capital Markets Law Tracker
          </p>

          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            자본시장법과 하위법령을
            <br />
            보기 쉽게 정리하는 웹페이지
          </h1>

          <p className="mt-6 text-lg leading-8 text-stone-600">
            자본시장법, 시행령, 시행규칙을 한곳에서 보고 개정 이력과 공식 원문 링크까지
            빠르게 확인할 수 있도록 만드는 첫 화면입니다.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {laws.map((law) => (
            <article
              key={law.slug}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {law.shortTitle}
              </div>

              <h2 className="text-2xl font-bold leading-snug">{law.title}</h2>

              <p className="mt-4 text-sm leading-6 text-stone-600">{law.description}</p>

              <div className="mt-6 rounded-2xl bg-stone-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  최근 시행일
                </p>
                <p className="mt-1 text-base font-medium">{law.latestDate}</p>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href={`/laws/${law.slug}`}
                  className="rounded-2xl bg-emerald-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-emerald-800"
                >
                  상세 페이지 보기
                </Link>

                <a
                  href={law.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-center font-semibold text-stone-700 transition hover:bg-stone-100"
                >
                  공식 원문 보기
                </a>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Recent Updates
              </p>
              <h2 className="mt-2 text-3xl font-bold">최근 개정사항만 모아보기</h2>
              <p className="mt-3 text-sm leading-6 text-stone-600">
                법제처 Open API 기준으로 최근 개정사항만 따로 모아보는 영역입니다.
              </p>
            </div>
          </div>

          {revisionResult.message ? (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {revisionResult.message}
            </div>
          ) : null}

          <div className="mt-8 grid gap-4">
            {revisionResult.items.map((revision) => (
              <article
                key={revision.id}
                className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {revision.lawShortTitle}
                      </span>
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                        {revision.status}
                      </span>
                    </div>

                    <p className="mt-4 text-lg font-semibold text-stone-900">
                      {revision.summary}
                    </p>

                    <p className="mt-2 text-sm text-stone-500">
                      개정일 또는 시행예정일: {revision.date}
                    </p>
                  </div>

                  <Link
                    href={`/laws/${revision.lawSlug}`}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-center text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                  >
                    관련 상세페이지 보기
                  </Link>
                </div>

                {revision.officialUrl ? (
                  <div className="mt-4">
                    <a
                      href={revision.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-emerald-700 hover:underline"
                    >
                      공식 개정 정보 보기
                    </a>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
