"use client";
import React, { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTrigger,
} from "@/components/ui/sheet";
import DatePicker from "./DatePicker";
import SearchPopupNav from "../base/SearchPopupNav";
import { Search } from "lucide-react";
import { Button } from "../ui/button";
import { addDays, parse, format, differenceInDays } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import MobileNav from "../base/MobileNav";

export default function SearchPopup({ session }: { session: any }) {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchParamsType>({
    country: "Anywhere",
    weeks: "",
  });
  const [date, setDate] = useState<Array<DateStateType>>([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 7),
      key: "selection",
    },
  ]);

  useEffect(() => {
    const startDateParam = params?.get("startDate");
    const endDateParam = params?.get("endDate");

    if (startDateParam && endDateParam) {
      const startDate = parse(startDateParam, "dd-MM-y", new Date());
      const endDate = parse(endDateParam, "dd-MM-y", new Date());

      const difference = differenceInDays(endDate, startDate);

      if (difference) {
        setSearchParams({
          ...searchParams,
          weeks: `${difference} days`,
          country: params?.get("country") ? params?.get("country")! : "Anywhere",
        });
      }
    }
  }, [params]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  const handleDateChange = (item: any) => {
    setDate([item.selection]);
  };

  const handleSubmit = () => {
    const startDate = format(date?.[0].startDate, "dd-MM-y");
    const endDate = format(date?.[0].endDate, "dd-MM-y");

    router.replace(
      `/?country=${search}&startDate=${startDate}&endDate=${endDate}`
    );
    setOpen(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <Sheet open={open}>
      <SheetTrigger asChild>
        <div className="w-full md:w-auto">
          {/* Modern Search Bar Design */}
          <div
            className={`md:flex items-center bg-white rounded-2xl shadow-lg border border-gray-200 p-4 hidden cursor-pointer hover:shadow-xl transition-all duration-300 ${
              isFocused ? "ring-2 ring-green-500 shadow-xl" : ""
            }`}
            onClick={() => setOpen(true)}
            onFocus={handleFocus}
            onBlur={handleBlur}
          >
            <div className="flex items-center space-x-6 flex-1">
              {/* Location */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Location</p>
                  <p className="text-sm font-semibold text-gray-900">{searchParams.country}</p>
                </div>
              </div>

              {/* Property Type */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Property type</p>
                  <p className="text-sm font-semibold text-gray-900">Apartments</p>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Price</p>
                  <p className="text-sm font-semibold text-gray-900">$2,000-$13,000</p>
                </div>
              </div>

              {/* Bedrooms */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 border border-green-600 rounded-sm"></div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Bedrooms</p>
                  <p className="text-sm font-semibold text-gray-900">3-5</p>
                </div>
              </div>

              {/* More Filters */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">More</p>
                </div>
              </div>
            </div>

            {/* Search Button */}
            <button className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-300 ml-4">
              Search
            </button>
          </div>
          
          {/* Mobile Version */}
          <div onClick={() => setOpen(true)} className="md:hidden">
            <MobileNav />
          </div>
        </div>
      </SheetTrigger>
      <SheetContent side="top" showCloseIcon={false} className="text-center">
        <SheetHeader>
          <SearchPopupNav
            session={session}
            searchCallback={handleSearchChange}
          />
          <SheetDescription asChild>
            <div className="flex justify-center items-center flex-col">
              <DatePicker state={date} changeCallback={handleDateChange} />

              <div className="flex w-1/3 justify-between items-center mt-5">
                <Button className="bg-brand" onClick={handleSubmit}>
                  Search
                </Button>
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}
