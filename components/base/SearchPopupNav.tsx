import React from "react";
import BrandLogo from "./BrandLogo";
import { Input } from "../ui/input";
import Link from "next/link";
import NavMenu from "./NavMenu";

interface SearchPopupNavProps {
  session: any;
  searchCallback: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}

export default function SearchPopupNav({
  session,
  searchCallback,
  placeholder = "Search by country..",
}: SearchPopupNavProps) {
  return (
    <nav aria-label="Main" className="flex justify-between items-center gap-4">
      <div className="hidden md:block">
        <BrandLogo />
      </div>

      {/* type="search" gives mobile keyboards a search action and adds a clear button */}
      <Input
        type="search"
        placeholder={placeholder}
        aria-label="Search properties"
        className="w-full md:w-1/3 rounded-3xl p-5"
        onChange={searchCallback}
      />
      <div className="hidden md:flex justify-center items-center space-x-4">
        {/* The add-home page lives at /addhome; the old "/add-home" link led to a 404 */}
        <Link
          href="/addhome"
          className="text-sm font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 rounded"
        >
          Post Your Property
        </Link>

        <NavMenu />
      </div>
    </nav>
  );
}
