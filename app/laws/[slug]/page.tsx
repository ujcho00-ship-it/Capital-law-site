import Link from "next/link";
import { notFound } from "next/navigation";
import { laws } from "@/data/laws";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function LawDetailPage({ params }: Props) {
  const { slug } = await params;
  const law = laws.find((item) => item.slug === slug);

  if (!law) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <section className="mx-auto max-w-4xl px-6 py-16">
        <Link
          href="/"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← 메인으로 돌아가기
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            {law.shortTitle}
          </p>

          <h1 className="mt-3 text-4xl font-bold leading-tight">{law.title}</h1>

          <p className="mt-6 text-lg leading-8 text-stone-600">{law.description}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-stone-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                최근 시행일
              </p>
              <p className="mt-2 text-lg font-semibold">{law.latestDate}</p>
            </div>

            <div className="rounded-2xl bg-stone-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                현재 상태
              </p>
              <p className="mt-2 text-lg font-semibold">API 연결 전 샘플 화면</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={law.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-emerald-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-emerald-800"
            >
              공식 원문 보기
            </a>

            <a
              href={law.historyUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-stone-300 px-5 py-3 text-center font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              제정·개정문 보기
            </a>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-white p-8">
          <h2 className="text-2xl font-bold">다음 단계</h2>
          <p className="mt-4 leading-7 text-stone-600">
            다음에는 이 페이지에 법제처 Open API를 연결해서 현행 본문, 개정 이력,
            최근 변경사항을 자동으로 보여주게 만들면 됩니다.
          </p>
        </div>
      </section>
    </main>
  );
}
