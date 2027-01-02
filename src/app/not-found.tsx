import Link from 'next/link';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';

export default function NotFound() {
  return (
    <>
      <title>Page not found | AccuStandard ERP</title>
      <header className="letterhead-header w-full">
        <div className="flex min-h-[68px] items-center px-4 pb-3 pt-2.5 lg:min-h-[86px] lg:px-7 lg:pb-2.5 lg:pt-0">
          <AccustandardLogo size="md" className="[&>svg]:w-[150px] sm:[&>svg]:w-[172px] lg:[&>svg]:w-[256px]" />
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="px-4 py-12 focus:outline-none lg:px-7 lg:py-20">
        <h1 className="text-[2rem] leading-9 text-brand-navy [font-stretch:88%] lg:text-[2.75rem] lg:leading-[3rem]">
          Page not found
        </h1>
        <p className="mt-4 max-w-[46ch] text-base text-ink lg:text-lg">
          There is no page at this address. Check it for a typing mistake, or go to the dashboard and open the screen
          from the menu.
        </p>
        <Link href="/" className="lh-btn-primary mt-8">
          Open dashboard
        </Link>
      </main>
    </>
  );
}
