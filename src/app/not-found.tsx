import Link from 'next/link';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { EmptyShelf } from '@/components/illustrations/ProductDrawing';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <title>Page not found | AccuStandard ERP</title>
      <header className="lh-logo-block flex h-[var(--header-height)] shrink-0 items-center px-4 lg:px-8">
        <AccustandardLogo size="md" className="[&>svg]:w-[150px] sm:[&>svg]:w-[196px]" />
      </header>
      <main id="main-content" tabIndex={-1} className="m-auto w-full max-w-[44rem] px-4 py-12 focus:outline-none">
        <EmptyShelf className="h-auto w-[252px] max-w-full" />
        <h1 className="lh-page-title mt-10">This shelf is empty</h1>
        <p className="mt-3 max-w-[46ch] text-base text-ink lg:text-lg">
          There is no page at this address. Check it for a typing mistake, or go to the dashboard and open the screen
          from the menu.
        </p>
        <Link href="/" className="lh-btn-primary mt-8">
          Open dashboard
        </Link>
      </main>
    </div>
  );
}
