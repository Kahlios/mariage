import type { Metadata } from "next";
import { RootPage, generatePageMetadata } from "@payloadcms/next/views";
import config from "@payload-config";
import { importMap } from "../importMap";

type PageArgs = {
  params: Promise<{ segments?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const normalizeSearchParams = async (
  searchParams: PageArgs["searchParams"],
) => {
  const resolved = await searchParams;

  return Object.fromEntries(
    Object.entries(resolved).filter(
      (kv): kv is [string, string | string[]] => kv[1] !== undefined,
    ),
  ) as { [key: string]: string | string[] };
};

export const generateMetadata = async ({
  params,
  searchParams,
}: PageArgs): Promise<Metadata> => {
  const resolvedParams = await params;
  const normalizedSearchParams = await normalizeSearchParams(searchParams);

  return generatePageMetadata({
    config,
    params: Promise.resolve({
      segments: resolvedParams.segments as unknown as string[],
    }),
    searchParams: Promise.resolve(normalizedSearchParams),
  });
};

const Page = async ({ params, searchParams }: PageArgs) => {
  const resolvedParams = await params;
  const normalizedSearchParams = await normalizeSearchParams(searchParams);

  console.log("[ADMIN] raw params =", resolvedParams);

  return RootPage({
    config,
    params: Promise.resolve({
      segments: resolvedParams.segments as unknown as string[],
    }),
    searchParams: Promise.resolve(normalizedSearchParams),
    importMap,
  });
};

export default Page;
