"use client";
import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MenuIcon } from "lucide-react";
import SignupModal from "../auth/SignupModal";
import AuthModal from "../auth/LoginModal";
import SignOutBtn from "../auth/SignOutBtn";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { useSession } from "next-auth/react"; // <-- import this

const MENU_ITEM_CLASSES =
  "block hover:bg-gray-200 rounded-md p-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400";

export default function NavMenu() {
  const { data: session } = useSession(); // <-- use this hook
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        {/* A real button so the menu is reachable by keyboard and announced by screen readers */}
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="rounded-md p-1 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
          >
            <MenuIcon className="cursor-pointer" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="mr-6 ">
          <ul>
            {session ? (
              <>
                {/* The link now lives inside the list item, which is valid HTML */}
                <li>
                  <Link
                    href="/dashboard"
                    className={MENU_ITEM_CLASSES}
                    onClick={() => setIsOpen(false)}
                  >
                    Dashboard
                  </Link>
                </li>

                <SignOutBtn />
              </>
            ) : (
              <>
                <AuthModal />
                <SignupModal />
              </>
            )}
          </ul>
        </PopoverContent>
      </Popover>
    </>
  );
}
