'use client';

import { useRouter } from 'next/navigation';
import { IoIosArrowForward } from 'react-icons/io';

export default function UpgradeButton() {
  const router = useRouter();

  const handleRedirect = () => {
    router.push('/payment');
  };

  return (
    <button
      onClick={handleRedirect}
      className="mt-6 w-full bg-blue-500 hover:bg-brand-dark text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center gap-2"
    >
      Get Our Premium
      <IoIosArrowForward />
    </button>
  );
}
