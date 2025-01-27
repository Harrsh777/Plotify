'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IoIosArrowForward } from 'react-icons/io';

interface UpgradeButtonProps {
  href?: string;
  label?: string;
  perks?: string[];
}

const DEFAULT_PERKS = ['Priority listing placement', 'Dedicated relationship manager', 'Verified owner badge'];

export default function UpgradeButton({
  href = '/payment',
  label = 'Get Our Premium',
  perks = DEFAULT_PERKS,
}: UpgradeButtonProps) {
  const router = useRouter();
  // isPending stays true while the next page loads, so the button can't be double-clicked
  const [isPending, startTransition] = useTransition();

  const handleRedirect = () => {
    startTransition(() => {
      router.push(href);
    });
  };

  return (
    <div className="mt-6">
      {perks.length > 0 && (
        <ul className="mb-4 space-y-1 text-sm text-gray-600">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <span aria-hidden="true" className="text-green-600">✓</span>
              {perk}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={handleRedirect}
        disabled={isPending}
        aria-busy={isPending}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:cursor-wait disabled:opacity-70 text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
      >
        {isPending ? 'Redirecting...' : label}
        {!isPending && <IoIosArrowForward aria-hidden="true" />}
      </button>
    </div>
  );
}
